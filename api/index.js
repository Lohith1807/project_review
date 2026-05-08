import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load env vars
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL ? (process.env.FRONTEND_URL.includes(',') ? process.env.FRONTEND_URL.split(',') : process.env.FRONTEND_URL) : true,
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend is operational' });
});

// Self-ping to keep Render awake (every 14 minutes)
const keepAlive = () => {
  const url = process.env.BACKEND_URL;
  if (url && url.includes('render.com')) {
    const protocol = url.startsWith('https') ? import('https') : import('http');
    setInterval(async () => {
      try {
        const lib = await protocol;
        lib.get(`${url}/api/health`, (res) => {
          if (res.statusCode === 200) console.log('💓 Keep-alive ping sent successfully');
        }).on('error', (err) => {
          console.error('💔 Keep-alive ping failed:', err.message);
        });
      } catch (err) {
        console.error('💔 Keep-alive ping setup failed:', err.message);
      }
    }, 14 * 60 * 1000);
  }
};
keepAlive();

// Database connection - Only connect if MONGODB_URI is provided
if (process.env.MONGODB_URI) {
  console.log('📡 Connecting to MongoDB...');
  mongoose.connect(process.env.MONGODB_URI, {
    maxPoolSize: 50,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  })
    .then(() => console.log('✅ Connected to MongoDB Atlas'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err.message));
} else {
  console.warn('⚠️ MONGODB_URI not set - database features will be unavailable');
}

// Import Project Model for Interceptor
import Project from './models/Project.js';

// --- DATA INTERCEPTOR (Vercel Image Server Fix) ---
app.get('/api/uploads/:filename', async (req, res, next) => {
  try {
    const filename = req.params.filename;
    // Intercept and serve Base64 data from MongoDB directly
    const project = await Project.findOne({
      $or: [
        { initialImageUrl: filename },
        { finalImageUrl: filename },
        { reportUrl: filename }
      ]
    });

    if (project) {
      let base64Data = '';
      if (project.initialImageUrl === filename) base64Data = project.initialImageData;
      else if (project.finalImageUrl === filename) base64Data = project.finalImageData;
      else if (project.reportUrl === filename) base64Data = project.reportData;

      if (base64Data && base64Data.includes(',')) {
        const parts = base64Data.split(',');
        const mime = parts[0].match(/:(.*?);/)[1];
        const buffer = Buffer.from(parts[1], 'base64');
        res.setHeader('Content-Type', mime);
        return res.send(buffer);
      }
    }
  } catch (err) {
    console.error('Interceptor Error:', err);
  }
  next();
});

// Routes - Import and use
import userRoutes from './routes/userRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import evaluationRoutes from './routes/evaluationRoutes.js';

app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/evaluations', evaluationRoutes);

// 404 handler for API routes
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'API endpoint not found' });
});

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  res.status(statusCode).json({
    message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
  });
});

// For local development
if (process.env.NODE_ENV === 'development' || !process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
}

// Export for Vercel serverless
export default app;
