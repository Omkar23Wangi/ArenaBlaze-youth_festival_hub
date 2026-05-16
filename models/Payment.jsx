import mongoose from 'mongoose';

const PaymentSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    userName: {
        type: String,
        required: true
    },
    eventId: {
        type: String,
        required: true
    },
    eventName: {
        type: String,
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    currency: {
        type: String,
        default: 'INR'
    },
    razorpayOrderId: {
        type: String,
        required: true
    },
    razorpayPaymentId: {
        type: String
    },
    razorpaySignature: {
        type: String
    },
    method: {
        type: String
    },
    bank: {
        type: String
    },
    status: {
        type: String,
        enum: ['Created', 'Authorized', 'Captured', 'Failed'],
        default: 'Created'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.models.Payment || mongoose.model('Payment', PaymentSchema);
