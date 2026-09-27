import { db } from '@/configs/db';
import { eventRegistrations, users, payments, eventSettings, events } from '@/configs/schema';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import { generateEventPDFBuffer } from '@/utils/pdfGenerator';
import { getRegistrationTemplate } from '@/utils/emailTemplates';
import { eq } from 'drizzle-orm';
import crypto from 'crypto';
import Razorpay from 'razorpay';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

const sendRegistrationEmail = async (user, registration) => {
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
      subject: `Event Registration Confirmation - ${registration.eventName}`,
      html: getRegistrationTemplate(user.name, registration.eventName, registration.status, registration.id, registration.participationType),
      attachments: [{
        filename: `${registration.eventName}_${registration.userName}_Registration.pdf`,
        content: pdfBuffer
      }]
    });
  } catch (error) {
    console.error('Failed to send registration email:', error);
  }
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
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

    if (decoded.type !== 'user') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { eventName, eventId, eventType, participationType, participants, paymentData } = req.body;

    if (!eventName || !participationType || !participants) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const [user] = await db.select().from(users).where(eq(users.id, Number(decoded.userId))).limit(1);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    let targetEventId = eventId;
    if (!targetEventId && eventName) {
      const [foundEvent] = await db.select().from(events).where(eq(events.name, eventName)).limit(1);
      if (foundEvent) targetEventId = foundEvent.id;
    }

    let targetSettings = null;
    if (targetEventId) {
      const [settingRes] = await db.select().from(eventSettings).where(eq(eventSettings.eventId, targetEventId)).limit(1);
      targetSettings = settingRes;
    }

    if (targetSettings && targetSettings.availableSeats !== null && targetSettings.availableSeats !== undefined) {
      if (Number(targetSettings.availableSeats) <= 0) {
        return res.status(400).json({ message: 'Registration closed. Seats are full for this event.' });
      }
    }

    let paymentStatus = 'Free';
    let paymentId = null;

    if (paymentData && paymentData.razorpayOrderId) {
      const hmac = crypto.createHmac('sha256', process.env.TEST_SECREAT_KEY);
      hmac.update(paymentData.razorpayOrderId + "|" + paymentData.razorpayPaymentId);
      const generatedSignature = hmac.digest('hex');

      if (generatedSignature !== paymentData.razorpaySignature) {
        return res.status(400).json({ message: 'Payment verification failed' });
      }

      const rzp = new Razorpay({
        key_id: process.env.TEST_API_KEY,
        key_secret: process.env.TEST_SECREAT_KEY
      });

      let methodStr = 'Unknown';
      let bankStr = '';
      try {
        const paymentDetails = await rzp.payments.fetch(paymentData.razorpayPaymentId);
        methodStr = paymentDetails.method;
        if (paymentDetails.bank) bankStr = paymentDetails.bank;
        else if (paymentDetails.wallet) bankStr = paymentDetails.wallet;
        else if (paymentDetails.vpa) bankStr = paymentDetails.vpa;
      } catch (e) {
        console.error('Error fetching payment details from Razorpay:', e);
      }

      const [newPayment] = await db.insert(payments).values({
        userId: Number(user.id),
        userName: user.name,
        eventId: targetEventId || eventId || 'unknown',
        eventName,
        amount: Math.round(Number(paymentData.amount)),
        razorpayOrderId: paymentData.razorpayOrderId,
        razorpayPaymentId: paymentData.razorpayPaymentId,
        razorpaySignature: paymentData.razorpaySignature,
        method: methodStr,
        bank: bankStr,
        status: 'Captured'
      }).returning();

      paymentId = newPayment.id;
      paymentStatus = 'Completed';
    }

    const registrationData = {
      userId: Number(decoded.userId),
      userName: user.name,
      eventName,
      eventType: eventType || 'General',
      participationType,
      participants,
      paymentId: paymentId,
      paymentStatus: paymentStatus,
      status: 'Pending'
    };

    const [registration] = await db.insert(eventRegistrations).values(registrationData).returning();

    if (targetSettings && targetSettings.availableSeats !== null && targetSettings.availableSeats !== undefined) {
      const newSeats = Math.max(0, Number(targetSettings.availableSeats) - 1);
      await db.update(eventSettings)
        .set({ availableSeats: newSeats })
        .where(eq(eventSettings.eventId, targetSettings.eventId));
    }

    await sendRegistrationEmail(user, registration);

    res.status(201).json({
      success: true,
      message: 'Event registration successful',
      registration
    });
  } catch (error) {
    console.error('Event registration error:', error);
    res.status(500).json({ message: 'Server error during event registration' });
  }
}