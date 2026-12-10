import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createProjectService } from '../src/services/projectService.js';
import { createUploadService } from '../src/services/uploadService.js';

function createInMemoryProjectRepo() {
  const store = new Map();
  let numberSeq = 1;

  return {
    async findByLeadOrRegNo(teamLead, registrationNumber) {
      for (const p of store.values()) {
        if (p.teamLead === teamLead || p.registrationNumber === registrationNumber) return p;
      }
      return null;
    },
    async createProject(payload) {
      const id = String(payload._id);
      const doc = { ...payload, _id: id, projectNumber: numberSeq++ };
      store.set(id, doc);
      return doc;
    },
    async saveProject(doc) {
      store.set(String(doc._id), doc);
      return doc;
    },
    async findById(id) {
      return store.get(String(id)) || null;
    },
    async findByIdWithoutBlobs(id) {
      const doc = store.get(String(id));
      if (!doc) return null;
      const { initialImageData, finalImageData, reportData, ...rest } = doc;
      return rest;
    },
    async findByIdWithCreator(id) {
      return store.get(String(id)) || null;
    },
    async findAllWithoutBlobs() {
      return Array.from(store.values()).map(({ initialImageData, finalImageData, reportData, ...rest }) => rest);
    },
    async findByMemberOrCreator(userId, email) {
      return Array.from(store.values()).filter(
        (p) => String(p.createdBy) === String(userId) || p.members.some((m) => m.email === email)
      );
    },
    async findByArtifactFilename(filename) {
      for (const p of store.values()) {
        if (p.initialImageUrl === filename || p.finalImageUrl === filename || p.reportUrl === filename) {
          return p;
        }
      }
      return null;
    },
    async deleteById(id) {
      store.delete(String(id));
    },
    async findDistinctBatches() {
      return Array.from(new Set(Array.from(store.values()).map((p) => p.batch)));
    }
  };
}

describe('projectService and uploadService', () => {
  const studentA = { _id: '507f1f77bcf86cd799439011', email: 'a@test.com', role: 'student' };
  const studentB = { _id: '507f1f77bcf86cd799439022', email: 'b@test.com', role: 'student' };
  const teacher = { _id: '507f1f77bcf86cd799439033', email: 't@test.com', role: 'teacher' };

  const files = {
    initialImage: [{ originalname: 'init.png', mimetype: 'image/png', buffer: Buffer.from('init') }],
    finalImage: [{ originalname: 'final.png', mimetype: 'image/png', buffer: Buffer.from('final') }],
    report: [{ originalname: 'report.pdf', mimetype: 'application/pdf', buffer: Buffer.from('pdf') }]
  };

  it('submits, normalizes batch, strips blobs, enforces ownership, and resolves uploads', async () => {
    const repo = createInMemoryProjectRepo();
    const projectService = createProjectService(repo);
    const uploadService = createUploadService(repo);

    const created = await projectService.submitProject(
      {
        teamLead: 'Alice',
        registrationNumber: 'REG100',
        members: [{ name: 'Bob', registrationNumber: 'REG101', email: 'bob@test.com' }],
        githubLink: 'https://github.com/a/b',
        deploymentLink: 'https://a.vercel.app',
        batch: '24/28'
      },
      files,
      studentA
    );

    assert.equal(created.batch, '2024-28');
    assert.equal(created.initialImageData, undefined);
    assert.ok(created.initialImageUrl.startsWith('project-init-'));

    // Student B cannot access Student A's project
    await assert.rejects(() => projectService.getProjectById(created._id, studentB), /Not authorized/i);

    // Teacher can access and evaluate
    const asTeacher = await projectService.getProjectById(created._id, teacher);
    assert.equal(asTeacher.teamLead, 'Alice');

    const evaluated = await projectService.evaluateProject(created._id, {
      feedback: 'Approved work',
      status: 'Approved',
      marks: [{ studentName: 'Alice', marks: 9 }]
    });
    assert.equal(evaluated.status, 'Approved');

    // Approved project cannot be edited
    await assert.rejects(
      () => projectService.updateProject(created._id, { teamLead: 'New' }, {}, studentA),
      /cannot be edited/i
    );

    // Upload service serves binary artifact from repo
    const artifact = await uploadService.getArtifactByFilename(created.initialImageUrl);
    assert.equal(artifact.mimeType, 'image/png');
    assert.equal(artifact.buffer.toString(), 'init');
  });
});
