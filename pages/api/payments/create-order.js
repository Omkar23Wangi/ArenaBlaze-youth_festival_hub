import { db } from '@/configs/db';
import { eventSettings } from '@/configs/schema';
import Razorpay from 'razorpay';
import { eq } from 'drizzle-orm';

export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });

    try {
        const { eventId, participationType } = req.body;

        const [settings] = await db.select().from(eventSettings).where(eq(eventSettings.eventId, eventId)).limit(1);
        let fee = 0;

        if (settings) {
            if (settings.availableSeats !== null && settings.availableSeats !== undefined && Number(settings.availableSeats) <= 0) {
                return res.status(400).json({ success: false, message: 'Registration closed. No available seats left for this event.' });
            }
            if (participationType === 'Solo' && settings.soloFee) {
                fee = parseInt(settings.soloFee.replace(/\D/g, ''));
            } else if (participationType === 'Group' && settings.groupFee) {
                fee = parseInt(settings.groupFee.replace(/\D/g, ''));
            } else if (settings.registrationFee) {
                fee = parseInt(settings.registrationFee.replace(/\D/g, ''));
            }
        }

        if (fee <= 0 || isNaN(fee)) {
            return res.status(200).json({ success: true, isFree: true });
        }

        const razorpay = new Razorpay({
            key_id: process.env.TEST_API_KEY,
            key_secret: process.env.TEST_SECREAT_KEY
        });

        const options = {
            amount: fee * 100, 
            currency: "INR",
            receipt: `rcpt_${Date.now()}`
        };

        const order = await razorpay.orders.create(options);
        return res.status(200).json({ success: true, order, fee });
    } catch (error) {
        console.error('Error creating order:', error);
        return res.status(500).json({ message: 'Error creating payment order' });
    }
}
