// Must be the very first import so env vars are available to all modules
import 'dotenv/config';
import mongoose from 'mongoose';
import http from 'http';
import app from './app.js';
import { initSocket } from './services/socketService.js';

const server = http.createServer(app);
initSocket(server);

mongoose
  .connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/url-shortener')
  .then(() => {
    console.log('MongoDB connected');
    server.listen(process.env.PORT || 5000, () => {
      console.log(`Server running on port ${process.env.PORT || 5000}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error);
  });
