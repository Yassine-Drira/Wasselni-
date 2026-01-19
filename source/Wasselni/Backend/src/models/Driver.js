import db from '../db.js';

class Driver {
  // Create a driver profile for an existing user
  static async create(user_id, bio = '') {
    const [result] = await db.query(
      `INSERT INTO driver_profiles
      (user_id, bio)
      VALUES (?, ?)`,
      [user_id, bio]
    );

    return {
      user_id,
      verified: 0,
      rating: 0,
      ratings_count: 0,
      bio,
      created_at: new Date() // fallback if needed
    };
  }

  // Find driver profile by user_id
  static async findByUserId(user_id) {
    const [rows] = await db.query(
      `SELECT * FROM driver_profiles WHERE user_id = ?`,
      [user_id]
    );
    return rows[0];
  }

  // Update driver profile
  static async update(user_id, data) {
    const keys = Object.keys(data);
    const values = Object.values(data);

    const setString = keys.map(key => `${key} = ?`).join(', ');

    const [result] = await db.query(
      `UPDATE driver_profiles SET ${setString} WHERE user_id = ?`,
      [...values, user_id]
    );

    return result.affectedRows;
  }
}

export default Driver;
