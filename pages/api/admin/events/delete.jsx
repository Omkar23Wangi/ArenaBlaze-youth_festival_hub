import connectDB from '@/lib/mongodb';
import Event from '@/models/Event';
import EventSettings from '@/models/EventSettings';
import jwt from 'jsonwebtoken';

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
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'arenablaze-secret-key-2025');
        if (!decoded.isAdmin) {
            return res.status(403).json({ message: 'Admin access required' });
        }

        await connectDB();

        // Delete Event
        const deletedEvent = await Event.findOneAndDelete({ id });

        // Delete Settings
        await EventSettings.findOneAndDelete({ eventId: id });

        if (!deletedEvent) {
            // It might be a static event (not in DB)
            return res.status(404).json({ message: 'Event not found in database or is a protected static event' });
        }

        res.status(200).json({ success: true, message: 'Event deleted permanently' });
    } catch (error) {
        console.error('Error deleting event:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
}
