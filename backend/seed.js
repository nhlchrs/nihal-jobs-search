import mongoose from 'mongoose';
import Job from './src/models/Job.js';
import dotenv from 'dotenv';

dotenv.config();

const sampleJobs = [
  {
    title: 'Senior Full Stack Developer (MERN)',
    company: 'Google',
    location: {
      country: 'USA',
      city: 'Mountain View',
      state: 'CA',
      isRemote: false
    },
    description: 'We are seeking an experienced Full Stack Developer to join our team. You will work on cutting-edge web applications using the MERN stack. This position offers visa sponsorship for qualified candidates.',
    requirements: [
      '6+ years of professional software development experience',
      'Strong proficiency in JavaScript/TypeScript',
      'Expert-level knowledge of React and Node.js',
      'Experience with MongoDB or similar NoSQL databases',
      'Excellent problem-solving and communication skills'
    ],
    responsibilities: [
      'Design and develop scalable web applications',
      'Collaborate with cross-functional teams',
      'Write clean, maintainable code',
      'Mentor junior developers'
    ],
    techStack: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Express', 'MongoDB', 'AWS'],
    visaSponsorship: {
      available: true,
      visaTypes: ['H1B', 'L1'],
      note: 'We sponsor H1B and L1 visas for qualified candidates'
    },
    salary: {
      min: 150000,
      max: 220000,
      currency: 'USD',
      period: 'yearly'
    },
    employmentType: 'full-time',
    experienceLevel: 'senior',
    benefits: ['Health Insurance', '401k', 'Stock Options', 'Relocation Assistance'],
    applicationUrl: 'https://careers.google.com/jobs/apply/123456',
    companyUrl: 'https://google.com',
    source: 'custom',
    sourceId: 'google-001',
    postedDate: new Date('2026-03-20'),
    matchScore: 95
  },
  {
    title: 'Backend Developer - Node.js',
    company: 'Microsoft',
    location: {
      country: 'USA',
      city: 'Seattle',
      state: 'WA',
      isRemote: true
    },
    description: 'Join our cloud infrastructure team to build scalable backend services using Node.js and modern technologies. Remote work available. Visa sponsorship offered.',
    requirements: [
      '5+ years backend development experience',
      'Proficiency in Node.js and Express',
      'Experience with microservices architecture',
      'Knowledge of cloud platforms (Azure preferred)'
    ],
    techStack: ['Node.js', 'Express', 'TypeScript', 'Azure', 'Docker', 'Kubernetes'],
    visaSponsorship: {
      available: true,
      visaTypes: ['H1B'],
      note: 'H1B sponsorship available'
    },
    salary: {
      min: 130000,
      max: 190000,
      currency: 'USD',
      period: 'yearly'
    },
    employmentType: 'full-time',
    experienceLevel: 'mid',
    applicationUrl: 'https://careers.microsoft.com/apply',
    source: 'custom',
    postedDate: new Date('2026-03-19'),
    matchScore: 88
  },
  {
    title: 'React Frontend Engineer',
    company: 'Meta',
    location: {
      country: 'USA',
      city: 'Menlo Park',
      state: 'CA',
      isRemote: false
    },
    description: 'Build next-generation user interfaces for billions of users. Work with React, GraphQL, and cutting-edge frontend technologies.',
    requirements: [
      '4+ years frontend development experience',
      'Expert knowledge of React and modern JavaScript',
      'Experience with state management (Redux, MobX)',
      'Strong CSS and responsive design skills'
    ],
    techStack: ['React', 'JavaScript', 'TypeScript', 'GraphQL', 'Redux', 'CSS'],
    visaSponsorship: {
      available: true,
      visaTypes: ['H1B', 'O1'],
      note: 'We sponsor visas including H1B and O1'
    },
    salary: {
      min: 140000,
      max: 200000,
      currency: 'USD',
      period: 'yearly'
    },
    employmentType: 'full-time',
    experienceLevel: 'mid',
    applicationUrl: 'https://www.metacareers.com/jobs',
    source: 'custom',
    postedDate: new Date('2026-03-21'),
    matchScore: 82
  },
  {
    title: 'Full Stack JavaScript Developer',
    company: 'Amazon',
    location: {
      country: 'Canada',
      city: 'Toronto',
      state: 'ON',
      isRemote: false
    },
    description: 'Join our e-commerce team to build scalable web applications. Experience with MERN stack required. We offer comprehensive relocation and visa support.',
    requirements: [
      '6+ years full stack development',
      'MERN stack expertise',
      'Experience with AWS services',
      'Agile/Scrum methodology experience'
    ],
    techStack: ['JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'AWS'],
    visaSponsorship: {
      available: true,
      visaTypes: ['Work Permit'],
      note: 'Canadian work permit sponsorship available'
    },
    salary: {
      min: 120000,
      max: 170000,
      currency: 'CAD',
      period: 'yearly'
    },
    employmentType: 'full-time',
    experienceLevel: 'senior',
    applicationUrl: 'https://www.amazon.jobs',
    source: 'custom',
    postedDate: new Date('2026-03-18'),
    matchScore: 90
  },
  {
    title: 'Software Engineer - MERN Stack',
    company: 'Shopify',
    location: {
      country: 'Canada',
      city: 'Ottawa',
      state: 'ON',
      isRemote: true
    },
    description: 'Build the platform that powers millions of merchants worldwide. Remote-first company with visa sponsorship.',
    requirements: [
      '5+ years software development',
      'Strong MERN stack skills',
      'E-commerce experience preferred',
      'Excellent communication skills'
    ],
    techStack: ['React', 'Node.js', 'MongoDB', 'GraphQL', 'TypeScript'],
    visaSponsorship: {
      available: true,
      visaTypes: ['Work Permit'],
      note: 'Work permit sponsorship and relocation support'
    },
    salary: {
      min: 110000,
      max: 160000,
      currency: 'CAD',
      period: 'yearly'
    },
    employmentType: 'full-time',
    experienceLevel: 'mid',
    applicationUrl: 'https://www.shopify.com/careers',
    source: 'custom',
    postedDate: new Date('2026-03-22'),
    matchScore: 87
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/jobsearch');
    console.log('Connected to MongoDB');

    // Clear existing jobs
    await Job.deleteMany({});
    console.log('Cleared existing jobs');

    // Insert sample jobs
    const insertedJobs = await Job.insertMany(sampleJobs);
    console.log(`✓ Inserted ${insertedJobs.length} sample jobs`);

    // Display summary
    console.log('\nSample Jobs Summary:');
    insertedJobs.forEach((job, index) => {
      console.log(`${index + 1}. ${job.title} at ${job.company} (${job.location.country})`);
    });

    console.log('\n✓ Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
