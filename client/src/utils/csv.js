function escapeCsv(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadDashboardReport({ tenant, role, stats, users, activities }) {
  const rows = [];
  rows.push(['TenantOS Dashboard Report']);
  rows.push(['Organization', tenant || 'Acme Corporation']);
  rows.push(['Generated At', new Date().toISOString()]);
  rows.push(['Viewer Role (Demo)', role || 'Organization Admin']);
  rows.push([]);

  rows.push(['Key Metrics']);
  rows.push(['Metric', 'Value', 'Change', 'Note']);
  for (const s of stats) {
    rows.push([s.label, s.value, s.change, s.note]);
  }
  rows.push([]);

  rows.push(['Team Members']);
  rows.push(['Name', 'Email', 'Role', 'Status', 'Joined']);
  for (const u of users) {
    rows.push([u.name, u.email, u.role, u.status, u.joined]);
  }
  rows.push([]);

  rows.push(['Recent Activity']);
  rows.push(['Actor', 'Action', 'Target', 'Time']);
  for (const a of activities) {
    rows.push([a.name, a.action, a.target, a.time]);
  }

  const csvContent = rows.map((r) => r.map(escapeCsv).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'TenantOS_Report.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
