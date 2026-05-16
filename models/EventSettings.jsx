import mongoose from 'mongoose';

const EventSettingsSchema = new mongoose.Schema({
    eventId: {
        type: String,
        required: true,
        unique: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    eventDate: {
        type: Date
    },
    lastDateForRegistration: {
        type: Date
    },
    place: {
        type: String
    },
    registrationFee: {
        type: String
    },
    allowedParticipationType: {
        type: String,
        enum: ['Solo', 'Group', 'Both', ''],
        default: ''
    },
    soloFee: {
        type: String
    },
    groupFee: {
        type: String
    },
    winningPrizes: {
        type: [String],
        default: []
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

EventSettingsSchema.pre('save', function (next) {
    this.updatedAt = new Date();
    next();
});
if (mongoose.models.EventSettings) {
    delete mongoose.models.EventSettings;
}

export default mongoose.model('EventSettings', EventSettingsSchema);
