import express from 'express';
const router = express.Router();
import { evaluateProject } from '../controllers/projectController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

// Specific evaluation endpoints if any unique logic is needed outside Project CRUD
router.put('/:id', protect, authorize('teacher'), evaluateProject);

export default router;
