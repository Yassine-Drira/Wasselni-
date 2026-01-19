import express from 'express';
import { verifyToken } from '../middleware/auth.middleware.js';
import {
  createReservation,
  getReservationById,
  getPassengerReservations,
  getDriverPendingRequests,
  acceptReservation,
  rejectReservation,
  cancelReservation,
  deleteReservation
} from '../controllers/reservation_controller.js';

const router = express.Router();

// Apply JWT verification to all routes
router.use(verifyToken);

// POST - Create a new reservation (passenger books)
router.post('/', createReservation);

// GET - Get all reservations for a passenger (MUST be before /:id)
router.get('/passenger/my-bookings', getPassengerReservations);

// GET - Get pending requests for driver (MUST be before /:id)
router.get('/driver/pending-requests', getDriverPendingRequests);

// GET - Get reservation by ID
router.get('/:id', getReservationById);

// PUT - Accept a booking (driver confirms)
router.put('/:id/accept', acceptReservation);

// PUT - Reject a booking (driver declines)
router.put('/:id/reject', rejectReservation);

// PUT - Cancel a booking (passenger cancels)
router.put('/:id/cancel', cancelReservation);

// DELETE - Delete a reservation
router.delete('/:id', deleteReservation);

export default router;