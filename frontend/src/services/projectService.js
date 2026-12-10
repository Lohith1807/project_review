import apiClient from './apiClient';
import { triggerBlobDownload } from '../utils/fileHelpers';

async function downloadExcelEndpoint(endpoint, fallbackFilename) {
  const response = await apiClient.get(endpoint, { responseType: 'blob' });

  if (response.data && response.data.size < 150) {
    try {
      const text = await response.data.text();
      const parsed = JSON.parse(text);
      if (parsed?.message) {
        throw new Error(parsed.message);
      }
    } catch (err) {
      if (err instanceof Error && !(err instanceof SyntaxError)) {
        throw err;
      }
    }
  }

  triggerBlobDownload(response.data, fallbackFilename);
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
    const res = await apiClient.post('/api/projects/submit', formData);
    return res.data;
  },

  async updateProject(id, formData) {
    const res = await apiClient.put(`/api/projects/update/${id}`, formData);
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
    const filename = `Project_Review_PROJ-${projectNumber}_${timestamp}.xlsx`;
    await downloadExcelEndpoint(`/api/projects/export-excel/${id}`, filename);
  },

  async exportAllProjectsExcel() {
    const date = new Date();
    const pad = (n) => n.toString().padStart(2, '0');
    const timestamp = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
    const filename = `Project_Review_Registry_${timestamp}.xlsx`;
    await downloadExcelEndpoint('/api/projects/export-all', filename);
  }
};

export default projectService;
