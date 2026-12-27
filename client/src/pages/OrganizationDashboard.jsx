
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, Users, Shield, Mail, Building2, Activity,
  Palette, CreditCard, Settings, Menu, X, Search, RefreshCw,
  Plus, Pencil, Trash2, Send, Clock, CheckCircle, AlertCircle,
  LogOut, Eye, EyeOff, ChevronRight, UserPlus, ArrowUpRight,
  Globe, Phone, CalendarDays, LockKeyhole, Sparkles,
  MoreHorizontal, CircleHelp, BriefcaseBusiness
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
  result?.data?.[key] ??
  result?.[key] ??
  result?.data ??
  [];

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
  name: "",
  slug: "",
  tenantSlug: "",
  industry: "",
  company_size: "",
  website: "",
  contact_email: "",
  phone: "",
  address: "",
  status: "ACTIVE"
};

const EMPTY_EMAIL = {
  provider: "gmail",
  senderName: "",
  senderEmail: "",
  smtpHost: "smtp.gmail.com",
  smtpPort: 587,
  smtpSecure: false,
  smtpUsername: "",
  smtpPassword: ""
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
          <div>
            <span className="od-modal-eyebrow">TENANTOS WORKSPACE</span>
            <h2>{title}</h2>
          </div>

          <button
            type="button"
            className="od-icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={19} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

function Empty({ text }) {
  return (
    <div className="od-empty">
      <div className="od-empty-icon">
        <BriefcaseBusiness size={22} />
      </div>
      <strong>{text}</strong>
    </div>
  );
}

function BrandIllustration() {
  return (
    <svg
      className="od-brand-illustration"
      viewBox="0 0 440 270"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Connected organization dashboard illustration"
    >
      <defs>
        <linearGradient id="od-card" x1="48" y1="40" x2="370" y2="250">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#EAF2FF" />
        </linearGradient>

        <linearGradient id="od-blue" x1="120" y1="80" x2="330" y2="220">
          <stop stopColor="#3986FF" />
          <stop offset="1" stopColor="#1556C0" />
        </linearGradient>

        <linearGradient id="od-cyan" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#72D8FF" />
          <stop offset="1" stopColor="#3689FF" />
        </linearGradient>

        <filter id="od-shadow" x="0" y="0" width="440" height="290">
          <feGaussianBlur stdDeviation="12" />
        </filter>
      </defs>

      <ellipse cx="220" cy="235" rx="170" ry="18" fill="#071D46" opacity=".16" filter="url(#od-shadow)" />
      <circle cx="350" cy="48" r="30" fill="#58B8FF" opacity=".13" />
      <circle cx="78" cy="200" r="22" fill="#58B8FF" opacity=".12" />
      <circle cx="380" cy="190" r="12" fill="#FFFFFF" opacity=".2" />
      <path d="M100 118C135 70 178 66 220 96C264 128 294 128 337 89" stroke="#78C8FF" strokeWidth="2" strokeDasharray="5 7" />
      <rect x="91" y="45" width="260" height="177" rx="17" fill="#082957" opacity=".13" />
      <rect x="83" y="36" width="260" height="177" rx="17" fill="url(#od-card)" />
      <rect x="83" y="36" width="260" height="34" rx="17" fill="#F4F7FC" />
      <path d="M83 53V70H343V53" fill="#F4F7FC" />
      <circle cx="101" cy="53" r="4" fill="#FF7777" />
      <circle cx="114" cy="53" r="4" fill="#FFCA6B" />
      <circle cx="127" cy="53" r="4" fill="#5ACB99" />
      <rect x="101" y="84" width="80" height="9" rx="4.5" fill="#D5E1F2" />
      <rect x="101" y="101" width="46" height="6" rx="3" fill="#E5ECF6" />
      <rect x="101" y="124" width="66" height="58" rx="9" fill="#EDF4FF" />
      <rect x="178" y="124" width="66" height="58" rx="9" fill="#EDF4FF" />
      <rect x="255" y="124" width="66" height="58" rx="9" fill="#EDF4FF" />
      <rect x="112" y="135" width="22" height="5" rx="2.5" fill="#A9BFDF" />
      <rect x="112" y="148" width="36" height="13" rx="4" fill="#3C82E8" />
      <rect x="189" y="135" width="22" height="5" rx="2.5" fill="#A9BFDF" />
      <rect x="189" y="148" width="36" height="13" rx="4" fill="#24B6C7" />
      <rect x="266" y="135" width="22" height="5" rx="2.5" fill="#A9BFDF" />
      <rect x="266" y="148" width="36" height="13" rx="4" fill="#7C6DE7" />
      <rect x="101" y="192" width="220" height="5" rx="2.5" fill="#DFE7F2" />
      <rect x="43" y="108" width="93" height="73" rx="13" fill="url(#od-blue)" />
      <circle cx="89" cy="130" r="12" fill="#FFFFFF" opacity=".22" />
      <path d="M82 130L87 135L97 124" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="61" y="151" width="57" height="5" rx="2.5" fill="#FFFFFF" opacity=".8" />
      <rect x="69" y="161" width="41" height="4" rx="2" fill="#FFFFFF" opacity=".45" />
      <rect x="281" y="8" width="112" height="65" rx="13" fill="#FFFFFF" />
      <circle cx="302" cy="30" r="10" fill="#E5F2FF" />
      <path d="M297 30L301 34L308 26" stroke="#2778D7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="319" y="26" width="56" height="6" rx="3" fill="#B8CBE4" />
      <rect x="297" y="49" width="78" height="5" rx="2.5" fill="#E1EAF5" />
      <rect x="288" y="158" width="108" height="75" rx="14" fill="#FFFFFF" />
      <circle cx="312" cy="183" r="13" fill="#E5F2FF" />
      <path d="M306 183H318M312 177V189" stroke="#347DD8" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="333" y="177" width="43" height="6" rx="3" fill="#B8CBE4" />
      <rect x="304" y="207" width="73" height="5" rx="2.5" fill="#E1EAF5" />
      <rect x="304" y="217" width="50" height="5" rx="2.5" fill="#E1EAF5" />
      <circle cx="214" cy="16" r="6" fill="#6BD4FF" />
      <circle cx="30" cy="66" r="5" fill="#FFFFFF" opacity=".7" />
      <path d="M370 111L375 116L385 104" stroke="#8AD8FF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StatCard({ icon: Icon, label, value, detail, tone }) {
  return (
    <article className="od-stat-card">
      <div className={`od-stat-icon ${tone}`}>
        <Icon size={21} />
      </div>
      <div className="od-stat-content">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{detail}</small>
      </div>
      <span className="od-stat-decoration">
        <ArrowUpRight size={17} />
      </span>
    </article>
  );
}

function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="od-section-heading">
      <div>
        {eyebrow && <span className="od-eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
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
    firstName: "",
    lastName: "",
    email: "",
    password: ""
  });

  const [roleForm, setRoleForm] = useState({
    name: "",
    description: "",
    color: "#4169e1",
    permissions: ["profile"]
  });

  const [inviteForm, setInviteForm] = useState({
    name: "",
    email: "",
    roleId: ""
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

  const fail = err => {
    setError(err.message || "Something went wrong.");
    setNotice("");
  };

  const loadOrganizations = useCallback(async () => {
    const result = await api("/organizations?limit=100");

    const list = Array.isArray(result.data)
      ? result.data
      : result.data?.organizations || result.organizations || [];

    setOrganizations(list);

    if (list.length) {
      const selected =
        list.find(item => String(item.id || item._id) === organizationId) ||
        list[0];

      const id = String(selected.id || selected._id);
      setOrganizationId(id);

      setOrganization({
        name: selected.name || "",
        slug: selected.slug || selected.tenantSlug || selected.tenant_slug || "",
        tenantSlug: selected.tenantSlug || selected.tenant_slug || selected.slug || "",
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

    setUsers(Array.isArray(data) ? data : []);
  }, []);

  const loadRoles = useCallback(async () => {
    const result = await api("/organizations/roles");
    const data = unwrap(result, "roles");

    setRoles(Array.isArray(data) ? data : []);
  }, []);

  const loadInvitations = useCallback(async () => {
    const result = await api("/organizations/invitations");
    const data = unwrap(result, "invitations");

    setInvitations(Array.isArray(data) ? data : []);
  }, []);

  const loadEmailSettings = useCallback(async () => {
    const result = await api("/organizations/email-settings");
    const settings = result.settings || result.data?.settings || null;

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
          loadOrganizations(),
          loadUsers(),
          loadRoles(),
          loadInvitations(),
          loadEmailSettings()
        ]);
      } else if (target === "members") {
        await loadUsers();
      } else if (target === "roles") {
        await loadRoles();
      } else if (target === "invitations") {
        await Promise.all([
          loadInvitations(),
          loadRoles(),
          loadEmailSettings()
        ]);
      } else if (target === "organization") {
        await loadOrganizations();
      } else if (target === "email") {
        await loadEmailSettings();
      }
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  }, [
    page,
    loadOrganizations,
    loadUsers,
    loadRoles,
    loadInvitations,
    loadEmailSettings
  ]);

  useEffect(() => {
    loadPageData(page);
  }, [page, loadPageData]);

  // Automatically refresh member and invitation data.
  // This allows newly accepted invitations to appear without manual refresh.
  useEffect(() => {
    if (!["overview", "members", "invitations"].includes(page)) {
      return undefined;
    }

    let active = true;
    let refreshing = false;

    const refreshTeamData = async () => {
      if (
        !active ||
        refreshing ||
        document.visibilityState !== "visible"
      ) {
        return;
      }

      refreshing = true;

      try {
        await Promise.all([
          loadUsers(),
          loadInvitations()
        ]);
      } catch (err) {
        if (active) {
          console.error("Team data refresh failed:", err);
        }
      } finally {
        refreshing = false;
      }
    };

    const interval = window.setInterval(refreshTeamData, 15000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refreshTeamData();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      active = false;
      window.clearInterval(interval);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [page, loadUsers, loadInvitations]);

  const changePage = id => {
    setPage(id);
    setMobileOpen(false);
    setError("");
    setSearch("");
  };

  const refresh = () => loadPageData(page);

  const openMemberModal = user => {
    setEditingUser(user || null);

    setMemberForm(user ? {
      firstName: user.first_name || "",
      lastName: user.last_name || "",
      email: user.email || "",
      password: ""
    } : {
      firstName: "",
      lastName: "",
      email: "",
      password: ""
    });

    setModal("member");
  };

  const saveMember = async e => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingUser) {
        await api(`/users/${editingUser.id || editingUser._id}`, {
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
      await api(`/users/${user.id || user._id}`, {
        method: "DELETE"
      });

      notify("Member deactivated.");
      await loadUsers();
    } catch (err) {
      fail(err);
    }
  };

  const openRoleModal = role => {
    setEditingRole(role || null);

    setRoleForm(role ? {
      name: role.name || "",
      description: role.description || "",
      color: role.color || "#4169e1",
      permissions: role.permissions || ["profile"]
    } : {
      name: "",
      description: "",
      color: "#4169e1",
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

  // This is the acceptance page URL, not a login URL.
  // The backend should append the secure invitation token.
  const buildInvitationLoginUrl = () => {
    const appUrl = (
      import.meta.env.VITE_APP_URL || window.location.origin
    ).replace(/\/$/, "");

    return `${appUrl}/accept-invitation`;
  };

  const getSelectedRoleName = () => {
    const selectedRole = roles.find(
      role => String(role.id || role._id) === String(inviteForm.roleId)
    );

    if (selectedRole?.name) return selectedRole.name;

    const builtInRoles = {
      owner: "Organization Owner",
      admin: "Administrator",
      manager: "Manager",
      finance: "Finance",
      employee: "Employee"
    };

    return builtInRoles[inviteForm.roleId] || "Employee";
  };

  const sendInvitation = async e => {
    e.preventDefault();

    if (!emailSettings?.isVerified) {
      fail(new Error(
        "Verify your admin email settings before sending invitations."
      ));
      return;
    }

    if (!inviteForm.roleId) {
      fail(new Error("Please select a role for this invitation."));
      return;
    }

    setLoading(true);

    try {
      const roleName = getSelectedRoleName();
      const invitationUrl = buildInvitationLoginUrl();

      const result = await api("/organizations/invitations", {
        method: "POST",
        body: JSON.stringify({
          name: inviteForm.name.trim(),
          email: inviteForm.email.trim().toLowerCase(),
          roleId: inviteForm.roleId,
          roleName,
          organizationName:
            organization.name ||
            currentUser.organizationName ||
            currentUser.companyName ||
            "Organization",
          organizationSlug:
            organization.slug ||
            organization.tenantSlug ||
            currentUser.tenantSlug ||
            currentUser.organizationSlug ||
            "",
          loginUrl: invitationUrl,
          invitationUrl
        })
      });

      notify(
        `Invitation sent to ${inviteForm.email}.`
      );

      setInviteForm({
        name: "",
        email: "",
        roleId: ""
      });

      setModal("");
      await loadInvitations();

      return result;
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  };

  const resendInvitation = async invitation => {
    const id = invitation.id || invitation._id;
    const roleName = invitation.roleName || "Employee";
    const invitationUrl = buildInvitationLoginUrl();

    try {
      await api(`/organizations/invitations/${id}/resend`, {
        method: "POST",
        body: JSON.stringify({
          loginUrl: invitationUrl,
          invitationUrl,
          organizationName:
            organization.name ||
            currentUser.organizationName ||
            currentUser.companyName ||
            "Organization",
          roleName
        })
      });

      notify(`Invitation resent to ${invitation.email}.`);
      await loadInvitations();
    } catch (err) {
      fail(err);
    }
  };

  const cancelInvitation = async invitation => {
    if (String(invitation.status || "pending").toLowerCase() !== "pending") {
      fail(new Error("Only pending invitations can be withdrawn."));
      return;
    }

    const confirmed = window.confirm(
      `Withdraw the invitation for ${invitation.email}? The email already delivered cannot be removed from their inbox, but the invitation link should be revoked by the backend.`
    );

    if (!confirmed) return;

    try {
      await api(
        `/organizations/invitations/${invitation.id || invitation._id}`,
        { method: "DELETE" }
      );

      notify(`Invitation withdrawn for ${invitation.email}.`);
      await loadInvitations();
    } catch (err) {
      fail(err);
    }
  };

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
      await api("/organizations/email-settings", {
        method: "DELETE"
      });

      setEmailSettings(null);
      setEmailForm(EMPTY_EMAIL);
      notify("Email configuration removed.");
    } catch (err) {
      fail(err);
    }
  };

  const getUserPosition = user =>
    user.roleName ||
    user.role_name ||
    user.organizationRoleName ||
    (user.role === "organization_admin"
      ? "Organization Admin"
      : user.role === "manager"
        ? "Manager"
        : "Employee");

  const filteredUsers = useMemo(() => {
    const q = search.toLowerCase();

    return users.filter(user =>
      `${user.first_name || ""} ${user.last_name || ""} ${
        user.username || ""
      } ${user.email || ""} ${user.roleName || ""} ${
        user.role_name || ""
      }`
        .toLowerCase()
        .includes(q)
    );
  }, [users, search]);

  const filteredInvitations = useMemo(() => {
    const q = search.toLowerCase();

    return invitations.filter(item =>
      `${item.name || ""} ${item.email || ""} ${item.roleName || ""}`
        .toLowerCase()
        .includes(q)
    );
  }, [invitations, search]);

  const activeUsers = users.filter(
    user => String(user.status).toUpperCase() === "ACTIVE"
  ).length;

  const pendingInvitations = invitations.filter(
    item => String(item.status).toLowerCase() === "pending"
  ).length;

  const acceptedInvitations = invitations.filter(
    item => String(item.status).toLowerCase() === "accepted"
  ).length;

  const title =
    DEFAULT_NAV.find(item => item.id === page)?.label || "Dashboard";

  const completionItems = [
    { label: "Organization profile", done: Boolean(organization.name) },
    { label: "Add team members", done: users.length > 0 },
    { label: "Create access roles", done: roles.length > 0 },
    { label: "Configure admin email", done: Boolean(emailSettings?.isVerified) }
  ];

  const completedCount = completionItems.filter(item => item.done).length;

  const setupPercentage = Math.round(
    (completedCount / completionItems.length) * 100
  );

  const renderOverview = () => (
    <div className="od-page-content">
      <section className="od-hero">
        <div className="od-hero-copy">
          <span className="od-hero-label">
            <Sparkles size={14} /> YOUR ORGANIZATION WORKSPACE
          </span>

          <h2>
            Welcome back,
            <br />
            <span>{displayName}</span>
          </h2>

          <p>
            Your organization, team, and permissions are all in one place.
            Here's what's happening across your workspace.
          </p>

          <div className="od-hero-actions">
            <button
              className="od-hero-button"
              onClick={() => {
                changePage("invitations");
                setModal("invite");
              }}
            >
              <UserPlus size={17} /> Invite a member
            </button>

            <button
              className="od-hero-link"
              onClick={() => changePage("organization")}
            >
              Manage organization <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="od-hero-trust">
            <span><Shield size={15} /> Secure workspace</span>
            <span><CheckCircle size={15} /> Tenant isolation</span>
          </div>
        </div>

        <div className="od-hero-art">
          <BrandIllustration />

          <div className="od-art-caption">
            <span className="od-art-caption-icon">
              <Activity size={16} />
            </span>

            <div>
              <strong>Workspace overview</strong>
              <small>Your organization at a glance</small>
            </div>

            <span className="od-live-dot" />
          </div>
        </div>
      </section>

      <SectionHeading
        eyebrow="WORKSPACE ANALYTICS"
        title="Organization overview"
        description="A quick snapshot of your organization and team."
      />

      <div className="od-stats-grid">
        <StatCard
          icon={Building2}
          label="Organizations"
          value={organizations.length}
          detail="Registered organizations"
          tone="blue"
        />

        <StatCard
          icon={Users}
          label="Total members"
          value={users.length}
          detail={`${activeUsers} active members`}
          tone="violet"
        />

        <StatCard
          icon={Shield}
          label="Access roles"
          value={roles.length}
          detail="Configured role groups"
          tone="teal"
        />

        <StatCard
          icon={Mail}
          label="Pending invitations"
          value={pendingInvitations}
          detail={`${acceptedInvitations} accepted invitations`}
          tone="amber"
        />
      </div>

      <div className="od-overview-grid">
        <section className="od-panel od-panel-large">
          <div className="od-panel-heading">
            <div>
              <span className="od-eyebrow">ORGANIZATION PROFILE</span>
              <h3>Company details</h3>
            </div>

            <button
              className="od-icon-btn"
              title="View organization"
              onClick={() => changePage("organization")}
            >
              <ArrowUpRight size={18} />
            </button>
          </div>

          {organization.name ? (
            <div className="od-company-card">
              <div className="od-company-logo">
                {organization.name.slice(0, 1).toUpperCase()}
              </div>

              <div className="od-company-info">
                <h4>{organization.name}</h4>
                <p>{organization.industry || "Industry not specified"}</p>

                <span className="od-status active">
                  <span /> {organization.status || "ACTIVE"}
                </span>
              </div>
            </div>
          ) : (
            <div className="od-setup-empty">
              <div className="od-setup-icon"><Building2 size={22} /></div>

              <div>
                <strong>Complete your organization profile</strong>
                <p>Add your company details to personalize your workspace.</p>

                <button
                  className="od-inline-link"
                  onClick={() => changePage("organization")}
                >
                  Set up organization <ChevronRight size={15} />
                </button>
              </div>
            </div>
          )}

          <div className="od-company-meta">
            <div>
              <Mail size={16} />
              <span>{organization.contact_email || "No contact email"}</span>
            </div>

            <div>
              <Globe size={16} />
              <span>{organization.website || "No website added"}</span>
            </div>

            <div>
              <Phone size={16} />
              <span>{organization.phone || "No phone number"}</span>
            </div>
          </div>
        </section>

        <section className="od-panel">
          <div className="od-panel-heading">
            <div>
              <span className="od-eyebrow">SETUP PROGRESS</span>
              <h3>Workspace readiness</h3>
            </div>

            <span className="od-progress-number">{setupPercentage}%</span>
          </div>

          <div className="od-progress-track">
            <div style={{ width: `${setupPercentage}%` }} />
          </div>

          <p className="od-progress-caption">
            {completedCount} of {completionItems.length} setup steps completed
          </p>

          <div className="od-checklist">
            {completionItems.map(item => (
              <div className="od-checklist-item" key={item.label}>
                <span className={item.done ? "done" : ""}>
                  <CheckCircle size={17} />
                </span>

                <span>{item.label}</span>
                <small>{item.done ? "Complete" : "Pending"}</small>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="od-overview-grid od-bottom-grid">
        <section className="od-panel">
          <div className="od-panel-heading">
            <div>
              <span className="od-eyebrow">TEAM MANAGEMENT</span>
              <h3>Team activity snapshot</h3>
            </div>

            <button
              className="od-inline-link"
              onClick={() => changePage("members")}
            >
              View team <ChevronRight size={15} />
            </button>
          </div>

          <div className="od-team-summary">
            <div className="od-team-summary-item">
              <div className="od-team-summary-icon blue">
                <Users size={19} />
              </div>
              <div>
                <strong>{users.length}</strong>
                <span>Total members</span>
              </div>
            </div>

            <div className="od-team-summary-item">
              <div className="od-team-summary-icon green">
                <CheckCircle size={19} />
              </div>
              <div>
                <strong>{activeUsers}</strong>
                <span>Active members</span>
              </div>
            </div>

            <div className="od-team-summary-item">
              <div className="od-team-summary-icon amber">
                <Clock size={19} />
              </div>
              <div>
                <strong>{pendingInvitations}</strong>
                <span>Awaiting response</span>
              </div>
            </div>
          </div>

          <div className="od-member-progress">
            <div>
              <span>Active member ratio</span>
              <strong>
                {users.length
                  ? Math.round((activeUsers / users.length) * 100)
                  : 0}%
              </strong>
            </div>

            <div className="od-progress-track">
              <div
                style={{
                  width: `${users.length
                    ? (activeUsers / users.length) * 100
                    : 0}%`
                }}
              />
            </div>
          </div>
        </section>

        <section className="od-panel">
          <div className="od-panel-heading">
            <div>
              <span className="od-eyebrow">EMAIL SERVICES</span>
              <h3>Admin email status</h3>
            </div>

            <span className={`od-status ${
              emailSettings?.isVerified ? "active" : "pending"
            }`}>
              {emailSettings?.isVerified ? "Verified" : "Not configured"}
            </span>
          </div>

          <div className="od-email-overview">
            <div className="od-email-illustration">
              <Mail size={27} />
            </div>

            <div>
              <strong>
                {emailSettings?.senderEmail || "Set up your admin email"}
              </strong>

              <p>
                {emailSettings?.isVerified
                  ? "Your email account is ready to send organization invitations."
                  : "Configure your SMTP account to send invitations to your team."}
              </p>
            </div>
          </div>

          <button
            className="od-secondary od-full-button"
            onClick={() => changePage("email")}
          >
            {emailSettings?.isVerified
              ? "Manage email settings"
              : "Configure email"}
            <ArrowUpRight size={16} />
          </button>
        </section>
      </div>

      <section className="od-panel od-recent-panel">
        <div className="od-panel-heading">
          <div>
            <span className="od-eyebrow">LATEST UPDATES</span>
            <h3>Recent invitations</h3>
            <p>Track the latest people invited to your workspace.</p>
          </div>

          <button
            className="od-secondary"
            onClick={() => changePage("invitations")}
          >
            View all invitations <ArrowUpRight size={16} />
          </button>
        </div>

        <InvitationTable
          items={invitations.slice(0, 5)}
          onResend={resendInvitation}
          onCancel={cancelInvitation}
        />
      </section>
    </div>
  );

  const renderMembers = () => (
    <section className="od-panel od-page-panel">
      <SectionHeading
        eyebrow="PEOPLE & ACCESS"
        title="Organization members"
        description="Manage your team, update member details, and control account access."
        action={
          <button className="od-primary" onClick={() => openMemberModal()}>
            <Plus size={17} /> Add member
          </button>
        }
      />

      <div className="od-member-metrics">
        <div>
          <span>Total members</span>
          <strong>{users.length}</strong>
        </div>

        <div>
          <span>Active members</span>
          <strong>{activeUsers}</strong>
        </div>

        <div>
          <span>Pending invitations</span>
          <strong>{pendingInvitations}</strong>
        </div>
      </div>

      <div className="od-search">
        <Search size={17} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, email or position..."
        />
      </div>

      <div className="od-table-wrap">
        <table>
          <thead>
            <tr>
              <th>Member</th>
              <th>Email address</th>
              <th>Position</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.map(user => (
              <tr key={user.id || user._id}>
                <td>
                  <div className="od-table-person">
                    <div className="od-table-avatar">
                      {(user.first_name || user.email || "U")
                        .slice(0, 1)
                        .toUpperCase()}
                    </div>

                    <strong>
                      {[user.first_name, user.last_name]
                        .filter(Boolean)
                        .join(" ") || user.username || "Unnamed member"}
                    </strong>
                  </div>
                </td>

                <td>{user.email}</td>

                <td>
                  <span className="od-role-position">
                    {getUserPosition(user)}
                  </span>
                </td>

                <td>
                  <span className={`od-status ${
                    String(user.status).toUpperCase() === "ACTIVE"
                      ? "active"
                      : "inactive"
                  }`}>
                    {user.status || "UNKNOWN"}
                  </span>
                </td>

                <td>
                  {user.created_at
                    ? new Date(user.created_at).toLocaleDateString()
                    : "—"}
                </td>

                <td className="od-actions">
                  <button
                    title="Edit member"
                    onClick={() => openMemberModal(user)}
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    title="Deactivate member"
                    onClick={() => deactivateMember(user)}
                  >
                    <Trash2 size={16} />
                  </button>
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
    <section className="od-panel od-page-panel">
      <SectionHeading
        eyebrow="ACCESS CONTROL"
        title="Roles & permissions"
        description="Define access levels and manage what each role can do."
        action={
          <button className="od-primary" onClick={() => openRoleModal()}>
            <Plus size={17} /> Create role
          </button>
        }
      />

      <div className="od-role-grid">
        {roles.map(role => (
          <article className="od-role-card" key={role.id || role._id}>
            <div className="od-role-card-top">
              <span
                className="od-role-dot"
                style={{ background: role.color || "#4169e1" }}
              />

              <span className="od-role-permission-count">
                {(role.permissions || []).length} permissions
              </span>
            </div>

            <h3>{role.name}</h3>
            <p>
              {role.description || "No description provided for this role."}
            </p>

            <div className="od-role-tags">
              {(role.permissions || []).slice(0, 3).map(permission => (
                <span key={permission}>{permission}</span>
              ))}

              {(role.permissions || []).length > 3 && (
                <span>+{role.permissions.length - 3} more</span>
              )}
            </div>

            <div className="od-role-footer">
              {(role.isSystem || role.system) && (
                <span className="od-system-label">
                  <LockKeyhole size={13} /> System role
                </span>
              )}

              <div className="od-role-actions">
                <button
                  className="od-secondary"
                  onClick={() => openRoleModal(role)}
                >
                  <Pencil size={15} /> Edit
                </button>

                <button
                  className="od-danger-btn"
                  disabled={role.isSystem || role.system}
                  onClick={() => deleteRole(role)}
                >
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {!roles.length && <Empty text="No roles found." />}
    </section>
  );

  const renderInvitations = () => (
    <section className="od-panel od-page-panel">
      <SectionHeading
        eyebrow="TEAM ONBOARDING"
        title="Invitations"
        description="Invite new people and monitor their onboarding progress."
        action={
          <button className="od-primary" onClick={() => setModal("invite")}>
            <Send size={17} /> Send invitation
          </button>
        }
      />

      <div className="od-member-metrics">
        <div>
          <span>Total invitations</span>
          <strong>{invitations.length}</strong>
        </div>

        <div>
          <span>Pending</span>
          <strong>{pendingInvitations}</strong>
        </div>

        <div>
          <span>Accepted</span>
          <strong>{acceptedInvitations}</strong>
        </div>
      </div>

      {!emailSettings?.isVerified && (
        <div className="od-alert">
          <AlertCircle size={19} />

          <div>
            <strong>Email configuration required</strong>
            <p>Verify your own email account before sending invitations.</p>

            <button
              className="od-inline-link"
              onClick={() => changePage("email")}
            >
              Configure email <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}

      <div className="od-search">
        <Search size={17} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search invitations..."
        />
      </div>

      <InvitationTable
        items={filteredInvitations}
        onResend={resendInvitation}
        onCancel={cancelInvitation}
      />
    </section>
  );

  const renderOrganization = () => (
    <section className="od-panel od-page-panel">
      <SectionHeading
        eyebrow="COMPANY PROFILE"
        title="Organization profile"
        description="Maintain your organization's identity and contact information."
        action={
          <button
            className="od-secondary"
            onClick={() => setEditingOrg(!editingOrg)}
          >
            <Pencil size={16} />
            {editingOrg ? "Cancel editing" : "Edit details"}
          </button>
        }
      />

      <div className="od-org-banner">
        <div className="od-org-banner-avatar">
          {organization.name
            ? organization.name.slice(0, 1).toUpperCase()
            : "T"}
        </div>

        <div>
          <span className="od-eyebrow">ORGANIZATION</span>
          <h3>{organization.name || "Your organization"}</h3>
          <p>{organization.industry || "Add your industry"}</p>
        </div>

        <span className={`od-status ${
          organization.status === "ACTIVE" ? "active" : "pending"
        }`}>
          {organization.status || "ACTIVE"}
        </span>
      </div>

      <form onSubmit={saveOrganization} className="od-form od-org-form">
        <div className="od-form-section-title">
          <h3>Company information</h3>
          <p>Basic details about your organization.</p>
        </div>

        <div className="od-form-grid">
          <Input
            label="Organization name"
            required
            disabled={!editingOrg}
            value={organization.name}
            onChange={e => setOrganization({
              ...organization,
              name: e.target.value
            })}
          />

          <Input
            label="Industry"
            disabled={!editingOrg}
            value={organization.industry}
            onChange={e => setOrganization({
              ...organization,
              industry: e.target.value
            })}
          />

          <Input
            label="Company size"
            disabled={!editingOrg}
            value={organization.company_size}
            onChange={e => setOrganization({
              ...organization,
              company_size: e.target.value
            })}
          />

          <Input
            label="Website"
            disabled={!editingOrg}
            value={organization.website}
            onChange={e => setOrganization({
              ...organization,
              website: e.target.value
            })}
          />

          <Input
            label="Contact email"
            type="email"
            required
            disabled={!editingOrg}
            value={organization.contact_email}
            onChange={e => setOrganization({
              ...organization,
              contact_email: e.target.value
            })}
          />

          <Input
            label="Phone"
            disabled={!editingOrg}
            value={organization.phone}
            onChange={e => setOrganization({
              ...organization,
              phone: e.target.value
            })}
          />
        </div>

        <Field label="Business address">
          <textarea
            disabled={!editingOrg}
            rows="3"
            value={organization.address}
            onChange={e => setOrganization({
              ...organization,
              address: e.target.value
            })}
          />
        </Field>

        {editingOrg && (
          <div className="od-form-actions">
            <button className="od-primary" disabled={loading}>
              {loading ? "Saving..." : "Save organization"}
            </button>
          </div>
        )}
      </form>
    </section>
  );

  const renderEmail = () => (
    <section className="od-panel od-page-panel">
      <SectionHeading
        eyebrow="COMMUNICATIONS"
        title="Admin email settings"
        description="Connect your email account to send organization invitations."
        action={
          <span className={`od-status ${
            emailSettings?.isVerified ? "active" : "pending"
          }`}>
            {emailSettings?.isVerified ? "Verified" : "Not verified"}
          </span>
        }
      />

      <div className="od-email-banner">
        <div className="od-email-banner-icon">
          <Mail size={25} />
        </div>

        <div>
          <strong>Individual admin email configuration</strong>
          <p>
            Your SMTP credentials are stored encrypted by the backend.
            Each administrator can use their own email configuration.
          </p>
        </div>

        <div className="od-email-banner-status">
          <span className={emailSettings?.isVerified ? "verified" : ""}>
            {emailSettings?.isVerified ? "Connected" : "Not connected"}
          </span>
        </div>
      </div>

      <form onSubmit={saveEmailSettings} className="od-form od-email-form">
        <div className="od-form-section-title">
          <h3>SMTP configuration</h3>
          <p>Enter the credentials for your outgoing email provider.</p>
        </div>

        <div className="od-form-grid">
          <Select
            label="Email provider"
            value={emailForm.provider}
            onChange={e => {
              const provider = e.target.value;

              setEmailForm(old => ({
                ...old,
                provider,
                smtpHost: provider === "gmail"
                  ? "smtp.gmail.com"
                  : provider === "outlook"
                    ? "smtp.office365.com"
                    : ""
              }));
            }}
          >
            <option value="gmail">Gmail</option>
            <option value="outlook">Outlook</option>
            <option value="custom">Custom SMTP</option>
          </Select>

          <Input
            label="Sender name"
            required
            value={emailForm.senderName}
            onChange={e => setEmailForm({
              ...emailForm,
              senderName: e.target.value
            })}
          />

          <Input
            label="Sender email"
            type="email"
            required
            value={emailForm.senderEmail}
            onChange={e => setEmailForm({
              ...emailForm,
              senderEmail: e.target.value
            })}
          />

          <Input
            label="SMTP host"
            required
            value={emailForm.smtpHost}
            onChange={e => setEmailForm({
              ...emailForm,
              smtpHost: e.target.value
            })}
          />

          <Input
            label="SMTP port"
            type="number"
            required
            value={emailForm.smtpPort}
            onChange={e => setEmailForm({
              ...emailForm,
              smtpPort: e.target.value
            })}
          />

          <Input
            label="SMTP username"
            required
            value={emailForm.smtpUsername}
            onChange={e => setEmailForm({
              ...emailForm,
              smtpUsername: e.target.value
            })}
          />

          <Field label={emailSettings
            ? "New SMTP password (leave blank to keep existing)"
            : "Gmail App Password / SMTP password"}
          >
            <div className="od-password">
              <input
                required={!emailSettings}
                type={showPassword ? "text" : "password"}
                value={emailForm.smtpPassword}
                onChange={e => setEmailForm({
                  ...emailForm,
                  smtpPassword: e.target.value
                })}
                autoComplete="new-password"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword
                  ? <EyeOff size={17} />
                  : <Eye size={17} />}
              </button>
            </div>
          </Field>
        </div>

        <label className="od-check od-secure-check">
          <input
            type="checkbox"
            checked={Boolean(emailForm.smtpSecure)}
            onChange={e => setEmailForm({
              ...emailForm,
              smtpSecure: e.target.checked
            })}
          />
          Use secure SMTP connection (SSL/TLS)
        </label>

        <div className="od-security-note">
          <LockKeyhole size={17} />
          <p>
            Your SMTP password is sent directly to your backend for secure
            storage. It is not displayed after saving.
          </p>
        </div>

        <div className="od-form-actions">
          <button className="od-primary" disabled={loading}>
            {loading ? "Verifying..." : "Verify and save email"}
          </button>

          {emailSettings && (
            <button
              type="button"
              className="od-danger-btn"
              onClick={deleteEmailSettings}
            >
              <Trash2 size={16} /> Remove email configuration
            </button>
          )}
        </div>
      </form>
    </section>
  );

  const renderActivity = () => (
    <section className="od-panel od-page-panel">
      <SectionHeading
        eyebrow="SECURITY & COMPLIANCE"
        title="Audit logs"
        description="Review organization activity and administrative events."
        action={
          <button className="od-secondary" onClick={refresh}>
            <RefreshCw size={16} /> Refresh
          </button>
        }
      />

      <div className="od-alert">
        <AlertCircle size={19} />

        <div>
          <strong>Audit Logs API is not registered yet</strong>
          <p>
            This page is ready for audit records, but the current frontend
            configuration does not include an audit-log endpoint. No backend
            route has been changed.
          </p>
        </div>
      </div>
    </section>
  );

  const renderUnavailable = name => (
    <section className="od-panel od-page-panel">
      <SectionHeading
        eyebrow="WORKSPACE CONFIGURATION"
        title={name}
        description={`Manage your organization's ${name.toLowerCase()} experience.`}
      />

      <div className="od-coming-soon">
        <div className="od-coming-soon-icon">
          {name === "Branding"
            ? <Palette size={28} />
            : name === "Billing"
              ? <CreditCard size={28} />
              : <Settings size={28} />}
        </div>

        <span className="od-eyebrow">WORKSPACE MODULE</span>
        <h3>{name} management</h3>

        <p>
          This section is prepared in the dashboard interface. A corresponding
          backend API is required before it can load or save live data.
        </p>
      </div>
    </section>
  );

  return (
    <div className="od-layout">
      {mobileOpen && (
        <div
          className="od-mobile-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`od-sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="od-brand">
          <div className="od-brand-icon">
            <span>T</span>
          </div>

          <div className="od-brand-text">
            <strong>TenantOS</strong>
            <small>Organization Suite</small>
          </div>

          <button
            className="od-close-mobile"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <div className="od-workspace-switcher">
          <div className="od-workspace-avatar">
            {organization.name
              ? organization.name.slice(0, 1).toUpperCase()
              : "T"}
          </div>

          <div>
            <strong>{organization.name || "My workspace"}</strong>
            <small>Organization workspace</small>
          </div>

          <ChevronRight size={15} />
        </div>

        <div className="od-nav-label">WORKSPACE</div>

        <nav className="od-navigation">
          {DEFAULT_NAV.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`od-nav-item ${
                  page === item.id ? "selected" : ""
                }`}
                onClick={() => changePage(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>

                {item.id === "invitations" && pendingInvitations > 0 && (
                  <small className="od-nav-count">
                    {pendingInvitations}
                  </small>
                )}

                <ChevronRight className="od-nav-arrow" size={15} />
              </button>
            );
          })}
        </nav>

        <div className="od-sidebar-help">
          <div className="od-help-icon">
            <CircleHelp size={18} />
          </div>

          <strong>Need assistance?</strong>
          <p>Manage your workspace with confidence.</p>
        </div>

        <div className="od-sidebar-bottom">
          <div className="od-user">
            <div className="od-user-avatar">
              {displayName.slice(0, 1).toUpperCase()}
            </div>

            <div className="od-user-info">
              <strong>{displayName}</strong>
              <small>Administrator</small>
            </div>

            <MoreHorizontal size={18} />
          </div>

          <button
            className="od-logout"
            onClick={() => {
              localStorage.removeItem("accessToken");
              localStorage.removeItem("token");
              localStorage.removeItem("authToken");
              window.location.href = "/login";
            }}
          >
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>

      <main className="od-main">
        <header className="od-header">
          <div className="od-header-left">
            <button
              className="od-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={21} />
            </button>

            <div>
              <div className="od-breadcrumb">
                <span>TenantOS</span>
                <ChevronRight size={13} />
                <strong>{title}</strong>
              </div>

              <h1>{title}</h1>
            </div>
          </div>

          <div className="od-header-right">
            <div className="od-header-date">
              <CalendarDays size={16} />

              <span>
                {new Date().toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric"
                })}
              </span>
            </div>

            <button
              className="od-icon-btn od-refresh-btn"
              onClick={refresh}
              title="Refresh data"
            >
              <RefreshCw
                size={18}
                className={loading ? "od-spin" : ""}
              />
            </button>

            <div className="od-header-avatar">
              {displayName.slice(0, 1).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="od-content">
          {error && (
            <div className="od-message error">
              <AlertCircle size={17} />
              <span>{error}</span>
              <button onClick={() => setError("")}>
                <X size={16} />
              </button>
            </div>
          )}

          {notice && (
            <div className="od-message success">
              <CheckCircle size={17} />
              <span>{notice}</span>
            </div>
          )}

          {loading && (
            <div className="od-loading">
              <span />
              Loading workspace data...
            </div>
          )}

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
        <Modal
          title={editingUser ? "Edit member" : "Add a new member"}
          onClose={() => setModal("")}
        >
          <form className="od-form" onSubmit={saveMember}>
            <div className="od-form-grid">
              <Input
                label="First name"
                required
                value={memberForm.firstName}
                onChange={e => setMemberForm({
                  ...memberForm,
                  firstName: e.target.value
                })}
              />

              <Input
                label="Last name"
                required
                value={memberForm.lastName}
                onChange={e => setMemberForm({
                  ...memberForm,
                  lastName: e.target.value
                })}
              />

              <Input
                label="Email address"
                type="email"
                required
                disabled={Boolean(editingUser)}
                value={memberForm.email}
                onChange={e => setMemberForm({
                  ...memberForm,
                  email: e.target.value
                })}
              />

              {!editingUser && (
                <Input
                  label="Temporary password"
                  type="password"
                  required
                  minLength={8}
                  value={memberForm.password}
                  onChange={e => setMemberForm({
                    ...memberForm,
                    password: e.target.value
                  })}
                />
              )}
            </div>

            <div className="od-form-actions">
              <button className="od-primary" disabled={loading}>
                {editingUser ? "Save changes" : "Create member"}
              </button>

              <button
                type="button"
                className="od-secondary"
                onClick={() => setModal("")}
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "role" && (
        <Modal
          title={editingRole ? "Edit role" : "Create a role"}
          onClose={() => setModal("")}
        >
          <form className="od-form" onSubmit={saveRole}>
            <Input
              label="Role name"
              required
              value={roleForm.name}
              onChange={e => setRoleForm({
                ...roleForm,
                name: e.target.value
              })}
            />

            <Field label="Description">
              <textarea
                rows="2"
                value={roleForm.description}
                onChange={e => setRoleForm({
                  ...roleForm,
                  description: e.target.value
                })}
              />
            </Field>

            <Input
              label="Role color"
              type="color"
              value={roleForm.color}
              onChange={e => setRoleForm({
                ...roleForm,
                color: e.target.value
              })}
            />

            <div className="od-permissions">
              <div className="od-form-section-title">
                <h3>Permissions</h3>
                <p>Select the permissions assigned to this role.</p>
              </div>

              <div className="od-permission-grid">
                {PERMISSIONS.map(permission => (
                  <label key={permission} className="od-check">
                    <input
                      type="checkbox"
                      checked={roleForm.permissions.includes(permission)}
                      onChange={() => togglePermission(permission)}
                    />
                    {permission}
                  </label>
                ))}
              </div>
            </div>

            <div className="od-form-actions">
              <button className="od-primary" disabled={loading}>
                Save role
              </button>

              <button
                type="button"
                className="od-secondary"
                onClick={() => setModal("")}
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "invite" && (
        <Modal
          title="Invite a new member"
          onClose={() => setModal("")}
        >
          <form className="od-form" onSubmit={sendInvitation}>
            <div className="od-invite-info">
              <div className="od-invite-icon">
                <Mail size={20} />
              </div>

              <p>
                The email will include your organization's invitation
                acceptance link and the selected role. You can withdraw
                a pending invitation later; the delivered email itself
                cannot be recalled from the recipient's inbox.
              </p>
            </div>

            <Input
              label="Full name"
              required
              value={inviteForm.name}
              onChange={e => setInviteForm({
                ...inviteForm,
                name: e.target.value
              })}
            />

            <Input
              label="Email address"
              type="email"
              required
              value={inviteForm.email}
              onChange={e => setInviteForm({
                ...inviteForm,
                email: e.target.value
              })}
            />

            <Select
              label="Assign role"
              required
              value={inviteForm.roleId}
              onChange={e => setInviteForm({
                ...inviteForm,
                roleId: e.target.value
              })}
            >
              <option value="">Select a role</option>
              <option value="owner">Organization Owner</option>
              <option value="admin">Administrator</option>
              <option value="manager">Manager</option>
              <option value="finance">Finance</option>
              <option value="employee">Employee</option>

              {roles.map(role => (
                <option
                  key={role.id || role._id}
                  value={role.id || role._id}
                >
                  {role.name}
                </option>
              ))}
            </Select>

            {!emailSettings?.isVerified && (
              <div className="od-message error">
                <AlertCircle size={16} />
                Configure and verify your admin email before sending.
              </div>
            )}

            <div className="od-invite-link-preview">
              <span>Invitation acceptance page</span>

              <code>{buildInvitationLoginUrl()}</code>

              <small>
                The backend invitation email should append the secure
                invitation token to this page URL.
              </small>
            </div>

            <div className="od-form-actions">
              <button
                className="od-primary"
                disabled={
                  loading ||
                  !emailSettings?.isVerified ||
                  !inviteForm.roleId
                }
              >
                <Send size={16} />
                {loading ? "Sending invitation..." : "Send invitation"}
              </button>

              <button
                type="button"
                className="od-secondary"
                onClick={() => setModal("")}
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

function InvitationTable({ items, onResend, onCancel }) {
  if (!items.length) {
    return <Empty text="No invitations found." />;
  }

  return (
    <div className="od-table-wrap">
      <table>
        <thead>
          <tr>
            <th>Invitee</th>
            <th>Email address</th>
            <th>Role</th>
            <th>Status</th>
            <th>Expires</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {items.map(item => {
            const status = String(
              item.status || "pending"
            ).toLowerCase();

            const id = item.id || item._id;

            return (
              <tr key={id}>
                <td>
                  <div className="od-table-person">
                    <div className="od-table-avatar od-invite-avatar">
                      {(item.name || item.email || "U")
                        .slice(0, 1)
                        .toUpperCase()}
                    </div>

                    <strong>{item.name || "Invited user"}</strong>
                  </div>
                </td>

                <td>{item.email}</td>

                <td>
                  {item.roleName || item.role?.name || "—"}
                </td>

                <td>
                  <span className={`od-status ${
                    status === "pending"
                      ? "pending"
                      : status === "accepted"
                        ? "active"
                        : "inactive"
                  }`}>
                    {status}
                  </span>
                </td>

                <td>
                  {item.expiresAt
                    ? new Date(item.expiresAt).toLocaleDateString()
                    : "—"}
                </td>

                <td className="od-actions">
                  {status === "pending" && (
                    <>
                      <button
                        title="Resend invitation"
                        onClick={() => onResend(item)}
                      >
                        <Send size={16} />
                      </button>

                      <button
                        title="Withdraw invitation and revoke its link"
                        aria-label={`Withdraw invitation for ${item.email}`}
                        onClick={() => onCancel(item)}
                      >
                        <X size={16} />
                      </button>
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
