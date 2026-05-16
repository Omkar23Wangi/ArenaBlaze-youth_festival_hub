import mongoose from 'mongoose';

const EventSchema = new mongoose.Schema({
    id: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true,
        enum: ['Cultural', 'Sports', 'Art', 'Literary', 'Video Games']
    },
    participationType: {
        type: String,
        required: true,
        enum: ['Solo', 'Group', 'Both']
    },
    maxParticipants: {
        type: Number,
        required: true
    },
    minParticipants: {
        type: Number,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    history: {
        type: String,
        default: ''
    },
    rules: {
        type: [String],
        default: []
    },
    image: {
        type: String,
        default: ''
    },
    requiredFields: {
        type: [String],
        default: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Avoid model recompilation error
export default mongoose.models.Event || mongoose.model('Event', EventSchema);
