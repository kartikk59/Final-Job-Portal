import express from 'express';
import {
  createBooking,
  getMyBookings,
  cancelBooking,
  completeBooking,
  rescheduleBooking,
} from '../controllers/bookingController.js';
import { authenticateUser, requireCandidate } from '../middleware/auth.js';

const router = express.Router();
router.post('/', authenticateUser, requireCandidate, createBooking);
router.get('/my', authenticateUser, getMyBookings);
router.patch('/:id/cancel', authenticateUser, cancelBooking);
router.patch('/:id/complete', authenticateUser, completeBooking);
router.patch('/:id/reschedule', authenticateUser, rescheduleBooking);

export default router;
