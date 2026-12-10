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

export function triggerBlobDownload(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}
