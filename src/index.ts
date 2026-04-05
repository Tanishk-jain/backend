import 'reflect-metadata';
import dotenv from 'dotenv';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import AppDataSource from './database/connection';
import { errorHandler, asyncHandler } from './middleware/errorHandler';
import { authenticateUser } from './middleware/auth';
import { sendSuccess } from './utils/helpers';

// Load environment variables
dotenv.config();

// Import routes
import userRoutes from './routes/userRoutes';
import recordRoutes from './routes/recordRoutes';
import categoryRoutes from './routes/categoryRoutes';
import dashboardRoutes from './routes/dashboardRoutes';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Authentication middleware
app.use(authenticateUser);

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  sendSuccess(res, { status: 'ok', timestamp: new Date() }, 'API is healthy');
});

// API routes
app.use('/api/users', userRoutes);
app.use('/api/records', recordRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/dashboard', dashboardRoutes);

// API documentation endpoint
app.get('/api', (req: Request, res: Response) => {
  sendSuccess(res, {
    message: 'Finance Dashboard Backend API',
    version: '1.0.0',
    endpoints: {
      users: '/api/users',
      records: '/api/records',
      categories: '/api/categories',
      dashboard: '/api/dashboard',
      health: '/health',
    },
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
  });
});

// Error handling middleware
app.use(errorHandler);

// Initialize database and start server
const startServer = async () => {
  try {
    // Initialize database connection
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
      console.log('Database connection established');
    }

    // Start server
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log('API Documentation: GET /api');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export default app;
