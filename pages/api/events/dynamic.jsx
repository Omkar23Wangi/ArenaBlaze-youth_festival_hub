import connectDB from '@/lib/mongodb';
import Event from '@/models/Event';

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        await connectDB();
        const events = await Event.find({}).sort({ createdAt: -1 });
        res.status(200).json({ success: true, events });
    } catch (error) {
        console.error('Error fetching dynamic events:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
}
