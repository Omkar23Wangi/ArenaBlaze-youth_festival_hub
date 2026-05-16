import connectDB from '@/lib/mongodb';
import Event from '@/models/Event';
import EventSettings from '@/models/EventSettings';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        await connectDB();

        const {
            name,
            category,
            participationType,
            maxParticipants,
            minParticipants,
            description,
            history,
            rules,
            image,
            requiredFields
        } = req.body;

        if (!name || !category || !participationType || !description) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        // Generate ID from name
        const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

        const newEvent = new Event({
            id,
            name,
            category,
            participationType,
            maxParticipants: parseInt(maxParticipants) || 1,
            minParticipants: parseInt(minParticipants) || 1,
            description,
            history,
            rules: Array.isArray(rules) ? rules : [],
            image,
            requiredFields: Array.isArray(requiredFields) ? requiredFields : ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
        });

        await newEvent.save();

        // Create default settings for the new event
        const defaultSettings = new EventSettings({
            eventId: id,
            isActive: false,
            allowedParticipationType: participationType || 'Both',
            winningPrizes: []
        });

        await defaultSettings.save();

        res.status(201).json({ message: 'Event created successfully', event: newEvent });
    } catch (error) {
        console.error('Error adding event:', error);
        if (error.code === 11000) {
            return res.status(400).json({ message: 'An event with this name already exists' });
        }
        res.status(500).json({ message: 'Error creating event', error: error.message });
    }
}
