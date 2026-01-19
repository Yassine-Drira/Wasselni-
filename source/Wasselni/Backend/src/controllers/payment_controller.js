import db from '../db.js';
import Reservation from '../models/Reservation.js';
import Publication from '../models/Publication.js';
import User from '../models/User.js';
import { createNotification, sendPaymentReceivedEmail } from '../services/notificationsService.js';

/**
 * STEP 5: Complete payment
 * Changes status from 'accepted' to 'confirmed'
 * Decreases seat count
 * Updates ride to 'full' if no seats remain
 * Notifies driver
 */
export const completePayment = async (req, res) => {
  try {
    const { reservation_id, payment_method = 'cash', transaction_id = null } = req.body;
    const passenger_id = req.user?.id;

    if (!passenger_id) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!reservation_id) {
      return res.status(400).json({ error: 'Missing reservation_id' });
    }

    console.log(`[STEP 5] Passenger ${passenger_id} completing payment for reservation ${reservation_id}`);

    // Get reservation
    const reservation = await Reservation.findById(reservation_id);
    if (!reservation) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Verify passenger owns this booking
    if (reservation.passenger_id !== passenger_id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // Verify status is 'accepted' or 'awaiting_payment'
    if (!['accepted', 'awaiting_payment'].includes(reservation.status)) {
      return res.status(400).json({ 
        error: `Payment not allowed for booking with status: ${reservation.status}`,
        current_status: reservation.status
      });
    }

    // Get publication details
    const publication = await Publication.findById(reservation.publication_id);
    if (!publication) {
      return res.status(404).json({ error: 'Ride not found' });
    }

    // Check if seats still available
    if (publication.places_available < reservation.seats) {
      return res.status(400).json({ 
        error: `Seats no longer available. Only ${publication.places_available} remaining`,
        available_seats: publication.places_available
      });
    }

    // Calculate amount
    const amount = publication.price_per_passenger * reservation.seats;

    // Start transaction
    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
      // 1. Record payment
      await connection.query(
        `INSERT INTO payments 
        (reservation_id, passenger_id, driver_id, amount, payment_method, transaction_id, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 'COMPLETED', NOW())`,
        [reservation_id, passenger_id, publication.driver_id, amount, payment_method, transaction_id]
      );

      console.log(`✓ Payment recorded: ${amount} TND`);

      // 2. Update reservation status to 'confirmed'
      await connection.query(
        `UPDATE reservations SET status = 'confirmed', updated_at = NOW() WHERE id = ?`,
        [reservation_id]
      );

      console.log(`✓ Booking ${reservation_id} status changed: accepted → confirmed`);

      // 3. DECREASE SEAT COUNT (This is where seats actually decrease!)
      await connection.query(
        `UPDATE publications SET places_available = places_available - ?, updated_at = NOW() WHERE id = ?`,
        [reservation.seats, reservation.publication_id]
      );

      console.log(`✓ Decreased ${reservation.seats} seat(s) from ride ${reservation.publication_id}`);

      // 4. Check if ride is now full
      const [updatedPub] = await connection.query(
        `SELECT places_available FROM publications WHERE id = ?`,
        [reservation.publication_id]
      );

      if (updatedPub[0].places_available === 0) {
        await connection.query(
          `UPDATE publications SET status = 'full' WHERE id = ?`,
          [reservation.publication_id]
        );
        console.log(`✓ Ride ${reservation.publication_id} is now FULL`);
      }

      await connection.commit();
      console.log(`✓ Transaction committed successfully`);

    } catch (err) {
      await connection.rollback();
      console.error('Transaction rolled back:', err);
      throw err;
    } finally {
      connection.release();
    }

    // Get driver & passenger info for notifications
    const driver = await User.findById(publication.driver_id);
    const passenger = await User.findById(passenger_id);

    // Notify driver about payment
    await createNotification(
      publication.driver_id,
      'payment_received',
      `Payment received from ${passenger.fullname} for ${publication.depart} to ${publication.arrivee}. Amount: ${amount} TND`,
      JSON.stringify({
        reservation_id,
        publication_id: reservation.publication_id,
        amount,
        seats: reservation.seats
      })
    );

    console.log(`✓ Driver ${publication.driver_id} notified of payment`);

    // Send email to driver
    try {
      await sendPaymentReceivedEmail(driver.email, driver.fullname, passenger.fullname, {
        depart: publication.depart,
        arrivee: publication.arrivee,
        date_depart: publication.date_depart,
        time_depart: publication.time_depart,
        seats: reservation.seats,
        amount,
        passenger_phone: passenger.phone
      });
    } catch (emailErr) {
      console.error('Email failed:', emailErr.message);
    }

    // Get updated publication for response
    const finalPublication = await Publication.findById(reservation.publication_id);

    res.json({
      success: true,
      message: 'Payment completed successfully. Your seat is confirmed!',
      payment: {
        amount,
        payment_method,
        transaction_id,
        status: 'COMPLETED'
      },
      reservation: {
        id: reservation_id,
        status: 'confirmed',
        seats: reservation.seats
      },
      ride: {
        seats_remaining: finalPublication.places_available,
        is_full: finalPublication.places_available === 0
      },
      next_steps: {
        action: 'CONFIRMED',
        description: 'Your seat is confirmed! Contact your driver to coordinate pickup details.'
      }
    });

  } catch (err) {
    console.error('Error completing payment:', err);
    res.status(500).json({ error: 'Failed to process payment' });
  }
};

/**
 * Get payment history for a user (as passenger or driver)
 */
export const getPaymentHistory = async (req, res) => {
  try {
    const user_id = req.user?.id;
    const role = req.query.role; // 'passenger' or 'driver'

    if (!user_id) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    let query;
    if (role === 'driver') {
      query = `
        SELECT p.*, r.seats, r.publication_id,
               u.fullname AS passenger_name, u.email AS passenger_email,
               pub.depart, pub.arrivee, pub.date_depart, pub.time_depart
        FROM payments p
        JOIN reservations r ON r.id = p.reservation_id
        JOIN users u ON u.id = p.passenger_id
        JOIN publications pub ON pub.id = r.publication_id
        WHERE p.driver_id = ?
        ORDER BY p.created_at DESC
      `;
    } else {
      query = `
        SELECT p.*, r.seats, r.publication_id,
               u.fullname AS driver_name, u.email AS driver_email,
               pub.depart, pub.arrivee, pub.date_depart, pub.time_depart
        FROM payments p
        JOIN reservations r ON r.id = p.reservation_id
        JOIN users u ON u.id = p.driver_id
        JOIN publications pub ON pub.id = r.publication_id
        WHERE p.passenger_id = ?
        ORDER BY p.created_at DESC
      `;
    }

    const [payments] = await db.query(query, [user_id]);
    res.json(payments);

  } catch (err) {
    console.error('Error fetching payment history:', err);
    res.status(500).json({ error: 'Failed to fetch payment history' });
  }
};

/**
 * Get payment for a specific reservation
 */
export const getPaymentByReservation = async (req, res) => {
  try {
    const { reservation_id } = req.params;
    const user_id = req.user?.id;

    if (!user_id) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const [payments] = await db.query(
      `SELECT p.*, r.seats, r.publication_id
       FROM payments p
       JOIN reservations r ON r.id = p.reservation_id
       WHERE p.reservation_id = ? AND (p.passenger_id = ? OR p.driver_id = ?)`,
      [reservation_id, user_id, user_id]
    );

    if (payments.length === 0) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    res.json(payments[0]);

  } catch (err) {
    console.error('Error fetching payment:', err);
    res.status(500).json({ error: 'Failed to fetch payment' });
  }
};
