import connectDB from '@/lib/mongodb';
import EventSettings from '@/models/EventSettings';

export default async function handler(req, res) {
    const { eventId } = req.query;

    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        await connectDB();

        const settings = await EventSettings.findOne({ eventId });

        if (!settings) {
            return res.status(200).json({
                success: true,
                settings: {
                    eventId,
                    isActive: false, // Default is false since admin needs to explicitly approve and set date
                    eventDate: null,
                    lastDateForRegistration: null,
                    place: '',
                    registrationFee: '',
                    winningPrizes: []
                }
            });
        }

        res.status(200).json({ success: true, settings });
    } catch (error) {

        res.status(500).json({ message: 'Server error' });
    }
}
