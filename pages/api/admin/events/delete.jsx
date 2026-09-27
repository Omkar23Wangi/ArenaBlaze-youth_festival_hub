import { db } from '@/configs/db';
import { events, eventSettings } from '@/configs/schema';
import jwt from 'jsonwebtoken';
import { eq } from 'drizzle-orm';

export default async function handler(req, res) {
    if (req.method !== 'DELETE') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    const { id } = req.query;
    if (!id) {
        return res.status(400).json({ message: 'Event ID is required' });
    }

    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-in-production');
        if (!decoded.isAdmin) {
            return res.status(403).json({ message: 'Admin access required' });
        }

        const [deletedEvent] = await db.delete(events).where(eq(events.id, id)).returning();
        await db.delete(eventSettings).where(eq(eventSettings.eventId, id));

        if (!deletedEvent) {
            return res.status(404).json({ message: 'Event not found in database or is a protected static event' });
        }

        res.status(200).json({ success: true, message: 'Event deleted permanently' });
    } catch (error) {
        console.error('Error deleting event:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
}
