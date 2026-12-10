export const DEPARTMENT_ORDER = [
  'CSE',
  'AI&DS',
  'AI&ML',
  'CS',
  'Kalvium',
  'CC',
  'AI & Health Care Technology'
];

export const SECTION_SUGGESTIONS = ['A', 'B', 'C', 'D', 'E'];

export function deriveSectionFromRegNo(registrationNumber) {
  const digits = String(registrationNumber || '').replace(/\D/g, '');
  if (digits.length < 3) return '';
  const firstOfLast3 = Number(digits.slice(-3)[0]);
  if (firstOfLast3 >= 1 && firstOfLast3 <= 9) {
    return String.fromCharCode(64 + firstOfLast3);
  }
  return '';
}

export function getProjectSections(project) {
  if (!project) return [];
  const set = new Set();

  if (Array.isArray(project.sections)) {
    project.sections.filter(Boolean).forEach((s) => set.add(String(s).trim().toUpperCase()));
  }
  const leadSec = project.section || deriveSectionFromRegNo(project.registrationNumber);
  if (leadSec) set.add(String(leadSec).trim().toUpperCase());

  if (Array.isArray(project.members)) {
    project.members.forEach((m) => {
      const memberSec = deriveSectionFromRegNo(m?.registrationNumber);
      if (memberSec) set.add(memberSec);
    });
  }

  return Array.from(set).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

export function sortDepartments(list) {
  return [...list].sort((a, b) => {
    const idxA = DEPARTMENT_ORDER.indexOf(a);
    const idxB = DEPARTMENT_ORDER.indexOf(b);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.localeCompare(b);
  });
}

export function formatDateGB(dateValue) {
  if (!dateValue) return '';
  return new Date(dateValue).toLocaleDateString('en-GB');
}

export function formatTime12h(dateValue) {
  if (!dateValue) return '';
  return new Date(dateValue).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

export function getStatusBadgeClass(status) {
  if (status === 'Approved') return 'status-approved';
  if (status === 'Needs Improvement') return 'status-needs';
  return 'status-pending';
}

export function getReviewFeedbackDisplay(project) {
  const feedback = String(project?.feedback || '').trim();
  if (feedback) return feedback;
  if (project?.status === 'Approved') {
    return 'Review completed. Check your marks awarded below.';
  }
  if (project?.status === 'Needs Improvement') {
    return 'Revisions requested. Please review and update your submission.';
  }
  return 'Submission is under review. You will be notified once complete.';
}
