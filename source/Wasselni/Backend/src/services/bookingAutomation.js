import db from '../db.js';
import Reservation from '../models/Reservation.js';
import Publication from '../models/Publication.js';
import User from '../models/User.js';
import { 
  createNotification, 
  sendPaymentReminderEmail, 
  sendBookingAutoCancelledEmail,
  sendRideReminderEmail 
} from './notificationsService.js';

/**
 * Check for expired bookings (CONFIRMED but no payment after 24 hours)
 * Run this periodically (e.g., every hour via cron job)
 */
export const checkExpiredBookings = async () => {
  try {
    console.log('🔍 Checking for expired bookings...');
    
    // Find CONFIRMED reservations older than 24 hours
    const [expiredBookings] = await db.query(`
      SELECT r.*, p.driver_id, p.depart, p.arrivee, p.date_depart, p.time_depart
      FROM reservations r
      JOIN publications p ON r.publication_id = p.id
      WHERE r.status = 'CONFIRMED' 
      AND r.updated_at < DATE_SUB(NOW(), INTERVAL 24 HOUR)
    `);

    console.log(`Found ${expiredBookings.length} expired bookings`);

    for (const booking of expiredBookings) {
      // Cancel reservation
      await Reservation.cancel(booking.id);
      
      // Restore seats to publication
      await db.query(
        `UPDATE publications SET places_available = places_available + ? WHERE id = ?`,
        [booking.seats, booking.publication_id]
      );
      
      console.log(`✅ Cancelled expired booking ${booking.id}, restored ${booking.seats} seats`);

      // Notify passenger
      const passenger = await User.findById(booking.passenger_id);
      await createNotification(
        booking.passenger_id,
        'BOOKING_EXPIRED',
        `Your booking for ${booking.depart} to ${booking.arrivee} was cancelled due to missing payment.`,
        JSON.stringify({
          reservation_id: booking.id,
          publication_id: booking.publication_id,
          reason: 'payment_timeout'
        })
      );

      // Send cancellation email
      try {
        await sendBookingAutoCancelledEmail(passenger.email, passenger.fullname, {
          depart: booking.depart,
          arrivee: booking.arrivee,
          date_depart: booking.date_depart,
          time_depart: booking.time_depart
        });
      } catch (err) {
        console.error('Failed to send auto-cancel email:', err);
      }

      // Notify driver that seat is available again
      const driver = await User.findById(booking.driver_id);
      await createNotification(
        booking.driver_id,
        'BOOKING_EXPIRED',
        `${passenger.fullname}'s booking expired (no payment). ${booking.seats} seat(s) available again.`,
        JSON.stringify({
          reservation_id: booking.id,
          publication_id: booking.publication_id,
          seats_restored: booking.seats
        })
      );
    }

    return expiredBookings.length;
  } catch (err) {
    console.error('Error checking expired bookings:', err);
    throw err;
  }
};

/**
 * Send payment reminders for CONFIRMED bookings approaching deadline
 * Send at 12 hours remaining and 2 hours remaining
 */
export const sendPaymentReminders = async () => {
  try {
    console.log('📧 Sending payment reminders...');
    
    // Find CONFIRMED reservations between 22-24 hours old (12h reminder)
    const [reminders12h] = await db.query(`
      SELECT r.*, p.driver_id, p.depart, p.arrivee, p.date_depart, p.time_depart, p.price_per_passenger
      FROM reservations r
      JOIN publications p ON r.publication_id = p.id
      WHERE r.status = 'CONFIRMED' 
      AND r.updated_at BETWEEN DATE_SUB(NOW(), INTERVAL 12 HOUR 30 MINUTE) 
                          AND DATE_SUB(NOW(), INTERVAL 11 HOUR 30 MINUTE)
    `);

    // Find CONFIRMED reservations between 22-24 hours old (2h reminder)
    const [reminders2h] = await db.query(`
      SELECT r.*, p.driver_id, p.depart, p.arrivee, p.date_depart, p.time_depart, p.price_per_passenger
      FROM reservations r
      JOIN publications p ON r.publication_id = p.id
      WHERE r.status = 'CONFIRMED' 
      AND r.updated_at BETWEEN DATE_SUB(NOW(), INTERVAL 22 HOUR 30 MINUTE) 
                          AND DATE_SUB(NOW(), INTERVAL 21 HOUR 30 MINUTE)
    `);

    console.log(`Found ${reminders12h.length} 12-hour reminders, ${reminders2h.length} 2-hour reminders`);

    // Send 12-hour reminders
    for (const booking of reminders12h) {
      const passenger = await User.findById(booking.passenger_id);
      const driver = await User.findById(booking.driver_id);
      
      await createNotification(
        booking.passenger_id,
        'PAYMENT_REMINDER',
        `⏰ 12 hours left to complete payment for your ride to ${booking.arrivee}`,
        JSON.stringify({
          reservation_id: booking.id,
          publication_id: booking.publication_id,
          hours_remaining: 12,
          action_required: 'payment'
        })
      );

      try {
        await sendPaymentReminderEmail(passenger.email, passenger.fullname, driver.fullname, {
          depart: booking.depart,
          arrivee: booking.arrivee,
          date_depart: booking.date_depart,
          time_depart: booking.time_depart,
          seats: booking.seats,
          price_per_passenger: booking.price_per_passenger,
          reservation_id: booking.id
        }, 12);
      } catch (err) {
        console.error('Failed to send 12h reminder email:', err);
      }
    }

    // Send 2-hour reminders (more urgent)
    for (const booking of reminders2h) {
      const passenger = await User.findById(booking.passenger_id);
      const driver = await User.findById(booking.driver_id);
      
      await createNotification(
        booking.passenger_id,
        'PAYMENT_URGENT',
        `🚨 URGENT: Only 2 hours left to complete payment or booking will be cancelled!`,
        JSON.stringify({
          reservation_id: booking.id,
          publication_id: booking.publication_id,
          hours_remaining: 2,
          action_required: 'payment',
          urgent: true
        })
      );

      try {
        await sendPaymentReminderEmail(passenger.email, passenger.fullname, driver.fullname, {
          depart: booking.depart,
          arrivee: booking.arrivee,
          date_depart: booking.date_depart,
          time_depart: booking.time_depart,
          seats: booking.seats,
          price_per_passenger: booking.price_per_passenger,
          reservation_id: booking.id
        }, 2);
      } catch (err) {
        console.error('Failed to send 2h reminder email:', err);
      }
    }

    return { reminders12h: reminders12h.length, reminders2h: reminders2h.length };
  } catch (err) {
    console.error('Error sending payment reminders:', err);
    throw err;
  }
};

/**
 * Send ride reminders 24 hours before departure
 */
export const sendRideReminders = async () => {
  try {
    console.log('🚗 Sending ride reminders for tomorrow...');
    
    // Find completed bookings for rides departing in 24 hours
    const [upcomingRides] = await db.query(`
      SELECT DISTINCT p.*, r.passenger_id, r.seats
      FROM publications p
      JOIN reservations r ON p.id = r.publication_id
      WHERE r.status = 'COMPLETED'
      AND DATE(p.date_depart) = DATE_ADD(CURDATE(), INTERVAL 1 DAY)
    `);

    console.log(`Found ${upcomingRides.length} rides tomorrow`);

    const notifiedUsers = new Set();

    for (const ride of upcomingRides) {
      // Notify driver (only once per ride)
      if (!notifiedUsers.has(`driver_${ride.driver_id}`)) {
        const driver = await User.findById(ride.driver_id);
        
        await createNotification(
          ride.driver_id,
          'RIDE_REMINDER',
          `🚗 Reminder: Your ride to ${ride.arrivee} is tomorrow at ${ride.time_depart}`,
          JSON.stringify({
            publication_id: ride.id,
            date: ride.date_depart,
            time: ride.time_depart
          })
        );

        try {
          await sendRideReminderEmail(driver.email, driver.fullname, 'driver', {
            depart: ride.depart,
            arrivee: ride.arrivee,
            date_depart: ride.date_depart,
            time_depart: ride.time_depart
          });
        } catch (err) {
          console.error('Failed to send driver reminder:', err);
        }

        notifiedUsers.add(`driver_${ride.driver_id}`);
      }

      // Notify passenger
      if (!notifiedUsers.has(`passenger_${ride.passenger_id}`)) {
        const passenger = await User.findById(ride.passenger_id);
        
        await createNotification(
          ride.passenger_id,
          'RIDE_REMINDER',
          `🚗 Reminder: Your ride to ${ride.arrivee} is tomorrow at ${ride.time_depart}`,
          JSON.stringify({
            publication_id: ride.id,
            reservation_seats: ride.seats,
            date: ride.date_depart,
            time: ride.time_depart
          })
        );

        try {
          await sendRideReminderEmail(passenger.email, passenger.fullname, 'passenger', {
            depart: ride.depart,
            arrivee: ride.arrivee,
            date_depart: ride.date_depart,
            time_depart: ride.time_depart
          });
        } catch (err) {
          console.error('Failed to send passenger reminder:', err);
        }

        notifiedUsers.add(`passenger_${ride.passenger_id}`);
      }
    }

    return upcomingRides.length;
  } catch (err) {
    console.error('Error sending ride reminders:', err);
    throw err;
  }
};

/**
 * Get booking status with progress information
 */
export const getBookingProgress = async (reservation_id) => {
  try {
    const reservation = await Reservation.findById(reservation_id);
    if (!reservation) return null;

    const publication = await Publication.findById(reservation.publication_id);
    
    const progress = {
      reservation_id,
      current_status: reservation.status,
      steps: [
        {
          name: 'Request Sent',
          status: 'COMPLETED',
          timestamp: reservation.created_at,
          description: 'Your booking request was sent to the driver'
        },
        {
          name: 'Driver Review',
          status: reservation.status === 'PENDING' ? 'IN_PROGRESS' : 'COMPLETED',
          timestamp: reservation.status !== 'PENDING' ? reservation.updated_at : null,
          description: 'Driver reviewing your request'
        },
        {
          name: 'Payment',
          status: reservation.status === 'CONFIRMED' ? 'IN_PROGRESS' : 
                 reservation.status === 'COMPLETED' ? 'COMPLETED' : 'PENDING',
          timestamp: reservation.status === 'COMPLETED' ? reservation.updated_at : null,
          description: 'Complete payment to secure your seat',
          action_required: reservation.status === 'CONFIRMED',
          deadline: reservation.status === 'CONFIRMED' ? 
            new Date(new Date(reservation.updated_at).getTime() + 24*60*60*1000) : null
        },
        {
          name: 'Booking Complete',
          status: reservation.status === 'COMPLETED' ? 'COMPLETED' : 'PENDING',
          timestamp: reservation.status === 'COMPLETED' ? reservation.updated_at : null,
          description: 'Your seat is secured for the trip'
        }
      ],
      ride_info: {
        route: `${publication.depart} → ${publication.arrivee}`,
        date: publication.date_depart,
        time: publication.time_depart,
        seats: reservation.seats,
        total_amount: publication.price_per_passenger * reservation.seats
      }
    };

    // Add rejection step if rejected
    if (reservation.status === 'REJECTED') {
      progress.steps[1].status = 'FAILED';
      progress.steps[1].description = 'Driver declined your request';
      progress.steps[2].status = 'CANCELLED';
      progress.steps[3].status = 'CANCELLED';
    }

    // Add cancellation info if cancelled
    if (reservation.status === 'CANCELED') {
      progress.cancelled = true;
      progress.cancelled_at = reservation.updated_at;
    }

    return progress;
  } catch (err) {
    console.error('Error getting booking progress:', err);
    throw err;
  }
};

/**
 * Initialize automated tasks (call this on server startup)
 */
export const initializeAutomation = () => {
  console.log('🤖 Initializing booking automation...');
  
  // Run expired bookings check every hour
  setInterval(checkExpiredBookings, 60 * 60 * 1000);
  
  // Run payment reminders every hour
  setInterval(sendPaymentReminders, 60 * 60 * 1000);
  
  // Run ride reminders once daily at 9 AM
  const now = new Date();
  const millisTill9AM = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 0, 0, 0) - now;
  const adjustedMillis = millisTill9AM < 0 ? millisTill9AM + 86400000 : millisTill9AM;
  
  setTimeout(() => {
    sendRideReminders();
    setInterval(sendRideReminders, 24 * 60 * 60 * 1000);
  }, adjustedMillis);
  
  console.log('✅ Booking automation initialized');
};
