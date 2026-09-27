import { db } from '@/configs/db';
import { eventSettings } from '@/configs/schema';
import jwt from 'jsonwebtoken';
import { eq } from 'drizzle-orm';

export default async function handler(req, res) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-in-production');
        if (!decoded.isAdmin) {
            return res.status(403).json({ message: 'Admin access required' });
        }
    } catch (err) {
        return res.status(401).json({ message: 'Invalid token' });
    }

    if (req.method === 'GET') {
        try {
            const settingsList = await db.select().from(eventSettings);
            return res.status(200).json({ success: true, settings: settingsList });
        } catch (error) {
            return res.status(500).json({ message: 'Server error' });
        }
    }

    if (req.method === 'PUT') {
        const { eventId, isActive, eventDate, lastDateForRegistration, place, registrationFee, allowedParticipationType, soloFee, groupFee, winningPrizes, availableSeats } = req.body;
        if (!eventId) {
            return res.status(400).json({ message: 'eventId is required' });
        }

        try {
            const parsedSeats = (availableSeats !== undefined && availableSeats !== null && availableSeats !== '') ? parseInt(availableSeats) : null;
            const [existing] = await db.select().from(eventSettings).where(eq(eventSettings.eventId, eventId)).limit(1);
            const values = {
                isActive: isActive ?? false,
                eventDate: eventDate ? new Date(eventDate) : null,
                lastDateForRegistration: lastDateForRegistration ? new Date(lastDateForRegistration) : null,
                place: place || '',
                registrationFee: registrationFee || '',
                allowedParticipationType: allowedParticipationType || 'Both',
                soloFee: soloFee || '',
                groupFee: groupFee || '',
                winningPrizes: winningPrizes || [],
                availableSeats: parsedSeats,
                totalSeats: parsedSeats,
                updatedAt: new Date()
            };

            let updated;
            if (existing) {
                const [result] = await db.update(eventSettings).set(values).where(eq(eventSettings.eventId, eventId)).returning();
                updated = result;
            } else {
                const [result] = await db.insert(eventSettings).values({ eventId, ...values }).returning();
                updated = result;
            }

            return res.status(200).json({ success: true, settings: updated });
        } catch (error) {
            console.error('Error updating event settings:', error);
            return res.status(500).json({ message: 'Server error', detail: process.env.NODE_ENV !== 'production' ? error.message : undefined });
        }
    }

    return res.status(405).json({ message: 'Method not allowed' });
}
