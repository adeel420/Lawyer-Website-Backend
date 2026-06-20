import mongoose from 'mongoose';

const consultationSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true,
  },
  subcategory: {
    type: String,
    required: [true, 'Subcategory is required'],
    trim: true,
  },
  preferredDate: {
    type: String,
    required: [true, 'Preferred date is required'],
  },
  caseDetails: {
    type: String,
    trim: true,
    default: '',
  },
  status: {
    type: String,
    enum: ['unread', 'read'],
    default: 'unread',
  },
}, {
  timestamps: true,
});

export default mongoose.model('Consultation', consultationSchema);
