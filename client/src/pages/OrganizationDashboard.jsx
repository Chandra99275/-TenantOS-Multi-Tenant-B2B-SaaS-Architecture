
import React, { useEffect, useMemo, useState } from "react";
import "./OrganizationDashboard.css";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

const navigation = [
  { id: "overview", icon: "▦", label: "Overview" },
  { id: "members", icon: "♙", label: "Members" },
  { id: "roles", icon: "♧", label: "Roles & Permissions" },
  { id: "organization", icon: "▣", label: "Organization" },
  { id: "activity", icon: "◷", label: "Activity Logs" },
  { id: "billing", icon: "◇", label: "Subscription" },
  { id: "settings", icon: "⚙", label: "Settings" },
];

const getToken = () =>
  localStorage.getItem("token") ||
  localStorage.getItem("accessToken") ||
  localStorage.getItem("authToken");

const getStoredUser = () => {
  try {
    return JSON.parse(
      localStorage.getItem("user") ||
      localStorage.getItem("currentUser") ||
      "{}"
    );
  } catch {
    return {};
  }
};

const extractList = (response) => {
  const data = response?.data ?? response;
  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.users)) return data.users;
  if (Array.isArray(data?.organizations)) return data.organizations;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.logs)) return data.logs;

  return [];
};

const extractObject = (response) => {
  const data = response?.data ?? response;

  if (Array.isArray(data)) return data[0] || {};
  if (data?.organization) return data.organization;
  if (data?.tenant) return data.tenant;

  return data || {};
};

const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "U";

function OrganizationDashboard() {
  const [activePage, setActivePage] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [user] = useState(getStoredUser);

  const [organization, setOrganization] = useState(
    user.organization || {}
  );

  const [members, setMembers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [tenant, setTenant] = useState({});

  const [refreshing, setRefreshing] = useState(false);

  const userName =
    user.first_name ||
    user.firstName ||
    user.name ||
    user.email?.split("@")[0] ||
    "Administrator";

  const organizationName =
    organization.name ||
    tenant.name ||
    user.organization_name ||
    user.organizationName ||
    "Your Organization";

  const apiRequest = async (endpoint) => {
    const token = getToken();

    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    if (response.status === 401) {
      throw new Error("Your session has expired. Please log in again.");
    }

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        result.message || `Unable to load ${endpoint}`
      );
    }

    return result;
  };

  const loadDashboard = async () => {
    setRefreshing(true);
    setError("");

    try {
      const [organizationResult, membersResult, tenantResult, activityResult] =
        await Promise.allSettled([
          apiRequest("/organizations"),
          apiRequest("/users"),
          apiRequest("/tenants/me"),
          apiRequest("/audit-logs"),
        ]);

      if (organizationResult.status === "fulfilled") {
        const result = extractObject(organizationResult.value);
        setOrganization((previous) => ({
          ...previous,
          ...result,
        }));
      }

      if (membersResult.status === "fulfilled") {
        setMembers(extractList(membersResult.value));
      }

      if (tenantResult.status === "fulfilled") {
        setTenant(extractObject(tenantResult.value));
      }

      if (activityResult.status === "fulfilled") {
        setActivities(extractList(activityResult.value));
      }

      const failures = [
        organizationResult,
        membersResult,
        tenantResult,
        activityResult,
      ].filter((item) => item.status === "rejected");

      if (failures.length === 4) {
        setError(
          "Unable to load dashboard data. Check your backend API and authentication."
        );
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!getToken()) {
      window.location.href = "/login";
      return;
    }

    loadDashboard();
  }, []);

  const activeMembers = useMemo(
    () =>
      members.filter(
        (member) =>
          String(member.status || "").toLowerCase() === "active"
      ).length,
    [members]
  );

  const pendingMembers = useMemo(
    () =>
      members.filter((member) =>
        ["pending", "invited", "invitation_pending"].includes(
          String(member.status || "").toLowerCase()
        )
      ).length,
    [members]
  );

  const filteredMembers = useMemo(() => {
    const query = search.toLowerCase();

    return members.filter((member) => {
      const name = `${member.first_name || ""} ${
        member.last_name || ""
      }`.toLowerCase();

      return (
        name.includes(query) ||
        (member.email || "").toLowerCase().includes(query) ||
        (member.role || "").toLowerCase().includes(query)
      );
    });
  }, [members, search]);

  const logout = () => {
    ["token", "accessToken", "authToken", "user", "currentUser"].forEach(
      (key) => localStorage.removeItem(key)
    );

    window.location.href = "/login";
  };

  const changePage = (page) => {
    setActivePage(page);
    setSidebarOpen(false);
    setSearch("");
  };

  const renderOverview = () => (
    <>
      <div className="org-welcome">
        <div>
          <span className="org-eyebrow">ORGANIZATION WORKSPACE</span>
          <h1>Welcome back, {userName}!</h1>
          <p>
            Here's what's happening across {organizationName}.
          </p>
        </div>

        <button
          className="org-refresh"
          onClick={loadDashboard}
          disabled={refreshing}
        >
          ↻ {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && <div className="org-error">{error}</div>}

      <div className="org-stat-grid">
        <StatCard
          icon="♙"
          label="Total Members"
          value={members.length}
          color="blue"
          detail="Registered organization users"
        />

        <StatCard
          icon="✓"
          label="Active Members"
          value={activeMembers}
          color="green"
          detail="Currently active users"
        />

        <StatCard
          icon="◷"
          label="Pending Invitations"
          value={pendingMembers}
          color="orange"
          detail="Awaiting activation"
        />

        <StatCard
          icon="♧"
          label="Organization"
          value={organization.status || tenant.status || "Active"}
          color="purple"
          detail="Organization status"
          isText
        />
      </div>

      <div className="org-main-grid">
        <section className="org-panel org-quick-panel">
          <div className="org-panel-heading">
            <div>
              <h2>Quick Actions</h2>
              <p>Manage your organization</p>
            </div>
          </div>

          <div className="org-quick-grid">
            <QuickAction
              icon="♙"
              title="Manage Members"
              description="View and manage employees"
              onClick={() => changePage("members")}
            />

            <QuickAction
              icon="♧"
              title="Roles & Permissions"
              description="Control user access"
              onClick={() => changePage("roles")}
            />

            <QuickAction
              icon="▣"
              title="Organization Profile"
              description="Update company information"
              onClick={() => changePage("organization")}
            />

            <QuickAction
              icon="⚙"
              title="Settings"
              description="Configure workspace"
              onClick={() => changePage("settings")}
            />
          </div>
        </section>

        <section className="org-panel org-profile-panel">
          <div className="org-panel-heading">
            <div>
              <h2>Organization Profile</h2>
              <p>Your workspace information</p>
            </div>
            <span className="org-status">● Active</span>
          </div>

          <div className="org-company-avatar">
            {initials(organizationName)}
          </div>

          <h3>{organizationName}</h3>
          <p className="org-company-email">
            {organization.contact_email || user.email || "No email available"}
          </p>

          <div className="org-profile-details">
            <div>
              <span>Industry</span>
              <strong>{organization.industry || "Not specified"}</strong>
            </div>
            <div>
              <span>Company Size</span>
              <strong>{organization.company_size || "Not specified"}</strong>
            </div>
            <div>
              <span>Website</span>
              <strong>{organization.website || "Not specified"}</strong>
            </div>
          </div>

          <button
            className="org-outline-button"
            onClick={() => changePage("organization")}
          >
            View Organization →
          </button>
        </section>
      </div>

      <section className="org-panel org-recent-panel">
        <div className="org-panel-heading">
          <div>
            <h2>Recent Members</h2>
            <p>Latest users in your organization</p>
          </div>
          <button
            className="org-text-button"
            onClick={() => changePage("members")}
          >
            View all →
          </button>
        </div>

        <MemberTable members={members.slice(0, 5)} />
      </section>

      <section className="org-panel org-recent-panel">
        <div className="org-panel-heading">
          <div>
            <h2>Recent Activity</h2>
            <p>Latest recorded organization events</p>
          </div>
          <button
            className="org-text-button"
            onClick={() => changePage("activity")}
          >
            View all →
          </button>
        </div>

        <ActivityList activities={activities.slice(0, 5)} />
      </section>
    </>
  );

  const renderMembers = () => (
    <section className="org-panel org-page-panel">
      <div className="org-panel-heading">
        <div>
          <h2>Organization Members</h2>
          <p>View and manage your organization users.</p>
        </div>
        <span className="org-count">{members.length} Members</span>
      </div>

      <div className="org-toolbar">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search members by name, email or role..."
        />
      </div>

      <MemberTable members={filteredMembers} />
    </section>
  );

  const renderOrganization = () => (
    <section className="org-panel org-page-panel">
      <div className="org-panel-heading">
        <div>
          <h2>Organization Information</h2>
          <p>Details associated with your workspace.</p>
        </div>
      </div>

      <div className="org-info-grid">
        {[
          ["Organization Name", organization.name],
          ["Industry", organization.industry],
          ["Company Size", organization.company_size],
          ["Website", organization.website],
          ["Contact Email", organization.contact_email],
          ["Phone", organization.phone],
          ["Address", organization.address],
          ["Status", organization.status],
          ["Tenant ID", organization.tenant_id || tenant.id],
        ].map(([label, value]) => (
          <div className="org-info-item" key={label}>
            <span>{label}</span>
            <strong>{value || "Not available"}</strong>
          </div>
        ))}
      </div>

      <p className="org-muted-note">
        Organization details are loaded from your authenticated backend.
        Editing can be connected to your organization update endpoint.
      </p>
    </section>
  );

  const renderActivity = () => (
    <section className="org-panel org-page-panel">
      <div className="org-panel-heading">
        <div>
          <h2>Activity Logs</h2>
          <p>Organization activity and system events.</p>
        </div>
      </div>
      <ActivityList activities={activities} />
    </section>
  );

  const renderRoles = () => (
    <section className="org-panel org-page-panel">
      <div className="org-panel-heading">
        <div>
          <h2>Roles & Permissions</h2>
          <p>Organization access control.</p>
        </div>
      </div>

      <div className="org-feature-message">
        <span>♧</span>
        <h3>Role-based access control</h3>
        <p>
          Manage administrator, manager, and employee access through your
          backend RBAC configuration.
        </p>
        <p className="org-muted-note">
          Connect this page to your existing roles and permissions API to
          display and edit the actual permissions.
        </p>
      </div>
    </section>
  );

  const renderBilling = () => (
    <section className="org-panel org-page-panel">
      <div className="org-panel-heading">
        <div>
          <h2>Subscription</h2>
          <p>Organization subscription information.</p>
        </div>
      </div>

      <div className="org-subscription-card">
        <span>Current Plan</span>
        <h2>{tenant.plan_name || tenant.plan || "Free Plan"}</h2>
        <span>
          Status: {tenant.subscription_status || "Not configured"}
        </span>
        <p>
          Subscription and payment details will appear here when connected
          to your billing API.
        </p>
      </div>
    </section>
  );

  const renderSettings = () => (
    <section className="org-panel org-page-panel">
      <div className="org-panel-heading">
        <div>
          <h2>Workspace Settings</h2>
          <p>Account and workspace information.</p>
        </div>
      </div>

      <div className="org-info-grid">
        <div className="org-info-item">
          <span>Logged-in User</span>
          <strong>{userName}</strong>
        </div>
        <div className="org-info-item">
          <span>Email</span>
          <strong>{user.email || "Not available"}</strong>
        </div>
        <div className="org-info-item">
          <span>Role</span>
          <strong>{user.role || user.primaryRole || "Organization Admin"}</strong>
        </div>
        <div className="org-info-item">
          <span>Tenant</span>
          <strong>{tenant.name || organizationName}</strong>
        </div>
      </div>

      <button className="org-logout-button" onClick={logout}>
        Sign out of TenantOS
      </button>
    </section>
  );

  const pageTitles = {
    overview: "Dashboard",
    members: "Members",
    roles: "Roles & Permissions",
    organization: "Organization",
    activity: "Activity Logs",
    billing: "Subscription",
    settings: "Settings",
  };

  const renderContent = () => {
    switch (activePage) {
      case "members":
        return renderMembers();
      case "organization":
        return renderOrganization();
      case "activity":
        return renderActivity();
      case "roles":
        return renderRoles();
      case "billing":
        return renderBilling();
      case "settings":
        return renderSettings();
      default:
        return renderOverview();
    }
  };

  if (loading) {
    return (
      <div className="org-loading">
        <div className="org-spinner" />
        <p>Loading your organization workspace...</p>
      </div>
    );
  }

  return (
    <div className="org-dashboard">
      {sidebarOpen && (
        <div
          className="org-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`org-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="org-brand">
          <div className="org-brand-logo">T</div>
          <div>
            <h2>TenantOS</h2>
            <span>ORGANIZATION CLOUD</span>
          </div>
          <button
            className="org-mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            ×
          </button>
        </div>

        <div className="org-workspace-label">WORKSPACE</div>

        <div className="org-workspace">
          <div className="org-workspace-icon">
            {initials(organizationName)}
          </div>
          <div className="org-workspace-info">
            <strong>{organizationName}</strong>
            <span>Organization</span>
          </div>
          <span className="org-workspace-arrow">⌄</span>
        </div>

        <nav className="org-navigation">
          <span className="org-nav-heading">MENU</span>

          {navigation.map((item) => (
            <button
              key={item.id}
              className={`org-nav-item ${
                activePage === item.id ? "active" : ""
              }`}
              onClick={() => changePage(item.id)}
            >
              <span className="org-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="org-sidebar-bottom">
          <div className="org-help-card">
            <span>✦</span>
            <strong>Need assistance?</strong>
            <p>Manage your workspace with TenantOS.</p>
          </div>

          <div className="org-sidebar-user">
            <div className="org-user-avatar">{initials(userName)}</div>
            <div className="org-user-details">
              <strong>{userName}</strong>
              <span>{user.role || user.primaryRole || "Admin"}</span>
            </div>
            <button title="Sign out" onClick={logout}>↗</button>
          </div>
        </div>
      </aside>

      <main className="org-main">
        <header className="org-topbar">
          <div className="org-topbar-left">
            <button
              className="org-menu-toggle"
              onClick={() => setSidebarOpen(true)}
            >
              ☰
            </button>
            <div>
              <span className="org-breadcrumb">Workspace /</span>
              <strong>{pageTitles[activePage]}</strong>
            </div>
          </div>

          <div className="org-topbar-right">
            <span className="org-topbar-status">
              <i /> Workspace Active
            </span>
            <button
              className="org-notification"
              title="Notifications"
              onClick={() => changePage("activity")}
            >
              ♧
            </button>
            <div className="org-topbar-avatar">{initials(userName)}</div>
          </div>
        </header>

        <div className="org-content">
          {renderContent()}

          <footer className="org-footer">
            <span>© 2026 TenantOS</span>
            <span>Secure Multi-Tenant Workspace</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon, label, value, color, detail, isText }) {
  return (
    <div className="org-stat-card">
      <div className="org-stat-top">
        <span>{label}</span>
        <div className={`org-stat-icon ${color}`}>{icon}</div>
      </div>
      <h2 className={isText ? "org-stat-text" : ""}>{value}</h2>
      <p>{detail}</p>
    </div>
  );
}

function QuickAction({ icon, title, description, onClick }) {
  return (
    <button className="org-quick-action" onClick={onClick}>
      <span className="org-quick-icon">{icon}</span>
      <span className="org-quick-text">
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
      <span className="org-quick-arrow">→</span>
    </button>
  );
}

function MemberTable({ members }) {
  if (!members.length) {
    return (
      <div className="org-empty">
        <span>♙</span>
        <strong>No members found</strong>
        <p>Organization users will appear here once registered.</p>
      </div>
    );
  }

  return (
    <div className="org-table-wrapper">
      <table className="org-table">
        <thead>
          <tr>
            <th>MEMBER</th>
            <th>EMAIL</th>
            <th>ROLE</th>
            <th>STATUS</th>
          </tr>
        </thead>
        <tbody>
          {members.map((member) => {
            const name =
              `${member.first_name || ""} ${member.last_name || ""}`.trim() ||
              member.name ||
              "Unnamed User";

            return (
              <tr key={member.id || member.uuid || member.email}>
                <td>
                  <div className="org-member-cell">
                    <div className="org-member-avatar">{initials(name)}</div>
                    <strong>{name}</strong>
                  </div>
                </td>
                <td>{member.email || "—"}</td>
                <td>
                  <span className="org-role-tag">
                    {member.role || member.primaryRole || "Member"}
                  </span>
                </td>
                <td>
                  <span
                    className={`org-member-status ${
                      String(member.status || "").toLowerCase() === "active"
                        ? "active"
                        : "pending"
                    }`}
                  >
                    {member.status || "Unknown"}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ActivityList({ activities }) {
  if (!activities.length) {
    return (
      <div className="org-empty">
        <span>◷</span>
        <strong>No activity recorded</strong>
        <p>Recent organization events will appear here.</p>
      </div>
    );
  }

  return (
    <div className="org-activity-list">
      {activities.map((activity, index) => (
        <div
          className="org-activity-item"
          key={activity.id || activity.uuid || index}
        >
          <div className="org-activity-dot" />
          <div>
            <strong>
              {activity.action ||
                activity.event ||
                activity.description ||
                "Organization activity"}
            </strong>
            <span>
              {activity.created_at
                ? new Date(activity.created_at).toLocaleString()
                : "Date unavailable"}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default OrganizationDashboard;
