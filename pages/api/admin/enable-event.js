import connectDB from '@/lib/mongodb.jsx';
import EventSettings from '@/models/EventSettings';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ success: false, message: 'Method not allowed' });
    }

    try {
        await connectDB();
        const { eventId, eventDate, place } = req.body;

        if (!eventId || !eventDate || !place) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }
        let setting = await EventSettings.findOne({ eventId });

        if (setting) {
            setting.isActive = true;
            setting.eventDate = new Date(eventDate);
            setting.place = place;
            await setting.save();
        } else {
            setting = new EventSettings({
                eventId,
                isActive: true,
                eventDate: new Date(eventDate),
                place
            });
            await setting.save();
        }

        res.status(200).json({ success: true, message: `Event enabled for ${place}`, setting });
    } catch (error) {

        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
}
