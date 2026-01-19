import db from '../db.js';

class Reservation {
  // Create a new reservation
  static async create(data) {
    const { publication_id, passenger_id, seats = 1 } = data;

    // Ensure passenger profile exists to satisfy FK constraint
    await db.query(
      `INSERT IGNORE INTO passenger_profiles (user_id, preferences, rating, ratings_count)
       VALUES (?, NULL, 0, 0)`,
      [passenger_id]
    );

    const [result] = await db.query(
      `INSERT INTO reservations
      (publication_id, passenger_id, seats, status, created_at, updated_at)
      VALUES (?, ?, ?, 'pending', NOW(), NOW())`,
      [publication_id, passenger_id, seats]
    );

    return {
      id: result.insertId,
      publication_id,
      passenger_id,
      seats,
      status: 'pending',
      created_at: new Date(),
      updated_at: new Date()
    };
  }

  // Find reservation by ID
  static async findById(id) {
    const [rows] = await db.query(
      `SELECT * FROM reservations WHERE id = ?`,
      [id]
    );
    return rows[0];
  }

  // Get all reservations for a publication (for driver)
  static async findByPublicationId(publication_id) {
    const [rows] = await db.query(
      `SELECT r.*, u.fullname, u.email, u.profile_picture, u.phone
       FROM reservations r
       JOIN users u ON u.id = r.passenger_id
       WHERE r.publication_id = ?
       ORDER BY r.created_at DESC`,
      [publication_id]
    );
    return rows;
  }

  // Get all reservations for a passenger
  static async findByPassengerId(passenger_id) {
    const [rows] = await db.query(
      `SELECT r.*, 
              p.depart, p.arrivee, p.date_depart, p.time_depart, p.price_per_passenger,
              u.fullname AS driver_name, u.profile_picture AS driver_photo, dp.rating, dp.verified
       FROM reservations r
       JOIN publications p ON p.id = r.publication_id
       JOIN users u ON u.id = p.driver_id
       LEFT JOIN driver_profiles dp ON dp.user_id = u.id
       WHERE r.passenger_id = ?
       ORDER BY r.created_at DESC`,
      [passenger_id]
    );
    return rows;
  }

  // Get pending reservations for a driver (from their publications)
  static async findPendingForDriver(driver_id) {
    const [rows] = await db.query(
      `SELECT r.*, 
              p.id AS publication_id, p.depart, p.arrivee, p.date_depart, p.time_depart,
              u.fullname AS passenger_name, u.email AS passenger_email, u.profile_picture AS passenger_photo,
              u.phone AS passenger_phone
       FROM reservations r
       JOIN publications p ON p.id = r.publication_id
       JOIN users u ON u.id = r.passenger_id
       WHERE p.driver_id = ? AND r.status = 'pending'
       ORDER BY r.created_at DESC`,
      [driver_id]
    );
    return rows;
  }

  // Update reservation status with proper state transitions
  static async updateStatus(id, status) {
    const [result] = await db.query(
      `UPDATE reservations
       SET status = ?, updated_at = NOW()
       WHERE id = ?`,
      [status, id]
    );
    return result.affectedRows;
  }

  // Accept reservation (driver confirms) - changes to 'accepted'
  static async accept(id) {
    return this.updateStatus(id, 'accepted');
  }

  // Reject reservation (driver declines) - changes to 'rejected'
  static async reject(id) {
    return this.updateStatus(id, 'rejected');
  }

  // Confirm after payment - changes to 'confirmed'
  static async confirm(id) {
    return this.updateStatus(id, 'confirmed');
  }

  // Cancel by passenger - changes to 'cancelled_by_passenger'
  static async cancelByPassenger(id) {
    return this.updateStatus(id, 'cancelled_by_passenger');
  }

  // Cancel by driver - changes to 'cancelled_by_driver'
  static async cancelByDriver(id) {
    return this.updateStatus(id, 'cancelled_by_driver');
  }

  // Auto-cancel (ride cancelled/expired) - changes to 'auto_cancelled'
  static async autoCancel(id) {
    return this.updateStatus(id, 'auto_cancelled');
  }

  // Legacy cancel method (for backward compatibility)
  static async cancel(id) {
    return this.updateStatus(id, 'cancelled_by_passenger');
  }

  // Mark as completed (after ride)
  static async complete(id) {
    return this.updateStatus(id, 'completed');
  }

  // Cancel all reservations for a publication (when ride is cancelled)
  static async cancelByPublication(publication_id) {
    const [result] = await db.query(
      `UPDATE reservations
       SET status = 'auto_cancelled', updated_at = NOW()
       WHERE publication_id = ? AND status IN ('pending', 'accepted', 'awaiting_payment')`,
      [publication_id]
    );
    return result.affectedRows;
  }

  // Delete reservation
  static async delete(id) {
    const [result] = await db.query(
      `DELETE FROM reservations WHERE id = ?`,
      [id]
    );
    return result.affectedRows;
  }

  // Get publication details for a reservation
  static async getPublicationDetails(publication_id) {
    const [rows] = await db.query(
      `SELECT p.*, u.fullname AS driver_name, u.email AS driver_email, u.profile_picture AS driver_photo
       FROM publications p
       JOIN users u ON u.id = p.driver_id
       WHERE p.id = ?`,
      [publication_id]
    );
    return rows[0];
  }
}

export default Reservation;
