import { db } from '@/configs/db';
import { eventRegistrations, payments, events, eventSettings } from '@/configs/schema';
import jwt from 'jsonwebtoken';
import { eq, and, ne, desc } from 'drizzle-orm';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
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

    const registrations = await db.select({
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
      settingEventDate: eventSettings.eventDate,
      settingPlace: eventSettings.place,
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
      .leftJoin(events, eq(events.name, eventRegistrations.eventName))
      .leftJoin(eventSettings, eq(eventSettings.eventId, events.id))
      .leftJoin(payments, eq(eventRegistrations.paymentId, payments.id))
      .where(
        and(
          eq(eventRegistrations.userId, Number(decoded.userId)),
          ne(eventRegistrations.status, 'Deleted')
        )
      )
      .orderBy(desc(eventRegistrations.createdAt));

    const formattedRegistrations = registrations.map(reg => {
      const { payment, settingEventDate, settingPlace, ...rest } = reg;
      return {
        ...rest,
        scheduledDate: reg.scheduledDate || settingEventDate || null,
        venue: reg.venue || settingPlace || null,
        paymentId: payment && payment.id ? payment : null
      };
    });

    res.status(200).json({
      success: true,
      registrations: formattedRegistrations
    });
  } catch (error) {
    console.error('Error fetching registrations:', error);
    res.status(500).json({ message: 'Server error' });
  }
}
