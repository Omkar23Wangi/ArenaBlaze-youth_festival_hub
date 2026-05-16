
import connectDB from '@/lib/mongodb';
import EventRegistration from '@/models/EventRegistration';
import User from '@/models/User';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import { generateEventPDFBuffer } from '@/utils/pdfGenerator';
import { getRegistrationTemplate } from '@/utils/emailTemplates';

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
      html: getRegistrationTemplate(user.name, registration.eventName, registration.status, registration._id, registration.participationType),
      attachments: [{
        filename: `${registration.eventName}_${registration.userName}_Registration.pdf`,
        content: pdfBuffer
      }]
    });
  } catch (error) {

  }
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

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

    if (decoded.type !== 'user') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { eventName, eventId, eventType, participationType, participants, paymentData } = req.body;

    if (!eventName || !participationType || !participants) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    let paymentStatus = 'Free';
    let paymentId = null;

    if (paymentData && paymentData.razorpayOrderId) {
      const crypto = require('crypto');
      const hmac = crypto.createHmac('sha256', process.env.TEST_SECREAT_KEY);
      hmac.update(paymentData.razorpayOrderId + "|" + paymentData.razorpayPaymentId);
      const generatedSignature = hmac.digest('hex');

      if (generatedSignature !== paymentData.razorpaySignature) {
        return res.status(400).json({ message: 'Payment verification failed' });
      }

      const Razorpay = require('razorpay');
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
        else if (paymentDetails.vpa) bankStr = paymentDetails.vpa; // UPI ID
      } catch (e) {

      }

      const Payment = require('@/models/Payment').default;
      const newPayment = await Payment.create({
        userId: user._id,
        userName: user.name,
        eventId: eventId || 'unknown',
        eventName,
        amount: paymentData.amount,
        razorpayOrderId: paymentData.razorpayOrderId,
        razorpayPaymentId: paymentData.razorpayPaymentId,
        razorpaySignature: paymentData.razorpaySignature,
        method: methodStr,
        bank: bankStr,
        status: 'Captured'
      });

      paymentId = newPayment._id;
      paymentStatus = 'Completed';
    }

    const registrationData = {
      userId: decoded.userId,
      userName: user.name,
      eventName,
      eventType: eventType || 'General',
      participationType,
      participants,
      paymentId: paymentId,
      paymentStatus: paymentStatus,
      status: 'Pending'
    };

    const registration = await EventRegistration.create(registrationData);
    await sendRegistrationEmail(user, registration);

    res.status(201).json({
      success: true,
      message: 'Event registration successful',
      registration
    });
  } catch (error) {

    res.status(500).json({ message: 'Server error during event registration' });
  }
}