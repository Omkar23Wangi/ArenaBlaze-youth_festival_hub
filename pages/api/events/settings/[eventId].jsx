import { db } from '@/configs/db';
import { eventSettings } from '@/configs/schema';
import { eq } from 'drizzle-orm';

export default async function handler(req, res) {
    const { eventId } = req.query;

    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        const [settings] = await db.select().from(eventSettings).where(eq(eventSettings.eventId, eventId)).limit(1);

        if (!settings) {
            return res.status(200).json({
                success: true,
                settings: {
                    eventId,
                    isActive: false,
                    eventDate: null,
                    lastDateForRegistration: null,
                    place: '',
                    registrationFee: '',
                    winningPrizes: []
                }
            });
        }

        res.status(200).json({ success: true, settings });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
}
