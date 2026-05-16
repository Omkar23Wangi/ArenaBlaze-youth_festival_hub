import connectDB from '@/lib/mongodb';
import Razorpay from 'razorpay';
import EventSettings from '@/models/EventSettings';

export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });

    try {
        await connectDB();
        const { eventId, participationType } = req.body;

        const settings = await EventSettings.findOne({ eventId });
        let fee = 0;

        if (settings) {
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
            amount: fee * 100, // amount in smallest currency unit
            currency: "INR",
            receipt: `rcpt_${Date.now()}`
        };

        const order = await razorpay.orders.create(options);
        return res.status(200).json({ success: true, order, fee });
    } catch (error) {

        return res.status(500).json({ message: 'Error creating payment order' });
    }
}
