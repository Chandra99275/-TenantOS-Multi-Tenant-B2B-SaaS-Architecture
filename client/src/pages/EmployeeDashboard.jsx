
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./EmployeeDashboard.css";

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

const TASKS_ENDPOINT = `${API_BASE}/workflows/tasks/pending`;

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
}

function getToken() {
  return (
    localStorage.getItem("accessToken") ||
    localStorage.getItem("token") ||
    localStorage.getItem("authToken") ||
    ""
  );
}

function getTaskArray(response) {
  const candidates = [
    response?.data,
    response?.tasks,
    response?.data?.tasks,
    response?.records,
    response?.items,
    response?.data?.records,
    response?.data?.items,
  ];

  return candidates.find(Array.isArray) || [];
}

function getTaskId(task) {
  return (
    task?.id ||
    task?.task_id ||
    task?.taskId ||
    task?._id ||
    ""
  );
}

function getRequestNumber(task) {
  return (
    task?.request_number ||
    task?.requestNumber ||
    task?.purchase_request_number ||
    task?.purchaseRequestNumber ||
    task?.reference_number ||
    task?.referenceNumber ||
    task?.resource_id ||
    task?.resourceId ||
    "Request"
  );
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

function getTaskStage(task) {
  return (
    task?.active_node ||
    task?.activeNode ||
    task?.node_name ||
    task?.nodeName ||
    task?.stage ||
    task?.workflow_stage ||
    task?.workflowStage ||
    "Pending"
  );
}

function getTaskDate(task) {
  return (
    task?.created_at ||
    task?.createdAt ||
    task?.assigned_at ||
    task?.assignedAt ||
    task?.updated_at ||
    task?.updatedAt ||
    null
  );
}

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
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

function getTaskAmount(task) {
  return (
    task?.total_amount ??
    task?.totalAmount ??
    task?.amount ??
    task?.estimated_amount ??
    task?.estimatedAmount ??
    task?.grand_total ??
    task?.grandTotal ??
    null
  );
}

function getTaskStatus(task) {
  return (
    task?.status ||
    task?.task_status ||
    task?.taskStatus ||
    "PENDING"
  );
}

function getInitials(name) {
  if (!name) return "E";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function getErrorMessage(error) {
  return error?.message || "Unable to load dashboard data.";
}

export default function EmployeeDashboard() {
  const navigate = useNavigate();

  const [user] = useState(getStoredUser);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [lastUpdated, setLastUpdated] = useState(null);

  const employeeName =
    user?.name ||
    user?.username ||
    user?.fullName ||
    user?.full_name ||
    user?.email?.split("@")[0] ||
    "Employee";

  const employeeEmail = user?.email || "Email unavailable";

  const employeeRole =
    user?.role ||
    user?.roleName ||
    user?.role_name ||
    "Employee";

  const employeeInitials = getInitials(employeeName);

  const loadTasks = useCallback(async (isRefresh = false) => {
    const token = getToken();

    if (!token) {
      setError("Your session has expired. Please sign in again.");
      setLoading(false);
      setRefreshing(false);
      return;
    }

    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await fetch(
        `${TASKS_ENDPOINT}?limit=100&offset=0`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json().catch(() => ({}));

      if (response.status === 401) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      if (!response.ok) {
        throw new Error(
          result?.message ||
            result?.error ||
            `Unable to load workflow tasks (${response.status}).`
        );
      }

      const taskList = getTaskArray(result);

      setTasks(taskList);
      setLastUpdated(new Date());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const filteredTasks = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return tasks.filter((task) => {
      const status = String(getTaskStatus(task)).toLowerCase();

      const matchesFilter =
        filter === "all" ||
        (filter === "pending" && status.includes("pending")) ||
        (filter === "completed" &&
          (status.includes("completed") ||
            status.includes("approved") ||
            status.includes("rejected")));

      const searchableText = [
        getRequestNumber(task),
        getTaskTitle(task),
        getTaskStage(task),
        getTaskStatus(task),
        task?.requester_name,
        task?.requesterName,
        task?.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        matchesFilter &&
        (!normalizedSearch || searchableText.includes(normalizedSearch))
      );
    });
  }, [tasks, search, filter]);

  const pendingCount = tasks.filter((task) =>
    String(getTaskStatus(task)).toLowerCase().includes("pending")
  ).length;

  const completedCount = tasks.filter((task) => {
    const status = String(getTaskStatus(task)).toLowerCase();

    return (
      status.includes("completed") ||
      status.includes("approved") ||
      status.includes("rejected")
    );
  }).length;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    localStorage.removeItem("tenant");

    sessionStorage.clear();
    navigate("/login", { replace: true });
  };

  const handleRefresh = () => {
    loadTasks(true);
  };

  return (
    <div className="employee-dashboard">
      <aside className="employee-sidebar">
        <div className="employee-brand">
          <div className="employee-brand-icon">T</div>
          <div>
            <h2>TenantOS</h2>
            <span>Workspace</span>
          </div>
        </div>

        <div className="employee-sidebar-label">WORKSPACE</div>

        <nav className="employee-navigation">
          <button
            type="button"
            className="employee-nav-item active"
          >
            <span className="employee-nav-icon">▦</span>
            Dashboard
          </button>

          <button
            type="button"
            className="employee-nav-item"
            onClick={() => loadTasks(true)}
          >
            <span className="employee-nav-icon">↻</span>
            Refresh tasks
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
            <strong>Dashboard</strong>
          </div>

          <div className="employee-topbar-profile">
            <div className="employee-profile-text">
              <strong>{employeeName}</strong>
              <span>{employeeRole}</span>
            </div>

            <div className="employee-avatar">
              {employeeInitials}
            </div>
          </div>
        </header>

        <section className="employee-content">
          <div className="employee-welcome-row">
            <div>
              <div className="employee-eyebrow">EMPLOYEE WORKSPACE</div>
              <h1>Welcome back, {employeeName.split(" ")[0]}</h1>
              <p>
                View your available workflow tasks and stay updated on your
                workspace.
              </p>
            </div>

            <button
              type="button"
              className="employee-refresh-button"
              onClick={handleRefresh}
              disabled={loading || refreshing}
            >
              <span className={refreshing ? "employee-spinning" : ""}>
                ↻
              </span>
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          <section className="employee-profile-strip">
            <div className="employee-profile-strip-avatar">
              {employeeInitials}
            </div>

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
              <div className="employee-stat-top">
                <span className="employee-stat-label">Total tasks</span>
                <span className="employee-stat-icon blue">▦</span>
              </div>
              <strong className="employee-stat-number">
                {loading ? "—" : tasks.length}
              </strong>
              <span className="employee-stat-description">
                Tasks returned by the workflow service
              </span>
            </article>

            <article className="employee-stat-card">
              <div className="employee-stat-top">
                <span className="employee-stat-label">Pending tasks</span>
                <span className="employee-stat-icon orange">◷</span>
              </div>
              <strong className="employee-stat-number">
                {loading ? "—" : pendingCount}
              </strong>
              <span className="employee-stat-description">
                Currently marked as pending
              </span>
            </article>

            <article className="employee-stat-card">
              <div className="employee-stat-top">
                <span className="employee-stat-label">Completed tasks</span>
                <span className="employee-stat-icon green">✓</span>
              </div>
              <strong className="employee-stat-number">
                {loading ? "—" : completedCount}
              </strong>
              <span className="employee-stat-description">
                Approved, rejected or completed
              </span>
            </article>
          </section>

          <section className="employee-tasks-section">
            <div className="employee-section-heading">
              <div>
                <h2>Workflow tasks</h2>
                <p>
                  Tasks returned by your authenticated workflow endpoint.
                </p>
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
                <button
                  type="button"
                  className={filter === "all" ? "selected" : ""}
                  onClick={() => setFilter("all")}
                >
                  All
                </button>
                <button
                  type="button"
                  className={filter === "pending" ? "selected" : ""}
                  onClick={() => setFilter("pending")}
                >
                  Pending
                </button>
                <button
                  type="button"
                  className={filter === "completed" ? "selected" : ""}
                  onClick={() => setFilter("completed")}
                >
                  Completed
                </button>
              </div>
            </div>

            {error && (
              <div className="employee-error">
                <div>
                  <strong>Unable to load workflow tasks</strong>
                  <p>{error}</p>
                </div>

                <button type="button" onClick={handleRefresh}>
                  Try again
                </button>
              </div>
            )}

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
                        <span className="employee-loader" />
                        Loading workflow tasks...
                      </td>
                    </tr>
                  ) : filteredTasks.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="employee-table-message">
                        <div className="employee-empty-state">
                          <div className="employee-empty-icon">▤</div>
                          <strong>
                            {error
                              ? "Tasks are unavailable"
                              : search || filter !== "all"
                                ? "No matching tasks found"
                                : "No workflow tasks found"}
                          </strong>
                          <p>
                            {error
                              ? "Check your connection and try refreshing."
                              : search || filter !== "all"
                                ? "Try changing your search or filter."
                                : "There are currently no tasks returned by the workflow service."}
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredTasks.map((task, index) => {
                      const taskId = getTaskId(task);
                      const status = getTaskStatus(task);
                      const normalizedStatus = String(status).toLowerCase();

                      let statusClass = "pending";

                      if (
                        normalizedStatus.includes("approved") ||
                        normalizedStatus.includes("completed")
                      ) {
                        statusClass = "completed";
                      } else if (normalizedStatus.includes("rejected")) {
                        statusClass = "rejected";
                      }

                      return (
                        <tr key={taskId || `task-${index}`}>
                          <td>
                            <div className="employee-request-cell">
                              <div className="employee-request-icon">
                                PR
                              </div>
                              <div>
                                <strong>{getTaskTitle(task)}</strong>
                                <span>{getRequestNumber(task)}</span>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className="employee-stage-text">
                              {String(getTaskStage(task)).replaceAll(
                                "_",
                                " "
                              )}
                            </span>
                          </td>

                          <td className="employee-amount-cell">
                            {formatCurrency(
                              getTaskAmount(task),
                              task?.currency || "INR"
                            )}
                          </td>

                          <td className="employee-date-cell">
                            {formatDate(getTaskDate(task))}
                          </td>

                          <td>
                            <span
                              className={`employee-task-status ${statusClass}`}
                            >
                              <span />
                              {String(status).replaceAll("_", " ")}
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
              <span>
                Showing {loading ? 0 : filteredTasks.length} of{" "}
                {loading ? 0 : tasks.length} tasks
              </span>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading || refreshing}
              >
                Refresh list ↻
              </button>
            </div>
          </section>

          <footer className="employee-footer">
            <span>TenantOS Workspace</span>
            <span>Employee Portal</span>
          </footer>
        </section>
      </main>
    </div>
  );
}
