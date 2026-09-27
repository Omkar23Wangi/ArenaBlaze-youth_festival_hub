import { db } from '@/configs/db';
import { payments } from '@/configs/schema';
import jwt from 'jsonwebtoken';
import { desc } from 'drizzle-orm';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ message: 'Method not allowed' });

  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ message: 'Unauthorized' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-in-production');
    if (!decoded.isAdmin) return res.status(403).json({ message: 'Admin access required' });

    const paymentsList = await db.select().from(payments).orderBy(desc(payments.createdAt));

    res.status(200).json({ success: true, payments: paymentsList });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
}
