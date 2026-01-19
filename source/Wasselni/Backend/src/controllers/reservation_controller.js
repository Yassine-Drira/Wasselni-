import Reservation from '../models/Reservation.js';
import Publication from '../models/Publication.js';
import User from '../models/User.js';
import db from '../db.js';
import {
  createNotification,
  sendBookingRequestEmail,
  sendBookingConfirmedEmail,
  sendBookingRejectedEmail
} from '../services/notificationsService.js';

/**
 * STEP 3: Passenger requests a seat
 * Creates booking with status 'pending'
 * Does NOT decrease seat count yet
 */
export const createReservation = async (req, res) => {
  try {
    const { publication_id, seats = 1 } = req.body;
    const passenger_id = req.user?.id;

    if (!passenger_id) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    if (!publication_id) {
      return res.status(400).json({ error: 'Missing publication_id' });
    }

    console.log(`[STEP 3] Passenger ${passenger_id} requesting ${seats} seat(s) for ride ${publication_id}`);

    // Check if publication exists
    const publication = await Publication.findById(publication_id);
    if (!publication) {
      return res.status(404).json({ error: 'Ride not found' });
    }

    // Check ride state
    const rideState = Publication.getRideState(publication);
    if (rideState !== 'active') {
      return res.status(400).json({ 
        error: `Cannot book this ride. Ride is ${rideState}`,
        ride_state: rideState
      });
    }

    // Check if enough seats will be available
    if (publication.places_available < seats) {
      return res.status(400).json({ 
        error: `Only ${publication.places_available} seat(s) available`,
        available_seats: publication.places_available
      });
    }

    // Check if passenger already has an active booking
    const existingBookings = await Reservation.findByPublicationId(publication_id);
    const hasActiveBooking = existingBookings.some(
      b => b.passenger_id === passenger_id && 
          ['pending', 'accepted', 'awaiting_payment', 'confirmed'].includes(b.status)
    );

    if (hasActiveBooking) {
      return res.status(400).json({ error: 'You already have an active booking for this ride' });
    }

    // Create reservation with status 'pending'
    // IMPORTANT: Seat count does NOT decrease at this stage
    const reservation = await Reservation.create({
      publication_id,
      passenger_id,
      seats
    });

    console.log(`✓ Booking created with ID ${reservation.id}, status: pending`);
    console.log(`✓ Seat count unchanged: ${publication.places_available} still available`);

    // Get driver & passenger info
    const driver = await User.findById(publication.driver_id);
    const passenger = await User.findById(passenger_id);

    // Notify driver immediately
    await createNotification(
      publication.driver_id,
      'booking_request',
      `New booking request from ${passenger.fullname} for ${seats} seat(s) - ${publication.depart} to ${publication.arrivee}`,
      JSON.stringify({
        reservation_id: reservation.id,
        publication_id,
        passenger_id,
        seats,
        action_required: 'review_request'
      })
    );

    console.log(`✓ Driver ${publication.driver_id} notified`);

    // Send email to driver
    try {
      await sendBookingRequestEmail(driver.email, driver.fullname, passenger.fullname, {
        depart: publication.depart,
        arrivee: publication.arrivee,
        date_depart: publication.date_depart,
        time_depart: publication.time_depart,
        seats,
        price_per_passenger: publication.price_per_passenger,
        passenger_phone: passenger.phone
      });
    } catch (emailErr) {
      console.error('Email failed but booking created:', emailErr.message);
    }

    res.status(201).json({
      success: true,
      message: 'Booking request sent successfully',
      reservation: {
        id: reservation.id,
        publication_id,
        passenger_id,
        seats,
        status: 'pending',
        created_at: reservation.created_at
      },
      next_step: {
        action: 'WAIT_FOR_DRIVER',
        description: 'The driver will review your request. You will be notified when they respond.',
        notification_sent: true
      }
    });

  } catch (err) {
    console.error('Error creating reservation:', err);
    res.status(500).json({ error: 'Failed to create booking request' });
  }
};

/**
 * Get passenger's bookings (My Requests - Passenger View)
 */
export const getPassengerReservations = async (req, res) => {
  try {
    const passenger_id = req.user?.id;

    if (!passenger_id) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const reservations = await Reservation.findByPassengerId(passenger_id);
    
    // Enrich with state information
    const enriched = reservations.map(r => ({
      ...r,
      ui_state: getBookingUIState(r.status),
      can_cancel: ['pending', 'accepted', 'awaiting_payment'].includes(r.status),
      requires_payment: r.status === 'accepted' || r.status === 'awaiting_payment'
    }));

    res.json(enriched);
  } catch (err) {
    console.error('Error fetching passenger reservations:', err);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
};

/**
 * Get reservation by ID
 */
export const getReservationById = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user?.id;

    if (!user_id) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const reservation = await Reservation.findById(id);
    
    if (!reservation) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Get publication to verify access
    const publication = await Publication.findById(reservation.publication_id);
    
    // Check if user is either the passenger or the driver
    if (reservation.passenger_id !== user_id && publication.driver_id !== user_id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    res.json({
      ...reservation,
      ui_state: getBookingUIState(reservation.status),
      can_cancel: ['pending', 'accepted', 'awaiting_payment'].includes(reservation.status),
      requires_payment: reservation.status === 'accepted' || reservation.status === 'awaiting_payment'
    });

  } catch (err) {
    console.error('Error fetching reservation:', err);
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
};

/**
 * Get driver's pending requests (My Requests - Driver View)
 */
export const getDriverPendingRequests = async (req, res) => {
  try {
    const driver_id = req.user?.id;

    if (!driver_id) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const requests = await Reservation.findPendingForDriver(driver_id);
    res.json(requests);
  } catch (err) {
    console.error('Error fetching driver requests:', err);
    res.status(500).json({ error: 'Failed to fetch requests' });
  }
};

/**
 * STEP 4: Driver accepts booking request
 * Changes status from 'pending' to 'accepted'
 * Does NOT decrease seat count yet (happens after payment)
 */
export const acceptReservation = async (req, res) => {
  try {
    const { id } = req.params;
    const driver_id = req.user?.id;
    
    if (!driver_id) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    console.log(`[STEP 4] Driver ${driver_id} accepting reservation ${id}`);

    const reservation = await Reservation.findById(id);
    if (!reservation) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Verify driver owns this ride
    const publication = await Publication.findById(reservation.publication_id);
    if (publication.driver_id !== driver_id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // Verify booking is pending (case insensitive)
    const statusLower = reservation.status.toLowerCase();
    if (statusLower !== 'pending') {
      return res.status(400).json({ 
        error: `Cannot accept booking with status: ${reservation.status}`,
        current_status: reservation.status
      });
    }

    // Check if seats still available
    if (publication.places_available < reservation.seats) {
      return res.status(400).json({ 
        error: `Not enough seats available. Only ${publication.places_available} remaining`,
        available_seats: publication.places_available
      });
    }

    // Change status to 'confirmed' directly (payment disabled)
    await Reservation.confirm(id);
    
    // DEDUCT SEATS immediately
    await db.query(
      `UPDATE publications SET places_available = places_available - ?, updated_at = NOW() WHERE id = ?`,
      [reservation.seats, reservation.publication_id]
    );

    console.log(`✓ Booking ${id} status changed: pending → confirmed`);
    console.log(`✓ Seat count DECREASED: ${publication.places_available} → ${publication.places_available - reservation.seats}`);

    // Check if ride is now full
    const newAvailable = publication.places_available - reservation.seats;
    if (newAvailable === 0) {
      await db.query(
        `UPDATE publications SET status = 'full' WHERE id = ?`,
        [reservation.publication_id]
      );
      console.log(`✓ Ride ${reservation.publication_id} is now FULL`);
    }

    const updated = await Reservation.findById(id);

    // Get passenger & driver info
    const passenger = await User.findById(reservation.passenger_id);
    const driver = await User.findById(driver_id);

    if (!passenger) {
      console.error(`Error: Passenger ${reservation.passenger_id} not found`);
      return res.status(404).json({ error: 'Passenger not found' });
    }

    if (!driver) {
      console.error(`Error: Driver ${driver_id} not found`);
      return res.status(404).json({ error: 'Driver not found' });
    }

    // Notify passenger - booking confirmed
    await createNotification(
      reservation.passenger_id,
      'booking_confirmed',
      `Your booking for ${publication.depart} to ${publication.arrivee} has been confirmed by ${driver.fullname}!`,
      JSON.stringify({
        reservation_id: id,
        publication_id: reservation.publication_id,
        status: 'confirmed'
      })
    );

    console.log(`✓ Passenger ${reservation.passenger_id} notified - booking confirmed`);

    // Send email to passenger (non-blocking)
    sendBookingConfirmedEmail(passenger.email, passenger.fullname, driver.fullname, {
      depart: publication.depart,
      arrivee: publication.arrivee,
      date_depart: publication.date_depart,
      time_depart: publication.time_depart,
      seats: reservation.seats,
      price_per_passenger: publication.price_per_passenger,
      driver_phone: driver.phone,
      reservation_id: id
    }).catch(emailErr => {
      console.error('Email sending failed (non-fatal):', emailErr.message);
    });

    res.json({
      success: true,
      message: 'Booking confirmed successfully!',
      reservation: updated,
      seat_status: {
        seats_available: newAvailable,
        is_full: newAvailable === 0
      }
    });

  } catch (err) {
    console.error('Error accepting reservation:', err);
    res.status(500).json({ error: 'Failed to accept booking' });
  }
};

/**
 * STEP 4 (alternate): Driver rejects booking request
 * Changes status from 'pending' to 'rejected'
 */
export const rejectReservation = async (req, res) => {
  try {
    const { id } = req.params;
    const driver_id = req.user?.id;
    
    if (!driver_id) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    console.log(`[STEP 4] Driver ${driver_id} rejecting reservation ${id}`);

    const reservation = await Reservation.findById(id);
    if (!reservation) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Verify driver owns this ride
    const publication = await Publication.findById(reservation.publication_id);
    if (publication.driver_id !== driver_id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // Verify booking is pending (case insensitive)
    const statusLower = reservation.status.toLowerCase();
    if (statusLower !== 'pending') {
      return res.status(400).json({ 
        error: `Cannot reject booking with status: ${reservation.status}` 
      });
    }

    // Change status to 'rejected'
    await Reservation.reject(id);
    const updated = await Reservation.findById(id);

    console.log(`✓ Booking ${id} status changed: pending → rejected`);

    // Get passenger & driver info
    const passenger = await User.findById(reservation.passenger_id);
    const driver = await User.findById(driver_id);

    // Notify passenger
    await createNotification(
      reservation.passenger_id,
      'booking_rejected',
      `Your booking request was declined by ${driver.fullname}`,
      JSON.stringify({
        reservation_id: id,
        publication_id: reservation.publication_id
      })
    );

    // Send email
    try {
      await sendBookingRejectedEmail(passenger.email, passenger.fullname, driver.fullname, {
        depart: publication.depart,
        arrivee: publication.arrivee,
        date_depart: publication.date_depart,
        time_depart: publication.time_depart
      });
    } catch (emailErr) {
      console.error('Email failed:', emailErr.message);
    }

    res.json({
      success: true,
      message: 'Booking request declined. Passenger has been notified.',
      reservation: updated
    });

  } catch (err) {
    console.error('Error rejecting reservation:', err);
    res.status(500).json({ error: 'Failed to reject booking' });
  }
};

/**
 * Passenger cancels their booking
 * Can cancel if status is: pending, accepted, awaiting_payment
 * If status was 'confirmed', seats are restored
 */
export const cancelReservation = async (req, res) => {
  try {
    const { id } = req.params;
    const passenger_id = req.user?.id;
    
    if (!passenger_id) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    console.log(`Passenger ${passenger_id} canceling reservation ${id}`);

    const reservation = await Reservation.findById(id);
    if (!reservation) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Verify passenger owns this booking
    if (reservation.passenger_id !== passenger_id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const allowedStatuses = ['pending', 'accepted', 'awaiting_payment', 'confirmed'];
    if (!allowedStatuses.includes(reservation.status)) {
      return res.status(400).json({ 
        error: `Cannot cancel booking with status: ${reservation.status}` 
      });
    }

    const publication = await Publication.findById(reservation.publication_id);
    const wasConfirmed = reservation.status === 'confirmed';

    // If confirmed (payment was made), restore seats
    if (wasConfirmed) {
      await db.query(
        `UPDATE publications SET places_available = places_available + ? WHERE id = ?`,
        [reservation.seats, reservation.publication_id]
      );
      console.log(`✓ Restored ${reservation.seats} seat(s) to ride ${reservation.publication_id}`);
    }

    // Update status
    await Reservation.cancelByPassenger(id);
    const updated = await Reservation.findById(id);

    console.log(`✓ Booking ${id} cancelled by passenger`);

    // Notify driver
    const passenger = await User.findById(passenger_id);
    await createNotification(
      publication.driver_id,
      'booking_cancelled',
      `${passenger.fullname} cancelled their booking for ${publication.depart} to ${publication.arrivee}`,
      JSON.stringify({
        reservation_id: id,
        publication_id: reservation.publication_id,
        seats_restored: wasConfirmed ? reservation.seats : 0
      })
    );

    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      reservation: updated,
      seats_restored: wasConfirmed ? reservation.seats : 0
    });

  } catch (err) {
    console.error('Error canceling reservation:', err);
    res.status(500).json({ error: 'Failed to cancel booking' });
  }
};

/**
 * Get all reservations (admin)
 */
export const getAllReservations = async (req, res) => {
  try {
    const [reservations] = await db.query('SELECT * FROM reservations ORDER BY created_at DESC');
    res.json(reservations);
  } catch (err) {
    console.error('Error fetching all reservations:', err);
    res.status(500).json({ error: 'Failed to fetch reservations' });
  }
};

/**
 * Delete reservation (admin only)
 */
export const deleteReservation = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Reservation.delete(id);
    
    if (deleted === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    res.json({ success: true, message: 'Booking deleted' });
  } catch (err) {
    console.error('Error deleting reservation:', err);
    res.status(500).json({ error: 'Failed to delete booking' });
  }
};

/**
 * Helper: Get UI state label for booking status
 */
function getBookingUIState(status) {
  const states = {
    'pending': 'Pending Driver Response',
    'accepted': 'Accepted - Payment Required',
    'awaiting_payment': 'Payment Required',
    'confirmed': 'Confirmed - Seat Reserved',
    'rejected': 'Declined by Driver',
    'cancelled_by_passenger': 'Cancelled by You',
    'cancelled_by_driver': 'Cancelled by Driver',
    'auto_cancelled': 'Ride Cancelled',
    'completed': 'Completed'
  };
  return states[status] || status;
}
