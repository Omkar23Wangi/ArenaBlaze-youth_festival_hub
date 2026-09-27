import { db } from '@/configs/db';
import { eventRegistrations, users } from '@/configs/schema';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import { generateEventPDFBuffer } from '@/utils/pdfGenerator';
import { getRegistrationTemplate } from '@/utils/emailTemplates';
import { eq } from 'drizzle-orm';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'Unauthorized - No token provided' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ message: 'Unauthorized - Invalid token' });
    }

    if (decoded.type !== 'college') {
      return res.status(403).json({ message: 'Access denied - Not a college account' });
    }

    const { registrationId } = req.body;

    if (!registrationId) {
      return res.status(400).json({ message: 'Registration ID is required' });
    }

    const [registration] = await db.select().from(eventRegistrations).where(eq(eventRegistrations.id, Number(registrationId))).limit(1);
    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    const [user] = await db.select().from(users).where(eq(users.id, Number(registration.userId))).limit(1);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!process.env.NEXT_PUBLIC_NODEMAILER_EMAIL || !process.env.NEXT_PUBLIC_NODEMAILER_PASS) {
      return res.status(200).json({
        success: true,
        message: 'Email service not configured'
      });
    }

    try {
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
        subject: `[Receipt] Registration for ${registration.eventName} - Arena Blaze`,
        html: getRegistrationTemplate(user.name, registration.eventName, registration.status, registration.id, registration.participationType),
        attachments: [{
          filename: `ArenaBlaze_${registration.eventName.replace(/\s+/g, '_')}_Receipt.pdf`,
          content: pdfBuffer
        }]
      });

      return res.status(200).json({
        success: true,
        message: 'PDF receipt sent to your email'
      });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to send email with PDF',
        error: error.message
      });
    }
  } catch (error) {
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
}