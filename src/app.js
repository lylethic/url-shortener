import express from 'express';
import rateLimit from 'express-rate-limit';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';

import apiRoutes from './routes/index.js';

// Import Utils & Middlewares
import swaggerSpec from './swagger.js';
import AppError from './utils/AppError.js';
import errorHandler from './middlewares/errorHandler.js';
import urlController from './controllers/urlController.js';

const app = express();

// ==========================================
// 1. GLOBAL MIDDLEWARES
// ==========================================
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later!' },
});

app.use('/api', apiLimiter);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const allowed = [
        process.env.FRONTEND_URL || 'http://localhost:3000',
        process.env.BASE_URL || 'http://localhost:5000',
      ]
        .flatMap((u) => u.split(','))
        .map((u) => u.trim())
        .filter(Boolean);

      if (allowed.includes(origin)) return callback(null, true);
      callback(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ limit: '1mb', extended: true }));

// ==========================================
// 2. API DOCUMENTATION (SWAGGER)
// ==========================================
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/docs.json', (req, res) => {
  res.json(swaggerSpec);
});

// ==========================================
// 3. API ROUTES (GỌN GÀNG HƠN)
// ==========================================
app.use('/api', apiRoutes);

// ==========================================
// 4. WILDCARD & REDIRECT ROUTES
// ==========================================
app.get('/:shortId', urlController.redirectUrl);

// ==========================================
// 5. ERROR HANDLING
// ==========================================
app.use((req, res, next) => {
  next(new AppError(`Cannot find ${req.originalUrl}`, 404));
});

app.use(errorHandler);

export default app;
