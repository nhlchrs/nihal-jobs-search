import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  company: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  location: {
    country: { type: String, required: true },
    city: String,
    state: String,
    isRemote: { type: Boolean, default: false }
  },
  description: {
    type: String,
    required: true
  },
  requirements: [String],
  responsibilities: [String],
  techStack: [String],
  visaSponsorship: {
    available: { type: Boolean, required: true, index: true },
    visaTypes: [String], // H1B, L1, O1, etc.
    note: String
  },
  salary: {
    min: Number,
    max: Number,
    currency: { type: String, default: 'USD' },
    period: { type: String, enum: ['yearly', 'monthly', 'hourly'], default: 'yearly' }
  },
  employmentType: {
    type: String,
    enum: ['full-time', 'part-time', 'contract', 'internship'],
    default: 'full-time'
  },
  experienceLevel: {
    type: String,
    enum: ['entry', 'mid', 'senior', 'lead', 'principal'],
    default: 'mid'
  },
  benefits: [String],
  applicationUrl: {
    type: String,
    required: true
  },
  companyUrl: String,
  source: {
    type: String,
    required: true,
    enum: ['linkedin', 'indeed', 'glassdoor', 'remoteok', 'adzuna', 'remotive', 'arbeitnow', 'themuse', 'weworkremotely', 'stackoverflow', 'github', 'angellist', 'custom']
  },
  sourceId: {
    type: String,
    unique: true,
    sparse: true
  },
  postedDate: {
    type: Date,
    default: Date.now
  },
  expiryDate: Date,
  matchScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  isFavorite: {
    type: Boolean,
    default: false
  },
  isApplied: {
    type: Boolean,
    default: false
  },
  applicationDate: Date,
  notes: String,
  status: {
    type: String,
    enum: ['new', 'reviewed', 'applied', 'interviewing', 'offered', 'rejected', 'archived'],
    default: 'new'
  }
}, {
  timestamps: true
});

// Indexes for better query performance
jobSchema.index({ 'location.country': 1, 'visaSponsorship.available': 1 });
jobSchema.index({ techStack: 1 });
jobSchema.index({ postedDate: -1 });
jobSchema.index({ matchScore: -1 });
jobSchema.index({ createdAt: -1 });

// Text search index
jobSchema.index({
  title: 'text',
  description: 'text',
  company: 'text',
  techStack: 'text'
});

// Calculate match score based on user profile
jobSchema.methods.calculateMatchScore = function(userProfile) {
  let score = 0;
  
  // Tech stack match (40 points)
  if (userProfile.techStack && this.techStack) {
    const matchingTech = this.techStack.filter(tech => 
      userProfile.techStack.some(userTech => 
        tech.toLowerCase().includes(userTech.toLowerCase())
      )
    );
    score += (matchingTech.length / this.techStack.length) * 40;
  }
  
  // Experience level match (20 points)
  if (userProfile.experienceLevel === this.experienceLevel) {
    score += 20;
  }
  
  // Visa sponsorship (20 points)
  if (this.visaSponsorship.available) {
    score += 20;
  }
  
  // Remote option (10 points)
  if (this.location.isRemote && userProfile.preferRemote) {
    score += 10;
  }
  
  // Salary range (10 points)
  if (this.salary.min && userProfile.expectedSalary) {
    if (this.salary.min >= userProfile.expectedSalary) {
      score += 10;
    }
  }
  
  this.matchScore = Math.round(score);
  return this.matchScore;
};

const Job = mongoose.model('Job', jobSchema);

export default Job;
