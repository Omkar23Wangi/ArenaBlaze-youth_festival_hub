
import mongoose from 'mongoose';

const ParticipantSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Participant name is required']
  },
  age: {
    type: Number,
    required: [true, 'Participant age is required'],
    min: [5, 'Age must be at least 5'],
    max: [100, 'Age must be less than 100']
  },
  phoneNumber: {
    type: String,
    required: [true, 'Phone number is required']
  },
  weight: {
    type: Number,
    min: [0, 'Weight must be positive']
  },
  height: {
    type: Number,
    min: [0, 'Height must be positive']
  },
  gender: {
    type: String,
    enum: {
      values: ['Male', 'Female', 'Other', ''],
      message: '{VALUE} is not a valid gender'
    }
  },
  rollNumber: {
    type: String
  },
  department: {
    type: String
  },
  idProof: {
    type: String,
    required: [true, 'ID Proof is required']
  }
}, { _id: false });

const EventRegistrationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  userName: {
    type: String,
    required: true
  },
  eventName: {
    type: String,
    required: true
  },
  eventType: {
    type: String,
    required: true
  },
  participationType: {
    type: String,
    enum: ['Solo', 'Group'],
    required: true
  },
  participants: [ParticipantSchema],
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Scheduled', 'Cancelled', 'Completed', 'Promoted', 'Reported', '1st Winner', '2nd Winner', '3rd Winner', 'Runner Up', 'Deleted'],
    default: 'Pending'
  },
  scheduledDate: {
    type: Date
  },
  reportingTime: {
    type: String
  },
  scheduledTime: {
    type: String
  },
  venue: {
    type: String
  },
  paymentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment'
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Completed', 'Free', 'Failed'],
    default: 'Pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { strict: false });

export default mongoose.models.EventRegistration || mongoose.model('EventRegistration', EventRegistrationSchema);
