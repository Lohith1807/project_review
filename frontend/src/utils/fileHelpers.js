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
