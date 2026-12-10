import { projectService } from '../services/projectService.js';
import { excelExportService } from '../services/excelExportService.js';
import {
  validateEvaluateProjectInput,
  validateObjectId,
  validateSubmitProjectInput,
  validateUpdateProjectInput
} from '../validators/projectValidator.js';

const EXCEL_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export const projectController = {
  async submit(req, res, next) {
    try {
      const input = validateSubmitProjectInput(req.body, req.files);
      const project = await projectService.submitProject(input, req.files, req.user);
      return res.status(201).json(project);
    } catch (error) {
      return next(error);
    }
  },

  async update(req, res, next) {
    try {
      const projectId = validateObjectId(req.params.id, 'project ID');
      const updates = validateUpdateProjectInput(req.body);
      const updated = await projectService.updateProject(projectId, updates, req.files, req.user);
      return res.status(200).json(updated);
    } catch (error) {
      return next(error);
    }
  },

  async getAll(_req, res, next) {
    try {
      const projects = await projectService.getAllProjects();
      return res.status(200).json(projects);
    } catch (error) {
      return next(error);
    }
  },

  async getMine(req, res, next) {
    try {
      const projects = await projectService.getMyProjects(req.user);
      return res.status(200).json(projects);
    } catch (error) {
      return next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const projectId = validateObjectId(req.params.id, 'project ID');
      const project = await projectService.getProjectById(projectId, req.user);
      return res.status(200).json(project);
    } catch (error) {
      return next(error);
    }
  },

  async evaluate(req, res, next) {
    try {
      const projectId = validateObjectId(req.params.id, 'project ID');
      const payload = validateEvaluateProjectInput(req.body);
      const updated = await projectService.evaluateProject(projectId, payload);
      return res.status(200).json(updated);
    } catch (error) {
      return next(error);
    }
  },

  async remove(req, res, next) {
    try {
      const projectId = validateObjectId(req.params.id, 'project ID');
      const result = await projectService.deleteProject(projectId);
      return res.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  },

  async getUniqueBatches(_req, res, next) {
    try {
      const batches = await projectService.getUniqueBatches();
      return res.status(200).json(batches);
    } catch (error) {
      return next(error);
    }
  },

  async getUniqueDepartments(_req, res, next) {
    try {
      const departments = await projectService.getUniqueDepartments();
      return res.status(200).json(departments);
    } catch (error) {
      return next(error);
    }
  },

  async exportSingleExcel(req, res, next) {
    try {
      const projectId = validateObjectId(req.params.id, 'project ID');
      const { buffer, filename } = await excelExportService.generateSingleProjectReport(projectId, req.user);
      const payload = Buffer.from(buffer);
      res.setHeader('Content-Type', EXCEL_MIME);
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', payload.length);
      return res.status(200).send(payload);
    } catch (error) {
      return next(error);
    }
  },

  async exportAllExcel(_req, res, next) {
    try {
      const { buffer, filename } = await excelExportService.generateAllProjectsReport();
      const payload = Buffer.from(buffer);
      res.setHeader('Content-Type', EXCEL_MIME);
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', payload.length);
      return res.status(200).send(payload);
    } catch (error) {
      return next(error);
    }
  }
};
