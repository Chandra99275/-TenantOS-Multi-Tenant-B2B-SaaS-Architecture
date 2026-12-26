
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import "./EmployeeDashboard.css";

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

const ENDPOINTS = {
  me: `${API_BASE}/auth/me`,
  tasks: `${API_BASE}/workflows/tasks/pending`,
  profile: `${API_BASE}/users/me`,
  password: `${API_BASE}/users/me/password`,
  organizations: `${API_BASE}/users/me/organizations`,
  switchOrganization: `${API_BASE}/auth/switch-organization`,
  invitations: `${API_BASE}/invitations/me`,
  notifications: `${API_BASE}/notifications/me`,
};

function getToken() {
  return (
    localStorage.getItem("accessToken") ||
    localStorage.getItem("token") ||
    localStorage.getItem("authToken") ||
    ""
  );
}

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
}

function unwrap(result) {
  return result?.data?.data ?? result?.data ?? result;
}

function getArray(result, keys = []) {
  const data = unwrap(result);

  if (Array.isArray(data)) return data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
    if (Array.isArray(result?.[key])) return result[key];
  }

  return [];
}

function getTaskStatus(task) {
  return task?.status || task?.task_status || task?.taskStatus || "PENDING";
}

function getTaskId(task) {
  return task?.id || task?.task_id || task?.taskId || task?._id || "";
}

function getTaskTitle(task) {
  return (
    task?.title ||
    task?.request_title ||
    task?.requestTitle ||
    task?.workflow_name ||
    task?.workflowName ||
    task?.name ||
    "Workflow task"
  );
}

function getTaskNumber(task) {
  return (
    task?.request_number ||
    task?.requestNumber ||
    task?.purchase_request_number ||
    task?.reference_number ||
    task?.resource_id ||
    "Request"
  );
}

function getTaskStage(task) {
  return (
    task?.active_node ||
    task?.activeNode ||
    task?.node_name ||
    task?.stage ||
    task?.workflow_stage ||
    "Pending"
  );
}

function getTaskAmount(task) {
  return (
    task?.total_amount ??
    task?.totalAmount ??
    task?.amount ??
    task?.estimated_amount ??
    task?.grand_total ??
    null
  );
}

function formatCurrency(value, currency = "INR") {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return "—";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getInitials(value) {
  return String(value || "Employee")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function getErrorMessage(error) {
  return error?.message || "Something went wrong.";
}

export default function EmployeeDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(getStoredUser);
  const [activeTab, setActiveTab] = useState("dashboard");

  const [tasks, setTasks] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const [search, setSearch] = useState("");
  const [taskFilter, setTaskFilter] = useState("all");

  const [profileForm, setProfileForm] = useState({
    first_name: "",
    last_name: "",
    username: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [processingInvitation, setProcessingInvitation] = useState("");

  const [lastUpdated, setLastUpdated] = useState(null);

  const token = getToken();

  const employeeName =
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") ||
    user?.name ||
    user?.username ||
    user?.email?.split("@")[0] ||
    "Employee";

  const employeeEmail = user?.email || "Email unavailable";
  const employeeRole = user?.role || "Employee";
  const initials = getInitials(employeeName);

  // ------------------------------------------
  // API HELPER
  // ------------------------------------------

  const apiRequest = useCallback(async (url, options = {}) => {
    const currentToken = getToken();

    if (!currentToken) {
      throw new Error("Your session has expired. Please sign in again.");
    }

    const response = await fetch(url, {
      credentials: "include",
      ...options,
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        Authorization: `Bearer ${currentToken}`,
        ...options.headers,
      },
    });

    const result = await response.json().catch(() => ({}));

    if (response.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("accessToken");
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      localStorage.removeItem("tenant");

      navigate("/login", { replace: true });
      throw new Error("Your session has expired. Please sign in again.");
    }

    if (!response.ok || result?.success === false) {
      throw new Error(
        result?.message ||
          result?.error ||
          `Request failed (${response.status}).`
      );
    }

    return result;
  }, [navigate]);

  // ------------------------------------------
  // LOAD ACCOUNT
  // ------------------------------------------

  const loadAccount = useCallback(async () => {
    const result = await apiRequest(ENDPOINTS.me);
    const data = unwrap(result);

    const currentUser = data?.user || data;

    if (currentUser && typeof currentUser === "object") {
      setUser((previous) => ({
        ...previous,
        ...currentUser,
      }));

      localStorage.setItem("user", JSON.stringify({
        ...getStoredUser(),
        ...currentUser,
      }));

      if (data?.tenant) {
        localStorage.setItem("tenant", JSON.stringify(data.tenant));
      }

      setProfileForm({
        first_name: currentUser.first_name || "",
        last_name: currentUser.last_name || "",
        username: currentUser.username || "",
      });
    }
  }, [apiRequest]);

  // ------------------------------------------
  // LOAD DASHBOARD DATA
  // ------------------------------------------

  const loadTasks = useCallback(async () => {
    const result = await apiRequest(
      `${ENDPOINTS.tasks}?limit=100&offset=0`
    );

    setTasks(
      getArray(result, ["tasks", "records", "items"])
    );
  }, [apiRequest]);

  const loadOrganizations = useCallback(async () => {
    const result = await apiRequest(ENDPOINTS.organizations);

    setOrganizations(
      getArray(result, ["organizations", "memberships", "items"])
    );
  }, [apiRequest]);

  const loadInvitations = useCallback(async () => {
    const result = await apiRequest(ENDPOINTS.invitations);

    setInvitations(
      getArray(result, ["invitations", "items", "records"])
    );
  }, [apiRequest]);

  const loadNotifications = useCallback(async () => {
    const result = await apiRequest(ENDPOINTS.notifications);

    setNotifications(
      getArray(result, ["notifications", "items", "records"])
    );
  }, [apiRequest]);

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (!getToken()) {
      navigate("/login", { replace: true });
      return;
    }

    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");
    setActionError("");
    setActionMessage("");

    try {
      // Account is required. Other sections load independently.
      await loadAccount();

      const results = await Promise.allSettled([
        loadTasks(),
        loadOrganizations(),
        loadInvitations(),
        loadNotifications(),
      ]);

      const failedSections = results
        .map((result, index) => ({
          result,
          name: ["tasks", "organizations", "invitations", "notifications"][index],
        }))
        .filter(({ result }) => result.status === "rejected");

      if (failedSections.length) {
        console.warn(
          "Some dashboard sections could not be loaded:",
          failedSections
        );

        setActionMessage(
          "Some sections could not be loaded. Check that their backend APIs are available."
        );
      }

      setLastUpdated(new Date());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [
    navigate,
    loadAccount,
    loadTasks,
    loadOrganizations,
    loadInvitations,
    loadNotifications,
  ]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // ------------------------------------------
  // TASK FILTERING
  // ------------------------------------------

  const filteredTasks = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return tasks.filter((task) => {
      const status = String(getTaskStatus(task)).toLowerCase();

      const matchesFilter =
        taskFilter === "all" ||
        (taskFilter === "pending" && status.includes("pending")) ||
        (taskFilter === "completed" &&
          ["completed", "approved", "rejected"].some((word) =>
            status.includes(word)
          ));

      const searchable = [
        getTaskTitle(task),
        getTaskNumber(task),
        getTaskStage(task),
        getTaskStatus(task),
        task?.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        matchesFilter &&
        (!normalizedSearch || searchable.includes(normalizedSearch))
      );
    });
  }, [tasks, search, taskFilter]);

  const pendingCount = tasks.filter((task) =>
    String(getTaskStatus(task)).toLowerCase().includes("pending")
  ).length;

  const completedCount = tasks.filter((task) => {
    const status = String(getTaskStatus(task)).toLowerCase();

    return ["completed", "approved", "rejected"].some((word) =>
      status.includes(word)
    );
  }).length;

  const unreadNotifications = notifications.filter(
    (item) => !item.isRead && !item.read
  ).length;

  const pendingInvitations = invitations.filter(
    (item) => String(item.status || "pending").toLowerCase() === "pending"
  );

  // ------------------------------------------
  // PROFILE UPDATE
  // ------------------------------------------

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfileForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleProfileSave = async (event) => {
    event.preventDefault();

    setSavingProfile(true);
    setActionMessage("");
    setActionError("");

    try {
      const result = await apiRequest(ENDPOINTS.profile, {
        method: "PATCH",
        body: JSON.stringify(profileForm),
      });

      const data = unwrap(result);
      const updatedUser = data?.user || data;

      setUser((previous) => ({
        ...previous,
        ...updatedUser,
      }));

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...getStoredUser(),
          ...updatedUser,
        })
      );

      setActionMessage("Your account details were updated.");
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  // ------------------------------------------
  // PASSWORD CHANGE
  // ------------------------------------------

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswordForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();

    setActionMessage("");
    setActionError("");

    if (passwordForm.newPassword.length < 8) {
      setActionError("New password must contain at least 8 characters.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setActionError("New password and confirmation do not match.");
      return;
    }

    setChangingPassword(true);

    try {
      await apiRequest(ENDPOINTS.password, {
        method: "PATCH",
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setActionMessage("Password changed successfully.");
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setChangingPassword(false);
    }
  };

  // ------------------------------------------
  // ACCEPT / REJECT INVITATION
  // ------------------------------------------

  const handleInvitation = async (invitation, action) => {
    const invitationId = invitation?._id || invitation?.id;

    if (!invitationId) {
      setActionError("Invitation ID is missing.");
      return;
    }

    setProcessingInvitation(invitationId);
    setActionError("");
    setActionMessage("");

    try {
      await apiRequest(
        `${API_BASE}/invitations/${encodeURIComponent(invitationId)}/${action}`,
        {
          method: "POST",
          body: JSON.stringify({
            invitationCode: invitation.invitationCode,
          }),
        }
      );

      setActionMessage(
        action === "accept"
          ? "Invitation accepted successfully."
          : "Invitation rejected successfully."
      );

      await Promise.allSettled([
        loadOrganizations(),
        loadInvitations(),
        loadNotifications(),
      ]);
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setProcessingInvitation("");
    }
  };

  // ------------------------------------------
  // SWITCH ORGANIZATION
  // ------------------------------------------

  const handleOrganizationSwitch = async (organization) => {
    const tenantId =
      organization?.tenantId ||
      organization?.tenant_id ||
      organization?.tenant?.id ||
      organization?.tenant?._id;

    if (!tenantId) {
      setActionError("Organization tenant ID is missing.");
      return;
    }

    setActionError("");
    setActionMessage("");

    try {
      const result = await apiRequest(ENDPOINTS.switchOrganization, {
        method: "POST",
        body: JSON.stringify({ tenantId }),
      });

      const data = unwrap(result);
      const newToken = data?.token || data?.accessToken;

      if (!newToken) {
        throw new Error(
          "The server did not return a new authentication token."
        );
      }

      localStorage.setItem("token", newToken);
      localStorage.setItem("accessToken", newToken);
      localStorage.setItem("authToken", newToken);

      if (data?.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
      }

      if (data?.tenant) {
        localStorage.setItem("tenant", JSON.stringify(data.tenant));
      }

      setActionMessage("Organization switched successfully.");
      await loadDashboard(true);
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  // ------------------------------------------
  // MARK NOTIFICATION READ
  // ------------------------------------------

  const markNotificationRead = async (notification) => {
    const id = notification?._id || notification?.id;

    if (!id) return;

    try {
      await apiRequest(
        `${API_BASE}/notifications/${encodeURIComponent(id)}/read`,
        { method: "PATCH" }
      );

      setNotifications((previous) =>
        previous.map((item) =>
          (item._id || item.id) === id
            ? { ...item, isRead: true, read: true }
            : item
        )
      );
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  // ------------------------------------------
  // LOGOUT
  // ------------------------------------------

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    localStorage.removeItem("tenant");

    sessionStorage.clear();
    navigate("/login", { replace: true });
  };

  // ------------------------------------------
  // UI HELPERS
  // ------------------------------------------

  const showTab = (tab) => {
    setActiveTab(tab);
    setActionMessage("");
    setActionError("");
  };

  const renderMessages = () => (
    <>
      {error && (
        <div className="employee-error">
          <strong>Dashboard error</strong>
          <p>{error}</p>
          <button type="button" onClick={() => loadDashboard(true)}>
            Try again
          </button>
        </div>
      )}

      {actionError && (
        <div className="employee-error">
          <p>{actionError}</p>
        </div>
      )}

      {actionMessage && (
        <div className="employee-success">
          {actionMessage}
        </div>
      )}
    </>
  );

  const renderDashboard = () => (
    <>
      <div className="employee-welcome-row">
        <div>
          <div className="employee-eyebrow">EMPLOYEE WORKSPACE</div>
          <h1>Welcome back, {employeeName.split(" ")[0]}</h1>
          <p>Manage your tasks, organizations and account activity.</p>
        </div>

        <button
          type="button"
          className="employee-refresh-button"
          onClick={() => loadDashboard(true)}
          disabled={loading || refreshing}
        >
          ↻ {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <section className="employee-profile-strip">
        <div className="employee-profile-strip-avatar">{initials}</div>
        <div className="employee-profile-strip-details">
          <strong>{employeeName}</strong>
          <span>{employeeEmail}</span>
        </div>
        <div className="employee-profile-strip-role">
          <span className="employee-status-dot" />
          {employeeRole}
        </div>
      </section>

      <section className="employee-stats-grid">
        <article className="employee-stat-card">
          <span className="employee-stat-label">Total tasks</span>
          <strong className="employee-stat-number">
            {loading ? "—" : tasks.length}
          </strong>
          <span className="employee-stat-description">
            Workflow tasks
          </span>
        </article>

        <article className="employee-stat-card">
          <span className="employee-stat-label">Pending tasks</span>
          <strong className="employee-stat-number">
            {loading ? "—" : pendingCount}
          </strong>
          <span className="employee-stat-description">
            Awaiting action
          </span>
        </article>

        <article className="employee-stat-card">
          <span className="employee-stat-label">Completed tasks</span>
          <strong className="employee-stat-number">
            {loading ? "—" : completedCount}
          </strong>
          <span className="employee-stat-description">
            Approved, rejected or completed
          </span>
        </article>

        <article className="employee-stat-card">
          <span className="employee-stat-label">Organizations</span>
          <strong className="employee-stat-number">
            {organizations.length}
          </strong>
          <span className="employee-stat-description">
            Your company memberships
          </span>
        </article>
      </section>

      <section className="employee-tasks-section">
        <div className="employee-section-heading">
          <div>
            <h2>Workflow tasks</h2>
            <p>Tasks assigned to your active workspace.</p>
          </div>
          {lastUpdated && (
            <span className="employee-last-updated">
              Updated {lastUpdated.toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          )}
        </div>

        <div className="employee-task-toolbar">
          <div className="employee-search-box">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search tasks or request number..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="employee-filter-tabs">
            {["all", "pending", "completed"].map((item) => (
              <button
                key={item}
                type="button"
                className={taskFilter === item ? "selected" : ""}
                onClick={() => setTaskFilter(item)}
              >
                {item[0].toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="employee-task-table-wrapper">
          <table className="employee-task-table">
            <thead>
              <tr>
                <th>REQUEST / TASK</th>
                <th>WORKFLOW STAGE</th>
                <th>AMOUNT</th>
                <th>CREATED</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="employee-table-message">
                    Loading tasks...
                  </td>
                </tr>
              ) : filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan="5" className="employee-table-message">
                    No matching workflow tasks found.
                  </td>
                </tr>
              ) : (
                filteredTasks.map((task, index) => {
                  const status = String(getTaskStatus(task));
                  const normalized = status.toLowerCase();

                  const statusClass =
                    normalized.includes("approved") ||
                    normalized.includes("completed")
                      ? "completed"
                      : normalized.includes("rejected")
                        ? "rejected"
                        : "pending";

                  return (
                    <tr key={getTaskId(task) || index}>
                      <td>
                        <div className="employee-request-cell">
                          <div className="employee-request-icon">PR</div>
                          <div>
                            <strong>{getTaskTitle(task)}</strong>
                            <span>{getTaskNumber(task)}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="employee-stage-text">
                          {String(getTaskStage(task)).replaceAll("_", " ")}
                        </span>
                      </td>
                      <td className="employee-amount-cell">
                        {formatCurrency(
                          getTaskAmount(task),
                          task?.currency || "INR"
                        )}
                      </td>
                      <td className="employee-date-cell">
                        {formatDate(
                          task?.created_at ||
                          task?.createdAt ||
                          task?.assigned_at
                        )}
                      </td>
                      <td>
                        <span className={`employee-task-status ${statusClass}`}>
                          <span />
                          {status.replaceAll("_", " ")}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="employee-table-footer">
          Showing {filteredTasks.length} of {tasks.length} tasks
        </div>
      </section>
    </>
  );

  const renderAccount = () => (
    <section className="employee-panel">
      <div className="employee-section-heading">
        <div>
          <h2>My account</h2>
          <p>Manage your personal information and security.</p>
        </div>
      </div>

      <form className="employee-form" onSubmit={handleProfileSave}>
        <h3>Personal information</h3>

        <label>
          First name
          <input
            name="first_name"
            value={profileForm.first_name}
            onChange={handleProfileChange}
            required
          />
        </label>

        <label>
          Last name
          <input
            name="last_name"
            value={profileForm.last_name}
            onChange={handleProfileChange}
          />
        </label>

        <label>
          Username
          <input
            name="username"
            value={profileForm.username}
            onChange={handleProfileChange}
            minLength={2}
            maxLength={50}
            required
          />
        </label>

        <label>
          Email address
          <input value={employeeEmail} disabled />
          <small>Email changes are not enabled in this form.</small>
        </label>

        <button type="submit" disabled={savingProfile}>
          {savingProfile ? "Saving..." : "Save account details"}
        </button>
      </form>

      <form className="employee-form" onSubmit={handlePasswordSubmit}>
        <h3>Change password</h3>

        <label>
          Current password
          <input
            type="password"
            name="currentPassword"
            value={passwordForm.currentPassword}
            onChange={handlePasswordChange}
            autoComplete="current-password"
            required
          />
        </label>

        <label>
          New password
          <input
            type="password"
            name="newPassword"
            value={passwordForm.newPassword}
            onChange={handlePasswordChange}
            minLength={8}
            autoComplete="new-password"
            required
          />
        </label>

        <label>
          Confirm new password
          <input
            type="password"
            name="confirmPassword"
            value={passwordForm.confirmPassword}
            onChange={handlePasswordChange}
            minLength={8}
            autoComplete="new-password"
            required
          />
        </label>

        <button type="submit" disabled={changingPassword}>
          {changingPassword ? "Updating..." : "Update password"}
        </button>
      </form>
    </section>
  );

  const renderOrganizations = () => (
    <section className="employee-panel">
      <div className="employee-section-heading">
        <div>
          <h2>My organizations</h2>
          <p>View your companies and assigned organization roles.</p>
        </div>
        <span className="employee-count">{organizations.length} companies</span>
      </div>

      {organizations.length === 0 ? (
        <div className="employee-empty-state">
          <strong>No organization memberships found</strong>
          <p>Accepted organization invitations will appear here.</p>
        </div>
      ) : (
        <div className="employee-organization-list">
          {organizations.map((organization, index) => {
            const id =
              organization?._id ||
              organization?.id ||
              organization?.tenantId ||
              index;

            const company =
              organization?.organizationName ||
              organization?.companyName ||
              organization?.tenant?.name ||
              organization?.tenantName ||
              organization?.name ||
              "Organization";

            const role =
              organization?.roleName ||
              organization?.role_name ||
              organization?.role ||
              "Member";

            const isActive =
              organization?.isActive ||
              organization?.active ||
              organization?.tenantId === user?.tenant_id ||
              organization?.tenant_id === user?.tenant_id;

            return (
              <article className="employee-organization-card" key={id}>
                <div className="employee-organization-icon">
                  {getInitials(company)}
                </div>

                <div className="employee-organization-info">
                  <strong>{company}</strong>
                  <span>Role: {role}</span>
                  {organization?.status && (
                    <small>Status: {organization.status}</small>
                  )}
                </div>

                <div className="employee-organization-actions">
                  {isActive ? (
                    <span className="employee-active-label">Current</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOrganizationSwitch(organization)}
                    >
                      Switch organization
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );

  const renderInvitations = () => (
    <section className="employee-panel">
      <div className="employee-section-heading">
        <div>
          <h2>Organization invitations</h2>
          <p>Review invitations sent to your email address.</p>
        </div>
        <span className="employee-count">
          {pendingInvitations.length} pending
        </span>
      </div>

      {invitations.length === 0 ? (
        <div className="employee-empty-state">
          <strong>No invitations</strong>
          <p>New organization invitations will appear here.</p>
        </div>
      ) : (
        <div className="employee-invitation-list">
          {invitations.map((invitation, index) => {
            const id = invitation?._id || invitation?.id || index;
            const status = String(invitation?.status || "pending").toLowerCase();
            const isPending = status === "pending";
            const busy = processingInvitation === id;

            return (
              <article className="employee-invitation-card" key={id}>
                <div className="employee-organization-icon">
                  {getInitials(invitation?.companyName || invitation?.name)}
                </div>

                <div className="employee-invitation-info">
                  <strong>
                    {invitation?.companyName ||
                      invitation?.organizationName ||
                      invitation?.name ||
                      "Organization invitation"}
                  </strong>
                  <span>Invited as: {invitation?.roleName || "Member"}</span>
                  <small>
                    Sent: {formatDate(invitation?.sentAt || invitation?.createdAt)}
                    {" · "}
                    Expires: {formatDate(invitation?.expiresAt)}
                  </small>
                  <span className={`employee-invitation-status ${status}`}>
                    {status}
                  </span>
                </div>

                {isPending && (
                  <div className="employee-invitation-actions">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleInvitation(invitation, "accept")}
                    >
                      {busy ? "Please wait..." : "Accept"}
                    </button>
                    <button
                      type="button"
                      className="secondary"
                      disabled={busy}
                      onClick={() => handleInvitation(invitation, "reject")}
                    >
                      Reject
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );

  const renderNotifications = () => (
    <section className="employee-panel">
      <div className="employee-section-heading">
        <div>
          <h2>Notifications</h2>
          <p>Organization invitations, role updates and account activity.</p>
        </div>
        <span className="employee-count">
          {unreadNotifications} unread
        </span>
      </div>

      {notifications.length === 0 ? (
        <div className="employee-empty-state">
          <strong>No notifications</strong>
          <p>You're all caught up.</p>
        </div>
      ) : (
        <div className="employee-notification-list">
          {notifications.map((notification, index) => {
            const id = notification?._id || notification?.id || index;
            const isRead = Boolean(
              notification?.isRead || notification?.read
            );

            return (
              <article
                className={`employee-notification-card ${isRead ? "read" : "unread"}`}
                key={id}
              >
                <div className="employee-notification-icon">●</div>
                <div className="employee-notification-info">
                  <strong>
                    {notification?.title || "Workspace notification"}
                  </strong>
                  <p>
                    {notification?.message ||
                      notification?.description ||
                      "You have a new notification."}
                  </p>
                  <small>
                    {formatDate(
                      notification?.createdAt || notification?.created_at
                    )}
                  </small>
                </div>
                {!isRead && (
                  <button
                    type="button"
                    className="employee-mark-read"
                    onClick={() => markNotificationRead(notification)}
                  >
                    Mark as read
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );

  return (
    <div className="employee-dashboard">
      <aside className="employee-sidebar">
        <div className="employee-brand">
          <div className="employee-brand-icon">T</div>
          <div>
            <h2>TenantOS</h2>
            <span>Employee Portal</span>
          </div>
        </div>

        <div className="employee-sidebar-label">WORKSPACE</div>

        <nav className="employee-navigation">
          <button
            type="button"
            className={`employee-nav-item ${activeTab === "dashboard" ? "active" : ""}`}
            onClick={() => showTab("dashboard")}
          >
            <span className="employee-nav-icon">▦</span>
            Dashboard
          </button>

          <button
            type="button"
            className={`employee-nav-item ${activeTab === "organizations" ? "active" : ""}`}
            onClick={() => showTab("organizations")}
          >
            <span className="employee-nav-icon">▣</span>
            My organizations
          </button>

          <button
            type="button"
            className={`employee-nav-item ${activeTab === "invitations" ? "active" : ""}`}
            onClick={() => showTab("invitations")}
          >
            <span className="employee-nav-icon">✉</span>
            Invitations
            {pendingInvitations.length > 0 && (
              <span className="employee-nav-badge">
                {pendingInvitations.length}
              </span>
            )}
          </button>

          <button
            type="button"
            className={`employee-nav-item ${activeTab === "notifications" ? "active" : ""}`}
            onClick={() => showTab("notifications")}
          >
            <span className="employee-nav-icon">♧</span>
            Notifications
            {unreadNotifications > 0 && (
              <span className="employee-nav-badge">
                {unreadNotifications}
              </span>
            )}
          </button>

          <button
            type="button"
            className={`employee-nav-item ${activeTab === "account" ? "active" : ""}`}
            onClick={() => showTab("account")}
          >
            <span className="employee-nav-icon">◎</span>
            My account
          </button>
        </nav>

        <div className="employee-sidebar-bottom">
          <div className="employee-help-card">
            <div className="employee-help-icon">?</div>
            <div>
              <strong>Need assistance?</strong>
              <p>Contact your organization administrator.</p>
            </div>
          </div>

          <button
            type="button"
            className="employee-logout-button"
            onClick={handleLogout}
          >
            <span>↪</span>
            Sign out
          </button>
        </div>
      </aside>

      <main className="employee-main">
        <header className="employee-topbar">
          <div className="employee-breadcrumb">
            <span>Workspace</span>
            <span className="employee-breadcrumb-divider">/</span>
            <strong>
              {activeTab === "dashboard"
                ? "Dashboard"
                : activeTab === "account"
                  ? "My account"
                  : activeTab === "organizations"
                    ? "My organizations"
                    : activeTab === "invitations"
                      ? "Invitations"
                      : "Notifications"}
            </strong>
          </div>

          <div className="employee-topbar-profile">
            <div className="employee-profile-text">
              <strong>{employeeName}</strong>
              <span>{employeeRole}</span>
            </div>
            <div className="employee-avatar">{initials}</div>
          </div>
        </header>

        <section className="employee-content">
          {renderMessages()}

          {activeTab === "dashboard" && renderDashboard()}
          {activeTab === "account" && renderAccount()}
          {activeTab === "organizations" && renderOrganizations()}
          {activeTab === "invitations" && renderInvitations()}
          {activeTab === "notifications" && renderNotifications()}

          <footer className="employee-footer">
            <span>TenantOS Workspace</span>
            <span>Employee Portal</span>
          </footer>
        </section>
      </main>
    </div>
  );
}
