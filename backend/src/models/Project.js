import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  teamLead: {
    type: String,
    required: true,
    trim: true
  },
  registrationNumber: {
    type: String,
    required: true,
    trim: true
  },
  members: [{
    name: { type: String, required: true },
    registrationNumber: { type: String, required: true },
    email: { type: String, required: true }
  }],
  githubLink: {
    type: String,
    required: true,
    trim: true
  },
  deploymentLink: {
    type: String,
    trim: true
  },
  reportUrl: {
    type: String,
    required: true
  },
  reportData: String,
  initialImageUrl: {
    type: String,
    required: true
  },
  initialImageData: String,
  finalImageUrl: {
    type: String,
    required: true
  },
  finalImageData: String,
  status: {
    type: String,
    enum: ['Pending', 'Submitted', 'Approved', 'Needs Improvement'],
    default: 'Pending'
  },
  submittedAt: {
    type: Date
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  deadline: {
    type: Date
  },
  marks: [{
    studentName: String,
    marks: Number
  }],
  feedback: {
    type: String
  },
  description: {
    type: String
  },
  projectNumber: {
    type: Number,
    unique: true
  },
  batch: {
    type: String,
    required: true,
    trim: true
  },
  department: {
    type: String,
    trim: true,
    default: ''
  },
  section: {
    type: String,
    trim: true,
    default: ''
  },
  sections: [{
    type: String,
    trim: true
  }]
}, { timestamps: true });

projectSchema.index({ initialImageUrl: 1 });
projectSchema.index({ finalImageUrl: 1 });
projectSchema.index({ reportUrl: 1 });
projectSchema.index({ batch: 1 });
projectSchema.index({ department: 1 });
projectSchema.index({ section: 1 });
projectSchema.index({ sections: 1 });

projectSchema.pre('save', async function (next) {
  if (this.isNew && !this.projectNumber) {
    const lastProject = await this.constructor
      .findOne({}, { projectNumber: 1 }, { sort: { projectNumber: -1 } })
      .lean();
    if (lastProject && lastProject.projectNumber) {
      this.projectNumber = lastProject.projectNumber + 1;
    } else {
      this.projectNumber = 1;
    }
  }
  next();
});

const Project = mongoose.model('Project', projectSchema);
export default Project;
