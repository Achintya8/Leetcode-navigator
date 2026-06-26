import path from 'path';
import dotenv from 'dotenv';
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { connectDB } from './config/db';
import { startCronScheduler } from './jobs/syncQueue';
import { problemsRouter } from './routes/problems';
import { syncRouter } from './routes/sync';
import { listsRouter } from './routes/lists';

const app = express();
const PORT = process.env.PORT || 4000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Connect to MongoDB
connectDB();

// Register Cron scheduler for daily sync
startCronScheduler();

// Middlewares
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
);
app.use(express.json());

// Base health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

// Register routers
app.use('/api/problems', problemsRouter);
app.use('/api/sync', syncRouter);
app.use('/api/lists', listsRouter);

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled Server Exception:', err);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      details: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    },
  });
});

// Start listening
app.listen(PORT, () => {
  console.log(`LeetCode Navigator Express API server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
});
