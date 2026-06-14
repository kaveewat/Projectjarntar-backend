const mongoose = require('mongoose');

const alumniSchema = new mongoose.Schema({
  alumni_id: {
    type: String,
    required: true,
    unique: true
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
  graduation_year: {
    type: Number,
    required: true
  },
  workplace: {
    type: String,
    trim: true
  },
  position: {
    type: String,
    trim: true
  },
  contact_info: {
    email: String,
    phone: {
      type: String,
      match: [/^0\d{9}$/, 'Phone number must be 10 digits starting with 0']
    },
    social_media: {
      linkedin: String,
      facebook: String,
      twitter: String
    }
  },
  portfolio: {
    type: String,
    trim: true
  },
  photo_url: {
    type: String
  },
  employment_status: {
    type: String,
    enum: ['employed', 'seeking', 'studying', 'entrepreneur', 'other'],
    default: 'employed'
  },
  interested_job_types: [String],
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Index for faster searches
alumniSchema.index({ alumni_id: 1 });
alumniSchema.index({ graduation_year: 1 });
alumniSchema.index({ faculty: 1, department: 1 });

module.exports = mongoose.model('Alumni', alumniSchema);
