import path from 'node:path';
import mongoose from 'mongoose';
import { projectRepository } from '../repositories/projectRepository.js';
import { deriveProjectSections, deriveSectionFromRegNo, normalizeBatch, normalizeDepartment, normalizeSection } from '../utils/batchNormalizer.js';
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException
} from '../exceptions/index.js';

function isProjectParticipant(project, user) {
  if (!user) return false;
  if (user.role === 'teacher') return true;
  const creatorId = project.createdBy?._id
    ? project.createdBy._id.toString()
    : project.createdBy?.toString();
  if (creatorId && creatorId === user._id.toString()) return true;
  const userEmail = String(user.email || '').trim().toLowerCase();
  return Array.isArray(project.members) &&
    project.members.some((m) => String(m.email || '').trim().toLowerCase() === userEmail);
}

function attachArtifactFields(projectPayload, projectId, files) {
  if (!files) return;

  if (files.initialImage?.[0]) {
    const file = files.initialImage[0];
    projectPayload.initialImageUrl = `project-init-${projectId}${path.extname(file.originalname)}`;
    projectPayload.initialImageData = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
  }
  if (files.finalImage?.[0]) {
    const file = files.finalImage[0];
    projectPayload.finalImageUrl = `project-final-${projectId}${path.extname(file.originalname)}`;
    projectPayload.finalImageData = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
  }
  if (files.report?.[0]) {
    const file = files.report[0];
    projectPayload.reportUrl = `project-report-${projectId}${path.extname(file.originalname)}`;
    projectPayload.reportData = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
  }
}

function stripArtifactBlobs(projectDoc) {
  const obj = typeof projectDoc?.toObject === 'function' ? projectDoc.toObject() : { ...projectDoc };
  delete obj.initialImageData;
  delete obj.finalImageData;
  delete obj.reportData;
  return obj;
}

export function createProjectService(repo = projectRepository) {
  return {
    async submitProject(input, files, user) {
      const existing = await repo.findByLeadOrRegNo(input.teamLead, input.registrationNumber);
      if (existing) {
        throw new BadRequestException('A project with this lead data already exists');
      }

      const projectId = new mongoose.Types.ObjectId();
      const payload = {
        _id: projectId,
        teamLead: input.teamLead,
        registrationNumber: input.registrationNumber,
        members: input.members,
        githubLink: input.githubLink,
        deploymentLink: input.deploymentLink,
        status: 'Submitted',
        submittedAt: new Date(),
        createdBy: user._id,
        deadline: input.deadline,
        batch: normalizeBatch(input.batch),
        department: normalizeDepartment(input.department),
        section: normalizeSection(input.section) || deriveSectionFromRegNo(input.registrationNumber),
        sections: deriveProjectSections({
          registrationNumber: input.registrationNumber,
          section: input.section,
          members: input.members
        })
      };

      attachArtifactFields(payload, projectId, files);
      const saved = await repo.createProject(payload);
      return stripArtifactBlobs(saved);
    },

    async updateProject(projectId, updates, files, user) {
      const project = await repo.findById(projectId);
      if (!project) {
        throw new NotFoundException('Project not found');
      }

      if (project.createdBy.toString() !== user._id.toString() && user.role !== 'teacher') {
        throw new ForbiddenException('Not authorized');
      }

      if (project.status === 'Approved') {
        throw new BadRequestException('Approved projects cannot be edited');
      }

      if (updates.teamLead) project.teamLead = updates.teamLead;
      if (updates.registrationNumber) project.registrationNumber = updates.registrationNumber;
      if (updates.members) project.members = updates.members;
      if (updates.githubLink) project.githubLink = updates.githubLink;
      if (updates.deploymentLink !== undefined) project.deploymentLink = updates.deploymentLink;
      if (updates.batch) project.batch = normalizeBatch(updates.batch);
      if (updates.department) project.department = normalizeDepartment(updates.department);
      if (updates.section) {
        project.section = normalizeSection(updates.section);
      } else if (updates.registrationNumber) {
        project.section = deriveSectionFromRegNo(updates.registrationNumber) || project.section;
      }
      if (updates.section || updates.registrationNumber || updates.members) {
        project.sections = deriveProjectSections({
          registrationNumber: project.registrationNumber,
          section: project.section,
          members: project.members
        });
      }

      attachArtifactFields(project, project._id, files);

      if (user.role === 'student') {
        project.status = 'Submitted';
      }

      const updated = await repo.saveProject(project);
      return stripArtifactBlobs(updated);
    },

    async getAllProjects() {
      return repo.findAllWithoutBlobs();
    },

    async getMyProjects(user) {
      return repo.findByMemberOrCreator(user._id, user.email);
    },

    async getProjectById(projectId, user) {
      const project = await repo.findByIdWithoutBlobs(projectId);
      if (!project) {
        throw new NotFoundException('Project not found');
      }
      if (!isProjectParticipant(project, user)) {
        throw new ForbiddenException('Not authorized to view this project');
      }
      return project;
    },

    async evaluateProject(projectId, { feedback, status, marks }) {
      const project = await repo.findById(projectId);
      if (!project) {
        throw new NotFoundException('Project not found');
      }

      project.feedback = feedback;
      project.status = status;
      project.marks = marks;

      const updated = await repo.saveProject(project);
      return stripArtifactBlobs(updated);
    },

    async deleteProject(projectId) {
      const project = await repo.findById(projectId);
      if (!project) {
        throw new NotFoundException('Project not found');
      }
      await repo.deleteById(projectId);
      return { message: 'Project and associated artifacts purged successfully' };
    },

    async getUniqueBatches() {
      const batches = await repo.findDistinctBatches();
      return batches.filter(Boolean).sort();
    },

    async getUniqueDepartments() {
      const departments = await repo.findDistinctDepartments();
      return departments.filter(Boolean).sort();
    },

    async getProjectForExport(projectId, user) {
      const project = await repo.findByIdWithCreator(projectId);
      if (!project) {
        throw new NotFoundException('Project not found');
      }
      if (!isProjectParticipant(project, user)) {
        throw new ForbiddenException('Not authorized to export this project');
      }
      return project;
    }
  };
}

export const projectService = createProjectService();
