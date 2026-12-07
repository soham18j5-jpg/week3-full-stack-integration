import cors from 'cors';
import express from 'express';
import multer from 'multer';
import { resolveUploadDir } from './middleware/uploadMiddleware.js';
import imageRoutes from './routes/imageRoutes.js';

const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5174')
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
    service: 'Image Upload API (Multer)',
    status: 'ok',
    endpoints: {
      listImages: 'GET /api/images',
      uploadImage: 'POST /api/images (multipart/form-data, field: image)',
      deleteImage: 'DELETE /api/images/:id',
    },
  });
});

app.use('/api/images', imageRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File exceeds maximum allowed size' });
    }
    return res.status(400).json({ message: err.message });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({ message: err.message || 'Internal server error' });
});

export default app;
