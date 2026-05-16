import mongoose from 'mongoose';

const AdminSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});
if (mongoose.models.Admin) {
    delete mongoose.models.Admin;
}

export default mongoose.model('Admin', AdminSchema);
