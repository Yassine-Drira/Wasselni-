import express from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import { getBookingProgress } from '../services/bookingAutomation.js';

const router = express.Router();

/**
 * Get detailed booking progress/status
 * GET /api/bookings/progress/:reservation_id
 */
router.get('/progress/:reservation_id', requireAuth, async (req, res) => {
  try {
    const { reservation_id } = req.params;
    const progress = await getBookingProgress(reservation_id);
    
    if (!progress) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    res.json(progress);
  } catch (err) {
    console.error('Error fetching booking progress:', err);
    res.status(500).json({ error: 'Failed to fetch booking progress' });
  }
});

export default router;
