import express from 'express';
import {
  getExperts,
  getExpertById,
  getExpertAvailability,
  applyAsMentor,
} from '../controllers/expertController.js';
import { optionalAuth } from '../middleware/auth.js';
import { upload } from '../../src/middleware/uploadMiddleware.js';

const router = express.Router();

/**
 * @route   POST /api/experts/apply
 * @desc    Submit Become a Mentor application with resume upload
 */
router.post('/apply', optionalAuth, upload.single('resume'), applyAsMentor);

/**
 * @route   GET /api/experts
 * @desc    Get all active experts with search and filters
 */
router.get('/', getExperts);

/**
 * @route   GET /api/experts/:id
 * @desc    Get single expert details by ID
 */
router.get('/:id', getExpertById);

/**
 * @route   GET /api/experts/:id/availability
 * @desc    Get available booking dates and times for an expert
 */
router.get('/:id/availability', getExpertAvailability);

export default router;
