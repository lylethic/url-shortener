import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import Message from '../models/Message.js';
import Conversation from '../models/Conversation.js';

const JWT_SECRET = process.env.SECRETKEY;

export const initSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  // Authentication Middleware for Socket.io
  io.use((socket, next) => {
    const token =
      socket.handshake.auth.token || socket.handshake.headers.authorization;

    if (!token) {
      return next(new Error('Authentication error: No token provided'));
    }

    try {
      const actualToken = token.startsWith('Bearer ') ? token.slice(7) : token;
      const payload = jwt.verify(actualToken, JWT_SECRET);
      socket.user = {
        id: payload.sub,
        roleId: payload.roleId,
      };
      next();
    } catch (err) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user.id}`);

    // Join a private room for the user
    socket.join(socket.user.id);

    // Join conversation rooms
    socket.on('join_conversation', (conversationId) => {
      socket.join(conversationId);
      console.log(
        `User ${socket.user.id} joined conversation: ${conversationId}`,
      );
    });

    // Handle sending message
    socket.on('send_message', async (data) => {
      const { conversationId, content } = data;

      try {
        const newMessage = await Message.create({
          conversationId,
          sender: socket.user.id,
          content,
        });

        await Conversation.findByIdAndUpdate(conversationId, {
          lastMessage: newMessage._id,
        });

        // Broadcast to the conversation room
        io.to(conversationId).emit('receive_message', newMessage);
      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.id}`);
    });
  });

  return io;
};
