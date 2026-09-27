import { db } from '@/configs/db';
import { events } from '@/configs/schema';
import { desc } from 'drizzle-orm';

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        const eventsList = await db.select().from(events).orderBy(desc(events.createdAt));
        res.status(200).json({ success: true, events: eventsList });
    } catch (error) {
        console.error('Error fetching dynamic events:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
}
