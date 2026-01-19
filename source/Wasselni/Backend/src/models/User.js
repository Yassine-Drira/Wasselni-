import db from '../db.js';

class User {
  static async create(data) {
    const {
      cin,
      fullname,
      email,
      phone,
      profile_picture,
      password_hash,
      role = 'PASSENGER',
      mood = 'SILENT',
      music = 'NO_MUSIC',
      status = 'PENDING'
    } = data;

    const [result] = await db.query(
      `INSERT INTO users
      (cin, fullname, email, phone, profile_picture, password_hash, role, mood, music, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [cin, fullname, email, phone, profile_picture, password_hash, role, mood, music, status]
    );

    return { id: result.insertId, ...data };
  }

  static async findById(id) {
    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0];
  }

  /** 🔍 Find user by email */
  static async findByEmail(email) {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows; // returns array, consistent with your login code
  }

  static async findAll() {
    const [rows] = await db.query('SELECT * FROM users');
    return rows;
  }

  static async update(id, data) {
    const keys = Object.keys(data);
    const values = Object.values(data);

    const setString = keys.map(key => `${key} = ?`).join(', ');

    const [result] = await db.query(
      `UPDATE users SET ${setString} WHERE id = ?`,
      [...values, id]
    );

    return result.affectedRows;
  }

  static async delete(id) {
    const [result] = await db.query('DELETE FROM users WHERE id = ?', [id]);
    return result.affectedRows;
  }

  static async findByNameLike(search) {
  const like = `%${search}%`;

  const [rows] = await db.query(
    'SELECT * FROM users WHERE fullname LIKE ?',
    [like]
  );

  return rows;
}
}

export default User;