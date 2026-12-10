import { v2 as cloudinary } from 'cloudinary';
import { ENV } from '../config/env.js';
import { logger } from './logger.js';

if (ENV.CLOUDINARY_CLOUD_NAME && ENV.CLOUDINARY_API_KEY && ENV.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: ENV.CLOUDINARY_CLOUD_NAME,
    api_key: ENV.CLOUDINARY_API_KEY,
    api_secret: ENV.CLOUDINARY_API_SECRET
  });
}

export function isCloudinaryConfigured() {
  return Boolean(ENV.CLOUDINARY_CLOUD_NAME && ENV.CLOUDINARY_API_KEY && ENV.CLOUDINARY_API_SECRET);
}

export async function uploadToCloudinary(filePath, folder = 'vef_projects') {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder,
      resource_type: 'auto'
    });
    return result.secure_url;
  } catch (error) {
    logger.error('Cloudinary Upload Error', { message: error.message });
    throw error;
  }
}

export default cloudinary;
