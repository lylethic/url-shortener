import * as chatService from '../services/chatService.js';
import { catchAsync } from '../utils/catchAsync.js';
import { sendResponse } from '../utils/response.js';

export const getMyConversations = catchAsync(async (req, res) => {
  const conversations = await chatService.getUserConversations(req.user.id);
  sendResponse(res, {
    statusCode: 200,
    message_en: 'Conversations fetched successfully',
    data: conversations,
  });
});

export const getMessages = catchAsync(async (req, res) => {
  const messages = await chatService.getConversationMessages(req.params.conversationId);
  sendResponse(res, {
    statusCode: 200,
    message_en: 'Messages fetched successfully',
    data: messages,
  });
});

export const startConversation = catchAsync(async (req, res) => {
  const { participantId } = req.body;
  const conversation = await chatService.createConversation([req.user.id, participantId]);
  sendResponse(res, {
    statusCode: 201,
    message_en: 'Conversation started',
    data: conversation,
  });
});

export const sendMessage = catchAsync(async (req, res) => {
  const { conversationId } = req.params;
  const { content } = req.body;
  
  const message = await chatService.createMessage(conversationId, req.user.id, content);
  
  // Note: In a real app, you would also trigger a socket.io emit here 
  // to notify the recipient.
  
  sendResponse(res, {
    statusCode: 201,
    message_en: 'Message sent',
    data: message,
  });
});
