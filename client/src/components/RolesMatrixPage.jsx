import React, { useState } from 'react';
import {
  Check,
  Edit2,
  Plus,
  RotateCcw,
  Save,
  Shield,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  BUILT_IN_ROLES,
  DEFAULT_PERMISSIONS,
  DEFAULT_ROLE_DESCRIPTIONS,
  PERMISSION_CATEGORIES,
} from '../utils/permissions';

export function RolesMatrixPage({
  permissions,
  customRoles,
  onSavePermissions,
  onResetPermissions,
  onSaveCustomRoles,
  notify,
}) {
  const [draftPerms, setDraftPerms] = useState(() => structuredClone(permissions));
  const [roleModal, setRoleModal] = useState(null); // null | { mode: 'create' | 'edit', roleName?: string }
  const [roleNameInput, setRoleNameInput] = useState('');
  const [roleDescInput, setRoleDescInput] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const allRoleNames = [...BUILT_IN_ROLES, ...customRoles.map((r) => r.name)];

  const togglePermission = (roleName, categoryId) => {
    setDraftPerms((prev) => ({
      ...prev,
      [roleName]: {
        ...(prev[roleName] || {}),
        [categoryId]: !prev[roleName]?.[categoryId],
      },
    }));
  };

  const handleSave = () => {
    onSavePermissions(draftPerms);
    if (notify) notify('Role permissions saved to demo configuration');
  };

  const handleResetConfirm = () => {
    const reset = onResetPermissions();
    setDraftPerms(structuredClone(reset));
    setConfirmReset(false);
    if (notify) notify('Role permissions reset to defaults');
  };

  const openCreateRole = () => {
    setRoleNameInput('');
    setRoleDescInput('');
    setRoleModal({ mode: 'create' });
  };

  const openEditRole = (roleName) => {
    const custom = customRoles.find((r) => r.name === roleName);
    setRoleNameInput(roleName);
    setRoleDescInput(
      custom?.desc || DEFAULT_ROLE_DESCRIPTIONS[roleName] || 'Custom workspace role.'
    );
    setRoleModal({ mode: 'edit', roleName });
  };

  const handleRoleSubmit = (e) => {
    e.preventDefault();
    const trimmed = roleNameInput.trim();
    if (!trimmed) return;

    if (roleModal.mode === 'create') {
      if (allRoleNames.some((r) => r.toLowerCase() === trimmed.toLowerCase())) {
        if (notify) notify('A role with that name already exists');
        return;
      }
      const nextCustom = [
        ...customRoles,
        { name: trimmed, desc: roleDescInput.trim() || 'Custom workspace role.' },
      ];
      const nextPerms = {
        ...draftPerms,
        [trimmed]: {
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
      onSaveCustomRoles(nextCustom);
      setDraftPerms(nextPerms);
      onSavePermissions(nextPerms);
      setRoleModal(null);
      if (notify) notify(`Custom role "${trimmed}" created`);
    } else if (roleModal.mode === 'edit') {
      const oldName = roleModal.roleName;
      const isBuiltIn = BUILT_IN_ROLES.includes(oldName);
      if (!isBuiltIn) {
        const nextCustom = customRoles.map((r) =>
          r.name === oldName
            ? { name: trimmed, desc: roleDescInput.trim() || r.desc }
            : r
        );
        onSaveCustomRoles(nextCustom);
        if (trimmed !== oldName) {
          const nextPerms = { ...draftPerms };
          nextPerms[trimmed] = nextPerms[oldName] || { ...DEFAULT_PERMISSIONS.Employee };
          delete nextPerms[oldName];
          setDraftPerms(nextPerms);
          onSavePermissions(nextPerms);
        }
      }
      setRoleModal(null);
      if (notify) notify(`Role "${trimmed}" updated`);
    }
  };

  const confirmDeleteRole = () => {
    if (!deleteTarget || BUILT_IN_ROLES.includes(deleteTarget)) return;
    const nextCustom = customRoles.filter((r) => r.name !== deleteTarget);
    const nextPerms = { ...draftPerms };
    delete nextPerms[deleteTarget];
    onSaveCustomRoles(nextCustom);
    setDraftPerms(nextPerms);
    onSavePermissions(nextPerms);
    if (notify) notify(`Custom role "${deleteTarget}" deleted`);
    setDeleteTarget(null);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">ACCESS CONTROL</div>
          <h1>Roles &amp; permissions</h1>
          <p>
            Configure frontend demo permissions for built-in and custom roles. Real authorization
            remains enforced by the backend.
          </p>
        </div>
        <div className="head-actions">
          <button type="button" className="btn secondary" onClick={() => setConfirmReset(true)}>
            <RotateCcw size={15} /> Reset
          </button>
          <button type="button" className="btn secondary" onClick={openCreateRole}>
            <Plus size={15} /> Create role
          </button>
          <button type="button" className="btn primary" onClick={handleSave}>
            <Save size={15} /> Save Changes
          </button>
        </div>
      </div>

      <section className="panel role-cards-panel">
        <div className="role-cards-grid">
          {allRoleNames.map((roleName) => {
            const isBuiltIn = BUILT_IN_ROLES.includes(roleName);
            const custom = customRoles.find((r) => r.name === roleName);
            const desc =
              custom?.desc || DEFAULT_ROLE_DESCRIPTIONS[roleName] || 'Custom workspace role.';
            return (
              <div className="role-summary-card" key={roleName}>
                <div className="role-summary-top">
                  <span className="iconbox blue">
                    <Shield size={16} />
                  </span>
                  <div className="role-summary-meta">
                    <b>{roleName}</b>
                    <small>{isBuiltIn ? 'Built-in role' : 'Custom role'}</small>
                  </div>
                  <div className="role-summary-actions">
                    <button
                      type="button"
                      className="icon-button"
                      title={`Edit ${roleName}`}
                      onClick={() => openEditRole(roleName)}
                    >
                      <Edit2 size={14} />
                    </button>
                    {!isBuiltIn && (
                      <button
                        type="button"
                        className="icon-button"
                        title={`Delete ${roleName}`}
                        onClick={() => setDeleteTarget(roleName)}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
                <p>{desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel table-panel roles-matrix-panel">
        <div className="table-toolbar">
          <div>
            <b>Permission Configuration Table</b>
            <small>
              Toggle access for each role. Changes apply to navigation and route visibility once
              saved.
            </small>
          </div>
          <span className="tag blue">
            <ShieldCheck size={12} /> Demo RBAC Matrix
          </span>
        </div>

        <div className="table-scroll">
          <table className="roles-matrix-table">
            <thead>
              <tr>
                <th>PERMISSION / FEATURE</th>
                {allRoleNames.map((roleName) => (
                  <th key={roleName} className="matrix-role-col">
                    {roleName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERMISSION_CATEGORIES.map((cat) => (
                <tr key={cat.id}>
                  <td>
                    <b>{cat.label}</b>
                  </td>
                  {allRoleNames.map((roleName) => {
                    const checked = Boolean(draftPerms?.[roleName]?.[cat.id]);
                    return (
                      <td key={`${cat.id}-${roleName}`} className="matrix-role-col">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={checked}
                          aria-label={`${cat.label} for ${roleName}`}
                          className={`check-toggle ${checked ? 'checked' : ''}`}
                          onClick={() => togglePermission(roleName, cat.id)}
                        >
                          {checked && <Check size={11} />}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {roleModal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => e.target === e.currentTarget && setRoleModal(null)}
        >
          <div className="modal" role="dialog" aria-modal="true">
            <header>
              <div>
                <h3>{roleModal.mode === 'create' ? 'Create custom role' : 'Edit role'}</h3>
                <p>
                  {roleModal.mode === 'create'
                    ? 'Add a new custom role to the permission matrix.'
                    : 'Update role details.'}
                </p>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setRoleModal(null)}
                aria-label="Close"
              >
                <X size={17} />
              </button>
            </header>

            <form className="form" onSubmit={handleRoleSubmit}>
              <label>
                Role name
                <input
                  required
                  value={roleNameInput}
                  disabled={
                    roleModal.mode === 'edit' && BUILT_IN_ROLES.includes(roleModal.roleName)
                  }
                  onChange={(e) => setRoleNameInput(e.target.value)}
                  placeholder="e.g. Support Lead"
                />
              </label>
              <label>
                Description
                <input
                  value={roleDescInput}
                  onChange={(e) => setRoleDescInput(e.target.value)}
                  placeholder="What can this role access?"
                />
              </label>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() => setRoleModal(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn primary">
                  {roleModal.mode === 'create' ? 'Create role' : 'Save role'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmReset && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => e.target === e.currentTarget && setConfirmReset(false)}
        >
          <div className="modal" role="dialog" aria-modal="true">
            <header>
              <div>
                <h3>Reset Permissions</h3>
                <p>Restore all role permissions to their default settings?</p>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setConfirmReset(false)}
                aria-label="Close"
              >
                <X size={17} />
              </button>
            </header>
            <div className="modal-actions">
              <button
                type="button"
                className="btn secondary"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </button>
              <button type="button" className="btn danger" onClick={handleResetConfirm}>
                Reset to Defaults
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => e.target === e.currentTarget && setDeleteTarget(null)}
        >
          <div className="modal" role="dialog" aria-modal="true">
            <header>
              <div>
                <h3>Delete Custom Role</h3>
                <p>
                  Are you sure you want to delete <b>{deleteTarget}</b>?
                </p>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setDeleteTarget(null)}
                aria-label="Close"
              >
                <X size={17} />
              </button>
            </header>
            <div className="modal-actions">
              <button
                type="button"
                className="btn secondary"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button type="button" className="btn danger" onClick={confirmDeleteRole}>
                Delete Role
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
