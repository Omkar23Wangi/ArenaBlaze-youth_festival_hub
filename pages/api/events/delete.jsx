import { db } from '@/configs/db';
import { eventRegistrations } from '@/configs/schema';
import jwt from 'jsonwebtoken';
import { eq, and } from 'drizzle-orm';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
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

    if (decoded.type !== 'user') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { id } = req.query;

    if (!id) {
      return res.status(400).json({ message: 'Registration ID is required' });
    }

    const [registration] = await db.update(eventRegistrations)
      .set({ status: 'Deleted' })
      .where(
        and(
          eq(eventRegistrations.id, Number(id)),
          eq(eventRegistrations.userId, Number(decoded.userId))
        )
      )
      .returning();

    if (!registration) {
      return res.status(404).json({ message: 'Registration not found or unauthorized' });
    }

    res.status(200).json({
      success: true,
      message: 'Registration deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
}
