import connectDB from '@/lib/mongodb';
import Payment from '@/models/Payment';
import jwt from 'jsonwebtoken';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ message: 'Method not allowed' });

  try {
    await connectDB();
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ message: 'Unauthorized' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'arenablaze-secret-key-change-in-production-2025');
    if (!decoded.isAdmin) return res.status(403).json({ message: 'Admin access required' });

    const payments = await Payment.find({}).sort({ createdAt: -1 });

    res.status(200).json({ success: true, payments });
  } catch (error) {

    res.status(500).json({ message: 'Server error' });
  }
}
