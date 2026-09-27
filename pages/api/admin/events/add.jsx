import { db } from '@/configs/db';
import { events, eventSettings } from '@/configs/schema';
import { eq } from 'drizzle-orm';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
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
            requiredFields,
            availableSeats
        } = req.body;

        if (!name || !category || !participationType || !description) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        let id = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        if (!id) {
            id = `event-${Date.now()}`;
        }

        // Check if event with this ID already exists
        const [existing] = await db.select().from(events).where(eq(events.id, id)).limit(1);
        if (existing) {
            id = `${id}-${Math.floor(1000 + Math.random() * 9000)}`;
        }

        const [newEvent] = await db.insert(events).values({
            id,
            name: name.trim(),
            category: category || 'Cultural',
            participationType: participationType || 'Both',
            maxParticipants: parseInt(maxParticipants) || 1,
            minParticipants: parseInt(minParticipants) || 1,
            description: description.trim(),
            history: history ? history.trim() : '',
            rules: Array.isArray(rules) ? rules.filter(r => typeof r === 'string' && r.trim() !== '') : [],
            image: image || '',
            requiredFields: Array.isArray(requiredFields) ? requiredFields : ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
        }).returning();

        const parsedSeats = (availableSeats !== undefined && availableSeats !== null && availableSeats !== '') ? parseInt(availableSeats) : null;

        // Create associated event settings record
        const [existingSetting] = await db.select().from(eventSettings).where(eq(eventSettings.eventId, id)).limit(1);
        if (!existingSetting) {
            await db.insert(eventSettings).values({
                eventId: id,
                isActive: false,
                allowedParticipationType: participationType || 'Both',
                winningPrizes: [],
                availableSeats: parsedSeats,
                totalSeats: parsedSeats
            });
        }

        return res.status(201).json({ success: true, message: 'Event created successfully', event: newEvent });
    } catch (error) {
        console.error('Error adding event:', error);
        if (error.code === '23505') {
            return res.status(400).json({ message: 'An event with this name already exists' });
        }
        return res.status(500).json({ message: 'Error creating event', error: error.message });
    }
}
