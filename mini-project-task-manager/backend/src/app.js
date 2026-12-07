import cors from 'cors';
import express from 'express';
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { resolveUploadDir } from './middleware/uploadMiddleware.js';

const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5175')
  .split(',')
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());
app.use('/uploads', (req, res, next) => {
  express.static(resolveUploadDir())(req, res, next);
});

app.get('/', (_req, res) => {
  res.status(200).json({
    service: 'Task Manager API (Mini Project)',
    status: 'ok',
    endpoints: {
      auth: '/api/auth',
      tasks: '/api/tasks',
      stats: '/api/tasks/stats',
    },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
