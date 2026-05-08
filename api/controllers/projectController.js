import fs from 'fs';
import path from 'path';
import ExcelJS from 'exceljs';
import Project from '../models/Project.js';

const normalizeBatch = (batch) => {
  if (!batch) return '';
  // Remove all spaces and normalize separators
  const cleaned = batch.replace(/\s+/g, '').replace(/\//g, '-');
  const parts = cleaned.split('-');
  
  if (parts.length === 2) {
    let start = parts[0];
    let end = parts[1];
    
    // Normalize start year (e.g., 24 -> 2024)
    if (start.length === 2) start = '20' + start;
    // Normalize end year (e.g., 2028 -> 28)
    if (end.length === 4) end = end.substring(2);
    
    if (start.length === 4 && end.length === 2) {
      return `${start}-${end}`;
    }
  }
  return cleaned.toUpperCase(); // Fallback for single years or other formats
};

export const submitProject = async (req, res) => {
  try {
    const { teamLead, registrationNumber, members, githubLink, deploymentLink, deadline, batch } = req.body;
    
    // Check if team lead or registration number already submitted
    const existing = await Project.findOne({ 
      $or: [{ teamLead }, { registrationNumber }] 
    });
    if (existing) {
      return res.status(400).json({ message: 'A project with this lead data already exists' });
    }

    const project = new Project({
      teamLead,
      registrationNumber,
      members: JSON.parse(members || '[]'),
      githubLink,
      deploymentLink,
      status: 'Submitted',
      submittedAt: new Date(),
      createdBy: req.user._id,
      deadline,
      batch: normalizeBatch(batch)
    });

    if (req.files) {
      if (req.files['initialImage']?.[0]) {
        const file = req.files['initialImage'][0];
        project.initialImageUrl = `project-init-${project._id}${path.extname(file.originalname)}`;
        project.initialImageData = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
      }
      if (req.files['finalImage']?.[0]) {
        const file = req.files['finalImage'][0];
        project.finalImageUrl = `project-final-${project._id}${path.extname(file.originalname)}`;
        project.finalImageData = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
      }
      if (req.files['report']?.[0]) {
        const file = req.files['report'][0];
        project.reportUrl = `project-report-${project._id}${path.extname(file.originalname)}`;
        project.reportData = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
      }
    }

    await project.save();
    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (project.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (project.status === 'Approved') {
      return res.status(400).json({ message: 'Approved projects cannot be edited' });
    }

    const { teamLead, registrationNumber, members, githubLink, deploymentLink, batch } = req.body;
    
    project.teamLead = teamLead || project.teamLead;
    project.registrationNumber = registrationNumber || project.registrationNumber;
    if (members) project.members = JSON.parse(members);
    project.githubLink = githubLink || project.githubLink;
    project.deploymentLink = deploymentLink || project.deploymentLink;
    if (batch) project.batch = normalizeBatch(batch);

    // Handle File Updates if provided (Local Storage + Base64)
    if (req.files) {
      if (req.files['initialImage']?.[0]) {
        const file = req.files['initialImage'][0];
        project.initialImageUrl = `project-init-${project._id}${path.extname(file.originalname)}`;
        project.initialImageData = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
      }
      if (req.files['finalImage']?.[0]) {
        const file = req.files['finalImage'][0];
        project.finalImageUrl = `project-final-${project._id}${path.extname(file.originalname)}`;
        project.finalImageData = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
      }
      if (req.files['report']?.[0]) {
        const file = req.files['report'][0];
        project.reportUrl = `project-report-${project._id}${path.extname(file.originalname)}`;
        project.reportData = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
      }
    }
    
    if (req.user.role === 'student') {
      project.status = 'Submitted';
    }

    const updated = await project.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find()
      .select('-initialImageData -finalImageData -reportData')
      .populate('createdBy', 'name email');
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyProject = async (req, res) => {
  try {
    // Find ALL projects where user is creator OR user's email is in members list
    const projects = await Project.find({ 
      $or: [
        { createdBy: req.user._id },
        { 'members.email': req.user.email }
      ]
    }).select('-initialImageData -finalImageData -reportData').sort({ submittedAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    // File cleanup logic
    const filesToDelete = [project.initialImageUrl, project.finalImageUrl, project.reportUrl];
    filesToDelete.forEach(url => {
        if (url && url.startsWith('/api/uploads/')) {
            const filename = url.replace('/api/uploads/', '');
            const filePath = path.join(process.cwd(), 'api', 'uploads', filename);
            if (fs.existsSync(filePath)) {
                try { fs.unlinkSync(filePath); } catch (e) { console.error(`Failed to delete ${filePath}`); }
            }
        }
    });

    await Project.findByIdAndDelete(req.params.id);
    res.json({ message: "Project and associated artifacts purged successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .select('-initialImageData -finalImageData -reportData')
      .populate('createdBy', 'name email');
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const evaluateProject = async (req, res) => {
  try {
    const { feedback, status, marks } = req.body;
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    project.feedback = feedback;
    project.status = status;
    project.marks = marks; // Expected array of {studentName, marks}

    if (status === 'Approved') {
       // Lock additional marks or logic if needed
    }

    const updated = await project.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const exportProjectExcel = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('createdBy', 'name email');
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Project Review');

    worksheet.columns = [
      { header: 'Project ID', key: 'projectId', width: 15 },
      { header: 'Team Lead Name', key: 'teamLeadName', width: 25 },
      { header: 'Lead Roll No', key: 'teamLeadRoll', width: 20 },
      { header: 'Lead Email ID', key: 'teamLeadEmail', width: 30 },
      { header: 'Student Name', key: 'studentName', width: 25 },
      { header: 'Student Roll No', key: 'studentRoll', width: 20 },
      { header: 'Student Email ID', key: 'studentEmail', width: 30 },
      { header: 'Marks Awarded', key: 'marks', width: 15 },
      { header: 'Project Status', key: 'status', width: 20 },
      { header: 'Batch', key: 'batch', width: 15 },
    ];

    // Find marks for lead
    const leadMarks = project.marks?.find(m => m.studentName === project.teamLead)?.marks || 0;
    
    // Add row for Team Lead
    worksheet.addRow({
      projectId: `PROJ-${project.projectNumber || 1}`,
      teamLeadName: project.teamLead,
      teamLeadRoll: project.registrationNumber,
      teamLeadEmail: project.createdBy?.email || 'N/A',
      studentName: `${project.teamLead} (Lead)`,
      studentRoll: project.registrationNumber,
      studentEmail: project.createdBy?.email || 'N/A',
      marks: leadMarks,
      status: project.status,
      batch: project.batch
    });

    // Add rows for Team Members
    project.members.forEach(member => {
      const memberMarks = project.marks?.find(m => m.studentName === member.name)?.marks || 0;
      worksheet.addRow({
        projectId: `PROJ-${project.projectNumber || 1}`,
        teamLeadName: project.teamLead,
        teamLeadRoll: project.registrationNumber,
        teamLeadEmail: project.createdBy?.email || 'N/A',
        studentName: member.name,
        studentRoll: member.registrationNumber,
        studentEmail: member.email,
        marks: memberMarks,
        status: project.status,
        batch: project.batch
      });
    });

    // Styling
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE11D48' }
    };
    worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

    // Set response headers
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    
    // Generate unique name for every download
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `Project_Review_PROJ-${project.projectNumber || 1}_${timestamp}.xlsx`;
    
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${filename}"`
    );

    const buffer = await workbook.xlsx.writeBuffer();
    res.status(200).send(buffer);
  } catch (error) {
    console.error('Excel Export Error:', error);
    if (!res.headersSent) {
      res.status(500).json({ message: error.message });
    }
  }
};

export const exportAllProjectsExcel = async (req, res) => {
  try {
    const projects = await Project.find().populate('createdBy', 'name email').sort({ projectNumber: 1 });
    
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('All Project Reviews');

    worksheet.columns = [
      { header: 'Project ID', key: 'projectId', width: 15 },
      { header: 'Team Lead Name', key: 'teamLeadName', width: 25 },
      { header: 'Lead Roll No', key: 'teamLeadRoll', width: 20 },
      { header: 'Lead Email ID', key: 'teamLeadEmail', width: 30 },
      { header: 'Student Name', key: 'studentName', width: 25 },
      { header: 'Student Roll No', key: 'studentRoll', width: 20 },
      { header: 'Student Email ID', key: 'studentEmail', width: 30 },
      { header: 'Marks Awarded', key: 'marks', width: 15 },
      { header: 'Project Status', key: 'status', width: 20 },
      { header: 'Batch', key: 'batch', width: 15 },
    ];

    projects.forEach(project => {
      const leadMarks = project.marks?.find(m => m.studentName === project.teamLead)?.marks || 0;
      
      // Add row for Team Lead
      worksheet.addRow({
        projectId: `PROJ-${project.projectNumber || 1}`,
        teamLeadName: project.teamLead,
        teamLeadRoll: project.registrationNumber,
        teamLeadEmail: project.createdBy?.email || 'N/A',
        studentName: `${project.teamLead} (Lead)`,
        studentRoll: project.registrationNumber,
        studentEmail: project.createdBy?.email || 'N/A',
        marks: leadMarks,
        status: project.status,
        batch: project.batch
      });

      // Add rows for Team Members
      project.members.forEach(member => {
        const memberMarks = project.marks?.find(m => m.studentName === member.name)?.marks || 0;
        worksheet.addRow({
          projectId: `PROJ-${project.projectNumber || 1}`,
          teamLeadName: project.teamLead,
          teamLeadRoll: project.registrationNumber,
          teamLeadEmail: project.createdBy?.email || 'N/A',
          studentName: member.name,
          studentRoll: member.registrationNumber,
          studentEmail: member.email,
          marks: memberMarks,
          status: project.status,
          batch: project.batch
        });
      });
    });

    // Styling
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE11D48' }
    };
    worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `All_Project_Reviews_${timestamp}.xlsx`;

    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${filename}"`
    );

    const buffer = await workbook.xlsx.writeBuffer();
    res.status(200).send(buffer);
  } catch (error) {
    console.error('Bulk Excel Export Error:', error);
    if (!res.headersSent) {
      res.status(500).json({ message: error.message });
    }
  }
};

export const getUniqueBatches = async (req, res) => {
  try {
    const batches = await Project.distinct('batch');
    res.json(batches.sort());
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
