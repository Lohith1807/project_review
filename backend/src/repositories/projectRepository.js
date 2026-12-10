import Project from '../models/Project.js';

const BLOB_EXCLUDE_PROJECTION = '-initialImageData -finalImageData -reportData';

export const projectRepository = {
  async findByLeadOrRegNo(teamLead, registrationNumber) {
    return Project.findOne({
      $or: [{ teamLead }, { registrationNumber }]
    });
  },

  async createProject(projectPayload) {
    const project = new Project(projectPayload);
    return project.save();
  },

  async saveProject(projectDocument) {
    return projectDocument.save();
  },

  async findById(id) {
    return Project.findById(id);
  },

  async findByIdWithoutBlobs(id) {
    return Project.findById(id)
      .select(BLOB_EXCLUDE_PROJECTION)
      .populate('createdBy', 'name email');
  },

  async findByIdWithCreator(id) {
    return Project.findById(id)
      .select(BLOB_EXCLUDE_PROJECTION)
      .populate('createdBy', 'name email')
      .lean();
  },

  async findAllWithoutBlobs() {
    return Project.find()
      .select(BLOB_EXCLUDE_PROJECTION)
      .populate('createdBy', 'name email');
  },

  async findAllWithCreatorSorted() {
    return Project.find()
      .select(BLOB_EXCLUDE_PROJECTION)
      .populate('createdBy', 'name email')
      .sort({ projectNumber: 1 })
      .lean();
  },

  async findByMemberOrCreator(userId, userEmail) {
    return Project.find({
      $or: [
        { createdBy: userId },
        { 'members.email': userEmail }
      ]
    })
      .select(BLOB_EXCLUDE_PROJECTION)
      .sort({ submittedAt: -1 });
  },

  async findByArtifactFilename(filename) {
    return Project.findOne({
      $or: [
        { initialImageUrl: filename },
        { finalImageUrl: filename },
        { reportUrl: filename }
      ]
    });
  },

  async deleteById(id) {
    return Project.findByIdAndDelete(id);
  },

  async findDistinctBatches() {
    return Project.distinct('batch');
  },

  async findDistinctDepartments() {
    return Project.distinct('department');
  }
};
