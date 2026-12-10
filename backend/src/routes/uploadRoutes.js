import express from 'express';
import { uploadController } from '../controllers/uploadController.js';

const router = express.Router();

router.get('/:filename', uploadController.getArtifact);

export default router;
