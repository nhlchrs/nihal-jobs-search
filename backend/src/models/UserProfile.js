import mongoose from 'mongoose';

const userProfileSchema = new mongoose.Schema({
  name: String,
  email: String,
  preferences: {
    jobTitles: [String],
    techStack: [String],
    preferredCountries: [String],
    preferRemote: { type: Boolean, default: true },
    experienceLevel: {
      type: String,
      enum: ['entry', 'mid', 'senior', 'lead', 'principal'],
      default: 'mid'
    },
    expectedSalary: Number,
    employmentTypes: [String]
  },
  experience: {
    years: { type: Number, default: 6 },
    positions: [{
      title: String,
      company: String,
      duration: String,
      technologies: [String]
    }]
  },
  savedJobs: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job'
  }],
  appliedJobs: [{
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job'
    },
    appliedDate: Date,
    status: String,
    notes: String
  }]
}, {
  timestamps: true
});

const UserProfile = mongoose.model('UserProfile', userProfileSchema);

export default UserProfile;
