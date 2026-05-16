import connectDB from '@/lib/mongodb';
import Event from '@/models/Event';

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    const { id } = req.query;

    if (!id) {
        return res.status(400).json({ message: 'Event ID is required' });
    }

    try {
        await connectDB();
        const event = await Event.findOne({ id });

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        res.status(200).json({ success: true, event });
    } catch (error) {
        console.error('Error fetching event details:', error);
        res.status(500).json({ message: 'Server error' });
    }
}
