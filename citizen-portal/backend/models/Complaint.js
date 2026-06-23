const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Complaint title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: [
        'Road & Pavement',
        'Street Lighting',
        'Sanitation & Waste',
        'Utilities & Water',
        'Public Parks',
        'Noise & Safety'
      ],
      message: 'Invalid department category'
    }
  },
  location: {
    type: String,
    required: [true, 'Location address is required'],
    trim: true
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Resolved'],
    default: 'Pending'
  },
  citizenId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null // null indicates anonymous / guest complaint
  },
  notes: {
    type: String,
    default: 'Awaiting dispatch review.'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for faster queries
complaintSchema.index({ citizenId: 1 });
complaintSchema.index({ status: 1 });

module.exports = mongoose.model('Complaint', complaintSchema);
