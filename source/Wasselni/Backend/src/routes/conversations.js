import express from "express";
import ConversationsController from "../controllers/conversationControllers.js";


const router = express.Router();

router.get("/:user_id", ConversationsController.getUserConversations);
router.post("/", ConversationsController.addConversation);

export default router;
