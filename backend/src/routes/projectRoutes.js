import express from 'express';
import { projectController } from '../controllers/projectController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { uploadProjectFiles } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Static and collection routes are registered before parameterized /:id routes
router.post('/submit', protect, authorize('student'), uploadProjectFiles, projectController.submit);
router.get('/all', protect, authorize('teacher'), projectController.getAll);
router.get('/my', protect, authorize('student'), projectController.getMine);
router.get('/export-all', protect, authorize('teacher'), projectController.exportAllExcel);
router.get('/batches/unique', protect, projectController.getUniqueBatches);
router.get('/departments/unique', protect, projectController.getUniqueDepartments);

router.put('/update/:id', protect, uploadProjectFiles, projectController.update);
router.put('/evaluate/:id', protect, authorize('teacher'), projectController.evaluate);
router.get('/export-excel/:id', protect, projectController.exportSingleExcel);
router.get('/:id', protect, projectController.getById);
router.delete('/:id', protect, authorize('teacher'), projectController.remove);

export default router;
