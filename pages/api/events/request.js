import connectDB from '@/lib/mongodb.jsx';
import EventRequest from '@/models/EventRequest';
import User from '@/models/User';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ success: false, message: 'Method not allowed' });
    }

    try {
        await connectDB();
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
            const user = await User.findById(userId);
            if (!user) {
                return res.status(404).json({ success: false, message: 'User not found' });
            }
            userName = user.name;
        }
        const existingRequest = await EventRequest.findOne({ userId, eventId, place });
        if (existingRequest) {
            return res.status(400).json({ success: false, message: 'You have already requested this event for this location' });
        }

        const newRequest = new EventRequest({
            userId,
            userName,
            eventId,
            eventName,
            eventDate,
            place
        });

        await newRequest.save();

        res.status(201).json({ success: true, message: 'Request submitted successfully', request: newRequest });
    } catch (error) {

        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
}
