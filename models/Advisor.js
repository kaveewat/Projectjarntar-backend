const mongoose = require('mongoose');

const advisorSchema = new mongoose.Schema({
  advisor_id: {
    type: String,
    required: true,
    unique: true
  },
  name: {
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
  email: {
    type: String,
    required: true,
    lowercase: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    match: [/^0\d{9}$/, 'Phone number must be 10 digits starting with 0']
  },
  specialization: [String],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

advisorSchema.index({ faculty: 1, department: 1 });

module.exports = mongoose.model('Advisor', advisorSchema);
