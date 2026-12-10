import { projectRepository } from '../repositories/projectRepository.js';
import { NotFoundException } from '../exceptions/index.js';

export function createUploadService(repo = projectRepository) {
  return {
    async getArtifactByFilename(filename) {
      const cleanName = String(filename || '').trim();
      if (!cleanName) {
        throw new NotFoundException('Artifact not found');
      }

      const project = await repo.findByArtifactFilename(cleanName);
      if (!project) {
        throw new NotFoundException('Artifact not found');
      }

      let base64Data = '';
      if (project.initialImageUrl === cleanName) base64Data = project.initialImageData;
      else if (project.finalImageUrl === cleanName) base64Data = project.finalImageData;
      else if (project.reportUrl === cleanName) base64Data = project.reportData;

      if (!base64Data || !base64Data.includes(',')) {
        throw new NotFoundException('Artifact data is unavailable');
      }

      const [header, encoded] = base64Data.split(',');
      const mimeMatch = header.match(/:(.*?);/);
      const mimeType = mimeMatch?.[1] || 'application/octet-stream';
      const buffer = Buffer.from(encoded, 'base64');

      return { mimeType, buffer };
    }
  };
}

export const uploadService = createUploadService();
