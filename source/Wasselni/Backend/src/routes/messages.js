import express from "express";
import MessagesController from "../controllers/messagesControllers.js";

const router = express.Router();

router.post("/", MessagesController.sendMessage);

router.get("/:user1_id/:user2_id", MessagesController.getConversationMessages);

router.put("/read/:message_id", MessagesController.markAsRead);

router.get("/latest/:user1_id/:user2_id", async (req, res) => {
  try {
    const { user1_id, user2_id } = req.params;
    const limit = parseInt(req.query.limit) || 10;
    const offset = parseInt(req.query.offset) || 0;

    const messages = await MessagesController.getLatestMessages(
      user1_id,
      user2_id,
      limit,
      offset
    );

    res.json(messages);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
