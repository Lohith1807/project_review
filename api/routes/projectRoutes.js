import express from 'express';
const router = express.Router();
import { 
  submitProject, 
  updateProject, 
  getProjects, 
  getMyProject, 
  getProjectById,
  evaluateProject,
  deleteProject,
  exportProjectExcel,
  exportAllProjectsExcel,
  getUniqueBatches
} from '../controllers/projectController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Memory storage is essential for Vercel functions (no persistent local disk available)
const storage = multer.memoryStorage();

const upload = multer({ 
  storage,
  limits: { 
    fileSize: 10 * 1024 * 1024, // 10MB per file
    fieldSize: 20 * 1024 * 1024 // 20MB for fields (needed for base64)
  }
});

const uploadFields = upload.fields([
  { name: 'initialImage', maxCount: 1 },
  { name: 'finalImage', maxCount: 1 },
  { name: 'report', maxCount: 1 }
]);

router.post('/submit', protect, authorize('student'), uploadFields, submitProject);
router.put('/update/:id', protect, uploadFields, updateProject);
router.get('/all', protect, authorize('teacher'), getProjects);
router.get('/my', protect, authorize('student'), getMyProject);
router.get('/:id', protect, getProjectById);
router.put('/evaluate/:id', protect, authorize('teacher'), evaluateProject);
router.get('/export-excel/:id', protect, exportProjectExcel);
router.get('/export-all', protect, authorize('teacher'), exportAllProjectsExcel);
router.get('/batches/unique', protect, getUniqueBatches);
router.delete('/:id', protect, authorize('teacher'), deleteProject);

export default router;
