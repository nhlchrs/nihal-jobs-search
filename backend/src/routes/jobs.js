import express from 'express';
import {
  searchJobs,
  getJobs,
  getJobById,
  toggleFavorite,
  markAsApplied,
  getStats,
  exportJobs
} from '../controllers/jobController.js';

const router = express.Router();

// Job search and retrieval
router.post('/search', searchJobs);
router.get('/', getJobs);
router.get('/stats', getStats);
router.get('/:id', getJobById);

// Job actions
router.put('/:id/favorite', toggleFavorite);
router.put('/:id/apply', markAsApplied);

// Export
router.post('/export', exportJobs);

export default router;
