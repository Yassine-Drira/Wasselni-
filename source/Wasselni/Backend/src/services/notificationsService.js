import db from '../db.js';
import { sendEmail } from './emailService.js';

/**
 * Create a notification in database
 */
export const createNotification = async (user_id, type, message, meta = null) => {
  try {
    const [result] = await db.query(
      `INSERT INTO notifications (user_id, type, message, meta, is_read, created_at)
       VALUES (?, ?, ?, ?, 0, NOW())`,
      [user_id, type, message, meta]
    );
    console.log(`Notification created for user ${user_id}: ${message}`);
    return { id: result.insertId, user_id, type, message, meta, is_read: 0 };
  } catch (err) {
    console.error('Failed to create notification:', err);
    throw err;
  }
};

/**
 * Send booking request email to driver
 */
export const sendBookingRequestEmail = async (driverEmail, driverName, passengerName, rideInfo) => {
  const subject = `New Booking Request from ${passengerName}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f8fa; border-radius: 8px;">
      <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 28px;">New Booking Request</h1>
      </div>
      
      <div style="background-color: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        <p style="font-size: 16px; color: #1f2937; line-height: 1.6;">
          Hello <strong>${driverName}</strong>,
        </p>
        
        <p style="font-size: 16px; color: #1f2937; line-height: 1.6;">
          <strong>${passengerName}</strong> has requested to book your ride.
        </p>
        
        <div style="background-color: #eff6ff; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
          <h2 style="color: #1e40af; margin-top: 0; font-size: 18px;">Ride Details</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">From:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.depart}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">To:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.arrivee}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Date:</td>
              <td style="padding: 8px 0; color: #1f2937;">${new Date(rideInfo.date_depart).toLocaleDateString()}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Time:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.time_depart}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Seats Requested:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.seats}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Price per seat:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.price_per_passenger} TND</td>
            </tr>
          </table>
        </div>
        
        <div style="background-color: #fef3c7; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #f59e0b;">
          <p style="margin: 0; color: #92400e; font-size: 14px;">
            <strong>Passenger Contact:</strong> ${rideInfo.passenger_phone}
          </p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.APP_URL || 'http://localhost:4200'}/requests" 
             style="display: inline-block; background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 14px 32px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(59, 130, 246, 0.3);">
            View Request
          </a>
        </div>
        
        <p style="font-size: 14px; color: #6b7280; line-height: 1.6; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
          You can accept or decline this request from your dashboard.
        </p>
      </div>
      
      <div style="text-align: center; padding: 20px; color: #6b7280; font-size: 12px;">
        <p style="margin: 5px 0;">Wasselni - Your Trusted Carpooling Platform</p>
        <p style="margin: 5px 0;">&copy; 2024 Wasselni. All rights reserved.</p>
      </div>
    </div>
  `;

  return sendEmail({
    to: driverEmail,
    subject,
    text: `New booking request from ${passengerName}`,
    html
  });
};

/**
 * Send booking confirmation email to passenger
 */
export const sendBookingConfirmedEmail = async (passengerEmail, passengerName, driverName, rideInfo) => {
  const subject = `Booking Confirmed - Payment Required`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f8fa; border-radius: 8px;">
      <div style="background: linear-gradient(135deg, #059669 0%, #10b981 100%); padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Booking Confirmed</h1>
      </div>
      
      <div style="background-color: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        <p style="font-size: 16px; color: #1f2937; line-height: 1.6;">
          Hello <strong>${passengerName}</strong>,
        </p>
        
        <p style="font-size: 16px; color: #1f2937; line-height: 1.6;">
          Great news! <strong>${driverName}</strong> has confirmed your booking.
        </p>
        
        <div style="background-color: #d1fae5; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981; text-align: center;">
          <p style="color: #065f46; font-size: 18px; font-weight: 600; margin: 0;">
            Your ride is confirmed!
          </p>
          <p style="color: #047857; font-size: 14px; margin: 10px 0 0 0;">
            Please complete your payment to secure your seat
          </p>
        </div>
        
        <div style="background-color: #eff6ff; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
          <h2 style="color: #1e40af; margin-top: 0; font-size: 18px;">Your Ride Details</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">From:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.depart}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">To:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.arrivee}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Date:</td>
              <td style="padding: 8px 0; color: #1f2937;">${new Date(rideInfo.date_depart).toLocaleDateString()}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Time:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.time_depart}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Seats:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.seats}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Total Amount:</td>
              <td style="padding: 8px 0; color: #1e40af; font-size: 20px; font-weight: 700;">
                ${rideInfo.price_per_passenger * rideInfo.seats} TND
              </td>
            </tr>
          </table>
        </div>
        
        <div style="background-color: #fef3c7; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #f59e0b;">
          <p style="margin: 0; color: #92400e; font-size: 14px;">
            <strong>Driver Contact:</strong> ${rideInfo.driver_phone}
          </p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
           <a href="${process.env.APP_URL || 'https://localhost:4200'}/payment_paymee" 
             style="display: inline-block; background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 14px 32px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(59, 130, 246, 0.3);">
            Complete Payment
          </a>
        </div>
        
        <div style="background-color: #fef2f2; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #ef4444;">
          <p style="margin: 0; color: #991b1b; font-size: 14px; font-weight: 600;">
            Important: Complete payment within 24 hours to secure your booking
          </p>
        </div>
        
        <p style="font-size: 14px; color: #6b7280; line-height: 1.6; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
          Have a safe journey! Don't forget to coordinate pickup details with your driver.
        </p>
      </div>
      
      <div style="text-align: center; padding: 20px; color: #6b7280; font-size: 12px;">
        <p style="margin: 5px 0;">Wasselni - Your Trusted Carpooling Platform</p>
        <p style="margin: 5px 0;">&copy; 2024 Wasselni. All rights reserved.</p>
      </div>
    </div>
  `;

  return sendEmail({
    to: passengerEmail,
    subject,
    text: `Your booking is confirmed by ${driverName}!`,
    html
  });
};

/**
 * Send booking rejected email to passenger
 */
export const sendBookingRejectedEmail = async (passengerEmail, passengerName, driverName, rideInfo) => {
  const subject = `Booking Request Declined`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f8fa; border-radius: 8px;">
      <div style="background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%); padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Booking Not Available</h1>
      </div>
      
      <div style="background-color: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        <p style="font-size: 16px; color: #1f2937; line-height: 1.6;">
          Hello <strong>${passengerName}</strong>,
        </p>
        
        <p style="font-size: 16px; color: #1f2937; line-height: 1.6;">
          Unfortunately, <strong>${driverName}</strong> was unable to confirm your booking request.
        </p>
        
        <div style="background-color: #fee2e2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
          <h2 style="color: #991b1b; margin-top: 0; font-size: 18px;">Declined Ride Details</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">From:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.depart}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">To:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.arrivee}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Date:</td>
              <td style="padding: 8px 0; color: #1f2937;">${new Date(rideInfo.date_depart).toLocaleDateString()}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Time:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.time_depart}</td>
            </tr>
          </table>
        </div>
        
        <div style="background-color: #dbeafe; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6; text-align: center;">
          <p style="color: #1e40af; font-size: 16px; font-weight: 600; margin: 0;">
            Don't worry! There are many other rides available
          </p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.APP_URL || 'http://localhost:4200'}/find-ride" 
             style="display: inline-block; background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 14px 32px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(59, 130, 246, 0.3);">
            Search for Another Ride
          </a>
        </div>
        
        <p style="font-size: 14px; color: #6b7280; line-height: 1.6; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
          We're here to help you find the perfect ride. Keep searching and you'll find a great match!
        </p>
      </div>
      
      <div style="text-align: center; padding: 20px; color: #6b7280; font-size: 12px;">
        <p style="margin: 5px 0;">Wasselni - Your Trusted Carpooling Platform</p>
        <p style="margin: 5px 0;">&copy; 2024 Wasselni. All rights reserved.</p>
      </div>
    </div>
  `;

  return sendEmail({
    to: passengerEmail,
    subject,
    text: `Your booking request was declined`,
    html
  });
};

/**
 * Send payment received email to driver
 */
export const sendPaymentReceivedEmail = async (driverEmail, driverName, passengerName, rideInfo) => {
  const subject = `Payment Received - Booking Complete`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f8fa; border-radius: 8px;">
      <div style="background: linear-gradient(135deg, #059669 0%, #10b981 100%); padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Payment Received</h1>
      </div>
      
      <div style="background-color: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        <p style="font-size: 16px; color: #1f2937; line-height: 1.6;">
          Hello <strong>${driverName}</strong>,
        </p>
        
        <p style="font-size: 16px; color: #1f2937; line-height: 1.6;">
          <strong>${passengerName}</strong> has completed payment for your ride.
        </p>
        
        <div style="background-color: #d1fae5; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981; text-align: center;">
          <p style="color: #065f46; font-size: 18px; font-weight: 600; margin: 0;">
            Booking is now complete!
          </p>
          <p style="color: #047857; font-size: 14px; margin: 10px 0 0 0;">
            The passenger's seat is secured
          </p>
        </div>
        
        <div style="background-color: #eff6ff; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
          <h2 style="color: #1e40af; margin-top: 0; font-size: 18px;">Ride Details</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">From:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.depart}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">To:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.arrivee}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Date:</td>
              <td style="padding: 8px 0; color: #1f2937;">${new Date(rideInfo.date_depart).toLocaleDateString()}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Time:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.time_depart}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Passenger:</td>
              <td style="padding: 8px 0; color: #1f2937;">${passengerName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Seats:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.seats}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Amount Paid:</td>
              <td style="padding: 8px 0; color: #059669; font-size: 20px; font-weight: 700;">
                ${rideInfo.amount} TND
              </td>
            </tr>
          </table>
        </div>
        
        <div style="background-color: #fef3c7; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #f59e0b;">
          <p style="margin: 0; color: #92400e; font-size: 14px;">
            <strong>Passenger Contact:</strong> ${rideInfo.passenger_phone}
          </p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.APP_URL || 'http://localhost:4200'}/my-rides" 
             style="display: inline-block; background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 14px 32px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(59, 130, 246, 0.3);">
            View My Rides
          </a>
        </div>
        
        <p style="font-size: 14px; color: #6b7280; line-height: 1.6; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
          Please coordinate pickup details with your passenger before the trip. Have a safe journey!
        </p>
      </div>
      
      <div style="text-align: center; padding: 20px; color: #6b7280; font-size: 12px;">
        <p style="margin: 5px 0;">Wasselni - Your Trusted Carpooling Platform</p>
        <p style="margin: 5px 0;">&copy; 2024 Wasselni. All rights reserved.</p>
      </div>
    </div>
  `;

  return sendEmail({
    to: driverEmail,
    subject,
    text: `Payment received from ${passengerName}`,
    html
  });
};

/**
 * Send payment reminder email to passenger
 */
export const sendPaymentReminderEmail = async (passengerEmail, passengerName, driverName, rideInfo, hoursRemaining) => {
  const subject = `Payment Reminder - ${hoursRemaining} hours remaining`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f8fa; border-radius: 8px;">
      <div style="background: linear-gradient(135deg, #f59e0b 0%, #f97316 100%); padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Payment Reminder</h1>
      </div>
      
      <div style="background-color: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        <p style="font-size: 16px; color: #1f2937; line-height: 1.6;">
          Hello <strong>${passengerName}</strong>,
        </p>
        
        <p style="font-size: 16px; color: #1f2937; line-height: 1.6;">
          This is a friendly reminder that your booking with <strong>${driverName}</strong> is waiting for payment.
        </p>
        
        <div style="background-color: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b; text-align: center;">
          <p style="color: #92400e; font-size: 20px; font-weight: 700; margin: 0;">
            ${hoursRemaining} hours remaining
          </p>
          <p style="color: #b45309; font-size: 14px; margin: 10px 0 0 0;">
            Complete payment to secure your seat
          </p>
        </div>
        
        <div style="background-color: #eff6ff; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
          <h2 style="color: #1e40af; margin-top: 0; font-size: 18px;">Booking Summary</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Route:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.depart} → ${rideInfo.arrivee}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Date:</td>
              <td style="padding: 8px 0; color: #1f2937;">${new Date(rideInfo.date_depart).toLocaleDateString()}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Time:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.time_depart}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Amount Due:</td>
              <td style="padding: 8px 0; color: #f59e0b; font-size: 20px; font-weight: 700;">
                ${rideInfo.price_per_passenger * rideInfo.seats} TND
              </td>
            </tr>
          </table>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.APP_URL || 'http://localhost:4200'}/payment?reservation_id=${rideInfo.reservation_id}" 
             style="display: inline-block; background: linear-gradient(135deg, #f59e0b 0%, #f97316 100%); color: white; padding: 14px 32px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(245, 158, 11, 0.3);">
            Complete Payment Now
          </a>
        </div>
        
        <div style="background-color: #fef2f2; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #ef4444;">
          <p style="margin: 0; color: #991b1b; font-size: 14px;">
            <strong>Note:</strong> If payment is not received within 24 hours, your booking will be automatically cancelled and the seat released.
          </p>
        </div>
      </div>
      
      <div style="text-align: center; padding: 20px; color: #6b7280; font-size: 12px;">
        <p style="margin: 5px 0;">Wasselni - Your Trusted Carpooling Platform</p>
        <p style="margin: 5px 0;">&copy; 2024 Wasselni. All rights reserved.</p>
      </div>
    </div>
  `;

  return sendEmail({
    to: passengerEmail,
    subject,
    text: `Payment reminder: ${hoursRemaining} hours remaining to complete your booking`,
    html
  });
};

/**
 * Send ride starting soon reminder
 */
export const sendRideReminderEmail = async (recipientEmail, recipientName, role, rideInfo) => {
  const subject = `Ride Tomorrow - ${rideInfo.depart} to ${rideInfo.arrivee}`;
  const isDriver = role === 'driver';
  const otherPerson = isDriver ? 'passengers' : 'driver';
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f8fa; border-radius: 8px;">
      <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Ride Tomorrow</h1>
      </div>
      
      <div style="background-color: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        <p style="font-size: 16px; color: #1f2937; line-height: 1.6;">
          Hello <strong>${recipientName}</strong>,
        </p>
        
        <p style="font-size: 16px; color: #1f2937; line-height: 1.6;">
          This is a friendly reminder that your ride is scheduled for tomorrow.
        </p>
        
        <div style="background-color: #dbeafe; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
          <h2 style="color: #1e40af; margin-top: 0; font-size: 18px;">Ride Details</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">From:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.depart}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">To:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.arrivee}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Date:</td>
              <td style="padding: 8px 0; color: #1f2937;">${new Date(rideInfo.date_depart).toLocaleDateString()}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Time:</td>
              <td style="padding: 8px 0; color: #1f2937; font-size: 18px; font-weight: 700; color: #1e40af;">${rideInfo.time_depart}</td>
            </tr>
          </table>
        </div>
        
        <div style="background-color: #fef3c7; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #f59e0b;">
          <p style="margin: 0; color: #92400e; font-size: 14px; font-weight: 600;">
            ${isDriver ? 'Remember to coordinate pickup details with your passengers' : 'Contact your driver to confirm pickup location'}
          </p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.APP_URL || 'http://localhost:4200'}/my-rides" 
             style="display: inline-block; background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 14px 32px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(59, 130, 246, 0.3);">
            View Ride Details
          </a>
        </div>
        
        <p style="font-size: 14px; color: #6b7280; line-height: 1.6; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
          Have a safe and pleasant journey!
        </p>
      </div>
      
      <div style="text-align: center; padding: 20px; color: #6b7280; font-size: 12px;">
        <p style="margin: 5px 0;">Wasselni - Your Trusted Carpooling Platform</p>
        <p style="margin: 5px 0;">&copy; 2024 Wasselni. All rights reserved.</p>
      </div>
    </div>
  `;

  return sendEmail({
    to: recipientEmail,
    subject,
    text: `Reminder: Your ride is tomorrow at ${rideInfo.time_depart}`,
    html
  });
};

/**
 * Send booking auto-cancelled notification (payment timeout)
 */
export const sendBookingAutoCancelledEmail = async (passengerEmail, passengerName, rideInfo) => {
  const subject = `Booking Cancelled - Payment Not Received`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f8fa; border-radius: 8px;">
      <div style="background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%); padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 28px;">Booking Cancelled</h1>
      </div>
      
      <div style="background-color: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        <p style="font-size: 16px; color: #1f2937; line-height: 1.6;">
          Hello <strong>${passengerName}</strong>,
        </p>
        
        <p style="font-size: 16px; color: #1f2937; line-height: 1.6;">
          Your booking has been automatically cancelled because payment was not received within the 24-hour deadline.
        </p>
        
        <div style="background-color: #fee2e2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
          <h2 style="color: #991b1b; margin-top: 0; font-size: 18px;">Cancelled Booking</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Route:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.depart} → ${rideInfo.arrivee}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Date:</td>
              <td style="padding: 8px 0; color: #1f2937;">${new Date(rideInfo.date_depart).toLocaleDateString()}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #374151; font-weight: 600;">Time:</td>
              <td style="padding: 8px 0; color: #1f2937;">${rideInfo.time_depart}</td>
            </tr>
          </table>
        </div>
        
        <div style="background-color: #dbeafe; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6; text-align: center;">
          <p style="color: #1e40af; font-size: 16px; font-weight: 600; margin: 0;">
            The seat has been released for other passengers
          </p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.APP_URL || 'http://localhost:4200'}/find-ride" 
             style="display: inline-block; background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 14px 32px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(59, 130, 246, 0.3);">
            Find Another Ride
          </a>
        </div>
        
        <p style="font-size: 14px; color: #6b7280; line-height: 1.6; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
          Tip: Complete payment quickly after booking to secure your seat!
        </p>
      </div>
      
      <div style="text-align: center; padding: 20px; color: #6b7280; font-size: 12px;">
        <p style="margin: 5px 0;">Wasselni - Your Trusted Carpooling Platform</p>
        <p style="margin: 5px 0;">&copy; 2024 Wasselni. All rights reserved.</p>
      </div>
    </div>
  `;

  return sendEmail({
    to: passengerEmail,
    subject,
    text: `Your booking was cancelled due to missing payment`,
    html
  });
};

/**
 * Mark notification as read
 */
export const markAsRead = async (notification_id) => {
  const [result] = await db.query(
    `UPDATE notifications SET is_read = 1 WHERE id = ?`,
    [notification_id]
  );
  return result.affectedRows;
};

/**
 * Get unread notifications for user
 */
export const getUnreadNotifications = async (user_id) => {
  const [rows] = await db.query(
    `SELECT * FROM notifications WHERE user_id = ? AND is_read = 0 ORDER BY created_at DESC`,
    [user_id]
  );
  return rows;
};

/**
 * Get all notifications for user (paginated)
 */
export const getAllNotifications = async (user_id, limit = 20, offset = 0) => {
  const [rows] = await db.query(
    `SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [user_id, limit, offset]
  );
  return rows;
};
