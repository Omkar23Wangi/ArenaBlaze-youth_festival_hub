import connectDB from '@/lib/mongodb';
import EventRegistration from '@/models/EventRegistration';
import Payment from '@/models/Payment'; // Ensure it's imported for population
import jwt from 'jsonwebtoken';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'PUT') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    await connectDB();
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ message: 'Unauthorized' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'arenablaze-secret-key-change-in-production-2025');
    if (!decoded.isAdmin) return res.status(403).json({ message: 'Admin access required' });

    if (req.method === 'GET') {
      const enrollments = await EventRegistration.find({}).populate('paymentId').sort({ createdAt: -1 });
      return res.status(200).json({ success: true, enrollments });
    }

    if (req.method === 'PUT') {
      const { id, status } = req.body;
      if (!id || !status) return res.status(400).json({ message: 'Missing fields' });

      const updated = await EventRegistration.findByIdAndUpdate(id, { status }, { new: true });
      if (!updated) return res.status(404).json({ message: 'Enrollment not found' });

      return res.status(200).json({ success: true, enrollment: updated });
    }
  } catch (error) {

    res.status(500).json({ message: 'Server error' });
  }
}
