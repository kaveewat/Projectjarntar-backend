const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  student_id: {
    type: String,
    required: true,
    unique: true,
    match: [/^\d{8}$/, 'Student ID must be exactly 8 digits']
  },
  first_name: {
    type: String,
    required: true,
    trim: true
  },
  last_name: {
    type: String,
    required: true,
    trim: true
  },
  faculty: {
    type: String,
    required: true
  },
  department: {
    type: String,
    required: true
  },
  year: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: [/@university\.ac\.th$/, 'Email must be university email (@university.ac.th)']
  },
  phone: {
    type: String,
    match: [/^0\d{9}$/, 'Phone number must be 10 digits starting with 0']
  },
  status: {
    type: String,
    enum: ['Active', 'Graduated', 'Suspended'],
    default: 'Active'
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Index for faster searches
studentSchema.index({ student_id: 1 });
studentSchema.index({ faculty: 1, department: 1 });
studentSchema.index({ status: 1 });

module.exports = mongoose.model('Student', studentSchema);
