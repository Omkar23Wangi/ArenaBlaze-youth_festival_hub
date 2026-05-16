import mongoose from 'mongoose';

const EventRequestSchema = new mongoose.Schema({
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
    eventDate: {
        type: Date,
        required: true
    },
    place: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});
EventRequestSchema.index({ userId: 1, eventId: 1, place: 1 }, { unique: true });

if (mongoose.models.EventRequest) {
    delete mongoose.models.EventRequest;
}

export default mongoose.model('EventRequest', EventRequestSchema);
