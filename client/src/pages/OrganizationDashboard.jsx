
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, Users, Shield, Mail, Building2, Activity,
  Palette, CreditCard, Settings, Menu, X, Search, RefreshCw,
  Plus, Pencil, Trash2, Send, Clock, CheckCircle, AlertCircle,
  LogOut, Eye, EyeOff, Copy, ChevronRight, UserPlus
} from "lucide-react";
import "./OrganizationDashboard.css";

const API = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1"
).replace(/\/$/, "");

const getToken = () =>
  localStorage.getItem("accessToken") ||
  localStorage.getItem("token") ||
  localStorage.getItem("authToken");

async function api(path, options = {}) {
  const token = getToken();
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    },
    credentials: "include"
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.success === false) {
    throw new Error(
      result.message || result.error || `Request failed (${response.status})`
    );
  }

  return result;
}

const unwrap = (result, key) =>
  result?.data?.[key] ?? result?.[key] ?? result?.data ?? [];

const DEFAULT_NAV = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "members", label: "Members", icon: Users },
  { id: "roles", label: "Roles & Permissions", icon: Shield },
  { id: "invitations", label: "Invitations", icon: Mail },
  { id: "organization", label: "Organization", icon: Building2 },
  { id: "email", label: "Email Settings", icon: Send },
  { id: "activity", label: "Audit Logs", icon: Activity },
  { id: "branding", label: "Branding", icon: Palette },
  { id: "billing", label: "Billing", icon: CreditCard },
  { id: "settings", label: "Settings", icon: Settings }
];

const PERMISSIONS = [
  "profile", "members:read", "members:create", "members:update",
  "members:delete", "roles:read", "roles:manage",
  "invitations:read", "invitations:manage",
  "organization:read", "organization:update",
  "reports:read", "billing:read", "settings:manage"
];

const EMPTY_ORG = {
  name: "", industry: "", company_size: "", website: "",
  contact_email: "", phone: "", address: "", status: "ACTIVE"
};

const EMPTY_EMAIL = {
  provider: "gmail", senderName: "", senderEmail: "",
  smtpHost: "smtp.gmail.com", smtpPort: 587,
  smtpSecure: false, smtpUsername: "", smtpPassword: ""
};

function Field({ label, children }) {
  return (
    <label className="od-field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function Input({ label, ...props }) {
  return (
    <Field label={label}>
      <input {...props} />
    </Field>
  );
}

function Select({ label, children, ...props }) {
  return (
    <Field label={label}>
      <select {...props}>{children}</select>
    </Field>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="od-modal-backdrop" onMouseDown={onClose}>
      <div className="od-modal" onMouseDown={e => e.stopPropagation()}>
        <div className="od-modal-head">
          <h2>{title}</h2>
          <button className="od-icon-btn" onClick={onClose}>
            <X size={19} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Empty({ text }) {
  return <div className="od-empty">{text}</div>;
}

export default function OrganizationDashboard() {
  const [page, setPage] = useState("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [organizations, setOrganizations] = useState([]);
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [emailSettings, setEmailSettings] = useState(null);

  const [organization, setOrganization] = useState(EMPTY_ORG);
  const [organizationId, setOrganizationId] = useState("");

  const [search, setSearch] = useState("");
  const [modal, setModal] = useState("");
  const [editingUser, setEditingUser] = useState(null);
  const [editingRole, setEditingRole] = useState(null);
  const [editingOrg, setEditingOrg] = useState(false);

  const [memberForm, setMemberForm] = useState({
    firstName: "", lastName: "", email: "", password: ""
  });

  const [roleForm, setRoleForm] = useState({
    name: "", description: "", color: "#4169e1",
    permissions: ["profile"]
  });

  const [inviteForm, setInviteForm] = useState({
    name: "", email: "", roleId: ""
  });

  const [emailForm, setEmailForm] = useState(EMPTY_EMAIL);
  const [showPassword, setShowPassword] = useState(false);

  const currentUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  }, []);

  const displayName =
    currentUser.firstName ||
    currentUser.first_name ||
    currentUser.name ||
    "Organization Admin";

  const notify = message => {
    setNotice(message);
    setError("");
    window.setTimeout(() => setNotice(""), 3500);
  };

  const fail = error => {
    setError(error.message || "Something went wrong.");
    setNotice("");
  };

  const loadOrganizations = useCallback(async () => {
    const result = await api("/organizations?limit=100");
    const list = Array.isArray(result.data)
      ? result.data
      : result.data?.organizations || [];

    setOrganizations(list);

    if (list.length) {
      const selected = list.find(item => String(item.id || item._id) === organizationId)
        || list[0];

      const id = String(selected.id || selected._id);
      setOrganizationId(id);
      setOrganization({
        name: selected.name || "",
        industry: selected.industry || "",
        company_size: selected.company_size || "",
        website: selected.website || "",
        contact_email: selected.contact_email || "",
        phone: selected.phone || "",
        address: selected.address || "",
        status: selected.status || "ACTIVE"
      });
    }
  }, [organizationId]);

  const loadUsers = useCallback(async () => {
    const result = await api("/users?limit=100");
    const data = result.data?.users || result.users || [];
    setUsers(data);
  }, []);

  const loadRoles = useCallback(async () => {
    const result = await api("/organizations/roles");
    setRoles(unwrap(result, "roles"));
  }, []);

  const loadInvitations = useCallback(async () => {
    const result = await api("/organizations/invitations");
    setInvitations(unwrap(result, "invitations"));
  }, []);

  const loadEmailSettings = useCallback(async () => {
    const result = await api("/organizations/email-settings");
    const settings = result.settings || null;
    setEmailSettings(settings);

    if (settings) {
      setEmailForm({
        ...EMPTY_EMAIL,
        ...settings,
        smtpPassword: ""
      });
    } else {
      setEmailForm(EMPTY_EMAIL);
    }
  }, []);

  const loadPageData = useCallback(async (target = page) => {
    setLoading(true);
    setError("");

    try {
      if (target === "overview") {
        await Promise.all([
          loadOrganizations(), loadUsers(), loadRoles(), loadInvitations()
        ]);
      } else if (target === "members") {
        await loadUsers();
      } else if (target === "roles") {
        await loadRoles();
      } else if (target === "invitations") {
        await Promise.all([loadInvitations(), loadRoles()]);
      } else if (target === "organization") {
        await loadOrganizations();
      } else if (target === "email") {
        await loadEmailSettings();
      } else if (target === "activity") {
        // Audit Logs section is retained. No audit endpoint was present
        // in the supplied organization route file.
      }
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  }, [
    page, loadOrganizations, loadUsers, loadRoles,
    loadInvitations, loadEmailSettings
  ]);

  useEffect(() => {
    loadPageData(page);
  }, [page, loadPageData]);

  const changePage = id => {
    setPage(id);
    setMobileOpen(false);
    setError("");
  };

  const refresh = () => loadPageData(page);

  // MEMBERS

  const openMemberModal = user => {
    setEditingUser(user || null);
    setMemberForm(user ? {
      firstName: user.first_name || "",
      lastName: user.last_name || "",
      email: user.email || "",
      password: ""
    } : {
      firstName: "", lastName: "", email: "", password: ""
    });
    setModal("member");
  };

  const saveMember = async e => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingUser) {
        await api(`/users/${editingUser.id}`, {
          method: "PUT",
          body: JSON.stringify({
            firstName: memberForm.firstName,
            lastName: memberForm.lastName
          })
        });
        notify("Member updated successfully.");
      } else {
        await api("/users", {
          method: "POST",
          body: JSON.stringify(memberForm)
        });
        notify("Member created successfully.");
      }

      setModal("");
      await loadUsers();
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  };

  const deactivateMember = async user => {
    if (!window.confirm(`Deactivate ${user.email}?`)) return;

    try {
      await api(`/users/${user.id}`, { method: "DELETE" });
      notify("Member deactivated.");
      await loadUsers();
    } catch (err) {
      fail(err);
    }
  };

  // ROLES

  const openRoleModal = role => {
    setEditingRole(role || null);
    setRoleForm(role ? {
      name: role.name || "",
      description: role.description || "",
      color: role.color || "#4169e1",
      permissions: role.permissions || ["profile"]
    } : {
      name: "", description: "", color: "#4169e1",
      permissions: ["profile"]
    });
    setModal("role");
  };

  const togglePermission = permission => {
    setRoleForm(old => ({
      ...old,
      permissions: old.permissions.includes(permission)
        ? old.permissions.filter(item => item !== permission)
        : [...old.permissions, permission]
    }));
  };

  const saveRole = async e => {
    e.preventDefault();
    setLoading(true);

    try {
      const path = editingRole
        ? `/organizations/roles/${editingRole.id || editingRole._id}`
        : "/organizations/roles";

      await api(path, {
        method: editingRole ? "PUT" : "POST",
        body: JSON.stringify(roleForm)
      });

      notify(editingRole ? "Role updated." : "Role created.");
      setModal("");
      await loadRoles();
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  };

  const deleteRole = async role => {
    if (role.isSystem || role.system) {
      fail(new Error("System roles cannot be deleted."));
      return;
    }

    if (!window.confirm(`Delete role "${role.name}"?`)) return;

    try {
      await api(`/organizations/roles/${role.id || role._id}`, {
        method: "DELETE"
      });
      notify("Role deleted.");
      await loadRoles();
    } catch (err) {
      fail(err);
    }
  };

  // INVITATIONS

  const sendInvitation = async e => {
    e.preventDefault();
    setLoading(true);

    try {
      await api("/organizations/invitations", {
        method: "POST",
        body: JSON.stringify({
          name: inviteForm.name,
          email: inviteForm.email,
          roleId: inviteForm.roleId
        })
      });

      notify("Invitation email sent successfully.");
      setInviteForm({ name: "", email: "", roleId: "" });
      setModal("");
      await loadInvitations();
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  };

  const resendInvitation = async invitation => {
    try {
      await api(
        `/organizations/invitations/${invitation.id || invitation._id}/resend`,
        { method: "POST", body: JSON.stringify({}) }
      );
      notify("Invitation resent successfully.");
      await loadInvitations();
    } catch (err) {
      fail(err);
    }
  };

  const cancelInvitation = async invitation => {
    if (!window.confirm(`Cancel invitation to ${invitation.email}?`)) return;

    try {
      await api(
        `/organizations/invitations/${invitation.id || invitation._id}`,
        { method: "DELETE" }
      );
      notify("Invitation cancelled.");
      await loadInvitations();
    } catch (err) {
      fail(err);
    }
  };

  // ORGANIZATION

  const saveOrganization = async e => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!organizationId) {
        const result = await api("/organizations", {
          method: "POST",
          body: JSON.stringify(organization)
        });

        const created = result.data;
        setOrganizationId(String(created.id || created._id));
        notify("Organization created.");
      } else {
        await api(`/organizations/${organizationId}`, {
          method: "PUT",
          body: JSON.stringify(organization)
        });
        notify("Organization updated.");
      }

      setEditingOrg(false);
      await loadOrganizations();
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  };

  // EMAIL SETTINGS

  const saveEmailSettings = async e => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        provider: emailForm.provider,
        senderName: emailForm.senderName,
        senderEmail: emailForm.senderEmail,
        smtpHost: emailForm.smtpHost,
        smtpPort: Number(emailForm.smtpPort),
        smtpSecure: Boolean(emailForm.smtpSecure),
        smtpUsername: emailForm.smtpUsername
      };

      if (emailForm.smtpPassword.trim()) {
        payload.smtpPassword = emailForm.smtpPassword;
      }

      await api("/organizations/email-settings", {
        method: "PUT",
        body: JSON.stringify(payload)
      });

      notify("Your email account was verified and saved.");
      await loadEmailSettings();
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  };

  const deleteEmailSettings = async () => {
    if (!window.confirm("Remove your email configuration?")) return;

    try {
      await api("/organizations/email-settings", { method: "DELETE" });
      setEmailSettings(null);
      setEmailForm(EMPTY_EMAIL);
      notify("Email configuration removed.");
    } catch (err) {
      fail(err);
    }
  };

  // FILTERING

  const filteredUsers = useMemo(() => {
    const q = search.toLowerCase();
    return users.filter(user =>
      `${user.first_name} ${user.last_name} ${user.email}`
        .toLowerCase().includes(q)
    );
  }, [users, search]);

  const filteredInvitations = useMemo(() => {
    const q = search.toLowerCase();
    return invitations.filter(item =>
      `${item.name} ${item.email} ${item.roleName}`
        .toLowerCase().includes(q)
    );
  }, [invitations, search]);

  const activeUsers = users.filter(user => user.status === "ACTIVE").length;
  const pendingInvitations = invitations.filter(
    item => item.status === "pending"
  ).length;

  const title = DEFAULT_NAV.find(item => item.id === page)?.label || "Dashboard";

  const renderOverview = () => (
    <>
      <div className="od-welcome">
        <div>
          <h2>Welcome back, {displayName}</h2>
          <p>Manage your organization, people and access from one place.</p>
        </div>
        <button className="od-primary" onClick={() => {
          setPage("invitations");
          setModal("invite");
        }}>
          <UserPlus size={17} /> Invite member
        </button>
      </div>

      <div className="od-stats">
        <div className="od-stat">
          <span className="od-stat-icon blue"><Building2 /></span>
          <div><small>Organizations</small><strong>{organizations.length}</strong></div>
        </div>
        <div className="od-stat">
          <span className="od-stat-icon purple"><Users /></span>
          <div><small>Total members</small><strong>{users.length}</strong></div>
        </div>
        <div className="od-stat">
          <span className="od-stat-icon green"><CheckCircle /></span>
          <div><small>Active members</small><strong>{activeUsers}</strong></div>
        </div>
        <div className="od-stat">
          <span className="od-stat-icon orange"><Clock /></span>
          <div><small>Pending invitations</small><strong>{pendingInvitations}</strong></div>
        </div>
      </div>

      <div className="od-grid-two">
        <section className="od-panel">
          <div className="od-panel-head">
            <h3>Organization details</h3>
            <button className="od-text-btn" onClick={() => changePage("organization")}>
              View details <ChevronRight size={15} />
            </button>
          </div>
          {organization.name ? (
            <div className="od-org-summary">
              <div className="od-org-avatar">{organization.name.slice(0, 1).toUpperCase()}</div>
              <div>
                <strong>{organization.name}</strong>
                <p>{organization.contact_email}</p>
                <span className="od-status active">{organization.status}</span>
              </div>
            </div>
          ) : <Empty text="No organization details found." />}
        </section>

        <section className="od-panel">
          <div className="od-panel-head"><h3>Email configuration</h3></div>
          <div className="od-email-summary">
            <span className={`od-status ${emailSettings?.isVerified ? "active" : "pending"}`}>
              {emailSettings?.isVerified ? "Verified" : "Not configured"}
            </span>
            <p>{emailSettings?.senderEmail || "Configure your admin email to send invitations."}</p>
            <button className="od-secondary" onClick={() => changePage("email")}>
              Manage email settings
            </button>
          </div>
        </section>
      </div>

      <section className="od-panel">
        <div className="od-panel-head"><h3>Recent invitations</h3>
          <button className="od-text-btn" onClick={() => changePage("invitations")}>View all</button>
        </div>
        <InvitationTable
          items={invitations.slice(0, 5)}
          onResend={resendInvitation}
          onCancel={cancelInvitation}
        />
      </section>
    </>
  );

  const renderMembers = () => (
    <section className="od-panel">
      <div className="od-toolbar">
        <div>
          <h3>Organization members</h3>
          <p>Manage users in your organization.</p>
        </div>
        <button className="od-primary" onClick={() => openMemberModal()}>
          <Plus size={17} /> Add member
        </button>
      </div>
      <div className="od-search">
        <Search size={17} />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search members by name or email..." />
      </div>
      <div className="od-table-wrap">
        <table>
          <thead><tr>
            <th>Member</th><th>Email</th><th>Status</th><th>Joined</th><th>Actions</th>
          </tr></thead>
          <tbody>
            {filteredUsers.map(user => (
              <tr key={user.id}>
                <td><strong>{user.first_name} {user.last_name}</strong></td>
                <td>{user.email}</td>
                <td><span className={`od-status ${user.status === "ACTIVE" ? "active" : "inactive"}`}>{user.status}</span></td>
                <td>{user.created_at ? new Date(user.created_at).toLocaleDateString() : "—"}</td>
                <td className="od-actions">
                  <button title="Edit member" onClick={() => openMemberModal(user)}><Pencil size={16} /></button>
                  <button title="Deactivate member" onClick={() => deactivateMember(user)}><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filteredUsers.length && <Empty text="No members found." />}
      </div>
    </section>
  );

  const renderRoles = () => (
    <section className="od-panel">
      <div className="od-toolbar">
        <div><h3>Roles & permissions</h3><p>Control what users can access.</p></div>
        <button className="od-primary" onClick={() => openRoleModal()}>
          <Plus size={17} /> Create role
        </button>
      </div>
      <div className="od-role-grid">
        {roles.map(role => (
          <article className="od-role-card" key={role.id || role._id}>
            <div className="od-role-top">
              <span className="od-role-dot" style={{ background: role.color || "#4169e1" }} />
              <div><h4>{role.name}</h4><p>{role.description || "No description"}</p></div>
            </div>
            <div className="od-role-meta">
              <span>{(role.permissions || []).length} permissions</span>
              {(role.isSystem || role.system) && <span className="od-status">System role</span>}
            </div>
            <div className="od-role-actions">
              <button className="od-secondary" onClick={() => openRoleModal(role)}>
                <Pencil size={15} /> Edit
              </button>
              <button className="od-danger-btn" disabled={role.isSystem || role.system}
                onClick={() => deleteRole(role)}>
                <Trash2 size={15} /> Delete
              </button>
            </div>
          </article>
        ))}
      </div>
      {!roles.length && <Empty text="No roles found." />}
    </section>
  );

  const renderInvitations = () => (
    <section className="od-panel">
      <div className="od-toolbar">
        <div><h3>Invitations</h3><p>Invite people using your configured admin email.</p></div>
        <button className="od-primary" onClick={() => setModal("invite")}>
          <Send size={17} /> Send invitation
        </button>
      </div>
      {!emailSettings?.isVerified && (
        <div className="od-alert">
          <AlertCircle size={18} />
          <div>
            <strong>Email configuration required</strong>
            <p>Verify your own email account before sending invitations.</p>
            <button className="od-text-btn" onClick={() => changePage("email")}>Configure email</button>
          </div>
        </div>
      )}
      <div className="od-search">
        <Search size={17} />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search invitations..." />
      </div>
      <InvitationTable
        items={filteredInvitations}
        onResend={resendInvitation}
        onCancel={cancelInvitation}
      />
    </section>
  );

  const renderOrganization = () => (
    <section className="od-panel">
      <div className="od-toolbar">
        <div><h3>Organization profile</h3><p>Update your company information.</p></div>
        <button className="od-secondary" onClick={() => setEditingOrg(!editingOrg)}>
          <Pencil size={16} /> {editingOrg ? "Cancel editing" : "Edit details"}
        </button>
      </div>
      <form onSubmit={saveOrganization} className="od-form">
        <div className="od-form-grid">
          <Input label="Organization name" required disabled={!editingOrg}
            value={organization.name}
            onChange={e => setOrganization({ ...organization, name: e.target.value })} />
          <Input label="Industry" disabled={!editingOrg}
            value={organization.industry}
            onChange={e => setOrganization({ ...organization, industry: e.target.value })} />
          <Input label="Company size" disabled={!editingOrg}
            value={organization.company_size}
            onChange={e => setOrganization({ ...organization, company_size: e.target.value })} />
          <Input label="Website" disabled={!editingOrg}
            value={organization.website}
            onChange={e => setOrganization({ ...organization, website: e.target.value })} />
          <Input label="Contact email" type="email" required disabled={!editingOrg}
            value={organization.contact_email}
            onChange={e => setOrganization({ ...organization, contact_email: e.target.value })} />
          <Input label="Phone" disabled={!editingOrg}
            value={organization.phone}
            onChange={e => setOrganization({ ...organization, phone: e.target.value })} />
        </div>
        <Field label="Address">
          <textarea disabled={!editingOrg} rows="3" value={organization.address}
            onChange={e => setOrganization({ ...organization, address: e.target.value })} />
        </Field>
        {editingOrg && <button className="od-primary" disabled={loading}>Save organization</button>}
      </form>
    </section>
  );

  const renderEmail = () => (
    <section className="od-panel">
      <div className="od-toolbar">
        <div><h3>Admin email settings</h3>
          <p>Invitations are sent from the email account configured by your logged-in admin.</p>
        </div>
        <span className={`od-status ${emailSettings?.isVerified ? "active" : "pending"}`}>
          {emailSettings?.isVerified ? "Verified" : "Not verified"}
        </span>
      </div>

      <div className="od-alert">
        <Mail size={18} />
        <div>
          <strong>Individual admin email configuration</strong>
          <p>Your SMTP credentials are stored encrypted by the backend. Other administrators use their own configurations.</p>
        </div>
      </div>

      <form onSubmit={saveEmailSettings} className="od-form">
        <div className="od-form-grid">
          <Select label="Email provider" value={emailForm.provider}
            onChange={e => {
              const provider = e.target.value;
              setEmailForm(old => ({
                ...old,
                provider,
                smtpHost: provider === "gmail" ? "smtp.gmail.com"
                  : provider === "outlook" ? "smtp.office365.com" : ""
              }));
            }}>
            <option value="gmail">Gmail</option>
            <option value="outlook">Outlook</option>
            <option value="custom">Custom SMTP</option>
          </Select>
          <Input label="Sender name" required value={emailForm.senderName}
            onChange={e => setEmailForm({ ...emailForm, senderName: e.target.value })} />
          <Input label="Sender email" type="email" required value={emailForm.senderEmail}
            onChange={e => setEmailForm({ ...emailForm, senderEmail: e.target.value })} />
          <Input label="SMTP host" required value={emailForm.smtpHost}
            onChange={e => setEmailForm({ ...emailForm, smtpHost: e.target.value })} />
          <Input label="SMTP port" type="number" required value={emailForm.smtpPort}
            onChange={e => setEmailForm({ ...emailForm, smtpPort: e.target.value })} />
          <Input label="SMTP username" required value={emailForm.smtpUsername}
            onChange={e => setEmailForm({ ...emailForm, smtpUsername: e.target.value })} />
          <Field label={emailSettings ? "New SMTP password (leave blank to keep existing)" : "Gmail App Password / SMTP password"}>
            <div className="od-password">
              <input required={!emailSettings} type={showPassword ? "text" : "password"}
                value={emailForm.smtpPassword}
                onChange={e => setEmailForm({ ...emailForm, smtpPassword: e.target.value })}
                autoComplete="new-password" />
              <button type="button" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </Field>
        </div>
        <label className="od-check">
          <input type="checkbox" checked={Boolean(emailForm.smtpSecure)}
            onChange={e => setEmailForm({ ...emailForm, smtpSecure: e.target.checked })} />
          Use secure SMTP connection (SSL/TLS)
        </label>
        <div className="od-form-actions">
          <button className="od-primary" disabled={loading}>
            {loading ? "Verifying..." : "Verify and save email"}
          </button>
          {emailSettings && (
            <button type="button" className="od-danger-btn" onClick={deleteEmailSettings}>
              Remove email configuration
            </button>
          )}
        </div>
      </form>
    </section>
  );

  const renderActivity = () => (
    <section className="od-panel">
      <div className="od-toolbar">
        <div><h3>Audit Logs</h3><p>Organization activity and administrative events.</p></div>
        <button className="od-secondary" onClick={refresh}><RefreshCw size={16} /> Refresh</button>
      </div>
      <div className="od-alert">
        <AlertCircle size={18} />
        <div>
          <strong>Audit Logs API is not registered yet</strong>
          <p>The dashboard section is retained. Your supplied backend route file does not contain an audit-log endpoint, so no activity records can currently be loaded.</p>
        </div>
      </div>
    </section>
  );

  const renderUnavailable = name => (
    <section className="od-panel">
      <h3>{name}</h3>
      <Empty text={`The ${name.toLowerCase()} page is retained, but no corresponding backend API was present in the supplied routes.`} />
    </section>
  );

  return (
    <div className="od-layout">
      {mobileOpen && <div className="od-mobile-overlay" onClick={() => setMobileOpen(false)} />}

      <aside className={`od-sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="od-brand">
          <div className="od-brand-icon">T</div>
          <div><strong>TenantOS</strong><small>Organization Admin</small></div>
          <button className="od-close-mobile" onClick={() => setMobileOpen(false)}><X /></button>
        </div>

        <div className="od-nav-label">WORKSPACE</div>
        <nav>
          {DEFAULT_NAV.map(item => {
            const Icon = item.icon;
            return (
              <button key={item.id}
                className={`od-nav-item ${page === item.id ? "selected" : ""}`}
                onClick={() => changePage(item.id)}>
                <Icon size={18} />
                <span>{item.label}</span>
                <ChevronRight className="od-nav-arrow" size={15} />
              </button>
            );
          })}
        </nav>

        <div className="od-sidebar-bottom">
          <div className="od-user">
            <div className="od-user-avatar">{displayName.slice(0, 1).toUpperCase()}</div>
            <div><strong>{displayName}</strong><small>Administrator</small></div>
          </div>
          <button className="od-logout" onClick={() => {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("token");
            localStorage.removeItem("authToken");
            window.location.href = "/login";
          }}>
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>

      <main className="od-main">
        <header className="od-header">
          <div className="od-header-left">
            <button className="od-menu-btn" onClick={() => setMobileOpen(true)}><Menu /></button>
            <div><small>Workspace / {title}</small><h1>{title}</h1></div>
          </div>
          <button className="od-icon-btn" onClick={refresh} title="Refresh data">
            <RefreshCw size={18} className={loading ? "od-spin" : ""} />
          </button>
        </header>

        <div className="od-content">
          {error && <div className="od-message error"><AlertCircle size={17} />{error}<button onClick={() => setError("")}><X size={16} /></button></div>}
          {notice && <div className="od-message success"><CheckCircle size={17} />{notice}</div>}
          {loading && <div className="od-loading"><span /> Loading dashboard...</div>}

          {page === "overview" && renderOverview()}
          {page === "members" && renderMembers()}
          {page === "roles" && renderRoles()}
          {page === "invitations" && renderInvitations()}
          {page === "organization" && renderOrganization()}
          {page === "email" && renderEmail()}
          {page === "activity" && renderActivity()}
          {page === "branding" && renderUnavailable("Branding")}
          {page === "billing" && renderUnavailable("Billing")}
          {page === "settings" && renderUnavailable("Settings")}
        </div>
      </main>

      {modal === "member" && (
        <Modal title={editingUser ? "Edit member" : "Add member"} onClose={() => setModal("")}>
          <form className="od-form" onSubmit={saveMember}>
            <div className="od-form-grid">
              <Input label="First name" required value={memberForm.firstName}
                onChange={e => setMemberForm({ ...memberForm, firstName: e.target.value })} />
              <Input label="Last name" required value={memberForm.lastName}
                onChange={e => setMemberForm({ ...memberForm, lastName: e.target.value })} />
              <Input label="Email address" type="email" required disabled={Boolean(editingUser)}
                value={memberForm.email}
                onChange={e => setMemberForm({ ...memberForm, email: e.target.value })} />
              {!editingUser && <Input label="Temporary password" type="password" required minLength={8}
                value={memberForm.password}
                onChange={e => setMemberForm({ ...memberForm, password: e.target.value })} />}
            </div>
            <div className="od-form-actions">
              <button className="od-primary" disabled={loading}>{editingUser ? "Save changes" : "Create member"}</button>
              <button type="button" className="od-secondary" onClick={() => setModal("")}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "role" && (
        <Modal title={editingRole ? "Edit role" : "Create role"} onClose={() => setModal("")}>
          <form className="od-form" onSubmit={saveRole}>
            <Input label="Role name" required value={roleForm.name}
              onChange={e => setRoleForm({ ...roleForm, name: e.target.value })} />
            <Field label="Description">
              <textarea rows="2" value={roleForm.description}
                onChange={e => setRoleForm({ ...roleForm, description: e.target.value })} />
            </Field>
            <Input label="Role color" type="color" value={roleForm.color}
              onChange={e => setRoleForm({ ...roleForm, color: e.target.value })} />
            <div className="od-permissions">
              <strong>Permissions</strong>
              <div className="od-permission-grid">
                {PERMISSIONS.map(permission => (
                  <label key={permission} className="od-check">
                    <input type="checkbox"
                      checked={roleForm.permissions.includes(permission)}
                      onChange={() => togglePermission(permission)} />
                    {permission}
                  </label>
                ))}
              </div>
            </div>
            <div className="od-form-actions">
              <button className="od-primary" disabled={loading}>Save role</button>
              <button type="button" className="od-secondary" onClick={() => setModal("")}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "invite" && (
        <Modal title="Invite a new member" onClose={() => setModal("")}>
          <form className="od-form" onSubmit={sendInvitation}>
            <div className="od-invite-info">
              <Mail size={19} />
              <p>The invitation link will be emailed using your own verified admin email account.</p>
            </div>
            <Input label="Full name" required value={inviteForm.name}
              onChange={e => setInviteForm({ ...inviteForm, name: e.target.value })} />
            <Input label="Email address" type="email" required value={inviteForm.email}
              onChange={e => setInviteForm({ ...inviteForm, email: e.target.value })} />
            <Select label="Assign role" required value={inviteForm.roleId}
              onChange={e => setInviteForm({ ...inviteForm, roleId: e.target.value })}>
              <option value="">Select a role</option>
              <option value="owner">Organization Owner</option>
              <option value="admin">Administrator</option>
              <option value="manager">Manager</option>
              <option value="finance">Finance</option>
              <option value="employee">Employee</option>
              {roles.map(role => (
                <option key={role.id || role._id} value={role.id || role._id}>{role.name}</option>
              ))}
            </Select>
            {!emailSettings?.isVerified && (
              <div className="od-message error">
                Configure and verify your admin email before sending.
              </div>
            )}
            <div className="od-form-actions">
              <button className="od-primary" disabled={loading || !emailSettings?.isVerified}>
                <Send size={16} /> Send invitation
              </button>
              <button type="button" className="od-secondary" onClick={() => setModal("")}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

function InvitationTable({ items, onResend, onCancel }) {
  if (!items.length) return <Empty text="No invitations found." />;

  return (
    <div className="od-table-wrap">
      <table>
        <thead><tr>
          <th>Invitee</th><th>Email</th><th>Role</th><th>Status</th><th>Expires</th><th>Actions</th>
        </tr></thead>
        <tbody>
          {items.map(item => {
            const status = String(item.status || "pending").toLowerCase();
            const id = item.id || item._id;
            return (
              <tr key={id}>
                <td><strong>{item.name}</strong></td>
                <td>{item.email}</td>
                <td>{item.roleName || "—"}</td>
                <td><span className={`od-status ${status === "pending" ? "pending" : status === "accepted" ? "active" : "inactive"}`}>{status}</span></td>
                <td>{item.expiresAt ? new Date(item.expiresAt).toLocaleDateString() : "—"}</td>
                <td className="od-actions">
                  {status === "pending" && (
                    <>
                      <button title="Resend invitation" onClick={() => onResend(item)}><Send size={16} /></button>
                      <button title="Cancel invitation" onClick={() => onCancel(item)}><X size={16} /></button>
                    </>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
