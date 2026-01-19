import Conversation from "../models/Conversation.js";

class ConversationsController {
  // List all conversations for one user
  static async getUserConversations(req, res) {
    try {
      const { user_id } = req.params;
      const rows = await Conversation.getUserConversations(user_id);
      res.status(200).json(rows);

    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error" });
    }
  }

  static async addConversation(req, res) {
    try {
      const { user1_id, user2_id } = req.body;
      const conversation = await Conversation.addConversation(user1_id, user2_id);
      res.status(201).json(conversation);

    } catch (err) {
      console.error(err);
      if (err.message === "Cannot create conversation with self") {
        res.status(400).json({ error: err.message });
      } else {
        res.status(500).json({ error: "Server error" });
      }
    }
}
}

export default ConversationsController;
