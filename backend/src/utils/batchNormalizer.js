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
