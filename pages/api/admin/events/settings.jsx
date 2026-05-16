import connectDB from '@/lib/mongodb';
import EventSettings from '@/models/EventSettings';
import jwt from 'jsonwebtoken';

export default async function handler(req, res) {
    await connectDB();
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'arenablaze-secret-key-2025');
        if (!decoded.isAdmin) {
            return res.status(403).json({ message: 'Admin access required' });
        }
    } catch (err) {
        return res.status(401).json({ message: 'Invalid token' });
    }

    if (req.method === 'GET') {
        try {
            const settings = await EventSettings.find({});
            return res.status(200).json({ success: true, settings });
        } catch (error) {

            return res.status(500).json({ message: 'Server error' });
        }
    }

    if (req.method === 'PUT') {
        const { eventId, isActive, eventDate, lastDateForRegistration, place, registrationFee, allowedParticipationType, soloFee, groupFee, winningPrizes } = req.body;
        if (!eventId) {
            return res.status(400).json({ message: 'eventId is required' });
        }

        try {
            const updated = await EventSettings.findOneAndUpdate(
                { eventId },
                { isActive, eventDate, lastDateForRegistration, place, registrationFee, allowedParticipationType, soloFee, groupFee, winningPrizes },
                { new: true, upsert: true }
            );

            return res.status(200).json({ success: true, settings: updated });
        } catch (error) {

            return res.status(500).json({ message: 'Server error' });
        }
    }

    return res.status(405).json({ message: 'Method not allowed' });
}
