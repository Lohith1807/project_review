import { uploadService } from '../services/uploadService.js';

export const uploadController = {
  async getArtifact(req, res, next) {
    try {
      const { mimeType, buffer } = await uploadService.getArtifactByFilename(req.params.filename);
      res.setHeader('Content-Type', mimeType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.status(200).send(buffer);
    } catch (error) {
      return next(error);
    }
  }
};
