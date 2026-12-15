import FRONTEND_CONFIG from '../config/env';

export function validateProjectUploadFile(fieldName, file) {
  if (!file) return null;

  if (fieldName === 'report') {
    if (file.size > FRONTEND_CONFIG.limits.maxReportBytes) {
      return 'File Too Large: Reports must be under 8MB for stable database storage.';
    }
    return null;
  }

  if (file.size > FRONTEND_CONFIG.limits.maxImageBytes) {
    return 'Image Too Large: Please use a compressed image or screenshot under 2MB.';
  }
  return null;
}

const RASTER_COMPRESSIBLE_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const COMPRESS_MIN_BYTES = 180 * 1024;
const MAX_IMAGE_DIMENSION = 1440;

export async function compressImageForUpload(file) {
  if (
    !file ||
    file.size <= COMPRESS_MIN_BYTES ||
    !RASTER_COMPRESSIBLE_TYPES.has(String(file.type || '').toLowerCase()) ||
    typeof document === 'undefined' ||
    typeof createImageBitmap !== 'function'
  ) {
    return file;
  }

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.drawImage(bitmap, 0, 0, width, height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.82));
    if (!blob || blob.size >= file.size) {
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, '');
    return new File([blob], `${baseName}.webp`, { type: 'image/webp', lastModified: Date.now() });
  } catch {
    return file;
  } finally {
    bitmap?.close?.();
  }
}

export async function prepareSubmissionFiles(files) {
  const [initialImage, finalImage] = await Promise.all([
    compressImageForUpload(files?.initialImage),
    compressImageForUpload(files?.finalImage)
  ]);

  return {
    initialImage,
    finalImage,
    report: files?.report || null
  };
}

export function buildProjectFormData(formData, files) {
  const data = new FormData();
  Object.keys(formData).forEach((key) => {
    if (key === 'members') {
      data.append('members', JSON.stringify(formData.members));
    } else {
      data.append(key, formData[key]);
    }
  });

  if (files?.initialImage) data.append('initialImage', files.initialImage);
  if (files?.finalImage) data.append('finalImage', files.finalImage);
  if (files?.report) data.append('report', files.report);

  return data;
}

export async function pickExcelSaveHandle(suggestedFilename) {
  if (typeof window === 'undefined' || typeof window.showSaveFilePicker !== 'function' || !window.isSecureContext) {
    return { handle: null, cancelled: false };
  }

  try {
    const handle = await window.showSaveFilePicker({
      suggestedName: suggestedFilename,
      types: [
        {
          description: 'Excel Workbook',
          accept: {
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx']
          }
        }
      ]
    });
    return { handle, cancelled: false };
  } catch (err) {
    if (err?.name === 'AbortError') {
      return { handle: null, cancelled: true };
    }
    return { handle: null, cancelled: false };
  }
}

export async function writeBlobToFileHandle(fileHandle, blob) {
  const writable = await fileHandle.createWritable();
  try {
    await writable.write(blob);
    await writable.close();
  } catch (err) {
    try {
      await writable.abort();
    } catch {
      // Ignore abort errors
    }
    throw err;
  }
}

export function extractFilenameFromDisposition(dispositionHeader, fallbackFilename) {
  if (!dispositionHeader) return fallbackFilename;
  const match = /filename\*?=(?:UTF-8''|")?([^";]+)"?/i.exec(dispositionHeader);
  if (!match?.[1]) return fallbackFilename;
  try {
    return decodeURIComponent(match[1].trim());
  } catch {
    return match[1].trim();
  }
}

export function triggerBlobDownload(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}
