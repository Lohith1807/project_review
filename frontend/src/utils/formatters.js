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
