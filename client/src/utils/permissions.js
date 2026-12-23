export const BUILT_IN_ROLES = [
  'Admin',
  'Manager',
  'Employee',
];

export const PERMISSION_STORAGE_KEY = 'tenantos_role_permissions_v1';
export const CUSTOM_ROLES_STORAGE_KEY = 'tenantos_custom_roles_v1';

export const PERMISSION_CATEGORIES = [
  { id: 'dashboard', label: 'Dashboard', route: '/' },
  { id: 'users', label: 'User Management', route: '/users' },
  { id: 'organizations', label: 'Organization Management', route: null },
  { id: 'roles', label: 'Roles & Permissions', route: '/roles' },
  { id: 'branding', label: 'Branding', route: '/branding' },
  { id: 'billing', label: 'Billing & Usage', route: '/billing' },
  { id: 'audit', label: 'Audit Logs', route: '/audit' },
  { id: 'settings', label: 'Company Settings', route: '/settings' },
  { id: 'profile', label: 'Profile & Security', route: '/profile' },
];

export const DEFAULT_ROLE_DESCRIPTIONS = {
  Admin: 'Full access to organization workspace, members, roles, branding, billing, audit logs, and settings.',
  Manager: 'Team dashboard, member visibility, relevant team activity, permitted user management, and reports.',
  Employee: 'Personal dashboard, profile & security, personal activity, and permitted organization information.',
};

export const DEFAULT_PERMISSIONS = {
  Admin: {
    dashboard: true,
    users: true,
    organizations: true,
    roles: true,
    branding: true,
    billing: true,
    audit: true,
    settings: true,
    profile: true,
  },
  Manager: {
    dashboard: true,
    users: true,
    organizations: false,
    roles: false,
    branding: false,
    billing: false,
    audit: false,
    settings: false,
    profile: true,
  },
  Employee: {
    dashboard: true,
    users: false,
    organizations: false,
    roles: false,
    branding: false,
    billing: false,
    audit: false,
    settings: false,
    profile: true,
  },
};

export function loadPermissions() {
  try {
    const raw = localStorage.getItem(PERMISSION_STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_PERMISSIONS);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return structuredClone(DEFAULT_PERMISSIONS);
    }
    const merged = structuredClone(DEFAULT_PERMISSIONS);
    for (const [role, perms] of Object.entries(parsed)) {
      if (perms && typeof perms === 'object') {
        merged[role] = { ...(merged[role] || {}), ...perms };
      }
    }
    return merged;
  } catch {
    return structuredClone(DEFAULT_PERMISSIONS);
  }
}

export function savePermissions(permissions) {
  localStorage.setItem(PERMISSION_STORAGE_KEY, JSON.stringify(permissions));
}

export function resetPermissionsStorage() {
  localStorage.removeItem(PERMISSION_STORAGE_KEY);
  return structuredClone(DEFAULT_PERMISSIONS);
}

export function loadCustomRoles() {
  try {
    const raw = localStorage.getItem(CUSTOM_ROLES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomRoles(roles) {
  localStorage.setItem(CUSTOM_ROLES_STORAGE_KEY, JSON.stringify(roles));
}

export function hasPermission(permissionsMap, role, categoryId) {
  if (!role) return true;
  const rolePerms = permissionsMap?.[role];
  if (!rolePerms) {
    return DEFAULT_PERMISSIONS['Admin']?.[categoryId] ?? true;
  }
  return Boolean(rolePerms[categoryId]);
}

export function getRouteCategory(pathname) {
  if (pathname === '/' || pathname === '') return 'dashboard';
  const match = PERMISSION_CATEGORIES.find(
    (c) => c.route && c.route !== '/' && pathname.startsWith(c.route)
  );
  return match ? match.id : 'dashboard';
}
