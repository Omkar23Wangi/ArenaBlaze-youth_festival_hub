import connectDB from '@/lib/mongodb.jsx';
import EventRequest from '@/models/EventRequest';

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ success: false, message: 'Method not allowed' });
    }

    try {
        await connectDB();
        
        const todayStr = new Date().toISOString().split('T')[0];
        const today = new Date(todayStr);
        const stats = await EventRequest.aggregate([
            {
                $match: {
                    eventDate: { $gte: today }
                }
            },
            {
                $group: {
                    _id: { eventId: "$eventId", place: "$place" },
                    count: { $sum: 1 },
                    eventName: { $first: "$eventName" },
                    latestDate: { $max: "$createdAt" },
                    eventDate: { $min: "$eventDate" }
                }
            }
        ]);
        const totalRequestsPerEvent = await EventRequest.aggregate([
            {
                $match: {
                    eventDate: { $gte: today }
                }
            },
            {
                $group: {
                    _id: "$eventId",
                    total: { $sum: 1 }
                }
            }
        ]);

        const totalMap = {};
        totalRequestsPerEvent.forEach(item => {
            totalMap[item._id] = item.total;
        });

        const formattedStats = stats.map(stat => ({
            eventId: stat._id.eventId,
            place: stat._id.place,
            count: stat.count,
            eventName: stat.eventName,
            latestDate: stat.latestDate,
            eventDate: stat.eventDate,
            percentage: totalMap[stat._id.eventId] ? ((stat.count / totalMap[stat._id.eventId]) * 100).toFixed(1) : 0
        }));

        res.status(200).json({ success: true, stats: formattedStats });
    } catch (error) {

        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
}
