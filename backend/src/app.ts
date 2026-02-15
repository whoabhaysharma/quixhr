import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import compression from 'compression';
import hpp from 'hpp';

import { globalErrorHandler, loggerMiddleware } from './shared/middleware';
import { AppError } from './utils/appError';

// Route Imports
import { authRoutes } from './modules/auth';
import { organizationRoutes } from './modules/organizations';
import { usersRoutes } from './modules/users';
import { leavesRoutes } from './modules/leaves';

const app = express();

// Trust Proxy (Required when running behind Nginx/Docker/Load Balancers)
app.set('trust proxy', 1);

// ==========================================
// 1. GLOBAL MIDDLEWARES
// ==========================================

// Security Headers
app.use(helmet());

// CORS - Restricted to your frontend in production
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);

    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:3001',
      process.env.FRONTEND_URL
    ].filter(Boolean) as string[];

    // Check if origin is in allowed list or if it's a localhost URL (for loose dev matching)
    if (allowedOrigins.includes(origin) || origin.startsWith('http://localhost:')) {
      callback(null, true);
    } else {
      console.error('CORS Blocked:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

// Performance
app.use(compression());

// Body Parsing & Security
app.use(express.json({ limit: '10kb' })); // Protection against large payloads
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(hpp()); // Prevent Parameter Pollution

// Logging (Custom Middleware) - Placed after body parsing to capture body
app.use(loggerMiddleware);

// Logging (Morgan for dev - optional, can be removed if winston is enough)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ==========================================
// 2. ROUTES
// ==========================================

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'up', timestamp: new Date().toISOString() });
});

// Versioned Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/organizations', organizationRoutes);
app.use('/api/v1/users', usersRoutes);
app.use('/api/v1/leaves', leavesRoutes);

// ==========================================
// 3. ERROR HANDLING
// ==========================================

// Handle Undefined Routes
app.all('*', (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global Error Middleware
app.use(globalErrorHandler);

export default app;