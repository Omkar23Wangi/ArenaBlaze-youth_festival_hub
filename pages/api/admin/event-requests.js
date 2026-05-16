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
        const requests = await EventRequest.find({ eventDate: { $gte: today } }).sort({ createdAt: -1 });

        res.status(200).json({ success: true, requests });
    } catch (error) {

        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
}
