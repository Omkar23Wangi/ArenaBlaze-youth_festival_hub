
import connectDB from '@/lib/mongodb';
import EventRegistration from '@/models/EventRegistration';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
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

    const Payment = require('@/models/Payment').default;
    const registrations = await EventRegistration.find({
      userId: decoded.userId,
      status: { $ne: 'Deleted' }
    }).populate('paymentId').sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      registrations
    });
  } catch (error) {

    res.status(500).json({ message: 'Server error' });
  }
}
