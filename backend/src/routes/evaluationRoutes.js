import express from 'express';
import { evaluationController } from '../controllers/evaluationController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.put('/:id', protect, authorize('teacher'), evaluationController.evaluate);

export default router;
