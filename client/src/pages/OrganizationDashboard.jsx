
import React, { useEffect, useMemo, useState } from "react";
import "./OrganizationDashboard.css";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

const DEFAULT_ROLES = [
  { id: "owner", name: "Organization Owner", description: "Full organization access", permissions: ["all"], color: "#7957e8", members: 1, system: true },
  { id: "admin", name: "Administrator", description: "Manage organization operations", permissions: ["members", "roles", "organization", "activity"], color: "#3975ed", members: 0, system: true },
  { id: "manager", name: "Manager", description: "Manage teams and employees", permissions: ["members", "activity"], color: "#0891b2", members: 0, system: false },
  { id: "finance", name: "Finance", description: "Manage financial operations", permissions: ["billing", "reports"], color: "#059669", members: 0, system: false },
  { id: "employee", name: "Employee", description: "Access assigned workspace features", permissions: ["profile"], color: "#d97706", members: 0, system: false },
];

const PERMISSIONS = [
  { id: "members", label: "Manage employees", group: "Organization" },
  { id: "roles", label: "Manage roles", group: "Organization" },
  { id: "organization", label: "Edit organization", group: "Organization" },
  { id: "activity", label: "View activity logs", group: "Organization" },
  { id: "billing", label: "Manage billing", group: "Finance" },
  { id: "reports", label: "View reports", group: "Finance" },
  { id: "profile", label: "Access personal profile", group: "General" },
];

const NAVIGATION = [
  { section: "WORKSPACE", items: [
    { id: "overview", icon: "◫", label: "Overview" },
    { id: "members", icon: "♙", label: "Employees" },
    { id: "roles", icon: "♧", label: "Roles & permissions" },
    { id: "invitations", icon: "✉", label: "Invitations" },
  ]},
  { section: "MANAGEMENT", items: [
    { id: "organization", icon: "▣", label: "Organization" },
    { id: "activity", icon: "◷", label: "Activity logs" },
    { id: "billing", icon: "◇", label: "Subscription" },
    { id: "branding", icon: "✦", label: "Branding studio" },
  ]},
  { section: "PREFERENCES", items: [
    { id: "settings", icon: "⚙", label: "Settings" },
  ]},
];

const readStorage = (...keys) => {
  for (const key of keys) {
    try {
      const value = localStorage.getItem(key);
      if (value) return JSON.parse(value);
    } catch {}
  }
  return {};
};

const getToken = () =>
  localStorage.getItem("token") ||
  localStorage.getItem("accessToken") ||
  localStorage.getItem("authToken");

const getInitials = (name = "") =>
  String(name).trim().split(/\s+/).filter(Boolean).slice(0, 2)
    .map((part) => part[0].toUpperCase()).join("") || "U";

const getUserName = (user) =>
  user?.first_name || user?.firstName || user?.username ||
  user?.name || user?.email?.split("@")[0] || "Administrator";

const getOrgName = (organization, tenant, user) =>
  organization?.name || organization?.companyName ||
  organization?.company_name || tenant?.name ||
  tenant?.companyName || user?.organization_name ||
  user?.organizationName || "Your Organization";

const unwrap = (response) => response?.data?.data ?? response?.data ?? response;

const getObject = (response) => {
  const data = unwrap(response);
  if (Array.isArray(data)) return data[0] || {};
  return data?.organization || data?.tenant || data?.user || data || {};
};

const getList = (response) => {
  const data = unwrap(response);
  if (Array.isArray(data)) return data;
  return data?.users || data?.members || data?.items ||
    data?.logs || data?.activities || [];
};

const initialBranding = () => {
  try {
    return {
      primary: "#4169e1",
      secondary: "#14b8a6",
      logo: "",
      companyName: "",
      ...JSON.parse(localStorage.getItem("tenantos_branding") || "{}"),
    };
  } catch {
    return { primary: "#4169e1", secondary: "#14b8a6", logo: "", companyName: "" };
  }
};

function OrganizationDashboard() {
  const user = useMemo(() => readStorage("user", "currentUser"), []);
  const [tenant, setTenant] = useState(() => readStorage("tenant", "currentTenant"));
  const [organization, setOrganization] = useState(() => readStorage("organization", "currentOrganization"));

  const [activePage, setActivePage] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(false);

  const [members, setMembers] = useState([]);
  const [activities, setActivities] = useState([]);

  const [roles, setRoles] = useState(() => {
    const saved = readStorage("tenantos_roles");
    return Array.isArray(saved) ? saved : DEFAULT_ROLES;
  });

  const [invitations, setInvitations] = useState(() => {
    const saved = readStorage("tenantos_invitations");
    return Array.isArray(saved) ? saved : [];
  });

  const [branding, setBranding] = useState(initialBranding);
  const [roleModal, setRoleModal] = useState(false);
  const [inviteModal, setInviteModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [notification, setNotification] = useState("");

  const [roleForm, setRoleForm] = useState({
    name: "", description: "", permissions: ["profile"], color: "#4169e1",
  });

  const [inviteForm, setInviteForm] = useState({
    name: "", email: "", role: "employee",
  });

  const userName = getUserName(user);
  const organizationName = getOrgName(organization, tenant, user);
  const ownerEmail = user?.email || "";
  const tenantId = tenant?._id || tenant?.id || tenant?.tenant_id || user?.tenantId || "";

  const activeMembers = members.filter(
    (member) => String(member.status || "").toLowerCase() === "active"
  ).length;

  const pendingInvitations = invitations.filter(
    (item) => item.status === "pending"
  ).length;

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return members;

    return members.filter((member) => {
      const name = [member.first_name, member.last_name, member.username, member.name]
        .filter(Boolean).join(" ").toLowerCase();

      return name.includes(query) ||
        (member.email || "").toLowerCase().includes(query) ||
        (member.role || "").toLowerCase().includes(query);
    });
  }, [members, search]);

  useEffect(() => {
    localStorage.setItem("tenantos_roles", JSON.stringify(roles));
  }, [roles]);

  useEffect(() => {
    localStorage.setItem("tenantos_invitations", JSON.stringify(invitations));
  }, [invitations]);

  useEffect(() => {
    localStorage.setItem("tenantos_branding", JSON.stringify(branding));
    document.documentElement.style.setProperty("--org-primary", branding.primary);
    document.documentElement.style.setProperty("--org-secondary", branding.secondary);
  }, [branding]);

  useEffect(() => {
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function apiRequest(endpoint) {
    const token = getToken();
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(`${API_BASE.replace(/\/$/, "")}${endpoint}`, {
        headers: {
          Accept: "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        signal: controller.signal,
      });

      const result = await response.json().catch(() => ({}));

      if (response.status === 401) throw new Error("SESSION_EXPIRED");
      if (!response.ok) throw new Error(result.message || `Request failed: ${endpoint}`);

      return result;
    } finally {
      window.clearTimeout(timeout);
    }
  }

  async function loadDashboard() {
    if (!getToken()) {
      window.location.href = "/login";
      return;
    }

    setRefreshing(true);
    setError("");

    try {
      const endpoints = ["/organizations", "/users", "/tenants/me", "/audit-logs"];
      const results = await Promise.allSettled(endpoints.map(apiRequest));

      let successCount = 0;
      let sessionExpired = false;

      if (results[0].status === "fulfilled") {
        setOrganization((previous) => ({ ...previous, ...getObject(results[0].value) }));
        successCount++;
      }

      if (results[1].status === "fulfilled") {
        setMembers(getList(results[1].value));
        successCount++;
      }

      if (results[2].status === "fulfilled") {
        const nextTenant = getObject(results[2].value);
        setTenant((previous) => ({ ...previous, ...nextTenant }));
        localStorage.setItem("tenant", JSON.stringify(nextTenant));
        successCount++;
      }

      if (results[3].status === "fulfilled") {
        setActivities(getList(results[3].value));
        successCount++;
      }

      sessionExpired = results.some(
        (result) => result.status === "rejected" &&
          result.reason?.message === "SESSION_EXPIRED"
      );

      if (sessionExpired) {
        setError("Your session has expired. Please sign in again.");
      } else if (successCount === 0) {
        setOffline(true);
        setError("Backend unavailable. Showing locally saved workspace information.");
      } else {
        setOffline(false);
        if (successCount < 4) setError("Some workspace information could not be refreshed.");
      }
    } catch (err) {
      console.error(err);
      setOffline(true);
      setError("Unable to connect to the backend.");
    } finally {
      setRefreshing(false);
    }
  }

  function notify(message) {
    setNotification(message);
    window.clearTimeout(notify.timeout);
    notify.timeout = window.setTimeout(() => setNotification(""), 3000);
  }

  function navigate(page) {
    setActivePage(page);
    setSidebarOpen(false);
    setSearch("");
  }

  function openCreateRole() {
    setEditingRole(null);
    setRoleForm({ name: "", description: "", permissions: ["profile"], color: "#4169e1" });
    setRoleModal(true);
  }

  function editRole(role) {
    setEditingRole(role);
    setRoleForm({
      name: role.name,
      description: role.description,
      permissions: [...role.permissions],
      color: role.color,
    });
    setRoleModal(true);
  }

  function saveRole(event) {
    event.preventDefault();
    if (!roleForm.name.trim()) return;

    if (editingRole) {
      setRoles((previous) => previous.map((role) =>
        role.id === editingRole.id ? { ...role, ...roleForm } : role
      ));
      notify("Role updated locally.");
    } else {
      setRoles((previous) => [...previous, {
        ...roleForm,
        id: `custom-${Date.now()}`,
        members: 0,
        system: false,
      }]);
      notify("Role created locally.");
    }

    setRoleModal(false);
  }

  function deleteRole(role) {
    if (role.system) return notify("System roles cannot be deleted.");
    if (!window.confirm(`Delete ${role.name}?`)) return;

    setRoles((previous) => previous.filter((item) => item.id !== role.id));
    notify("Role removed locally.");
  }

  function togglePermission(permission) {
    setRoleForm((previous) => ({
      ...previous,
      permissions: previous.permissions.includes(permission)
        ? previous.permissions.filter((item) => item !== permission)
        : [...previous.permissions, permission],
    }));
  }

  function createInvitation(event) {
    event.preventDefault();

    const email = inviteForm.email.trim().toLowerCase();
    if (!inviteForm.name.trim() || !email) return;

    if (invitations.some((item) => item.email === email && item.status === "pending")) {
      return notify("A pending invitation already exists for this email.");
    }

    const random = crypto.getRandomValues(new Uint8Array(6));
    const code = "TENANT-" + Array.from(random)
      .map((number) => (number % 36).toString(36))
      .join("").toUpperCase();

    const invitation = {
      id: `invite-${Date.now()}`,
      name: inviteForm.name.trim(),
      email,
      role: inviteForm.role,
      code,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    setInvitations((previous) => [invitation, ...previous]);
    setInviteForm({ name: "", email: "", role: "employee" });
    setInviteModal(false);
    notify("Invitation code generated locally.");
  }

  async function copyText(value) {
    try {
      await navigator.clipboard.writeText(value);
      notify("Copied to clipboard.");
    } catch {
      notify("Unable to copy. Please copy the code manually.");
    }
  }

  function prepareInvitationEmail(invitation) {
    const role = roles.find((item) => item.id === invitation.role);

    const subject = `Invitation to join ${organizationName}`;
    const body = [
      `Hello ${invitation.name},`,
      "",
      `You have been invited to join ${organizationName} on TenantOS.`,
      `Joining code: ${invitation.code}`,
      `Assigned role: ${role?.name || invitation.role}`,
      "",
      "Please contact your organization administrator to complete account setup.",
    ].join("\n");

    window.location.href =
      `mailto:${encodeURIComponent(invitation.email)}` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`;
  }

  function uploadLogo(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) return notify("Select a valid image.");
    if (file.size > 2 * 1024 * 1024) return notify("Logo must be smaller than 2 MB.");

    const reader = new FileReader();
    reader.onload = () => {
      setBranding((previous) => ({ ...previous, logo: reader.result }));
      notify("Logo preview updated locally.");
    };
    reader.readAsDataURL(file);
  }

  function logout() {
    ["token", "accessToken", "authToken", "user", "currentUser"].forEach(
      (key) => localStorage.removeItem(key)
    );
    window.location.href = "/login";
  }

  const pageTitles = {
    overview: "Overview",
    members: "Employees",
    roles: "Roles & permissions",
    invitations: "Invitations",
    organization: "Organization",
    activity: "Activity logs",
    billing: "Subscription",
    branding: "Branding studio",
    settings: "Settings",
  };

  return (
    <div className="org-app">
      {sidebarOpen && <button className="org-mobile-overlay" onClick={() => setSidebarOpen(false)} aria-label="Close navigation" />}

      <aside className={`org-sidebar ${sidebarOpen ? "org-sidebar-open" : ""}`}>
        <div className="org-logo-area">
          <div className="org-logo-mark">T</div>
          <div className="org-logo-text">
            <strong>TenantOS</strong>
            <span>BUSINESS CLOUD</span>
          </div>
          <button className="org-close-sidebar" onClick={() => setSidebarOpen(false)}>×</button>
        </div>

        <div className="org-side-caption">ACTIVE WORKSPACE</div>
        <div className="org-workspace-switcher">
          <div className="org-workspace-avatar">
            {branding.logo ? <img src={branding.logo} alt="" /> : getInitials(organizationName)}
          </div>
          <div className="org-workspace-copy">
            <strong>{organizationName}</strong>
            <span>Organization owner</span>
          </div>
          <span className="org-chevron">⌄</span>
        </div>

        <nav className="org-nav">
          {NAVIGATION.map((group) => (
            <div className="org-nav-group" key={group.section}>
              <span className="org-nav-heading">{group.section}</span>
              {group.items.map((item) => (
                <button
                  key={item.id}
                  className={`org-nav-item ${activePage === item.id ? "selected" : ""}`}
                  onClick={() => navigate(item.id)}
                >
                  <span className="org-nav-icon">{item.icon}</span>
                  <span>{item.label}</span>
                  {item.id === "invitations" && pendingInvitations > 0 && (
                    <i className="org-nav-badge">{pendingInvitations}</i>
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="org-sidebar-bottom">
          <div className="org-sidebar-help">
            <div className="org-help-icon">✦</div>
            <strong>Make it yours</strong>
            <p>Build a workspace that reflects your company.</p>
            <button onClick={() => navigate("branding")}>Open branding studio →</button>
          </div>

          <div className="org-sidebar-profile">
            <div className="org-avatar">{getInitials(userName)}</div>
            <div className="org-profile-copy">
              <strong>{userName}</strong>
              <span>Workspace owner</span>
            </div>
            <button title="Sign out" onClick={logout}>↗</button>
          </div>
        </div>
      </aside>

      <main className="org-main">
        <header className="org-topbar">
          <div className="org-topbar-left">
            <button className="org-menu-button" onClick={() => setSidebarOpen(true)}>☰</button>
            <div className="org-breadcrumb">
              <span>Workspace</span><b>/</b><strong>{pageTitles[activePage]}</strong>
            </div>
          </div>

          <div className="org-topbar-right">
            <div className={`org-connection ${offline ? "is-offline" : ""}`}>
              <i />{offline ? "Offline" : "Connected"}
            </div>
            <button className="org-topbar-icon" onClick={() => navigate("invitations")} title="Invitations">
              ♧{pendingInvitations > 0 && <i />}
            </button>
            <div className="org-top-user">
              <div className="org-avatar">{getInitials(userName)}</div>
              <div><strong>{userName}</strong><span>Administrator</span></div>
            </div>
          </div>
        </header>

        <div className="org-page-content">
          {error && (
            <div className="org-alert">
              <span>ⓘ {error}</span>
              {error.toLowerCase().includes("session has expired") && <button onClick={logout}>Sign in again</button>}
            </div>
          )}

          {activePage === "overview" && (
            <OverviewPage
              userName={userName}
              organizationName={organizationName}
              organization={organization}
              tenant={tenant}
              members={members}
              roles={roles}
              activities={activities}
              invitations={invitations}
              activeMembers={activeMembers}
              pendingInvitations={pendingInvitations}
              refreshing={refreshing}
              onRefresh={loadDashboard}
              onNavigate={navigate}
            />
          )}

          {activePage === "members" && (
            <MembersPage
              members={filteredMembers}
              search={search}
              setSearch={setSearch}
              onInvite={() => setInviteModal(true)}
            />
          )}

          {activePage === "roles" && (
            <RolesPage roles={roles} onCreate={openCreateRole} onEdit={editRole} onDelete={deleteRole} />
          )}

          {activePage === "invitations" && (
            <InvitationsPage
              invitations={invitations}
              roles={roles}
              onInvite={() => setInviteModal(true)}
              onCopy={copyText}
              onEmail={prepareInvitationEmail}
              onCancel={(id) => {
                setInvitations((previous) => previous.map((item) =>
                  item.id === id ? { ...item, status: "cancelled" } : item
                ));
                notify("Invitation cancelled locally.");
              }}
            />
          )}

          {activePage === "organization" && (
            <OrganizationPage organization={organization} tenant={tenant} organizationName={organizationName} tenantId={tenantId} />
          )}

          {activePage === "activity" && <ActivityPage activities={activities} />}

          {activePage === "billing" && <BillingPage tenant={tenant} />}

          {activePage === "branding" && (
            <BrandingPage
              branding={branding}
              updateBranding={(field, value) => setBranding((previous) => ({ ...previous, [field]: value }))}
              uploadLogo={uploadLogo}
              saveBranding={() => notify("Branding saved locally. Backend persistence is not connected yet.")}
              resetBranding={() => {
                setBranding({ primary: "#4169e1", secondary: "#14b8a6", logo: "", companyName: "" });
                notify("Branding reset.");
              }}
            />
          )}

          {activePage === "settings" && (
            <SettingsPage user={user} userName={userName} organizationName={organizationName} tenant={tenant} onLogout={logout} />
          )}

          <footer className="org-footer">
            <span>© 2026 TenantOS Technologies</span>
            <span>Secure multi-tenant workspace</span>
          </footer>
        </div>
      </main>

      {notification && <div className="org-toast"><span>✓</span>{notification}</div>}

      {roleModal && (
        <Modal title={editingRole ? "Edit role" : "Create a role"} eyebrow="ACCESS MANAGEMENT" onClose={() => setRoleModal(false)}>
          <form onSubmit={saveRole}>
            <FormField label="Role name">
              <input required value={roleForm.name} onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })} placeholder="e.g. Project Manager" />
            </FormField>
            <FormField label="Description">
              <textarea value={roleForm.description} onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })} placeholder="Describe this role..." />
            </FormField>
            <FormField label="Role color">
              <input className="org-color-picker" type="color" value={roleForm.color} onChange={(e) => setRoleForm({ ...roleForm, color: e.target.value })} />
            </FormField>
            <FormField label="Permissions">
              <div className="org-permission-list">
                {PERMISSIONS.map((permission) => (
                  <label key={permission.id} className="org-permission-item">
                    <input
                      type="checkbox"
                      checked={roleForm.permissions.includes(permission.id)}
                      onChange={() => togglePermission(permission.id)}
                    />
                    <span><strong>{permission.label}</strong><small>{permission.group}</small></span>
                  </label>
                ))}
              </div>
            </FormField>
            <div className="org-modal-actions">
              <button type="button" className="org-btn org-btn-light" onClick={() => setRoleModal(false)}>Cancel</button>
              <button type="submit" className="org-btn org-btn-primary">{editingRole ? "Save changes" : "Create role"}</button>
            </div>
          </form>
        </Modal>
      )}

      {inviteModal && (
        <Modal title="Invite a team member" eyebrow="TEAM ONBOARDING" onClose={() => setInviteModal(false)}>
          <form onSubmit={createInvitation}>
            <p className="org-form-description">Create a local invitation record for {organizationName}. A real email invitation requires backend integration.</p>
            <FormField label="Full name">
              <input required value={inviteForm.name} onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })} placeholder="Enter employee name" />
            </FormField>
            <FormField label="Work email">
              <input required type="email" value={inviteForm.email} onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })} placeholder="employee@company.com" />
            </FormField>
            <FormField label="Assign role">
              <select value={inviteForm.role} onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}>
                {roles.filter((role) => role.id !== "owner").map((role) => (
                  <option key={role.id} value={role.id}>{role.name}</option>
                ))}
              </select>
            </FormField>
            <div className="org-security-note">
              <span>♧</span>
              <p>A unique joining code will be generated locally. Connect an invitation API before using it for real employee registration.</p>
            </div>
            <div className="org-modal-actions">
              <button type="button" className="org-btn org-btn-light" onClick={() => setInviteModal(false)}>Cancel</button>
              <button type="submit" className="org-btn org-btn-primary">Generate invitation</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="org-page-heading">
      <div><span className="org-eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>
      {action}
    </div>
  );
}

function OverviewPage({ userName, organizationName, organization, tenant, members, roles, activities, invitations, activeMembers, pendingInvitations, refreshing, onRefresh, onNavigate }) {
  return (
    <>
      <div className="org-welcome-row">
        <div><span className="org-eyebrow">YOUR WORKSPACE</span><h1>Welcome back, {userName}</h1><p>Here's what's happening with your organization today.</p></div>
        <button className="org-btn org-btn-light" onClick={onRefresh} disabled={refreshing}>↻ {refreshing ? "Refreshing..." : "Refresh data"}</button>
      </div>

      <div className="org-hero">
        <div className="org-hero-copy">
          <span className="org-hero-kicker">ORGANIZATION WORKSPACE</span>
          <h2>{organizationName}</h2>
          <p>Bring your people, permissions, and business operations together in one secure workspace.</p>
          <button onClick={() => onNavigate("organization")}>View organization <span>→</span></button>
        </div>
        <div className="org-hero-art">
          <div className="org-art-circle org-art-one" />
          <div className="org-art-circle org-art-two" />
          <div className="org-art-card"><span>WORKSPACE</span><strong>{getInitials(organizationName)}</strong><small>Connected and ready</small></div>
        </div>
      </div>

      <div className="org-stats-grid">
        <StatCard label="Total members" value={members.length} detail="Registered users" icon="♙" color="blue" />
        <StatCard label="Active members" value={activeMembers} detail="Currently active" icon="✓" color="green" />
        <StatCard label="Pending invitations" value={pendingInvitations} detail="Awaiting onboarding" icon="✉" color="orange" />
        <StatCard label="Available roles" value={roles.length} detail="Access profiles" icon="♧" color="purple" />
      </div>

      <div className="org-section-title"><div><h2>Workspace management</h2><p>Manage the essential parts of your company workspace.</p></div></div>

      <div className="org-quick-grid">
        <QuickCard icon="♙" title="Employees" description="View and manage your team." onClick={() => onNavigate("members")} />
        <QuickCard icon="♧" title="Roles & permissions" description="Define access for each role." onClick={() => onNavigate("roles")} />
        <QuickCard icon="✉" title="Invite your team" description="Prepare new member invitations." onClick={() => onNavigate("invitations")} />
        <QuickCard icon="✦" title="Branding studio" description="Customize your company identity." onClick={() => onNavigate("branding")} />
      </div>

      <div className="org-overview-columns">
        <section className="org-card">
          <CardHeader title="Recent members" subtitle="People in your organization" action={<button onClick={() => onNavigate("members")}>View all →</button>} />
          <MemberTable members={members.slice(0, 5)} />
        </section>

        <section className="org-card">
          <CardHeader title="Organization profile" subtitle="Your registered workspace" />
          <div className="org-company-summary">
            <div className="org-company-avatar">{getInitials(organizationName)}</div>
            <h3>{organizationName}</h3>
            <p>{organization?.email || organization?.contact_email || "Company workspace"}</p>
            <div className="org-summary-list">
              <div><span>Company size</span><strong>{organization?.company_size || tenant?.company_size || "Not specified"}</strong></div>
              <div><span>Status</span><strong>{tenant?.status || "Active"}</strong></div>
              <div><span>Workspace</span><strong>{tenant?.slug || "Registered"}</strong></div>
            </div>
            <button className="org-btn org-btn-light org-full-width" onClick={() => onNavigate("organization")}>View profile →</button>
          </div>
        </section>
      </div>

      <div className="org-overview-columns">
        <section className="org-card">
          <CardHeader title="Recent activity" subtitle="Latest workspace events" action={<button onClick={() => onNavigate("activity")}>View all →</button>} />
          <ActivityList activities={activities.slice(0, 5)} />
        </section>
        <section className="org-card">
          <CardHeader title="Pending invitations" subtitle="People waiting to join" action={<button onClick={() => onNavigate("invitations")}>View all →</button>} />
          {invitations.filter((item) => item.status === "pending").length ? invitations.filter((item) => item.status === "pending").slice(0, 4).map((item) => (
            <div className="org-mini-invite" key={item.id}>
              <div className="org-avatar">{getInitials(item.name)}</div>
              <div><strong>{item.name}</strong><span>{item.email}</span></div>
              <StatusBadge status="pending" />
            </div>
          )) : <EmptyState icon="✉" title="No pending invitations" description="New invitations will appear here." />}
        </section>
      </div>
    </>
  );
}

function StatCard({ label, value, detail, icon, color }) {
  return (
    <div className="org-stat-card">
      <div className="org-stat-heading"><span>{label}</span><div className={`org-stat-icon ${color}`}>{icon}</div></div>
      <strong className="org-stat-value">{value}</strong>
      <span className="org-stat-detail">{detail}</span>
    </div>
  );
}

function QuickCard({ icon, title, description, onClick }) {
  return (
    <button className="org-quick-card" onClick={onClick}>
      <span className="org-quick-icon">{icon}</span>
      <strong>{title}</strong><p>{description}</p><span className="org-quick-arrow">↗</span>
    </button>
  );
}

function CardHeader({ title, subtitle, action }) {
  return <div className="org-card-header"><div><h2>{title}</h2><p>{subtitle}</p></div>{action}</div>;
}

function MembersPage({ members, search, setSearch, onInvite }) {
  return (
    <>
      <PageHeading eyebrow="PEOPLE & ACCESS" title="Employee management" description="Manage employees and review their organization access." action={<button className="org-btn org-btn-primary" onClick={onInvite}>＋ Invite member</button>} />
      <section className="org-card org-page-card">
        <CardHeader title="All employees" subtitle="Users registered in your workspace" />
        <div className="org-toolbar"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email or role..." /><span>{members.length} members</span></div>
        <MemberTable members={members} />
      </section>
    </>
  );
}

function MemberTable({ members }) {
  if (!members.length) return <EmptyState icon="♙" title="No members found" description="Members registered in your organization will appear here." />;

  return (
    <div className="org-table-wrap">
      <table className="org-table">
        <thead><tr><th>MEMBER</th><th>EMAIL ADDRESS</th><th>ROLE</th><th>STATUS</th></tr></thead>
        <tbody>
          {members.map((member, index) => {
            const name = [member.first_name, member.last_name].filter(Boolean).join(" ") || member.username || member.name || "Unnamed user";
            return (
              <tr key={member._id || member.id || member.email || index}>
                <td><div className="org-member-cell"><div className="org-avatar">{getInitials(name)}</div><strong>{name}</strong></div></td>
                <td>{member.email || "—"}</td>
                <td><span className="org-role-tag">{member.role || member.primaryRole || "Employee"}</span></td>
                <td><StatusBadge status={member.status || "unknown"} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function RolesPage({ roles, onCreate, onEdit, onDelete }) {
  return (
    <>
      <PageHeading eyebrow="ACCESS CONTROL" title="Roles & permissions" description="Control what members can see and manage in your workspace." action={<button className="org-btn org-btn-primary" onClick={onCreate}>＋ Create role</button>} />
      <div className="org-role-grid">
        {roles.map((role) => (
          <div className="org-role-card" key={role.id}>
            <div className="org-role-top"><div className="org-role-icon" style={{ color: role.color, background: `${role.color}15` }}>♧</div><span>{role.system ? "SYSTEM ROLE" : "CUSTOM ROLE"}</span></div>
            <h3>{role.name}</h3><p>{role.description}</p>
            <div className="org-role-member-count"><span>Assigned members</span><strong>{role.members || 0}</strong></div>
            <div className="org-role-permissions"><strong>Permissions</strong><div>{role.permissions.includes("all") ? <span>Full organization access</span> : role.permissions.length ? role.permissions.map((permission) => <span key={permission}>{permission.replace(/_/g, " ")}</span>) : <span>No permissions</span>}</div></div>
            <div className="org-role-actions"><button onClick={() => onEdit(role)}>Edit role</button><button disabled={role.system} onClick={() => onDelete(role)}>Delete</button></div>
          </div>
        ))}
      </div>
    </>
  );
}

function InvitationsPage({ invitations, roles, onInvite, onCopy, onEmail, onCancel }) {
  return (
    <>
      <PageHeading eyebrow="TEAM ONBOARDING" title="Invitations" description="Review and manage invitations prepared for your organization." action={<button className="org-btn org-btn-primary" onClick={onInvite}>＋ New invitation</button>} />
      <section className="org-card org-page-card">
        <CardHeader title="Invitation history" subtitle="Track your pending and cancelled invitations" />
        {!invitations.length ? <EmptyState icon="✉" title="No invitations yet" description="Create an invitation to get started." /> : (
          <div className="org-invitation-list">
            {invitations.map((item) => (
              <div className="org-invitation-row" key={item.id}>
                <div className="org-member-cell"><div className="org-avatar">{getInitials(item.name)}</div><div><strong>{item.name}</strong><small>{item.email}</small></div></div>
                <span>{roles.find((role) => role.id === item.role)?.name || item.role}</span>
                <div className="org-code"><strong>{item.code}</strong><button onClick={() => onCopy(item.code)}>Copy</button></div>
                <StatusBadge status={item.status} />
                {item.status === "pending" && <div className="org-invitation-actions"><button onClick={() => onEmail(item)}>Email</button><button onClick={() => onCancel(item.id)}>Cancel</button></div>}
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

function OrganizationPage({ organization, tenant, organizationName, tenantId }) {
  const fields = [
    ["Company name", organizationName],
    ["Industry", organization?.industry],
    ["Company size", organization?.company_size || tenant?.company_size],
    ["Website", organization?.website],
    ["Contact email", organization?.contact_email || organization?.email],
    ["Phone", organization?.phone],
    ["Address", organization?.address],
    ["Tenant ID", tenantId],
    ["Workspace slug", tenant?.slug],
    ["Status", tenant?.status],
  ];

  return (
    <>
      <PageHeading eyebrow="COMPANY PROFILE" title="Organization" description="View the information associated with your registered company." />
      <section className="org-card org-page-card">
        <div className="org-company-heading"><div className="org-company-avatar">{getInitials(organizationName)}</div><div><h2>{organizationName}</h2><p>TenantOS organization workspace</p></div><StatusBadge status={tenant?.status || "active"} /></div>
        <div className="org-info-grid">{fields.map(([label, value]) => <div className="org-info-item" key={label}><span>{label}</span><strong>{value || "Not available"}</strong></div>)}</div>
        <p className="org-muted-note">This page displays information returned by your backend. Editing requires an organization update API.</p>
      </section>
    </>
  );
}

function ActivityPage({ activities }) {
  return <><PageHeading eyebrow="WORKSPACE HISTORY" title="Activity logs" description="Review recent events in your organization." /><section className="org-card org-page-card"><ActivityList activities={activities} /></section></>;
}

function ActivityList({ activities }) {
  if (!activities.length) return <EmptyState icon="◷" title="No activity recorded" description="Workspace events will appear here when available." />;

  return (
    <div className="org-activity-list">
      {activities.map((activity, index) => {
        const date = activity.created_at || activity.createdAt;
        return <div className="org-activity-item" key={activity._id || activity.id || index}><i /><div><strong>{activity.action || activity.event || activity.description || "Workspace activity"}</strong><span>{date ? new Date(date).toLocaleString() : "Date unavailable"}</span></div></div>;
      })}
    </div>
  );
}

function BillingPage({ tenant }) {
  return (
    <>
      <PageHeading eyebrow="PLAN & BILLING" title="Subscription" description="Review your current organization subscription." />
      <section className="org-card org-page-card">
        <div className="org-subscription">
          <span className="org-eyebrow">CURRENT PLAN</span>
          <h2>{tenant?.plan_name || tenant?.plan || "Free plan"}</h2>
          <StatusBadge status={tenant?.subscription_status || "Not configured"} />
          <p>Connect your billing backend to enable plan upgrades, payment history, invoices, and subscription management.</p>
        </div>
      </section>
    </>
  );
}

function BrandingPage({ branding, updateBranding, uploadLogo, saveBranding, resetBranding }) {
  return (
    <>
      <PageHeading eyebrow="PERSONALIZE YOUR WORKSPACE" title="Branding studio" description="Set up your company's visual identity." />
      <div className="org-branding-grid">
        <section className="org-card org-page-card">
          <CardHeader title="Brand identity" subtitle="Customize your workspace appearance" />
          <FormField label="Company display name"><input value={branding.companyName} onChange={(e) => updateBranding("companyName", e.target.value)} placeholder="Your company name" /></FormField>
          <FormField label="Organization logo">
            <label className="org-logo-upload">{branding.logo ? <img src={branding.logo} alt="Logo preview" /> : <span>＋</span>}<div><strong>Choose a logo</strong><small>PNG, JPG or SVG · Maximum 2 MB</small></div><input type="file" accept="image/*" onChange={uploadLogo} /></label>
          </FormField>
          <div className="org-color-grid">
            <FormField label="Primary color"><input type="color" value={branding.primary} onChange={(e) => updateBranding("primary", e.target.value)} /></FormField>
            <FormField label="Secondary color"><input type="color" value={branding.secondary} onChange={(e) => updateBranding("secondary", e.target.value)} /></FormField>
          </div>
          <div className="org-modal-actions"><button className="org-btn org-btn-light" onClick={resetBranding}>Reset</button><button className="org-btn org-btn-primary" onClick={saveBranding}>Save branding</button></div>
        </section>
        <section className="org-card org-page-card">
          <CardHeader title="Live preview" subtitle="Preview your workspace identity" />
          <div className="org-brand-preview">
            <div className="org-preview-header"><div>{branding.logo ? <img src={branding.logo} alt="" /> : "T"}</div><strong>{branding.companyName || "Your platform"}</strong><span>Workspace</span></div>
            <div className="org-preview-body"><span>YOUR BUSINESS WORKSPACE</span><h2>Everything your team needs.</h2><p>A workspace designed around your organization.</p><button style={{ background: branding.primary }}>Open workspace →</button><div className="org-preview-gradient" style={{ background: `linear-gradient(110deg, ${branding.primary}, ${branding.secondary})` }} /></div>
          </div>
          <p className="org-muted-note">This preview is stored locally in your browser. A backend branding API is required to apply it to every organization member.</p>
        </section>
      </div>
    </>
  );
}

function SettingsPage({ user, userName, organizationName, tenant, onLogout }) {
  return (
    <>
      <PageHeading eyebrow="ACCOUNT CONFIGURATION" title="Settings" description="Review your account and workspace information." />
      <section className="org-card org-page-card">
        <div className="org-info-grid">
          <div className="org-info-item"><span>Account name</span><strong>{userName}</strong></div>
          <div className="org-info-item"><span>Email address</span><strong>{user?.email || "Not available"}</strong></div>
          <div className="org-info-item"><span>Account role</span><strong>{user?.role || "Organization owner"}</strong></div>
          <div className="org-info-item"><span>Organization</span><strong>{organizationName}</strong></div>
          <div className="org-info-item"><span>Workspace slug</span><strong>{tenant?.slug || "Not available"}</strong></div>
          <div className="org-info-item"><span>Tenant status</span><strong>{tenant?.status || "Active"}</strong></div>
        </div>
        <div className="org-danger-zone"><div><h3>Sign out of TenantOS</h3><p>End your current authenticated session.</p></div><button onClick={onLogout}>Sign out</button></div>
      </section>
    </>
  );
}

function StatusBadge({ status }) {
  const value = String(status || "unknown").toLowerCase();
  const type = value === "active" || value === "accepted" ? "success" : value === "pending" || value === "invited" ? "warning" : "neutral";
  return <span className={`org-status ${type}`}>{status || "Unknown"}</span>;
}

function FormField({ label, children }) {
  return <label className="org-form-field"><span>{label}</span>{children}</label>;
}

function Modal({ title, eyebrow, onClose, children }) {
  return (
    <div className="org-modal-overlay" onMouseDown={onClose}>
      <section className="org-modal" onMouseDown={(event) => event.stopPropagation()}>
        <div className="org-modal-heading"><div><span className="org-eyebrow">{eyebrow}</span><h2>{title}</h2></div><button onClick={onClose}>×</button></div>
        {children}
      </section>
    </div>
  );
}

function EmptyState({ icon, title, description }) {
  return <div className="org-empty-state"><span>{icon}</span><strong>{title}</strong><p>{description}</p></div>;
}

export default OrganizationDashboard;
