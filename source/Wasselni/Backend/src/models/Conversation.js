import db from "../db.js";

class Conversation {

  // Create conversation (only if not exists)
  static async create(user1_id, user2_id) {
    try {
      const [result] = await db.query(
        `INSERT INTO conversations (user1_id, user2_id)
         VALUES (?, ?)`,
        [user1_id, user2_id]
      );

      return await this.findById(result.insertId);

    } catch (err) {
      // UNIQUE constraint → conversation already exists
      if (err.code === "ER_DUP_ENTRY") {
        return await this.findBetweenUsers(user1_id, user2_id);
      }
      throw err;
    }
  }

  // Add a conversation (safe: no duplicates)
static async addConversation(user1_id, user2_id) {
  // Prevent self-conversation
  if (user1_id === user2_id) {
    throw new Error("Cannot create conversation with self");
  }

  // Normalize order (important for UNIQUE constraint)
  const [u1, u2] =
    user1_id < user2_id
      ? [user1_id, user2_id]
      : [user2_id, user1_id];

  // Check if conversation already exists
  const existing = await this.findBetweenUsers(u1, u2);
  if (existing) return existing;

  // Insert new conversation
  const [result] = await db.query(
    `INSERT INTO conversations (user1_id, user2_id)
     VALUES (?, ?)`,
    [u1, u2]
  );

  return await this.findById(result.insertId);
}


  // Lookup by ID
  static async findById(id) {
    const [rows] = await db.query(
      `SELECT * FROM conversations WHERE id = ?`,
      [id]
    );
    return rows[0] || null;
  }

  // Find conversation between two users (user1,user2 OR user2,user1)
  static async findBetweenUsers(user1_id, user2_id) {
    const [rows] = await db.query(
      `SELECT * FROM conversations
       WHERE (user1_id = ? AND user2_id = ?)
       OR    (user1_id = ? AND user2_id = ?)`,
      [user1_id, user2_id, user2_id, user1_id]
    );

    return rows[0] || null;
  }

  // Update last_message and last_message_at
  static async updateLastMessage(conversation_id, message, sender_id) {
    const [result] = await db.query(
      `UPDATE conversations
       SET last_message = ?,
           last_message_at = NOW(),
           last_message_sender = ?
       WHERE id = ?`,
      [message, sender_id, conversation_id]
    );

    return result.affectedRows > 0;
  }

  // Get all conversations for a user (sorted by latest)
  // Get all conversations for a user (with other user's info)
static async getUserConversations(user_id) {
  const [rows] = await db.query(
    `
    SELECT
      c.id,
      c.user1_id,
      c.user2_id,
      c.last_message,
      c.last_message_at,
      c.last_message_sender,

      -- Other user info
      u.id AS other_user_id,
      u.fullname AS other_user_name,
      u.profile_picture AS other_user_profile_picture

    FROM conversations c
    JOIN users u
      ON u.id = CASE
        WHEN c.user1_id = ? THEN c.user2_id
        ELSE c.user1_id
      END

    WHERE c.user1_id = ? OR c.user2_id = ?
    ORDER BY c.last_message_at DESC
    `,
    [user_id, user_id, user_id]
  );

  return rows;
}


  // Delete conversation
  static async delete(conversation_id) {
    const [result] = await db.query(
      `DELETE FROM conversations WHERE id = ?`,
      [conversation_id]
    );
    return result.affectedRows > 0;
  }
}

export default Conversation;
