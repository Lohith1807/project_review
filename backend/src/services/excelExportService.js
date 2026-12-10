import ExcelJS from 'exceljs';
import { projectRepository } from '../repositories/projectRepository.js';
import { projectService } from './projectService.js';
import { deriveSectionFromRegNo } from '../utils/batchNormalizer.js';

const REVIEW_COLUMNS = [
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
  { header: 'Department', key: 'department', width: 15 },
  { header: 'Section', key: 'section', width: 12 }
];

function appendProjectRows(worksheet, project) {
  const leadMarks = project.marks?.find((m) => m.studentName === project.teamLead)?.marks || 0;
  const projectLabel = `PROJ-${project.projectNumber || 1}`;
  const leadEmail = project.createdBy?.email || 'N/A';

  worksheet.addRow({
    projectId: projectLabel,
    teamLeadName: project.teamLead,
    teamLeadRoll: project.registrationNumber,
    teamLeadEmail: leadEmail,
    studentName: `${project.teamLead} (Lead)`,
    studentRoll: project.registrationNumber,
    studentEmail: leadEmail,
    marks: leadMarks,
    status: project.status,
    batch: project.batch,
    department: project.department || 'N/A',
    section: project.section || deriveSectionFromRegNo(project.registrationNumber) || 'N/A'
  });

  (project.members || []).forEach((member) => {
    const memberMarks = project.marks?.find((m) => m.studentName === member.name)?.marks || 0;
    worksheet.addRow({
      projectId: projectLabel,
      teamLeadName: project.teamLead,
      teamLeadRoll: project.registrationNumber,
      teamLeadEmail: leadEmail,
      studentName: member.name,
      studentRoll: member.registrationNumber,
      studentEmail: member.email,
      marks: memberMarks,
      status: project.status,
      batch: project.batch,
      department: project.department || 'N/A',
      section: deriveSectionFromRegNo(member.registrationNumber) || project.section || 'N/A'
    });
  });
}

function styleHeaderRow(worksheet) {
  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE11D48' }
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
}

function buildTimestamp() {
  return new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
}

export const excelExportService = {
  async generateSingleProjectReport(projectId, user) {
    const project = await projectService.getProjectForExport(projectId, user);
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Project Review');
    worksheet.columns = REVIEW_COLUMNS;

    appendProjectRows(worksheet, project);
    styleHeaderRow(worksheet);

    const buffer = await workbook.xlsx.writeBuffer();
    const filename = `Project_Review_PROJ-${project.projectNumber || 1}_${buildTimestamp()}.xlsx`;
    return { buffer, filename };
  },

  async generateAllProjectsReport() {
    const projects = await projectRepository.findAllWithCreatorSorted();
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('All Project Reviews');
    worksheet.columns = REVIEW_COLUMNS;

    projects.forEach((project) => appendProjectRows(worksheet, project));
    styleHeaderRow(worksheet);

    const buffer = await workbook.xlsx.writeBuffer();
    const filename = `All_Project_Reviews_${buildTimestamp()}.xlsx`;
    return { buffer, filename };
  }
};
