import Message from "../models/Message.js";
import Conversation from "../models/Conversation.js";
import db from "../db.js";

class MessagesController {
  // Send a message
  static async sendMessage(req, res) {
    try {
      const { sender_id, receiver_id, content } = req.body;
      

      if (!sender_id || !receiver_id || !content) {
        return res.status(400).json({ error: "Missing fields" });
      }

      // create message
      console.log('Creating message:', { sender_id, receiver_id, content });
      const msg = await Message.create({sender_id, receiver_id, content});

      // update or create conversation

      return res.status(201).json(msg);

    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error" });
    }
  }

  // Fetch full conversation between two users
  static async getConversationMessages(req, res) {
    try {
      const { user1_id, user2_id } = req.params;

      const messages = await Message.getMessageBetween(user1_id, user2_id);

      res.status(200).json(messages);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error" });
    }
  }

  // Mark message as read
  static async markAsRead(req, res) {
    try {
      const { message_id } = req.params;

      const updated = await Message.markRead(message_id);
      res.status(200).json({ updated });
      
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error" });
    }
  }

  static async getLatestMessages(u1, u2, limit, offset) {
  const [rows] = await db.query(
    `SELECT *
     FROM messages
     WHERE (sender_id = ? AND receiver_id = ?)
        OR (sender_id = ? AND receiver_id = ?)
     ORDER BY created_at DESC
     LIMIT ? OFFSET ?`,
    [u1, u2, u2, u1, limit, offset]
  );

  // Return oldest → newest for UI
  return rows.reverse();
}

}

export default MessagesController;
