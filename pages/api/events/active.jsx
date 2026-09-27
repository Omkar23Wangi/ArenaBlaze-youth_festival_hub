import { db } from '@/configs/db';
import { eventSettings, events } from '@/configs/schema';
import { eq, and, or, gte, isNull } from 'drizzle-orm';

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        const currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);
        const activeList = await db.select({
            id: events.id,
            name: events.name,
            category: events.category,
            participationType: events.participationType,
            maxParticipants: events.maxParticipants,
            minParticipants: events.minParticipants,
            description: events.description,
            history: events.history,
            rules: events.rules,
            image: events.image,
            requiredFields: events.requiredFields,
            settings: eventSettings
        })
            .from(eventSettings)
            .innerJoin(events, eq(eventSettings.eventId, events.id))
            .where(
                and(
                    eq(eventSettings.isActive, true),
                    or(
                        gte(eventSettings.lastDateForRegistration, currentDate),
                        isNull(eventSettings.lastDateForRegistration)
                    )
                )
            );

        res.status(200).json({ success: true, activeEvents: activeList });
    } catch (error) {
        console.error('Error fetching active events:', error);
        res.status(500).json({ message: 'Server error' });
    }
}
