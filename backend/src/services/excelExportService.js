import ExcelJS from 'exceljs';
import { projectRepository } from '../repositories/projectRepository.js';
import { projectService } from './projectService.js';
import { deriveSectionFromRegNo } from '../utils/batchNormalizer.js';

const REVIEW_COLUMNS = [
  { header: 'Team ID', key: 'teamId', width: 11 },
  { header: 'Role', key: 'role', width: 11 },
  { header: 'Member Name', key: 'studentName', width: 24 },
  { header: 'Reg No', key: 'studentRoll', width: 18 },
  { header: 'Email ID', key: 'studentEmail', width: 28 },
  { header: 'Marks (/10)', key: 'marks', width: 13 },
  { header: 'Project Link', key: 'projectLink', width: 38 },
  { header: 'Live Link', key: 'liveLink', width: 34 },
  { header: 'Department', key: 'department', width: 16 },
  { header: 'Section', key: 'section', width: 10 },
  { header: 'Batch', key: 'batch', width: 13 },
  { header: 'Status', key: 'status', width: 19 },
  { header: 'Faculty Feedback', key: 'feedback', width: 34 },
  { header: 'Submitted Date', key: 'submittedDate', width: 16 }
];

const CENTER_KEYS = new Set(['teamId', 'role', 'studentRoll', 'marks', 'department', 'section', 'batch', 'status', 'submittedDate']);
const WRAP_KEYS = new Set(['feedback', 'projectLink', 'liveLink']);

const THIN_BORDER = { style: 'thin', color: { argb: 'FFE2E8F0' } };
const TEAM_DIVIDER_BORDER = { style: 'medium', color: { argb: 'FF94A3B8' } };

const TEAM_PALETTE = [
  { row: 'FFEFF6FF', badge: 'FFDBEAFE' }, // Blue
  { row: 'FFECFDF5', badge: 'FFD1FAE5' }, // Emerald
  { row: 'FFFFFBEB', badge: 'FFFEF3C7' }, // Amber
  { row: 'FFF5F3FF', badge: 'FFEDE9FE' }, // Violet
  { row: 'FFFFF1F2', badge: 'FFFFE4E6' }, // Rose
  { row: 'FFECFEFF', badge: 'FFCFFAFE' }, // Cyan
  { row: 'FFEEF2FF', badge: 'FFE0E7FF' }, // Indigo
  { row: 'FFF0FDFA', badge: 'FFCCFBF1' }  // Teal
];

const STATUS_COLORS = {
  Approved: 'FF059669',
  'Needs Improvement': 'FFE11D48',
  Submitted: 'FFD97706',
  Pending: 'FFD97706'
};

function normalizeName(value) {
  return String(value || '').trim().toLowerCase();
}

function resolveMemberMarks(project, name) {
  const target = normalizeName(name);
  const entry = (project.marks || []).find((m) => normalizeName(m.studentName) === target);
  return typeof entry?.marks === 'number' ? entry.marks : 0;
}

function buildLinkCell(url) {
  const clean = String(url || '').trim();
  if (!clean) return 'N/A';
  if (/^https?:\/\//i.test(clean)) {
    return { text: clean, hyperlink: clean };
  }
  return clean;
}

function formatSubmittedDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('en-GB', { timeZone: 'UTC' });
}

function styleDataRow(row, teamIndex, isLastMemberOfTeam, status) {
  const teamTheme = TEAM_PALETTE[teamIndex % TEAM_PALETTE.length];
  row.height = 22;

  row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
    const colKey = REVIEW_COLUMNS[colNumber - 1]?.key;
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: colKey === 'teamId' ? teamTheme.badge : teamTheme.row }
    };
    cell.border = {
      top: THIN_BORDER,
      left: THIN_BORDER,
      right: THIN_BORDER,
      bottom: isLastMemberOfTeam ? TEAM_DIVIDER_BORDER : THIN_BORDER
    };
    cell.alignment = {
      vertical: 'middle',
      horizontal: CENTER_KEYS.has(colKey) ? 'center' : 'left',
      wrapText: WRAP_KEYS.has(colKey)
    };

    if (colKey === 'teamId') {
      cell.font = { bold: true, color: { argb: 'FF0F172A' } };
    } else if (colKey === 'marks') {
      cell.font = { bold: true, color: { argb: 'FF0F172A' } };
      cell.numFmt = '0.##';
    } else if (colKey === 'status') {
      cell.font = { bold: true, color: { argb: STATUS_COLORS[status] || 'FF334155' } };
    } else if ((colKey === 'projectLink' || colKey === 'liveLink') && cell.value?.hyperlink) {
      cell.font = { color: { argb: 'FF2563EB' }, underline: true };
    } else {
      cell.font = { color: { argb: 'FF1E293B' } };
    }
  });
}

function appendProjectRows(worksheet, project, teamIndex = 0) {
  const teamId = Number(project.projectNumber) || teamIndex + 1;
  const leadEmail = project.createdBy?.email || 'N/A';
  const projectLink = buildLinkCell(project.githubLink);
  const liveLink = buildLinkCell(project.deploymentLink);
  const submittedDate = formatSubmittedDate(project.submittedAt || project.createdAt);
  const department = project.department || 'N/A';
  const batch = project.batch || 'N/A';
  const feedback = String(project.feedback || '').trim() || '-';

  const participants = [
    {
      role: 'Lead',
      studentName: project.teamLead,
      studentRoll: project.registrationNumber,
      studentEmail: leadEmail,
      marks: resolveMemberMarks(project, project.teamLead),
      section: project.section || deriveSectionFromRegNo(project.registrationNumber) || 'N/A'
    },
    ...(project.members || []).map((member) => ({
      role: 'Member',
      studentName: member.name,
      studentRoll: member.registrationNumber,
      studentEmail: member.email || 'N/A',
      marks: resolveMemberMarks(project, member.name),
      section: deriveSectionFromRegNo(member.registrationNumber) || project.section || 'N/A'
    }))
  ];

  participants.forEach((participant, idx) => {
    const row = worksheet.addRow({
      teamId,
      role: participant.role,
      studentName: participant.studentName,
      studentRoll: participant.studentRoll,
      studentEmail: participant.studentEmail,
      marks: participant.marks,
      projectLink,
      liveLink,
      department,
      section: participant.section,
      batch,
      status: project.status,
      feedback,
      submittedDate
    });
    styleDataRow(row, teamIndex, idx === participants.length - 1, project.status);
  });

  return participants;
}

function appendSingleTeamSummaryRow(worksheet, participants) {
  if (!participants.length) return;
  const totalMarks = participants.reduce((sum, p) => sum + (Number(p.marks) || 0), 0);
  const averageMarks = Number((totalMarks / participants.length).toFixed(2));

  const summaryRow = worksheet.addRow({
    teamId: 'TOTAL',
    role: `${participants.length} ${participants.length === 1 ? 'Member' : 'Members'}`,
    studentName: `Team Average: ${averageMarks} / 10`,
    studentRoll: '',
    studentEmail: '',
    marks: totalMarks,
    projectLink: '',
    liveLink: '',
    department: '',
    section: '',
    batch: '',
    status: '',
    feedback: '',
    submittedDate: ''
  });

  summaryRow.height = 24;
  summaryRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
    const colKey = REVIEW_COLUMNS[colNumber - 1]?.key;
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFF1F5F9' }
    };
    cell.font = { bold: true, color: { argb: 'FF0F172A' } };
    cell.border = {
      top: TEAM_DIVIDER_BORDER,
      bottom: TEAM_DIVIDER_BORDER,
      left: THIN_BORDER,
      right: THIN_BORDER
    };
    cell.alignment = {
      vertical: 'middle',
      horizontal: CENTER_KEYS.has(colKey) ? 'center' : 'left'
    };
    if (colKey === 'marks') {
      cell.numFmt = '0.##';
    }
  });
}

function setupSheetChrome(worksheet, { enableAutoFilter = true } = {}) {
  const headerRow = worksheet.getRow(1);
  headerRow.height = 28;
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE11D48' }
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
  headerRow.eachCell((cell) => {
    cell.border = {
      top: THIN_BORDER,
      bottom: TEAM_DIVIDER_BORDER,
      left: THIN_BORDER,
      right: THIN_BORDER
    };
  });

  worksheet.views = [{ state: 'frozen', ySplit: 1 }];
  if (enableAutoFilter) {
    worksheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: 1, column: REVIEW_COLUMNS.length }
    };
  }
}

function buildTimestamp() {
  return new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
}

export const excelExportService = {
  async generateSingleProjectReport(projectId, user) {
    const project = await projectService.getProjectForExport(projectId, user);
    const teamNumber = project.projectNumber || 1;
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Project Review Portal';
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet(`Team ${teamNumber} Review`);
    worksheet.columns = REVIEW_COLUMNS;

    const participants = appendProjectRows(worksheet, project, 0);
    appendSingleTeamSummaryRow(worksheet, participants);
    setupSheetChrome(worksheet, { enableAutoFilter: false });

    const buffer = await workbook.xlsx.writeBuffer();
    const filename = `Team_${teamNumber}_Project_Review_${buildTimestamp()}.xlsx`;
    return { buffer, filename };
  },

  async generateAllProjectsReport() {
    const projects = await projectRepository.findAllWithCreatorSorted();
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Project Review Portal';
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet('All Project Reviews');
    worksheet.columns = REVIEW_COLUMNS;

    projects.forEach((project, index) => appendProjectRows(worksheet, project, index));
    setupSheetChrome(worksheet, { enableAutoFilter: true });

    const buffer = await workbook.xlsx.writeBuffer();
    const filename = `All_Teams_Project_Review_${buildTimestamp()}.xlsx`;
    return { buffer, filename };
  }
};
