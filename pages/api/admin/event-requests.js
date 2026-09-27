import { db } from '@/configs/db';
import { eventRequests } from '@/configs/schema';
import { gte, desc } from 'drizzle-orm';

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ success: false, message: 'Method not allowed' });
    }

    try {
        const todayStr = new Date().toISOString().split('T')[0];
        const today = new Date(todayStr);
        const requests = await db.select().from(eventRequests)
            .where(gte(eventRequests.eventDate, today))
            .orderBy(desc(eventRequests.createdAt));

        res.status(200).json({ success: true, requests });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
}
