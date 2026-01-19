import express from 'express';
import { verifyToken } from '../middleware/auth.middleware.js';
import { createRide, getAllRides, getMyRides, getRideById, cancelRide, updateRide } from '../controllers/ride_controller.js';

const router = express.Router();

// Apply JWT verification to all routes
router.use(verifyToken);

// GET all rides
router.get('/', getAllRides);

// Driver rides
router.get('/my', getMyRides);

// GET single ride by ID (must be after /my to avoid conflict)
router.get('/:id', getRideById);

router.put('/:id', updateRide);
router.delete('/:id', cancelRide);

// POST a ride (use controller instead of inline logic)
router.post('/', createRide);

export default router;
