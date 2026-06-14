const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  project_id: {
    type: String,
    required: true,
    unique: true
  },
  title_th: {
    type: String,
    required: true,
    minlength: 5,
    trim: true
  },
  title_en: {
    type: String,
    required: true,
    minlength: 5,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  advisor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Advisor',
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student'
  }],
  project_type: {
    type: String,
    enum: ['Individual', 'Group'],
    default: 'Group'
  },
  document_url: {
    type: String
  },
  tags: [{
    type: String,
    trim: true
  }],
  status: {
    type: String,
    enum: ['Draft', 'Approved', 'Completed'],
    default: 'Draft'
  },
  has_award: {
    type: Boolean,
    default: false
  },
  award_name: {
    type: String
  },
  faculty: {
    type: String,
    required: true
  },
  department: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

// Validate unique project title per year
projectSchema.index({ title_th: 1, year: 1 }, { unique: true });
projectSchema.index({ year: 1 });
projectSchema.index({ tags: 1 });
projectSchema.index({ status: 1 });

module.exports = mongoose.model('GraduateProject', projectSchema);
