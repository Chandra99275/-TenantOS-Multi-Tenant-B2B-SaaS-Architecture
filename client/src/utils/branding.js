export const BRANDING_STORAGE_KEY = 'tenantos_org_branding_v1';

export const ORGANIZATIONS = [
  { id: 'acme-corporation', name: 'Acme Corporation', plan: 'Growth plan' },
  { id: 'northstar-labs', name: 'Northstar Labs', plan: 'Pro plan' },
  { id: 'orbit-studio', name: 'Orbit Studio', plan: 'Free plan' },
];

export const DEFAULT_BRANDING_BY_ORG = {
  'acme-corporation': {
    orgName: 'Acme Corporation',
    logoUrl: '',
    primaryColor: '#5674e8',
    secondaryColor: '#6380f3',
    backgroundColor: '#f7f8fb',
    sidebarTheme: 'navy',
    themeMode: 'light',
  },
  'northstar-labs': {
    orgName: 'Northstar Labs',
    logoUrl: '',
    primaryColor: '#7c5ce6',
    secondaryColor: '#9b7ff0',
    backgroundColor: '#111827',
    sidebarTheme: 'dark',
    themeMode: 'dark',
  },
  'orbit-studio': {
    orgName: 'Orbit Studio',
    logoUrl: '',
    primaryColor: '#17835d',
    secondaryColor: '#259e73',
    backgroundColor: '#f6faf8',
    sidebarTheme: 'navy',
    themeMode: 'light',
  },
};

export function getOrgIdByName(name) {
  const found = ORGANIZATIONS.find(
    (o) => o.name.toLowerCase() === String(name || '').toLowerCase()
  );
  if (found) return found.id;
  return String(name || 'acme-corporation')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'acme-corporation';
}

export function getDefaultBranding(orgName) {
  const id = getOrgIdByName(orgName);
  const preset = DEFAULT_BRANDING_BY_ORG[id];
  if (preset) return { ...preset };
  return {
    orgName: orgName || 'Acme Corporation',
    logoUrl: '',
    primaryColor: '#5674e8',
    secondaryColor: '#6380f3',
    backgroundColor: '#f7f8fb',
    sidebarTheme: 'navy',
    themeMode: 'light',
  };
}

export function loadAllBranding() {
  try {
    const raw = localStorage.getItem(BRANDING_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function loadOrgBranding(orgName) {
  const id = getOrgIdByName(orgName);
  const all = loadAllBranding();
  const base = getDefaultBranding(orgName);
  if (all[id] && typeof all[id] === 'object') {
    return { ...base, ...all[id] };
  }
  return base;
}

export function saveOrgBranding(orgName, branding) {
  const id = getOrgIdByName(orgName);
  const all = loadAllBranding();
  all[id] = branding;
  localStorage.setItem(BRANDING_STORAGE_KEY, JSON.stringify(all));
}

export function resetOrgBranding(orgName) {
  const id = getOrgIdByName(orgName);
  const all = loadAllBranding();
  delete all[id];
  localStorage.setItem(BRANDING_STORAGE_KEY, JSON.stringify(all));
  return getDefaultBranding(orgName);
}

export function applyOrgBrandingToDocument(branding) {
  if (typeof document === 'undefined' || !branding) return;
  const root = document.documentElement;
  root.style.setProperty('--blue', branding.primaryColor || '#5674e8');
  root.style.setProperty('--secondary', branding.secondaryColor || '#6380f3');
  root.style.setProperty(
    '--app-bg',
    branding.themeMode === 'dark'
      ? '#0f172a'
      : branding.backgroundColor || '#f7f8fb'
  );
  root.style.setProperty(
    '--navy',
    branding.sidebarTheme === 'dark'
      ? '#111827'
      : branding.sidebarTheme === 'slate'
      ? '#1e293b'
      : '#17244b'
  );
  root.dataset.theme = branding.themeMode === 'dark' ? 'dark' : 'light';
}
