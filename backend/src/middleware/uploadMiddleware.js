import multer from 'multer';

// Per-request memory storage ensures stateless handling across serverless or multi-instance nodes
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB per file
    fieldSize: 20 * 1024 * 1024 // 20MB for fields
  }
});

export const uploadProjectFiles = upload.fields([
  { name: 'initialImage', maxCount: 1 },
  { name: 'finalImage', maxCount: 1 },
  { name: 'report', maxCount: 1 }
]);
