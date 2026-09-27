import { db } from '@/configs/db';
import { eventRegistrations, users } from '@/configs/schema';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import { generateEventPDFBuffer } from '@/utils/pdfGenerator';
import { formatTime } from '@/utils/dateFormatter';
import { getScheduledTemplate, getStatusUpdateTemplate } from '@/utils/emailTemplates';
import { eq, desc } from 'drizzle-orm';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

const getEmailTransporter = () => nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.NEXT_PUBLIC_NODEMAILER_EMAIL,
    pass: process.env.NEXT_PUBLIC_NODEMAILER_PASS,
  },
});

const subjectMap = {
  'Approved': `✅ Registration Approved`,
  'Reported': `📋 Check-In Confirmed`,
  '1st Winner': `🥇 Congratulations! 1st Place Winner`,
  '2nd Winner': `🥈 Congratulations! 2nd Place Winner`,
  '3rd Winner': `🥉 Congratulations! 3rd Place Winner`,
  'Runner Up': `🏅 Runner-Up Position`,
  'Completed': `🎯 Participation Completed`,
  'Cancelled': `❌ Registration Cancelled`,
  'Deleted': `🗑️ Registration Removed`,
  'Pending': `⏳ Registration Under Review`,
};

// Send the schedule email with PDF attachment
const sendScheduledEventEmail = async (user, registration) => {
  try {
    if (!process.env.NEXT_PUBLIC_NODEMAILER_EMAIL || !process.env.NEXT_PUBLIC_NODEMAILER_PASS) return;

    const transporter = getEmailTransporter();
    const pdfBuffer = generateEventPDFBuffer(registration);

    await transporter.sendMail({
      from: `"Arena Blaze" <${process.env.NEXT_PUBLIC_NODEMAILER_EMAIL}>`,
      to: user.email,
      subject: `📅 Event Schedule Confirmed — ${registration.eventName}`,
      html: getScheduledTemplate(
        user.name,
        registration.eventName,
        new Date(registration.scheduledDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }),
        registration.reportingTime ? formatTime(registration.reportingTime) : 'TBD',
        registration.scheduledTime ? formatTime(registration.scheduledTime) : 'TBD',
        registration.venue || 'TBD'
      ),
      attachments: [{
        filename: `${registration.eventName}_${registration.userName}_Schedule.pdf`,
        content: pdfBuffer,
      }],
    });

    console.log(`[Email] Schedule email sent to ${user.email}`);
  } catch (error) {
    console.error('[Email] Failed to send schedule email:', error.message);
  }
};

// Send a status update notification email
const sendStatusUpdateEmail = async (user, registration, status) => {
  try {
    if (!process.env.NEXT_PUBLIC_NODEMAILER_EMAIL || !process.env.NEXT_PUBLIC_NODEMAILER_PASS) return;

    const transporter = getEmailTransporter();
    const subjectPrefix = subjectMap[status] || `📌 Status Update`;

    await transporter.sendMail({
      from: `"Arena Blaze" <${process.env.NEXT_PUBLIC_NODEMAILER_EMAIL}>`,
      to: user.email,
      subject: `${subjectPrefix} — ${registration.eventName}`,
      html: getStatusUpdateTemplate(user.name, registration.eventName, status),
    });

    console.log(`[Email] Status "${status}" notification sent to ${user.email}`);
  } catch (error) {
    console.error('[Email] Failed to send status email:', error.message);
  }
};

export default async function handler(req, res) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Unauthorized' });

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    if (decoded.type !== 'admin') return res.status(403).json({ message: 'Access denied' });

    if (req.method === 'GET') {
      const registrations = await db.select().from(eventRegistrations).orderBy(desc(eventRegistrations.createdAt));
      return res.status(200).json({ success: true, registrations });
    }

    if (req.method === 'PUT') {
      const { id, status, scheduledDate, scheduledTime, reportingTime, venue } = req.body;

      if (!id) return res.status(400).json({ message: 'Registration ID is required' });

      const updateData = {};
      if (status) updateData.status = status;
      if (scheduledDate) updateData.scheduledDate = new Date(scheduledDate);
      if (scheduledTime) updateData.scheduledTime = scheduledTime;
      if (reportingTime) updateData.reportingTime = reportingTime;
      if (venue) updateData.venue = venue;

      const [registration] = await db.update(eventRegistrations)
        .set(updateData)
        .where(eq(eventRegistrations.id, Number(id)))
        .returning();

      if (!registration) return res.status(404).json({ message: 'Registration not found' });

      // Always fetch the user for notifications
      const [user] = await db.select().from(users).where(eq(users.id, registration.userId)).limit(1);

      // ── Scheduled: update status + send PDF email ──────────────────────────
      if (scheduledDate) {
        const [updatedReg] = await db.update(eventRegistrations)
          .set({ status: 'Scheduled' })
          .where(eq(eventRegistrations.id, registration.id))
          .returning();

        if (user) {
          await sendScheduledEventEmail(user, updatedReg);
        }

        return res.status(200).json({ success: true, message: 'Registration scheduled successfully', registration: updatedReg });
      }

      // ── Status-only update: send notification email ────────────────────────
      if (status && user) {
        // Fire and forget — don't block the response
        sendStatusUpdateEmail(user, registration, status);
      }

      return res.status(200).json({ success: true, message: 'Registration updated successfully', registration });
    }

    return res.status(405).json({ message: 'Method not allowed' });
  } catch (error) {
    console.error('Admin registrations API error:', error);
    res.status(500).json({ message: 'Server error' });
  }
}
