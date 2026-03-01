import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';

export const getUserConversations = async (userId) => {
  return await Conversation.find({ participants: userId })
    .populate('participants', 'fullname email')
    .populate('lastMessage')
    .sort({ updatedAt: -1 });
};

export const getConversationMessages = async (conversationId) => {
  return await Message.find({ conversationId })
    .populate('sender', 'fullname email')
    .sort({ createdAt: 1 });
};

export const createConversation = async (participants) => {
  // Check if conversation already exists
  let conversation = await Conversation.findOne({
    participants: { $all: participants, $size: participants.length },
  });

  if (!conversation) {
    conversation = await Conversation.create({ participants });
  }

  return conversation;
};

export const createMessage = async (conversationId, senderId, content) => {
  const newMessage = await Message.create({
    conversationId,
    sender: senderId,
    content,
  });

  await Conversation.findByIdAndUpdate(conversationId, {
    lastMessage: newMessage._id,
  });

  return newMessage;
};
