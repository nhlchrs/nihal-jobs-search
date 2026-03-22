import mongoose from 'mongoose';
import Job from '../models/Job.js';
import dotenv from 'dotenv';
import logger from '../utils/logger.js';

dotenv.config();

/**
 * Clear old jobs from database to get fresh results
 * Run this script to remove duplicate or stale jobs
 */
async function clearOldJobs() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/job-search-agent');
    logger.info('Connected to MongoDB');

    // Option 1: Delete all jobs (fresh start)
    const deleteAll = process.argv.includes('--all');
    
    if (deleteAll) {
      const result = await Job.deleteMany({});
      logger.info(`Deleted all ${result.deletedCount} jobs from database`);
    } else {
      // Option 2: Delete jobs older than 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      const result = await Job.deleteMany({
        createdAt: { $lt: sevenDaysAgo }
      });
      
      logger.info(`Deleted ${result.deletedCount} jobs older than 7 days`);
    }

    // Show remaining jobs count
    const remaining = await Job.countDocuments();
    logger.info(`Remaining jobs in database: ${remaining}`);

    // Show jobs by source
    const sources = await Job.aggregate([
      {
        $group: {
          _id: '$source',
          count: { $sum: 1 }
        }
      }
    ]);

    logger.info('Jobs by source:', sources);

  } catch (error) {
    logger.error('Error clearing jobs:', error);
  } finally {
    await mongoose.disconnect();
    logger.info('Disconnected from MongoDB');
    process.exit(0);
  }
}

clearOldJobs();
