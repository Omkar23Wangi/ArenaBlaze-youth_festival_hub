import { db } from '@/configs/db';
import { eventSettings } from '@/configs/schema';
import { eq } from 'drizzle-orm';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ success: false, message: 'Method not allowed' });
    }

    try {
        const { eventId, eventDate, place } = req.body;

        if (!eventId || !eventDate || !place) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }
        const [setting] = await db.select().from(eventSettings).where(eq(eventSettings.eventId, eventId)).limit(1);

        let finalSetting;
        if (setting) {
            const [updated] = await db.update(eventSettings).set({
                isActive: true,
                eventDate: new Date(eventDate),
                place
            }).where(eq(eventSettings.eventId, eventId)).returning();
            finalSetting = updated;
        } else {
            const [created] = await db.insert(eventSettings).values({
                eventId,
                isActive: true,
                eventDate: new Date(eventDate),
                place,
                winningPrizes: []
            }).returning();
            finalSetting = created;
        }

        res.status(200).json({ success: true, message: `Event enabled for ${place}`, setting: finalSetting });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
}
