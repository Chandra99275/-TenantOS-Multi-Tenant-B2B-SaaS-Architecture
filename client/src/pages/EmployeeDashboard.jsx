
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Mail,
  Bell,
  UserRound,
  LogOut,
  RefreshCw,
  Search,
  CheckCircle2,
  Clock3,
  XCircle,
  ShieldCheck,
  ArrowUpRight,
  ChevronRight,
  BriefcaseBusiness,
  CalendarDays,
  Users,
  LockKeyhole,
  Save,
  Check,
  X,
  Menu,
  CircleHelp,
  Activity,
  FileText,
  Eye,
  EyeOff,
  Sparkles,
} from "lucide-react";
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

const NAV_ITEMS = [
  { id: "dashboard", label: "Overview", icon: LayoutDashboard },
  { id: "organizations", label: "My organizations", icon: Building2 },
  { id: "invitations", label: "Invitations", icon: Mail },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "account", label: "My account", icon: UserRound },
];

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

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `₹${amount.toLocaleString("en-IN")}`;
  }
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
  return error?.message || "Something went wrong. Please try again.";
}

function getOrganizationName(organization) {
  return (
    organization?.organizationName ||
    organization?.companyName ||
    organization?.tenant?.name ||
    organization?.tenantName ||
    organization?.name ||
    "Organization"
  );
}

function getOrganizationRole(organization) {
  return (
    organization?.roleName ||
    organization?.role_name ||
    organization?.customRole?.name ||
    organization?.role ||
    "Member"
  );
}

function getInvitationStatus(invitation) {
  return String(invitation?.status || "pending").toLowerCase();
}

function getInvitationId(invitation) {
  return invitation?._id || invitation?.id || "";
}

export default function EmployeeDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(getStoredUser);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [processingInvitation, setProcessingInvitation] = useState("");
  const [switchingOrganization, setSwitchingOrganization] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const employeeName =
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") ||
    user?.name ||
    user?.username ||
    user?.email?.split("@")[0] ||
    "Employee";

  const employeeEmail = user?.email || "Email unavailable";
  const employeeRole =
    user?.roleName ||
    user?.role_name ||
    user?.role ||
    "Employee";

  const initials = getInitials(employeeName);

  // --------------------------------------------------
  // API HELPER
  // --------------------------------------------------

  const apiRequest = useCallback(
    async (url, options = {}) => {
      const currentToken = getToken();

      if (!currentToken) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const response = await fetch(url, {
        credentials: "include",
        ...options,
        headers: {
          Accept: "application/json",
          ...(options.body
            ? { "Content-Type": "application/json" }
            : {}),
          Authorization: `Bearer ${currentToken}`,
          ...options.headers,
        },
      });

      const result = await response.json().catch(() => ({}));

      if (response.status === 401) {
        [
          "token",
          "accessToken",
          "authToken",
          "user",
          "tenant",
        ].forEach((key) => localStorage.removeItem(key));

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
    },
    [navigate]
  );

  // --------------------------------------------------
  // LOAD ACCOUNT
  // --------------------------------------------------

  const loadAccount = useCallback(async () => {
    const result = await apiRequest(ENDPOINTS.me);
    const data = unwrap(result);
    const currentUser = data?.user || data;

    if (!currentUser || typeof currentUser !== "object") return;

    setUser((previous) => ({
      ...previous,
      ...currentUser,
    }));

    localStorage.setItem(
      "user",
      JSON.stringify({
        ...getStoredUser(),
        ...currentUser,
      })
    );

    if (data?.tenant) {
      localStorage.setItem("tenant", JSON.stringify(data.tenant));
    }

    setProfileForm({
      first_name: currentUser.first_name || "",
      last_name: currentUser.last_name || "",
      username: currentUser.username || "",
    });
  }, [apiRequest]);

  // --------------------------------------------------
  // LOAD DASHBOARD DATA
  // --------------------------------------------------

  const loadTasks = useCallback(async () => {
    const result = await apiRequest(
      `${ENDPOINTS.tasks}?limit=100&offset=0`
    );

    setTasks(getArray(result, ["tasks", "records", "items"]));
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

  const loadDashboard = useCallback(
    async (isRefresh = false) => {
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

      try {
        await loadAccount();

        const results = await Promise.allSettled([
          loadTasks(),
          loadOrganizations(),
          loadInvitations(),
          loadNotifications(),
        ]);

        const failed = results.filter(
          (result) => result.status === "rejected"
        );

        if (failed.length) {
          console.warn("Some employee dashboard sections failed:", failed);
          setActionMessage(
            "Some sections could not be refreshed. Check your connection and try again."
          );
        }

        setLastUpdated(new Date());
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [
      navigate,
      loadAccount,
      loadTasks,
      loadOrganizations,
      loadInvitations,
      loadNotifications,
    ]
  );

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // --------------------------------------------------
  // AUTOMATIC REFRESH
  // --------------------------------------------------

  useEffect(() => {
    if (!getToken()) return undefined;

    let active = true;

    const refreshData = async () => {
      if (!active || document.visibilityState !== "visible") return;

      const results = await Promise.allSettled([
        loadInvitations(),
        loadOrganizations(),
        loadNotifications(),
      ]);

      if (active) {
        const failed = results.some(
          (result) => result.status === "rejected"
        );

        if (!failed) setLastUpdated(new Date());
      }
    };

    const interval = window.setInterval(refreshData, 15000);

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refreshData();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      active = false;
      window.clearInterval(interval);
      document.removeEventListener(
        "visibilitychange",
        onVisibilityChange
      );
    };
  }, [loadInvitations, loadOrganizations, loadNotifications]);

  // --------------------------------------------------
  // FILTERING AND COUNTS
  // --------------------------------------------------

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

  const pendingInvitations = invitations.filter(
    (item) => getInvitationStatus(item) === "pending"
  );

  const unreadNotifications = notifications.filter(
    (item) => !item.isRead && !item.read
  ).length;

  // --------------------------------------------------
  // PROFILE
  // --------------------------------------------------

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

      setActionMessage("Your account details were updated successfully.");
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  // --------------------------------------------------
  // PASSWORD
  // --------------------------------------------------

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
      setActionError("Your new password must contain at least 8 characters.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setActionError("Your new password and confirmation do not match.");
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

      setActionMessage("Your password was changed successfully.");
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setChangingPassword(false);
    }
  };

  // --------------------------------------------------
  // ACCEPT / REJECT INVITATION
  // --------------------------------------------------

  const handleInvitation = async (invitation, action) => {
    const invitationId = getInvitationId(invitation);

    if (!invitationId) {
      setActionError("The invitation ID is missing.");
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
          ? "Invitation accepted. Your organization membership has been updated."
          : "Invitation rejected successfully."
      );

      await Promise.allSettled([
        loadOrganizations(),
        loadInvitations(),
        loadNotifications(),
        loadAccount(),
      ]);
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setProcessingInvitation("");
    }
  };

  // --------------------------------------------------
  // SWITCH ORGANIZATION
  // --------------------------------------------------

  const handleOrganizationSwitch = async (organization) => {
    const tenantId =
      organization?.tenantId ||
      organization?.tenant_id ||
      organization?.tenant?.id ||
      organization?.tenant?._id;

    if (!tenantId) {
      setActionError("The organization tenant ID is missing.");
      return;
    }

    setSwitchingOrganization(String(tenantId));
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
    } finally {
      setSwitchingOrganization("");
    }
  };

  // --------------------------------------------------
  // NOTIFICATIONS
  // --------------------------------------------------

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

  // --------------------------------------------------
  // LOGOUT AND NAVIGATION
  // --------------------------------------------------

  const handleLogout = () => {
    [
      "token",
      "accessToken",
      "authToken",
      "user",
      "tenant",
    ].forEach((key) => localStorage.removeItem(key));

    sessionStorage.clear();
    navigate("/login", { replace: true });
  };

  const showTab = (tab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    setActionMessage("");
    setActionError("");
  };

  const activeLabel =
    NAV_ITEMS.find((item) => item.id === activeTab)?.label || "Overview";

  // --------------------------------------------------
  // SHARED MESSAGES
  // --------------------------------------------------

  const renderMessages = () => (
    <>
      {error && (
        <div className="ed-alert ed-alert-error" role="alert">
          <XCircle size={19} />
          <div>
            <strong>Unable to load dashboard</strong>
            <p>{error}</p>
          </div>
          <button
            type="button"
            className="ed-alert-action"
            onClick={() => loadDashboard(true)}
          >
            Try again
          </button>
        </div>
      )}

      {actionError && (
        <div className="ed-alert ed-alert-error" role="alert">
          <XCircle size={18} />
          <p>{actionError}</p>
          <button
            type="button"
            className="ed-alert-close"
            onClick={() => setActionError("")}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {actionMessage && (
        <div className="ed-alert ed-alert-success" role="status">
          <CheckCircle2 size={18} />
          <p>{actionMessage}</p>
          <button
            type="button"
            className="ed-alert-close"
            onClick={() => setActionMessage("")}
            aria-label="Dismiss message"
          >
            <X size={17} />
          </button>
        </div>
      )}
    </>
  );

  // --------------------------------------------------
  // DASHBOARD
  // --------------------------------------------------

  const renderDashboard = () => (
    <>
      <section className="ed-welcome">
        <div>
          <div className="ed-eyebrow">
            <Sparkles size={14} />
            YOUR PERSONAL WORKSPACE
          </div>
          <h1>
            Welcome back, <span>{employeeName.split(" ")[0]}</span>
          </h1>
          <p>
            Here's what's happening across your workspace today.
          </p>
        </div>

        <button
          type="button"
          className="ed-button ed-button-secondary"
          onClick={() => loadDashboard(true)}
          disabled={loading || refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "ed-spin" : ""}
          />
          {refreshing ? "Refreshing" : "Refresh"}
        </button>
      </section>

      <section className="ed-identity-card">
        <div className="ed-identity-main">
          <div className="ed-avatar ed-avatar-large">{initials}</div>
          <div>
            <span className="ed-identity-caption">SIGNED IN AS</span>
            <h3>{employeeName}</h3>
            <p>{employeeEmail}</p>
          </div>
        </div>

        <div className="ed-identity-role">
          <span className="ed-online-dot" />
          <span>{employeeRole}</span>
        </div>
      </section>

      <section className="ed-stats-grid">
        <article className="ed-stat-card">
          <div className="ed-stat-top">
            <span>Total tasks</span>
            <span className="ed-stat-icon ed-icon-blue">
              <FileText size={19} />
            </span>
          </div>
          <strong>{loading ? "—" : tasks.length}</strong>
          <small>Workflow tasks assigned</small>
        </article>

        <article className="ed-stat-card">
          <div className="ed-stat-top">
            <span>Pending tasks</span>
            <span className="ed-stat-icon ed-icon-amber">
              <Clock3 size={19} />
            </span>
          </div>
          <strong>{loading ? "—" : pendingCount}</strong>
          <small>Awaiting your action</small>
        </article>

        <article className="ed-stat-card">
          <div className="ed-stat-top">
            <span>Completed tasks</span>
            <span className="ed-stat-icon ed-icon-green">
              <CheckCircle2 size={19} />
            </span>
          </div>
          <strong>{loading ? "—" : completedCount}</strong>
          <small>Completed workflow items</small>
        </article>

        <article className="ed-stat-card">
          <div className="ed-stat-top">
            <span>Organizations</span>
            <span className="ed-stat-icon ed-icon-purple">
              <Building2 size={19} />
            </span>
          </div>
          <strong>{organizations.length}</strong>
          <small>Active memberships</small>
        </article>
      </section>

      {pendingInvitations.length > 0 && (
        <button
          type="button"
          className="ed-invitation-banner"
          onClick={() => showTab("invitations")}
        >
          <span className="ed-banner-icon">
            <Mail size={20} />
          </span>
          <span className="ed-banner-copy">
            <strong>
              You have {pendingInvitations.length} pending{" "}
              {pendingInvitations.length === 1
                ? "invitation"
                : "invitations"}
            </strong>
            <small>Review your organization invitations and respond.</small>
          </span>
          <span className="ed-banner-action">
            Review invitations <ArrowUpRight size={16} />
          </span>
        </button>
      )}

      <section className="ed-panel ed-task-panel">
        <div className="ed-panel-heading">
          <div>
            <span className="ed-section-kicker">YOUR WORK</span>
            <h2>Workflow tasks</h2>
            <p>Tasks assigned to your current workspace.</p>
          </div>

          {lastUpdated && (
            <span className="ed-updated">
              <Activity size={14} />
              Updated{" "}
              {lastUpdated.toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          )}
        </div>

        <div className="ed-task-toolbar">
          <div className="ed-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search tasks or request number..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="ed-filter-tabs">
            {["all", "pending", "completed"].map((item) => (
              <button
                key={item}
                type="button"
                className={taskFilter === item ? "active" : ""}
                onClick={() => setTaskFilter(item)}
              >
                {item[0].toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="ed-table-wrap">
          <table className="ed-table">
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
                  <td colSpan="5" className="ed-table-empty">
                    <span className="ed-inline-loader" />
                    Loading your tasks...
                  </td>
                </tr>
              ) : filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan="5" className="ed-table-empty">
                    <FileText size={23} />
                    <strong>No matching tasks</strong>
                    <span>Try changing your search or filter.</span>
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
                        <div className="ed-request-cell">
                          <span className="ed-request-icon">PR</span>
                          <span>
                            <strong>{getTaskTitle(task)}</strong>
                            <small>{getTaskNumber(task)}</small>
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="ed-stage">
                          {String(getTaskStage(task)).replaceAll("_", " ")}
                        </span>
                      </td>
                      <td className="ed-amount">
                        {formatCurrency(
                          getTaskAmount(task),
                          task?.currency || "INR"
                        )}
                      </td>
                      <td>{formatDate(
                        task?.created_at ||
                        task?.createdAt ||
                        task?.assigned_at
                      )}</td>
                      <td>
                        <span className={`ed-status ed-status-${statusClass}`}>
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

        <div className="ed-table-footer">
          Showing {filteredTasks.length} of {tasks.length} tasks
        </div>
      </section>
    </>
  );

  // --------------------------------------------------
  // ORGANIZATIONS
  // --------------------------------------------------

  const renderOrganizations = () => (
    <section className="ed-panel">
      <div className="ed-panel-heading">
        <div>
          <span className="ed-section-kicker">WORKSPACES</span>
          <h2>My organizations</h2>
          <p>
            View your organization memberships and assigned positions.
          </p>
        </div>
        <span className="ed-count-pill">
          <Building2 size={15} />
          {organizations.length} organizations
        </span>
      </div>

      {organizations.length === 0 ? (
        <div className="ed-empty-state">
          <span className="ed-empty-icon">
            <Building2 size={27} />
          </span>
          <h3>No organization memberships yet</h3>
          <p>
            When you accept an organization invitation, your membership
            will appear here.
          </p>
        </div>
      ) : (
        <div className="ed-organization-list">
          {organizations.map((organization, index) => {
            const id =
              organization?._id ||
              organization?.id ||
              organization?.tenantId ||
              index;

            const company = getOrganizationName(organization);
            const role = getOrganizationRole(organization);

            const tenantId =
              organization?.tenantId ||
              organization?.tenant_id ||
              organization?.tenant?._id ||
              organization?.tenant?.id;

            const currentTenant = String(
              user?.tenant_id ||
              user?.tenantId ||
              user?.tenant?._id ||
              ""
            );

            const isActive =
              organization?.isActive === true ||
              organization?.active === true ||
              (tenantId && String(tenantId) === currentTenant);

            const status = String(
              organization?.status || "ACTIVE"
            ).toUpperCase();

            return (
              <article className="ed-organization-card" key={id}>
                <div className="ed-org-logo">
                  {getInitials(company)}
                </div>

                <div className="ed-org-details">
                  <h3>{company}</h3>
                  <div className="ed-org-meta">
                    <span>
                      <BriefcaseBusiness size={14} />
                      {role}
                    </span>
                    {organization?.joinedAt ||
                    organization?.createdAt ? (
                      <span>
                        <CalendarDays size={14} />
                        Joined{" "}
                        {formatDate(
                          organization?.joinedAt ||
                          organization?.createdAt
                        )}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="ed-org-actions">
                  <span
                    className={`ed-org-status ${
                      isActive ? "current" : status.toLowerCase()
                    }`}
                  >
                    <span />
                    {isActive ? "Current workspace" : status}
                  </span>

                  {!isActive && (
                    <button
                      type="button"
                      className="ed-button ed-button-secondary ed-button-small"
                      disabled={Boolean(switchingOrganization)}
                      onClick={() =>
                        handleOrganizationSwitch(organization)
                      }
                    >
                      {switchingOrganization === String(tenantId)
                        ? "Switching..."
                        : "Switch workspace"}
                      <ChevronRight size={15} />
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

  // --------------------------------------------------
  // INVITATIONS
  // --------------------------------------------------

  const renderInvitations = () => (
    <section className="ed-panel">
      <div className="ed-panel-heading">
        <div>
          <span className="ed-section-kicker">JOIN YOUR TEAM</span>
          <h2>Organization invitations</h2>
          <p>
            Review invitations sent to your account and respond to them.
          </p>
        </div>

        <span className="ed-count-pill ed-count-pending">
          <Mail size={15} />
          {pendingInvitations.length} pending
        </span>
      </div>

      <div className="ed-invitation-info">
        <span className="ed-invitation-info-icon">
          <ShieldCheck size={21} />
        </span>
        <div>
          <strong>Invitations are linked to your account</strong>
          <p>
            Check the organization and assigned position before accepting.
            Only accept invitations you recognize.
          </p>
        </div>
      </div>

      {invitations.length === 0 ? (
        <div className="ed-empty-state">
          <span className="ed-empty-icon">
            <Mail size={27} />
          </span>
          <h3>No invitations found</h3>
          <p>
            Invitations sent to your registered email address will appear
            here.
          </p>
          <button
            type="button"
            className="ed-button ed-button-secondary"
            onClick={() => loadDashboard(true)}
            disabled={refreshing}
          >
            <RefreshCw size={15} />
            Refresh invitations
          </button>
        </div>
      ) : (
        <div className="ed-invitation-list">
          {invitations.map((invitation, index) => {
            const id = getInvitationId(invitation) || index;
            const status = getInvitationStatus(invitation);
            const isPending = status === "pending";
            const busy = processingInvitation === id;

            const company =
              invitation?.companyName ||
              invitation?.organizationName ||
              invitation?.tenant?.name ||
              invitation?.name ||
              "Organization invitation";

            const role =
              invitation?.roleName ||
              invitation?.role_name ||
              "Member";

            return (
              <article className="ed-invitation-card" key={id}>
                <div className="ed-org-logo ed-invitation-logo">
                  {getInitials(company)}
                </div>

                <div className="ed-invitation-content">
                  <div className="ed-invitation-title-row">
                    <h3>{company}</h3>
                    <span className={`ed-invitation-status ${status}`}>
                      <span />
                      {status}
                    </span>
                  </div>

                  <div className="ed-invitation-meta">
                    <span>
                      <BriefcaseBusiness size={14} />
                      Assigned position: <strong>{role}</strong>
                    </span>
                    <span>
                      <CalendarDays size={14} />
                      Sent:{" "}
                      {formatDate(
                        invitation?.sentAt ||
                        invitation?.sent_at ||
                        invitation?.createdAt ||
                        invitation?.created_at
                      )}
                    </span>
                    <span>
                      <Clock3 size={14} />
                      Expires: {formatDate(invitation?.expiresAt)}
                    </span>
                  </div>

                  {invitation?.email && (
                    <div className="ed-invitation-email">
                      Invitation for {invitation.email}
                    </div>
                  )}
                </div>

                {isPending && (
                  <div className="ed-invitation-actions">
                    <button
                      type="button"
                      className="ed-button ed-button-primary"
                      disabled={Boolean(processingInvitation)}
                      onClick={() =>
                        handleInvitation(invitation, "accept")
                      }
                    >
                      {busy ? (
                        <>
                          <span className="ed-button-spinner" />
                          Processing
                        </>
                      ) : (
                        <>
                          <Check size={16} />
                          Accept
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      className="ed-button ed-button-danger"
                      disabled={Boolean(processingInvitation)}
                      onClick={() =>
                        handleInvitation(invitation, "reject")
                      }
                    >
                      <X size={16} />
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

  // --------------------------------------------------
  // NOTIFICATIONS
  // --------------------------------------------------

  const renderNotifications = () => (
    <section className="ed-panel">
      <div className="ed-panel-heading">
        <div>
          <span className="ed-section-kicker">UPDATES</span>
          <h2>Notifications</h2>
          <p>Stay up to date with your workspace activity.</p>
        </div>

        <span className="ed-count-pill">
          <Bell size={15} />
          {unreadNotifications} unread
        </span>
      </div>

      {notifications.length === 0 ? (
        <div className="ed-empty-state">
          <span className="ed-empty-icon">
            <Bell size={27} />
          </span>
          <h3>You're all caught up</h3>
          <p>New organization and account updates will appear here.</p>
        </div>
      ) : (
        <div className="ed-notification-list">
          {notifications.map((notification, index) => {
            const id = notification?._id || notification?.id || index;
            const isRead = Boolean(
              notification?.isRead || notification?.read
            );

            return (
              <article
                className={`ed-notification-card ${
                  isRead ? "read" : "unread"
                }`}
                key={id}
              >
                <span className="ed-notification-symbol">
                  <Bell size={18} />
                </span>

                <div className="ed-notification-content">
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
                      notification?.createdAt ||
                      notification?.created_at
                    )}
                  </small>
                </div>

                {!isRead && (
                  <button
                    type="button"
                    className="ed-mark-read"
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

  // --------------------------------------------------
  // ACCOUNT
  // --------------------------------------------------

  const renderAccount = () => (
    <div className="ed-account-grid">
      <section className="ed-panel ed-account-panel">
        <div className="ed-panel-heading">
          <div>
            <span className="ed-section-kicker">PERSONAL DETAILS</span>
            <h2>My account</h2>
            <p>Update your profile information.</p>
          </div>
          <span className="ed-account-heading-icon">
            <UserRound size={20} />
          </span>
        </div>

        <form className="ed-form" onSubmit={handleProfileSave}>
          <div className="ed-form-grid">
            <label className="ed-field">
              <span>First name</span>
              <input
                name="first_name"
                value={profileForm.first_name}
                onChange={handleProfileChange}
                placeholder="First name"
                required
              />
            </label>

            <label className="ed-field">
              <span>Last name</span>
              <input
                name="last_name"
                value={profileForm.last_name}
                onChange={handleProfileChange}
                placeholder="Last name"
              />
            </label>

            <label className="ed-field ed-field-full">
              <span>Username</span>
              <input
                name="username"
                value={profileForm.username}
                onChange={handleProfileChange}
                minLength={2}
                maxLength={50}
                placeholder="Username"
                required
              />
            </label>

            <label className="ed-field ed-field-full">
              <span>Email address</span>
              <input value={employeeEmail} disabled />
              <small>
                Your email address cannot be changed from this form.
              </small>
            </label>
          </div>

          <div className="ed-form-footer">
            <button
              type="submit"
              className="ed-button ed-button-primary"
              disabled={savingProfile}
            >
              <Save size={16} />
              {savingProfile ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </section>

      <section className="ed-panel ed-account-panel">
        <div className="ed-panel-heading">
          <div>
            <span className="ed-section-kicker">ACCOUNT SECURITY</span>
            <h2>Change password</h2>
            <p>Keep your account secure with a strong password.</p>
          </div>
          <span className="ed-account-heading-icon">
            <LockKeyhole size={20} />
          </span>
        </div>

        <form className="ed-form" onSubmit={handlePasswordSubmit}>
          <label className="ed-field">
            <span>Current password</span>
            <div className="ed-password-field">
              <input
                type={showCurrentPassword ? "text" : "password"}
                name="currentPassword"
                value={passwordForm.currentPassword}
                onChange={handlePasswordChange}
                autoComplete="current-password"
                placeholder="Enter current password"
                required
              />
              <button
                type="button"
                onClick={() =>
                  setShowCurrentPassword((value) => !value)
                }
                aria-label={
                  showCurrentPassword
                    ? "Hide current password"
                    : "Show current password"
                }
              >
                {showCurrentPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>
            </div>
          </label>

          <label className="ed-field">
            <span>New password</span>
            <div className="ed-password-field">
              <input
                type={showNewPassword ? "text" : "password"}
                name="newPassword"
                value={passwordForm.newPassword}
                onChange={handlePasswordChange}
                minLength={8}
                autoComplete="new-password"
                placeholder="Create a new password"
                required
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((value) => !value)}
                aria-label={
                  showNewPassword
                    ? "Hide new password"
                    : "Show new password"
                }
              >
                {showNewPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>
            </div>
            <small>Use at least 8 characters.</small>
          </label>

          <label className="ed-field">
            <span>Confirm new password</span>
            <input
              type="password"
              name="confirmPassword"
              value={passwordForm.confirmPassword}
              onChange={handlePasswordChange}
              minLength={8}
              autoComplete="new-password"
              placeholder="Confirm your new password"
              required
            />
          </label>

          <div className="ed-form-footer">
            <button
              type="submit"
              className="ed-button ed-button-primary"
              disabled={changingPassword}
            >
              <LockKeyhole size={16} />
              {changingPassword ? "Updating..." : "Update password"}
            </button>
          </div>
        </form>
      </section>

      <section className="ed-security-note">
        <ShieldCheck size={22} />
        <div>
          <strong>Your account is protected</strong>
          <p>
            Your profile and organization access are managed through
            authenticated TenantOS services.
          </p>
        </div>
      </section>
    </div>
  );

  // --------------------------------------------------
  // MAIN LAYOUT
  // --------------------------------------------------

  return (
    <div className="ed-app">
      {mobileMenuOpen && (
        <button
          type="button"
          className="ed-mobile-overlay"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <aside className={`ed-sidebar ${mobileMenuOpen ? "open" : ""}`}>
        <div className="ed-brand">
          <div className="ed-brand-mark">T</div>
          <div className="ed-brand-copy">
            <strong>TenantOS</strong>
            <span>EMPLOYEE PORTAL</span>
          </div>
          <button
            type="button"
            className="ed-mobile-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={19} />
          </button>
        </div>

        <div className="ed-sidebar-section-label">WORKSPACE</div>

        <nav className="ed-nav">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const badge =
              id === "invitations"
                ? pendingInvitations.length
                : id === "notifications"
                  ? unreadNotifications
                  : 0;

            return (
              <button
                type="button"
                key={id}
                className={`ed-nav-item ${
                  activeTab === id ? "active" : ""
                }`}
                onClick={() => showTab(id)}
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{label}</span>
                {badge > 0 && (
                  <span className="ed-nav-badge">{badge}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="ed-sidebar-bottom">
          <div className="ed-help-card">
            <span className="ed-help-icon">
              <CircleHelp size={19} />
            </span>
            <div>
              <strong>Need assistance?</strong>
              <p>Contact your organization administrator.</p>
            </div>
          </div>

          <div className="ed-sidebar-user">
            <div className="ed-avatar">{initials}</div>
            <div className="ed-sidebar-user-copy">
              <strong>{employeeName}</strong>
              <span>{employeeRole}</span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="ed-logout-icon"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      <main className="ed-main">
        <header className="ed-topbar">
          <div className="ed-topbar-left">
            <button
              type="button"
              className="ed-mobile-menu"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={21} />
            </button>

            <div className="ed-breadcrumb">
              <span>Workspace</span>
              <ChevronRight size={14} />
              <strong>{activeLabel}</strong>
            </div>
          </div>

          <div className="ed-topbar-right">
            <button
              type="button"
              className="ed-topbar-icon"
              onClick={() => showTab("notifications")}
              aria-label="View notifications"
            >
              <Bell size={19} />
              {unreadNotifications > 0 && (
                <span className="ed-topbar-dot" />
              )}
            </button>

            <div className="ed-topbar-divider" />

            <button
              type="button"
              className="ed-topbar-account"
              onClick={() => showTab("account")}
            >
              <div className="ed-topbar-user-copy">
                <strong>{employeeName}</strong>
                <span>{employeeRole}</span>
              </div>
              <div className="ed-avatar">{initials}</div>
            </button>
          </div>
        </header>

        <div className="ed-content">
          {renderMessages()}

          {activeTab === "dashboard" && renderDashboard()}
          {activeTab === "organizations" && renderOrganizations()}
          {activeTab === "invitations" && renderInvitations()}
          {activeTab === "notifications" && renderNotifications()}
          {activeTab === "account" && renderAccount()}

          <footer className="ed-footer">
            <span>© {new Date().getFullYear()} TenantOS</span>
            <span>
              <ShieldCheck size={14} />
              Secure employee workspace
            </span>
          </footer>
        </div>
      </main>
    </div>
  );
}
