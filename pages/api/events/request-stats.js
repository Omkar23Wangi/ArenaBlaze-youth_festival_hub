import { db } from '@/configs/db';
import { eventRequests } from '@/configs/schema';
import { gte, sql } from 'drizzle-orm';

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ success: false, message: 'Method not allowed' });
    }

    try {
        const todayStr = new Date().toISOString().split('T')[0];
        const today = new Date(todayStr);

        const stats = await db.select({
            eventId: eventRequests.eventId,
            place: eventRequests.place,
            count: sql`count(*)`.mapWith(Number),
            eventName: sql`min(${eventRequests.eventName})`,
            latestDate: sql`max(${eventRequests.createdAt})`,
            eventDate: sql`min(${eventRequests.eventDate})`
        })
        .from(eventRequests)
        .where(gte(eventRequests.eventDate, today))
        .groupBy(eventRequests.eventId, eventRequests.place);

        const totalRequestsPerEvent = await db.select({
            eventId: eventRequests.eventId,
            total: sql`count(*)`.mapWith(Number)
        })
        .from(eventRequests)
        .where(gte(eventRequests.eventDate, today))
        .groupBy(eventRequests.eventId);

        const totalMap = {};
        totalRequestsPerEvent.forEach(item => {
            totalMap[item.eventId] = item.total;
        });

        const formattedStats = stats.map(stat => ({
            eventId: stat.eventId,
            place: stat.place,
            count: stat.count,
            eventName: stat.eventName,
            latestDate: stat.latestDate,
            eventDate: stat.eventDate,
            percentage: totalMap[stat.eventId] ? ((stat.count / totalMap[stat.eventId]) * 100).toFixed(1) : 0
        }));

        res.status(200).json({ success: true, stats: formattedStats });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
}
