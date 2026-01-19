import db from '../db.js';

class Publication {
  // Create a publication (ride)
  static async create(data) {
    const {
      driver_id,
      depart,
      depart_lat,
      depart_lng,
      arrivee,
      arrivee_lat,
      arrivee_lng,
      date_depart,
      time_depart,
      places_total,
      price_per_passenger,
      details,
      status = 'ACTIVE'
    } = data;

    const [result] = await db.query(
      `INSERT INTO publications
      (driver_id, depart, depart_lat, depart_lng, arrivee, arrivee_lat, arrivee_lng,
       date_depart, time_depart, places_total, places_available, price_per_passenger,
       details, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [driver_id, depart, depart_lat, depart_lng, arrivee, arrivee_lat, arrivee_lng,
       date_depart, time_depart, places_total, places_total, price_per_passenger, details, status]
    );

    return { id: result.insertId, ...data };
  }

  // Find publication by ID
  static async findById(id) {
    const [rows] = await db.query(
      `SELECT * FROM publications WHERE id = ?`,
      [id]
    );
    return rows[0];
  }

  // Find all publications with computed states
  static async findAll() {
    const [rows] = await db.query(
      `SELECT *,
              CASE 
                WHEN status = 'cancelled' THEN 'cancelled'
                WHEN DATE(date_depart) < CURDATE() THEN 'expired'
                WHEN places_available = 0 THEN 'full'
                WHEN status = 'completed' THEN 'completed'
                ELSE 'active'
              END AS computed_state
       FROM publications 
       ORDER BY date_depart ASC`
    );
    return rows;
  }

  // Find publications by driver
  static async findByDriverId(driver_id) {
    const [rows] = await db.query(
      `SELECT * FROM publications WHERE driver_id = ? ORDER BY date_depart DESC`,
      [driver_id]
    );
    return rows;
  }

  // Update publication
  static async update(id, data) {
    const keys = Object.keys(data);
    const values = Object.values(data);

    const setString = keys.map(key => `${key} = ?`).join(', ');

    const [result] = await db.query(
      `UPDATE publications SET ${setString}, updated_at = NOW() WHERE id = ?`,
      [...values, id]
    );

    return result.affectedRows;
  }

  // Delete publication
  static async delete(id) {
    const [result] = await db.query(
      `DELETE FROM publications WHERE id = ?`,
      [id]
    );
    return result.affectedRows;
  }

  // Decrease available seats
  static async decreaseSeats(id, seats = 1) {
    const [result] = await db.query(
      `UPDATE publications 
       SET places_available = places_available - ?,
           updated_at = NOW()
       WHERE id = ?`,
      [seats, id]
    );
    return result.affectedRows;
  }

  // Increase available seats
  static async increaseSeats(id, seats = 1) {
    const [result] = await db.query(
      `UPDATE publications 
       SET places_available = places_available + ?,
           updated_at = NOW()
       WHERE id = ?`,
      [seats, id]
    );
    return result.affectedRows;
  }

  // Update ride status
  static async updateStatus(id, status) {
    const [result] = await db.query(
      `UPDATE publications 
       SET status = ?,
           updated_at = NOW()
       WHERE id = ?`,
      [status, id]
    );
    return result.affectedRows;
  }

  // Cancel a ride
  static async cancel(id) {
    return this.updateStatus(id, 'cancelled');
  }

  // Mark ride as completed
  static async markCompleted(id) {
    return this.updateStatus(id, 'completed');
  }

  // Check if ride is full and update status
  static async checkAndUpdateIfFull(id) {
    const publication = await this.findById(id);
    if (publication && publication.places_available === 0 && publication.status === 'active') {
      await this.updateStatus(id, 'full');
      return true;
    }
    return false;
  }

  // Get ride state (active, full, cancelled, expired, completed)
  static getRideState(publication) {
    if (!publication) return null;
    
    if (publication.status === 'cancelled') return 'cancelled';
    if (publication.status === 'completed') return 'completed';
    
    const rideDate = new Date(publication.date_depart);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (rideDate < today) return 'expired';
    if (publication.places_available === 0) return 'full';
    
    return 'active';
  }
}

export default Publication;