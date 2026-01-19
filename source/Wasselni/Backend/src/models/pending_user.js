import db from "../db.js";

class PendingUser {
  static async create(data) {
    const [result] = await db.query(
      `INSERT INTO pending_users (cin, fullname, email, phone, profile_picture, password_hash, role, mood, music)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.cin,
        data.fullname,
        data.email,
        data.phone,
        data.profile_picture,
        data.password_hash,
        data.role,
        data.mood,
        data.music
      ]
    );

    return { id: result.insertId, ...data };
  }

  static async findByEmail(email) {
    const [rows] = await db.query(
      `SELECT * FROM pending_users WHERE email = ?`, 
      [email]
    );
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await db.query(
      `SELECT * FROM pending_users WHERE id = ?`, 
      [id]
    );
    return rows[0];
  }

  static async findAll() {
    const [rows] = await db.query(`SELECT * FROM pending_users`);
    return rows;
  }

  static async findByCin(cin) {
    const [rows] = await db.query(
      `SELECT * FROM pending_users WHERE cin = ?`, 
      [cin]
    );
    return rows[0];
  }

  static async delete(id) {
    await db.query(`DELETE FROM pending_users WHERE id = ?`, [id]);
  }
}

export default PendingUser;
