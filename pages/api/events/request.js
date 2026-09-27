import { db } from '@/configs/db';
import { eventRequests, users } from '@/configs/schema';
import { eq, and } from 'drizzle-orm';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ success: false, message: 'Method not allowed' });
    }

    try {
        const { userId, eventId, eventName, eventDate, place } = req.body;

        if (!userId || !eventId || !eventName || !eventDate || !place) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }
        const todayStr = new Date().toISOString().split('T')[0];
        if (eventDate < todayStr) {
            return res.status(400).json({ success: false, message: 'Please select a future date for the event.' });
        }
        let userName = req.body.userName;
        if (!userName) {
            const [user] = await db.select().from(users).where(eq(users.id, Number(userId))).limit(1);
            if (!user) {
                return res.status(404).json({ success: false, message: 'User not found' });
            }
            userName = user.name;
        }
        const [existingRequest] = await db.select().from(eventRequests).where(
            and(
                eq(eventRequests.userId, Number(userId)),
                eq(eventRequests.eventId, eventId),
                eq(eventRequests.place, place)
            )
        ).limit(1);

        if (existingRequest) {
            return res.status(400).json({ success: false, message: 'You have already requested this event for this location' });
        }

        const [newRequest] = await db.insert(eventRequests).values({
            userId: Number(userId),
            userName,
            eventId,
            eventName,
            eventDate: new Date(eventDate),
            place
        }).returning();

        res.status(201).json({ success: true, message: 'Request submitted successfully', request: newRequest });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
}
