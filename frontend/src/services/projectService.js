import apiClient from './apiClient';
import {
  extractFilenameFromDisposition,
  pickExcelSaveHandle,
  triggerBlobDownload,
  writeBlobToFileHandle
} from '../utils/fileHelpers';

async function parseErrorBlobMessage(blob) {
  if (!(blob instanceof Blob)) return null;
  try {
    const text = await blob.text();
    const parsed = JSON.parse(text);
    return parsed?.message || parsed?.error || null;
  } catch {
    return null;
  }
}

async function downloadExcelEndpoint(endpoint, suggestedFilename) {
  // Prompt save path immediately while user click gesture is active
  const { handle, cancelled } = await pickExcelSaveHandle(suggestedFilename);
  if (cancelled) return { cancelled: true };

  let response;
  try {
    response = await apiClient.get(endpoint, { responseType: 'blob' });
  } catch (err) {
    if (handle) {
      await handle.remove?.().catch(() => {});
    }
    const blobMsg = await parseErrorBlobMessage(err?.response?.data);
    throw new Error(blobMsg || err?.message || 'Failed to download Excel report');
  }

  const contentType = response.headers?.['content-type'] || '';
  if (contentType.includes('application/json') || !(response.data instanceof Blob) || response.data.size === 0) {
    if (handle) {
      await handle.remove?.().catch(() => {});
    }
    const blobMsg = await parseErrorBlobMessage(response.data);
    throw new Error(blobMsg || 'Received invalid Excel response from server');
  }

  if (handle) {
    await writeBlobToFileHandle(handle, response.data);
    return { cancelled: false };
  }

  const resolvedFilename = extractFilenameFromDisposition(
    response.headers?.['content-disposition'],
    suggestedFilename
  );
  triggerBlobDownload(response.data, resolvedFilename);
  return { cancelled: false };
}

export const projectService = {
  async getUniqueBatches() {
    const res = await apiClient.get('/api/projects/batches/unique');
    return Array.isArray(res.data) ? [...res.data].sort() : [];
  },

  async getUniqueDepartments() {
    const res = await apiClient.get('/api/projects/departments/unique');
    return Array.isArray(res.data) ? [...res.data].sort() : [];
  },

  async getMyProjects() {
    const res = await apiClient.get('/api/projects/my');
    return Array.isArray(res.data) ? res.data : [];
  },

  async getAllProjects() {
    const res = await apiClient.get('/api/projects/all');
    return Array.isArray(res.data) ? res.data : [];
  },

  async getProjectById(id) {
    const res = await apiClient.get(`/api/projects/${id}`);
    return res.data;
  },

  async submitProject(formData) {
    const res = await apiClient.post('/api/projects/submit', formData, { timeout: 120000 });
    return res.data;
  },

  async updateProject(id, formData) {
    const res = await apiClient.put(`/api/projects/update/${id}`, formData, { timeout: 120000 });
    return res.data;
  },

  async evaluateProject(id, payload) {
    const res = await apiClient.put(`/api/projects/evaluate/${id}`, payload);
    return res.data;
  },

  async deleteProject(id) {
    const res = await apiClient.delete(`/api/projects/${id}`);
    return res.data;
  },

  async exportProjectExcel(id, projectNumber = 1) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19).replace('T', '_');
    const filename = `Team_${projectNumber}_Project_Review_${timestamp}.xlsx`;
    return downloadExcelEndpoint(`/api/projects/export-excel/${id}`, filename);
  },

  async exportAllProjectsExcel() {
    const date = new Date();
    const pad = (n) => n.toString().padStart(2, '0');
    const timestamp = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
    const filename = `All_Teams_Project_Review_${timestamp}.xlsx`;
    return downloadExcelEndpoint('/api/projects/export-all', filename);
  }
};

export default projectService;
