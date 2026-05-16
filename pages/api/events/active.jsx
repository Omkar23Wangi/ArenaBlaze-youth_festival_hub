import connectDB from '@/lib/mongodb';
import EventSettings from '@/models/EventSettings';

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        await connectDB();
        const currentDate = new Date();
        const settings = await EventSettings.find({
            isActive: true,
            $or: [
                { lastDateForRegistration: { $gte: currentDate } },
                { lastDateForRegistration: null } // Optional, in case deadline isn't set
            ]
        });

        res.status(200).json({ success: true, activeEvents: settings });
    } catch (error) {

        res.status(500).json({ message: 'Server error' });
    }
}
