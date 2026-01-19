import db from "../db.js";

class Message {

  // Create new message
  static async create({ sender_id, receiver_id, content }) {

    console.log('In Message.create with:', { sender_id, receiver_id, content });
    const [result] = await db.query(
      `INSERT INTO messages (sender_id, receiver_id, content)
       VALUES (?, ?, ?)`,
      [sender_id, receiver_id, content]
    );

    return await this.findById(result.insertId);
  }

   static async getMessageBetween(user1_id, user2_id) {
    // Reuse getConversationMessages
    return await this.getConversationMessages(user1_id, user2_id);
  }

  // Get message by ID
  static async findById(id) {
    const [rows] = await db.query(
      `SELECT * FROM messages WHERE id = ?`,
      [id]
    );
    return rows[0] || null;
  }

  // Get all messages between 2 users (sorted by time)
  static async getConversationMessages(user1_id, user2_id) {
    const [rows] = await db.query(
      `SELECT * FROM messages
       WHERE (sender_id = ? AND receiver_id = ?)
       OR    (sender_id = ? AND receiver_id = ?)
       ORDER BY created_at ASC`,
      [user1_id, user2_id, user2_id, user1_id]
    );

    return rows;
  }

  // Mark message as read
  static async markAsRead(id) {
    const [result] = await db.query(
      `UPDATE messages
       SET read_at = NOW()
       WHERE id = ?`,
      [id]
    );
    return result.affectedRows > 0;
  }

  // Delete message
  static async delete(id) {
    const [result] = await db.query(
      `DELETE FROM messages WHERE id = ?`,
      [id]
    );
    return result.affectedRows > 0;
  }
}

export default Message;
