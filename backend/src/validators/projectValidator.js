import { BadRequestException } from '../exceptions/index.js';
import { deriveSectionFromRegNo } from '../utils/batchNormalizer.js';

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;
const VALID_EVALUATION_STATUSES = ['Approved', 'Needs Improvement', 'Submitted', 'Pending'];

export function validateObjectId(id, label = 'ID') {
  if (!id || !OBJECT_ID_REGEX.test(String(id).trim())) {
    throw new BadRequestException(`Invalid ${label} format`);
  }
  return String(id).trim();
}

function parseMembers(rawMembers) {
  if (!rawMembers) return [];
  let parsed = rawMembers;
  if (typeof rawMembers === 'string') {
    try {
      parsed = JSON.parse(rawMembers);
    } catch {
      throw new BadRequestException('Invalid members JSON payload');
    }
  }
  if (!Array.isArray(parsed)) {
    throw new BadRequestException('Members must be an array');
  }
  return parsed.map((member, index) => {
    const name = String(member?.name || '').trim();
    const registrationNumber = String(member?.registrationNumber || '').trim();
    const email = String(member?.email || '').trim().toLowerCase();
    if (!name || !registrationNumber || !email) {
      throw new BadRequestException(`Member ${index + 1} requires name, registrationNumber, and email`);
    }
    return { name, registrationNumber, email };
  });
}

function validateHttpUrl(value, fieldName, required = false) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed) {
    if (required) throw new BadRequestException(`${fieldName} is required`);
    return '';
  }
  try {
    const url = new URL(trimmed);
    if (!['http:', 'https:'].includes(url.protocol)) {
      throw new Error('Invalid protocol');
    }
    return trimmed;
  } catch {
    throw new BadRequestException(`${fieldName} must be a valid HTTP/HTTPS URL`);
  }
}

export function validateSubmitProjectInput(body, files) {
  const { teamLead, registrationNumber, members, githubLink, deploymentLink, deadline, batch, department, section } = body || {};

  const cleanTeamLead = String(teamLead || '').trim();
  const cleanRegNo = String(registrationNumber || '').trim();
  const cleanBatch = String(batch || '').trim();
  const cleanDepartment = String(department || '').trim();
  const cleanSection = String(section || '').trim() || deriveSectionFromRegNo(cleanRegNo);

  if (!cleanTeamLead) throw new BadRequestException('Team lead name is required');
  if (!cleanRegNo) throw new BadRequestException('Registration number is required');
  if (!cleanBatch) throw new BadRequestException('Batch is required');
  if (!cleanDepartment) throw new BadRequestException('Department is required');

  const cleanGithub = validateHttpUrl(githubLink, 'GitHub link', true);
  const cleanDeployment = validateHttpUrl(deploymentLink, 'Deployment link', false);

  if (!files?.initialImage?.[0] || !files?.finalImage?.[0] || !files?.report?.[0]) {
    throw new BadRequestException('Initial image, final image, and project report are required');
  }

  return {
    teamLead: cleanTeamLead,
    registrationNumber: cleanRegNo,
    members: parseMembers(members),
    githubLink: cleanGithub,
    deploymentLink: cleanDeployment,
    deadline: deadline || undefined,
    batch: cleanBatch,
    department: cleanDepartment,
    section: cleanSection
  };
}

export function validateUpdateProjectInput(body) {
  const { teamLead, registrationNumber, members, githubLink, deploymentLink, batch, department, section } = body || {};
  const updates = {};

  if (teamLead !== undefined && String(teamLead).trim()) {
    updates.teamLead = String(teamLead).trim();
  }
  if (registrationNumber !== undefined && String(registrationNumber).trim()) {
    updates.registrationNumber = String(registrationNumber).trim();
  }
  if (members !== undefined) {
    updates.members = parseMembers(members);
  }
  if (githubLink !== undefined && String(githubLink).trim()) {
    updates.githubLink = validateHttpUrl(githubLink, 'GitHub link', true);
  }
  if (deploymentLink !== undefined) {
    updates.deploymentLink = validateHttpUrl(deploymentLink, 'Deployment link', false);
  }
  if (batch !== undefined && String(batch).trim()) {
    updates.batch = String(batch).trim();
  }
  if (department !== undefined && String(department).trim()) {
    updates.department = String(department).trim();
  }
  if (section !== undefined && String(section).trim()) {
    updates.section = String(section).trim();
  }

  return updates;
}

export function validateEvaluateProjectInput(body) {
  const { feedback, status, marks } = body || {};

  if (!status || !VALID_EVALUATION_STATUSES.includes(status)) {
    throw new BadRequestException('Valid evaluation status is required');
  }

  const normalizedMarks = Array.isArray(marks)
    ? marks.map((entry) => {
        const score = Number(entry?.marks ?? 0);
        if (Number.isNaN(score) || score < 0 || score > 10) {
          throw new BadRequestException(`Marks for ${entry?.studentName || 'student'} must be between 0 and 10`);
        }
        return {
          studentName: String(entry?.studentName || '').trim(),
          marks: score
        };
      })
    : [];

  return {
    feedback: typeof feedback === 'string' ? feedback.trim() : '',
    status,
    marks: normalizedMarks
  };
}
