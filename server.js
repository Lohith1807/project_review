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

// Middlewares
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ limit: '25mb', extended: true }));
app.use(cors());

// --- EMS-STYLE DATA INTERCEPTOR (Vercel Fix) ---
import Project from './api/models/Project.js';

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
    console.error('Interceptor Panic:', err);
  }
  next();
});

// Static assets
app.use('/api/uploads', express.static(path.join(__dirname, 'api/uploads')));
app.use(express.static(path.join(__dirname, 'dist')));

// Database connection
const MONGODB_URI = process.env.MONGODB_URI;
mongoose.connect(MONGODB_URI, { 
  maxPoolSize: 50, 
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000 
})
  .then(() => console.log('✅ Synchronized with MongoDB Atlas Cluster'))
  .catch(err => console.error('❌ Connectivity Terminal Error:', err));

// Route Imports
import userRoutes from './api/routes/userRoutes.js';
import projectRoutes from './api/routes/projectRoutes.js';

app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);

// Fallback for React SPA (Essential for fixing 404 on refresh)
app.get('*', (req, res) => {
  res.sendFile(path.resolve(__dirname, 'dist/index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Portal Live and Secure on Port ${PORT}`);
});

export default app;
