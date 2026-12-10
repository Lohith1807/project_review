import process from 'node:process';
import userRoutes from './userRoutes.js';
import projectRoutes from './projectRoutes.js';
import evaluationRoutes from './evaluationRoutes.js';
import uploadRoutes from './uploadRoutes.js';

export function registerRoutes(app) {
  app.get(['/health', '/api/health'], (_req, res) => {
    res.status(200).json({
      status: 'ok',
      message: 'Backend is operational',
      uptime: process.uptime()
    });
  });

  app.use('/api/users', userRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/evaluations', evaluationRoutes);
  app.use('/api/uploads', uploadRoutes);
}
