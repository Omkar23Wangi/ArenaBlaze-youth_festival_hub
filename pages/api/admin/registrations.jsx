
import connectDB from '@/lib/mongodb';
import EventRegistration from '@/models/EventRegistration';
import User from '@/models/User';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import { generateEventPDFBuffer } from '@/utils/pdfGenerator';
import { formatTime } from '@/utils/dateFormatter';
import { getScheduledTemplate } from '@/utils/emailTemplates';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

const sendScheduledEventEmail = async (user, registration) => {
  try {
    if (!process.env.NEXT_PUBLIC_NODEMAILER_EMAIL || !process.env.NEXT_PUBLIC_NODEMAILER_PASS) {
      return;
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.NEXT_PUBLIC_NODEMAILER_EMAIL,
        pass: process.env.NEXT_PUBLIC_NODEMAILER_PASS
      }
    });

    const pdfBuffer = generateEventPDFBuffer(registration);

    await transporter.sendMail({
      from: process.env.NEXT_PUBLIC_NODEMAILER_EMAIL,
      to: user.email,
      subject: `Event Schedule Confirmed - ${registration.eventName}`,
      html: getScheduledTemplate(
        user.name,
        registration.eventName,
        new Date(registration.scheduledDate).toLocaleDateString(),
        registration.reportingTime ? formatTime(registration.reportingTime) : 'TBD',
        registration.scheduledTime ? formatTime(registration.scheduledTime) : 'TBD',
        registration.venue || 'TBD'
      ),
      attachments: [{
        filename: `${registration.eventName}_${registration.userName}_Schedule.pdf`,
        content: pdfBuffer
      }]
    });
  } catch (error) {

  }
};

export default async function handler(req, res) {
  try {
    await connectDB();

    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    if (decoded.type !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (req.method === 'GET') {
      const registrations = await EventRegistration.find({}).sort({ createdAt: -1 });
      return res.status(200).json({ success: true, registrations });
    }

    if (req.method === 'PUT') {
      const { id, status, scheduledDate, scheduledTime, reportingTime, venue } = req.body;

      if (!id) {
        return res.status(400).json({ message: 'Registration ID is required' });
      }

      const updateData = {};
      if (status) updateData.status = status;
      if (scheduledDate) updateData.scheduledDate = scheduledDate;
      if (scheduledTime) updateData.scheduledTime = scheduledTime;
      if (reportingTime) updateData.reportingTime = reportingTime;
      if (venue) updateData.venue = venue;

      const registration = await EventRegistration.findByIdAndUpdate(id, updateData, { new: true });

      if (!registration) {
        return res.status(404).json({ message: 'Registration not found' });
      }

      if (scheduledDate) {
        const user = await User.findById(registration.userId);
        if (user) {
          registration.status = 'Scheduled';
          await registration.save();
          await sendScheduledEventEmail(user, registration);
        }
      }

      return res.status(200).json({
        success: true,
        message: 'Registration updated successfully',
        registration
      });
    }

    return res.status(405).json({ message: 'Method not allowed' });
  } catch (error) {

    res.status(500).json({ message: 'Server error' });
  }
}
