import { db } from '@/configs/db';
import { eventRegistrations, payments, users } from '@/configs/schema';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import { eq, desc } from 'drizzle-orm';
import { getStatusUpdateTemplate } from '@/utils/emailTemplates';

// Statuses that should NOT trigger email notifications
const SKIP_EMAIL_STATUSES = ['Scheduled', 'Reported'];

const sendStatusEmail = async (userId, userName, eventName, status) => {
  try {
    if (!process.env.NEXT_PUBLIC_NODEMAILER_EMAIL || !process.env.NEXT_PUBLIC_NODEMAILER_PASS) return;

    // Fetch user email from DB
    const [user] = await db.select({ email: users.email, name: users.name })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user?.email) return;

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.NEXT_PUBLIC_NODEMAILER_EMAIL,
        pass: process.env.NEXT_PUBLIC_NODEMAILER_PASS,
      },
    });

    const subjectMap = {
      'Approved': `✅ Registration Approved — ${eventName}`,
      'Reported': `📋 Check-In Confirmed — ${eventName}`,
      '1st Winner': `🥇 Congratulations! 1st Place Winner — ${eventName}`,
      '2nd Winner': `🥈 Congratulations! 2nd Place Winner — ${eventName}`,
      '3rd Winner': `🥉 Congratulations! 3rd Place Winner — ${eventName}`,
      'Runner Up': `🏅 Runner-Up Position — ${eventName}`,
      'Completed': `🎯 Participation Completed — ${eventName}`,
      'Cancelled': `❌ Registration Cancelled — ${eventName}`,
      'Deleted': `🗑️ Registration Removed — ${eventName}`,
      'Pending': `⏳ Registration Under Review — ${eventName}`,
    };

    await transporter.sendMail({
      from: `"Arena Blaze" <${process.env.NEXT_PUBLIC_NODEMAILER_EMAIL}>`,
      to: user.email,
      subject: subjectMap[status] || `📌 Status Update — ${eventName}`,
      html: getStatusUpdateTemplate(user.name || userName, eventName, status),
    });

    console.log(`[Email] Status "${status}" notification sent to ${user.email}`);
  } catch (err) {
    console.error('[Email] Failed to send status email:', err.message);
  }
};

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'PUT') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ message: 'Unauthorized' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-in-production');
    if (!decoded.isAdmin) return res.status(403).json({ message: 'Admin access required' });

    if (req.method === 'GET') {
      const enrollments = await db.select({
        id: eventRegistrations.id,
        userId: eventRegistrations.userId,
        userName: eventRegistrations.userName,
        eventName: eventRegistrations.eventName,
        eventType: eventRegistrations.eventType,
        participationType: eventRegistrations.participationType,
        participants: eventRegistrations.participants,
        status: eventRegistrations.status,
        scheduledDate: eventRegistrations.scheduledDate,
        reportingTime: eventRegistrations.reportingTime,
        scheduledTime: eventRegistrations.scheduledTime,
        venue: eventRegistrations.venue,
        paymentId: eventRegistrations.paymentId,
        paymentStatus: eventRegistrations.paymentStatus,
        createdAt: eventRegistrations.createdAt,
        payment: {
          id: payments.id,
          userId: payments.userId,
          userName: payments.userName,
          eventId: payments.eventId,
          eventName: payments.eventName,
          amount: payments.amount,
          currency: payments.currency,
          razorpayOrderId: payments.razorpayOrderId,
          razorpayPaymentId: payments.razorpayPaymentId,
          razorpaySignature: payments.razorpaySignature,
          method: payments.method,
          bank: payments.bank,
          status: payments.status,
          createdAt: payments.createdAt
        }
      })
      .from(eventRegistrations)
      .leftJoin(payments, eq(eventRegistrations.paymentId, payments.id))
      .orderBy(desc(eventRegistrations.createdAt));

      const formattedEnrollments = enrollments.map(enroll => {
        const { payment, ...rest } = enroll;
        return {
          ...rest,
          paymentId: payment && payment.id ? payment : null
        };
      });

      return res.status(200).json({ success: true, enrollments: formattedEnrollments });
    }

    if (req.method === 'PUT') {
      const { id, status } = req.body;
      if (!id || !status) return res.status(400).json({ message: 'Missing fields' });

      const [updated] = await db.update(eventRegistrations)
        .set({ status })
        .where(eq(eventRegistrations.id, Number(id)))
        .returning();

      if (!updated) return res.status(404).json({ message: 'Enrollment not found' });

      // Send email notification for all status changes except Scheduled/Reported
      // (Scheduled is handled by registrations API with PDF, Reported is also handled there)
      if (!SKIP_EMAIL_STATUSES.includes(status)) {
        sendStatusEmail(updated.userId, updated.userName, updated.eventName, status);
      }

      return res.status(200).json({ success: true, enrollment: updated });
    }
  } catch (error) {
    console.error('Enrollments API error:', error);
    res.status(500).json({ message: 'Server error' });
  }
}
