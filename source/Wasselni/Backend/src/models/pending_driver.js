import db from "../db.js";

class PendingDriverProfile {
  static async create(pendingUserId, data) {
    const [result] = await db.query(
      `INSERT INTO pending_driver_profiles (pending_user_id, bio)
       VALUES (?, ?)`,
      [pendingUserId, data.bio]
    );

    return { id: result.insertId };
  }

  static async findByPendingUserId(id) {
    const [rows] = await db.query(
      `SELECT * FROM pending_driver_profiles WHERE pending_user_id = ?`,
      [id]
    );
    return rows[0];
  }

  static async delete(id) {
    await db.query(
      `DELETE FROM pending_driver_profiles WHERE pending_user_id = ?`,
      [id]
    );
  }
}

export default PendingDriverProfile;
