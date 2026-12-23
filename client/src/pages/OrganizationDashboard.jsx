
import React, { useCallback, useEffect, useMemo, useState } from "react";
import "./OrganizationDashboard.css";
import { AccessDenied } from "../components/AccessDenied";
import { BillingSection } from "../components/BillingSection";
import { InviteTeammateModal } from "../components/InviteTeammateModal";
import { OrgBrandingPage } from "../components/OrgBrandingPage";
import { RolesMatrixPage } from "../components/RolesMatrixPage";
import { Surface } from "../components/Surface";
import {
  loadPermissions,
  savePermissions,
  resetPermissionsStorage,
  loadCustomRoles,
  saveCustomRoles,
} from "../utils/permissions";
import {
  loadOrgBranding,
  saveOrgBranding,
  resetOrgBranding,
} from "../utils/branding";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

const navigation = [
  { id: "overview", icon: "▦", label: "Overview" },
  { id: "members", icon: "♙", label: "Members" },
  { id: "roles", icon: "♧", label: "Roles & Permissions" },
  { id: "branding", icon: "◈", label: "Organization Branding" },
  { id: "organization", icon: "▣", label: "Organization" },
  { id: "activity", icon: "◷", label: "Activity Logs" },
  { id: "billing", icon: "◇", label: "Subscription" },
  { id: "settings", icon: "⚙", label: "Settings" },
];

const MANAGER_ALLOWED_PAGES = new Set([
  "overview",
  "members",
  "activity",
  "organization",
]);

const getToken = () =>
  localStorage.getItem("token") ||
  localStorage.getItem("accessToken") ||
  localStorage.getItem("authToken");

const readStorage = (...keys) => {
  for (const key of keys) {
    try {
      const value = localStorage.getItem(key);
      if (value) return JSON.parse(value);
    } catch {
      // Ignore invalid stored JSON.
    }
  }
  return {};
};

const getStoredUser = () =>
  readStorage("user", "currentUser");

const getStoredTenant = () =>
  readStorage("tenant", "currentTenant");

const getStoredOrganization = () =>
  readStorage("organization", "currentOrganization");

const getTenantId = (user, tenant) =>
  tenant?._id ||
  tenant?.id ||
  tenant?.tenant_id ||
  user?.tenant_id ||
  user?.tenantId ||
  "default";

const getCacheKey = (user, tenant) => {
  const identity = user?.email || user?._id || user?.id || "user";
  return `tenantos_dashboard_${getTenantId(user, tenant)}_${identity}`;
};

const getInitialDashboardData = (user, tenant) => {
  try {
    const cached = JSON.parse(
      localStorage.getItem(getCacheKey(user, tenant)) || "{}"
    );

    return {
      organization: {
        ...getStoredOrganization(),
        ...(cached.organization || {}),
      },
      members: Array.isArray(cached.members) ? cached.members : [],
      activities: Array.isArray(cached.activities)
        ? cached.activities
        : [],
      tenant: {
        ...tenant,
        ...(cached.tenant || {}),
      },
    };
  } catch {
    return {
      organization: getStoredOrganization(),
      members: [],
      activities: [],
      tenant,
    };
  }
};

const extractData = (response) =>
  response?.data?.data ?? response?.data ?? response;

const extractList = (response) => {
  let data = extractData(response);

  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.users)) return data.users;
  if (Array.isArray(data?.members)) return data.members;
  if (Array.isArray(data?.organizations)) return data.organizations;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.logs)) return data.logs;
  if (Array.isArray(data?.activities)) return data.activities;

  return [];
};

const extractObject = (response) => {
  let data = extractData(response);

  if (Array.isArray(data)) return data[0] || {};

  if (data?.organization) return data.organization;
  if (data?.tenant) return data.tenant;
  if (data?.user) return data.user;

  return data || {};
};

const initials = (name = "") =>
  String(name)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "U";

const getOrganizationName = (organization, tenant, user) =>
  organization?.name ||
  organization?.companyName ||
  organization?.company_name ||
  tenant?.name ||
  tenant?.companyName ||
  tenant?.company_name ||
  user?.organization_name ||
  user?.organizationName ||
  user?.companyName ||
  user?.company_name ||
  user?.tenant?.name ||
  user?.organization?.name ||
  "Your Organization";

const getDisplayRole = (user) => {
  const raw = String(
    user?.role ||
      user?.primaryRole ||
      user?.primary_role ||
      "admin"
  )
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, "_");

  if (raw === "manager") return "Manager";
  if (raw === "employee" || raw === "requester") return "Employee";
  return "Admin";
};

function OrganizationDashboard() {
  const [user] = useState(getStoredUser);
  const [storedTenant] = useState(getStoredTenant);
  const [activePage, setActivePage] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(false);

  // Load cached data immediately. The dashboard does not wait for the API.
  const [initialData] = useState(() =>
    getInitialDashboardData(user, storedTenant)
  );

  const [organization, setOrganization] = useState(
    initialData.organization
  );
  const [tenant, setTenant] = useState(initialData.tenant);
  const [members, setMembers] = useState(initialData.members);
  const [activities, setActivities] = useState(initialData.activities);

  const [permissions, setPermissions] = useState(loadPermissions);
  const [customRoles, setCustomRoles] = useState(loadCustomRoles);
  const [branding, setBranding] = useState(() =>
    loadOrgBranding(initialData.tenant)
  );
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [pendingInvites, setPendingInvites] = useState([]);
  const [billingPlan, setBillingPlan] = useState("free");
  const [demoNotice, setDemoNotice] = useState("");

  const displayRole = getDisplayRole(user);
  const visibleNavigation = useMemo(() => {
    if (displayRole === "Manager") {
      return navigation.filter((item) => MANAGER_ALLOWED_PAGES.has(item.id));
    }
    return navigation;
  }, [displayRole]);

  const notifyDemo = useCallback((msg) => {
    setDemoNotice(msg);
    setTimeout(() => setDemoNotice(""), 4000);
  }, []);

  const userName =
    user.first_name ||
    user.firstName ||
    user.username ||
    user.name ||
    user.email?.split("@")[0] ||
    "Administrator";

  const organizationName = getOrganizationName(
    organization,
    tenant,
    user
  );

  const persistDashboard = useCallback(
    (nextData) => {
      try {
        localStorage.setItem(
          getCacheKey(user, storedTenant),
          JSON.stringify(nextData)
        );

        // Keep the latest organization and tenant information available
        // for the next dashboard visit.
        if (nextData.tenant && Object.keys(nextData.tenant).length) {
          localStorage.setItem(
            "tenant",
            JSON.stringify(nextData.tenant)
          );
        }

        if (
          nextData.organization &&
          Object.keys(nextData.organization).length
        ) {
          localStorage.setItem(
            "organization",
            JSON.stringify(nextData.organization)
          );
        }
      } catch (storageError) {
        console.warn("Dashboard cache could not be saved:", storageError);
      }
    },
    [user, storedTenant]
  );

  const apiRequest = async (endpoint) => {
    const token = getToken();
    const controller = new AbortController();

    // Avoid leaving the dashboard waiting indefinitely for a stopped API.
    const timeout = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(
        `${API_BASE.replace(/\/$/, "")}${endpoint}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          signal: controller.signal,
        }
      );

      const result = await response.json().catch(() => ({}));

      if (response.status === 401) {
        throw new Error("Your session has expired. Please log in again.");
      }

      if (!response.ok) {
        throw new Error(
          result.message || `Unable to load ${endpoint}`
        );
      }

      return result;
    } finally {
      clearTimeout(timeout);
    }
  };

  const loadDashboard = useCallback(async () => {
    if (!getToken()) {
      window.location.href = "/login";
      return;
    }

    setRefreshing(true);
    setError("");

    try {
      const results = await Promise.allSettled([
        apiRequest("/organizations"),
        apiRequest("/users"),
        apiRequest("/tenants/me"),
        apiRequest("/audit-logs"),
      ]);

      let nextOrganization = { ...organization };
      let nextMembers = [...members];
      let nextTenant = { ...tenant };
      let nextActivities = [...activities];

      let successfulRequests = 0;
      let authenticationError = "";

      if (results[0].status === "fulfilled") {
        const result = extractObject(results[0].value);

        if (result && Object.keys(result).length) {
          nextOrganization = {
            ...nextOrganization,
            ...result,
          };
        }

        successfulRequests++;
      } else if (
        results[0].reason?.message?.includes("session has expired")
      ) {
        authenticationError = results[0].reason.message;
      }

      if (results[1].status === "fulfilled") {
        nextMembers = extractList(results[1].value);
        successfulRequests++;
      } else if (
        results[1].reason?.message?.includes("session has expired")
      ) {
        authenticationError = results[1].reason.message;
      }

      if (results[2].status === "fulfilled") {
        const result = extractObject(results[2].value);

        if (result && Object.keys(result).length) {
          nextTenant = {
            ...nextTenant,
            ...result,
          };
        }

        successfulRequests++;
      } else if (
        results[2].reason?.message?.includes("session has expired")
      ) {
        authenticationError = results[2].reason.message;
      }

      if (results[3].status === "fulfilled") {
        nextActivities = extractList(results[3].value);
        successfulRequests++;
      } else if (
        results[3].reason?.message?.includes("session has expired")
      ) {
        authenticationError = results[3].reason.message;
      }

      if (authenticationError) {
        setError(authenticationError);
      }

      setOrganization(nextOrganization);
      setMembers(nextMembers);
      setTenant(nextTenant);
      setActivities(nextActivities);

      persistDashboard({
        organization: nextOrganization,
        members: nextMembers,
        tenant: nextTenant,
        activities: nextActivities,
      });

      if (successfulRequests === 0) {
        setOffline(true);
        setError(
          "Backend is currently unavailable. Showing your saved organization information."
        );
      } else {
        setOffline(false);

        if (successfulRequests < 4) {
          setError(
            "Some dashboard information could not be refreshed. Available saved information is still displayed."
          );
        }
      }
    } catch (err) {
      console.error("Dashboard loading error:", err);
      setOffline(true);
      setError(
        "Backend is currently unavailable. Showing your saved organization information."
      );
    } finally {
      setRefreshing(false);
    }
  }, [
    organization,
    members,
    tenant,
    activities,
    persistDashboard,
  ]);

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
    const query = search.toLowerCase().trim();

    return members.filter((member) => {
      const name = `${member.first_name || ""} ${
        member.last_name || ""
      } ${member.username || member.name || ""}`.toLowerCase();

      return (
        name.includes(query) ||
        (member.email || "").toLowerCase().includes(query) ||
        (member.role || "").toLowerCase().includes(query)
      );
    });
  }, [members, search]);

  const logout = () => {
    [
      "token",
      "accessToken",
      "authToken",
      "user",
      "currentUser",
      "tenant",
      "currentTenant",
      "organization",
      "currentOrganization",
    ].forEach((key) => localStorage.removeItem(key));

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

      {error && (
        <div className="org-error">
          {error}
        </div>
      )}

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
            <span className="org-status">
              ● {organization.status || tenant.status || "Active"}
            </span>
          </div>

          <div className="org-company-avatar">
            {initials(organizationName)}
          </div>

          <h3>{organizationName}</h3>

          <p className="org-company-email">
            {organization.contact_email ||
              organization.email ||
              tenant.email ||
              user.email ||
              "No email available"}
          </p>

          <div className="org-profile-details">
            <div>
              <span>Industry</span>
              <strong>{organization.industry || "Not specified"}</strong>
            </div>
            <div>
              <span>Company Size</span>
              <strong>
                {organization.company_size ||
                  tenant.company_size ||
                  tenant.companySize ||
                  "Not specified"}
              </strong>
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
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span className="org-count">{members.length} Members</span>
          <button
            type="button"
            className="btn primary"
            onClick={() => setShowInviteModal(true)}
          >
            + Invite Teammate
          </button>
        </div>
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
          ["Organization Name", organizationName],
          ["Industry", organization.industry],
          [
            "Company Size",
            organization.company_size ||
              tenant.company_size ||
              tenant.companySize,
          ],
          ["Website", organization.website],
          [
            "Contact Email",
            organization.contact_email || user.email,
          ],
          ["Phone", organization.phone],
          ["Address", organization.address],
          ["Status", organization.status || tenant.status],
          [
            "Tenant ID",
            tenant._id ||
              tenant.id ||
              tenant.tenant_id ||
              user.tenant_id ||
              user.tenantId,
          ],
          ["Workspace Slug", tenant.slug],
        ].map(([label, value]) => (
          <div className="org-info-item" key={label}>
            <span>{label}</span>
            <strong>{value || "Not available"}</strong>
          </div>
        ))}
      </div>

      <p className="org-muted-note">
        Organization information is displayed from your saved registration
        details and authenticated backend.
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
          <strong>{getDisplayRole(user)}</strong>
        </div>

        <div className="org-info-item">
          <span>Organization</span>
          <strong>{organizationName}</strong>
        </div>

        <div className="org-info-item">
          <span>Workspace Slug</span>
          <strong>{tenant.slug || "Not available"}</strong>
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
    if (displayRole === "Manager" && !MANAGER_ALLOWED_PAGES.has(activePage)) {
      return <AccessDenied role={displayRole} section={activePage} />;
    }

    switch (activePage) {
      case "members":
        return (
          <>
            {demoNotice && (
              <div
                className="org-alert"
                style={{ marginBottom: "14px", background: "#eef4ff", color: "#1d4ed8", padding: "10px 14px", borderRadius: "8px" }}
              >
                {demoNotice}
              </div>
            )}
            {renderMembers()}
            {showInviteModal && (
              <InviteTeammateModal
                onClose={() => setShowInviteModal(false)}
                onInvite={(invite) => {
                  setPendingInvites((prev) => [invite, ...prev]);
                  setShowInviteModal(false);
                }}
                notify={notifyDemo}
              />
            )}
            {pendingInvites.length > 0 && (
              <Surface style={{ padding: "18px", marginTop: "16px" }}>
                <h3 style={{ margin: "0 0 10px" }}>
                  Pending Demo Invitations ({pendingInvites.length})
                </h3>
                <ul style={{ margin: 0, paddingLeft: "18px" }}>
                  {pendingInvites.map((inv) => (
                    <li key={inv.id}>
                      {inv.email} — <strong>{inv.role}</strong> ({inv.invitedAt})
                    </li>
                  ))}
                </ul>
              </Surface>
            )}
          </>
        );
      case "organization":
        return renderOrganization();
      case "activity":
        return renderActivity();
      case "roles":
        return (
          <RolesMatrixPage
            permissions={permissions}
            customRoles={customRoles}
            onSavePermissions={(next) => {
              setPermissions(next);
              savePermissions(next);
            }}
            onResetPermissions={() => {
              const reset = resetPermissionsStorage();
              setPermissions(reset);
            }}
            onSaveCustomRoles={(next) => {
              setCustomRoles(next);
              saveCustomRoles(next);
            }}
            notify={notifyDemo}
          />
        );
      case "branding":
        return (
          <OrgBrandingPage
            tenant={tenant}
            branding={branding}
            onSave={(next) => {
              setBranding(next);
              saveOrgBranding(tenant, next);
            }}
            onReset={() => {
              const reset = resetOrgBranding(tenant);
              setBranding(reset);
            }}
            notify={notifyDemo}
          />
        );
      case "billing":
        return (
          <BillingSection
            currentPlan={billingPlan}
            onSelectPlan={(planId) => {
              setBillingPlan(planId);
              notifyDemo(`Demo plan switched to ${planId.toUpperCase()}`);
            }}
            memberCount={members.length}
            notify={notifyDemo}
          />
        );
      case "settings":
        return renderSettings();
      default:
        return renderOverview();
    }
  };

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

          {visibleNavigation.map((item) => (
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
              <span>{getDisplayRole(user)}</span>
            </div>
            <button title="Sign out" onClick={logout}>
              ↗
            </button>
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
              <i />
              {offline ? "Offline Mode" : "Workspace Active"}
            </span>

            <button
              className="org-notification"
              title="Activity"
              onClick={() => changePage("activity")}
            >
              ♧
            </button>

            <div className="org-topbar-avatar">
              {initials(userName)}
            </div>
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
        <p>
          Organization users will appear here once registered or loaded
          from your saved dashboard data.
        </p>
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
          {members.map((member, index) => {
            const name =
              `${member.first_name || ""} ${
                member.last_name || ""
              }`.trim() ||
              member.username ||
              member.name ||
              "Unnamed User";

            return (
              <tr
                key={
                  member._id ||
                  member.id ||
                  member.uuid ||
                  member.email ||
                  index
                }
              >
                <td>
                  <div className="org-member-cell">
                    <div className="org-member-avatar">
                      {initials(name)}
                    </div>
                    <strong>{name}</strong>
                  </div>
                </td>

                <td>{member.email || "—"}</td>

                <td>
                  <span className="org-role-tag">
                    {member.role ||
                      member.primaryRole ||
                      "Member"}
                  </span>
                </td>

                <td>
                  <span
                    className={`org-member-status ${
                      String(member.status || "").toLowerCase() ===
                      "active"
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
          key={activity._id || activity.id || activity.uuid || index}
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
              {activity.created_at || activity.createdAt
                ? new Date(
                    activity.created_at || activity.createdAt
                  ).toLocaleString()
                : "Date unavailable"}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default OrganizationDashboard;
