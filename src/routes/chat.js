import express from 'express';
import * as chatController from '../controllers/chatController.js';
import { requireAuth } from '../middlewares/auth.js';

const router = express.Router();

router.use(requireAuth);

router.get('/conversations', chatController.getMyConversations);
router.post('/conversations', chatController.startConversation);
router.get('/conversations/:conversationId/messages', chatController.getMessages);
router.post('/conversations/:conversationId/messages', chatController.sendMessage);

export default router;
