export function normalizeBatch(batch) {
  if (!batch) return '';
  const cleaned = String(batch).replace(/\s+/g, '').replace(/\//g, '-');
  const parts = cleaned.split('-');

  if (parts.length === 2) {
    let start = parts[0];
    let end = parts[1];

    if (start.length === 2) start = `20${start}`;
    if (end.length === 4) end = end.substring(2);

    if (start.length === 4 && end.length === 2) {
      return `${start}-${end}`;
    }
  }

  return cleaned.toUpperCase();
}

const CANONICAL_DEPARTMENTS = {
  'cse': 'CSE',
  'ai&ds': 'AI&DS',
  'ai&ml': 'AI&ML',
  'cs': 'CS',
  'kalvium': 'Kalvium',
  'cc': 'CC',
  'ai & health care technology': 'AI & Health Care Technology'
};

export function normalizeDepartment(department) {
  if (!department) return '';
  const collapsed = String(department).trim().replace(/\s+/g, ' ');
  return CANONICAL_DEPARTMENTS[collapsed.toLowerCase()] || collapsed.toUpperCase();
}

export function normalizeSection(section) {
  if (!section) return '';
  return String(section)
    .trim()
    .replace(/^(section|sec)[\s\-:]*/i, '')
    .trim()
    .toUpperCase();
}

export function deriveSectionFromRegNo(registrationNumber) {
  const digits = String(registrationNumber || '').replace(/\D/g, '');
  if (digits.length < 3) return '';
  const firstOfLast3 = Number(digits.slice(-3)[0]);
  if (firstOfLast3 >= 1 && firstOfLast3 <= 9) {
    return String.fromCharCode(64 + firstOfLast3);
  }
  return '';
}

export function deriveProjectSections({ registrationNumber, section, members = [] }) {
  const set = new Set();
  const leadSec = normalizeSection(section) || deriveSectionFromRegNo(registrationNumber);
  if (leadSec) set.add(leadSec);

  for (const member of members) {
    const memberSec = deriveSectionFromRegNo(member?.registrationNumber);
    if (memberSec) set.add(memberSec);
  }

  return Array.from(set).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}
