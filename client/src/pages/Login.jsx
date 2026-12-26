
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

/* =========================================================
   API REQUEST
========================================================= */

async function apiRequest(endpoint, payload) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "include",
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      `Cannot connect to TenantOS backend at ${API_BASE_URL}. Please check your backend server.`
    );
  }

  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.success === false) {
    throw new Error(
      result.message ||
        result.error ||
        result.errors?.[0]?.message ||
        `Login failed (${response.status})`
    );
  }

  return result.data ?? result;
}

/* =========================================================
   ROLE NORMALIZATION
========================================================= */

const normalizeRole = (role) =>
  String(role || "")
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, "_");

function getUserRoles(user) {
  const roles = [];

  if (user?.role) roles.push(user.role);
  if (user?.roleName) roles.push(user.roleName);
  if (user?.role_name) roles.push(user.role_name);
  if (user?.userRole) roles.push(user.userRole);
  if (user?.user_role) roles.push(user.user_role);

  if (Array.isArray(user?.roles)) {
    user.roles.forEach((role) => {
      if (typeof role === "string") {
        roles.push(role);
      } else if (role && typeof role === "object") {
        roles.push(
          role.name,
          role.role,
          role.slug,
          role.roleName
        );
      }
    });
  }

  return [
    ...new Set(
      roles
        .filter(Boolean)
        .map(normalizeRole)
    ),
  ];
}

/* =========================================================
   DASHBOARD ACCESS VALIDATION
========================================================= */

function getDashboard(roles, selectedType, backendRedirect) {
  const ownerRoles = [
    "organization_admin",
    "org_admin",
    "organization_owner",
    "owner",
    "admin",
  ];

  const employeeRoles = [
    "employee",
    "manager",
    "requester",
  ];

  const isOwner = roles.some((role) =>
    ownerRoles.includes(role)
  );

  const isEmployee = roles.some((role) =>
    employeeRoles.includes(role)
  );

  // Organization Owner login
  if (selectedType === "owner") {
    if (!isOwner) {
      throw new Error(
        "This account does not have Organization Owner access. Please select Employee or use an organization owner account."
      );
    }

    return "/organization/dashboard";
  }

  // Individual Employee login
  if (selectedType === "employee") {
    if (!isEmployee) {
      throw new Error(
        "This account does not have Employee access. Please use an individual employee account."
      );
    }

    return "/employee/dashboard";
  }

  // Fallback for supported backend redirects
  if (isOwner) return "/organization/dashboard";
  if (isEmployee) return "/employee/dashboard";

  if (
    typeof backendRedirect === "string" &&
    backendRedirect.startsWith("/") &&
    !backendRedirect.startsWith("//")
  ) {
    return backendRedirect;
  }

  throw new Error(
    `Unsupported account role: ${
      roles.join(", ") || "not provided"
    }. Please contact your administrator.`
  );
}

/* =========================================================
   LOGIN COMPONENT
========================================================= */

export default function Login({ onAuthSuccess }) {
  const navigate = useNavigate();

  const [accountType, setAccountType] = useState("owner");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  /* =======================================================
     INPUT HANDLING
  ======================================================= */

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  /* =======================================================
     ACCOUNT TYPE
  ======================================================= */

  const handleAccountChange = (type) => {
    if (loading) return;

    setAccountType(type);
    setError("");
  };

  /* =======================================================
     LOGIN SUBMISSION
  ======================================================= */

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const email = form.email.trim().toLowerCase();
      const password = form.password;

      if (!email || !password) {
        throw new Error(
          "Please enter your email address and password."
        );
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error(
          "Please enter a valid email address."
        );
      }

      /*
       * Both account types use the existing backend login.
       *
       * Employee login does not send a previously stored
       * tenant slug, preventing an old organization session
       * from affecting an individual login.
       */
      const payload = {
        email,
        password,
      };

      /*
       * Preserve the existing organization login behavior.
       */
      if (accountType === "owner") {
        let storedTenant = null;

        try {
          storedTenant = JSON.parse(
            localStorage.getItem("tenant") || "null"
          );
        } catch {
          storedTenant = null;
        }

        const tenantSlug =
          storedTenant?.slug ||
          storedTenant?.tenantSlug ||
          storedTenant?.tenant_slug;

        if (tenantSlug) {
          payload.tenantSlug = tenantSlug;
        }
      }

      /*
       * BACKEND AUTHENTICATION
       */
      const data = await apiRequest("/auth/login", payload);

      const token =
        data?.accessToken ||
        data?.access_token ||
        data?.token;

      const user = data?.user;
      const tenant = data?.tenant;

      if (!token) {
        throw new Error(
          "Backend did not return an authentication token."
        );
      }

      if (!user) {
        throw new Error(
          "Backend did not return user information."
        );
      }

      /*
       * CHECK ACTUAL BACKEND ROLE
       */
      const roles = getUserRoles(user);

      if (!roles.length) {
        throw new Error(
          "Your account role was not provided by the server. Please contact your administrator."
        );
      }

      /*
       * VALIDATE SELECTED ACCOUNT TYPE
       */
      const dashboard = getDashboard(
        roles,
        accountType,
        data?.redirectTo || data?.redirect_to
      );

      /*
       * CLEAR PREVIOUS AUTHENTICATION TOKENS
       */
      localStorage.removeItem("token");
      localStorage.removeItem("accessToken");
      localStorage.removeItem("authToken");

      /*
       * SAVE NEW AUTHENTICATION SESSION
       */
      localStorage.setItem("token", token);
      localStorage.setItem("accessToken", token);
      localStorage.setItem("authToken", token);

      localStorage.setItem(
        "user",
        JSON.stringify(user)
      );

      /*
       * Prevent an old organization tenant from remaining
       * active when an individual employee logs in.
       */
      if (accountType === "employee") {
        localStorage.removeItem("tenant");
      }

      if (tenant) {
        localStorage.setItem(
          "tenant",
          JSON.stringify(tenant)
        );
      }

      /*
       * UPDATE AUTHENTICATION CONTEXT
       */
      if (typeof onAuthSuccess === "function") {
        await onAuthSuccess({
          ...data,
          token,
          user,
          tenant,
        });
      }

      /*
       * NAVIGATE TO CORRECT DASHBOARD
       */
      navigate(dashboard, {
        replace: true,
        state: {
          authenticated: true,
          accountType,
          user,
          tenant,
        },
      });
    } catch (err) {
      setError(
        err.message ||
          "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  /* =======================================================
     UI
  ======================================================= */

  return (
    <main className="tenant-login-page">

      {/* LEFT BRAND SECTION */}

      <section className="login-brand-section">
        <div className="login-brand-content">

          <div className="login-logo">
            <div className="login-logo-icon">T</div>
            <span>TenantOS</span>
          </div>

          <div className="login-brand-heading">
            <span className="login-eyebrow">
              MULTI-TENANT SAAS PLATFORM
            </span>

            <h1>
              One platform.
              <br />
              <span>Every organization.</span>
            </h1>

            <p>
              Simplify organization management with a secure,
              scalable and intelligent multi-tenant workspace.
            </p>
          </div>

          <div className="login-feature-list">

            <div className="login-feature">
              <div className="login-feature-icon">01</div>

              <div>
                <h3>Independent Workspaces</h3>
                <p>
                  Keep every organization and its data separate.
                </p>
              </div>
            </div>

            <div className="login-feature">
              <div className="login-feature-icon">02</div>

              <div>
                <h3>Secure Access Control</h3>
                <p>
                  Manage permissions with role-based access.
                </p>
              </div>
            </div>

            <div className="login-feature">
              <div className="login-feature-icon">03</div>

              <div>
                <h3>Scalable Architecture</h3>
                <p>
                  Grow your organization without complexity.
                </p>
              </div>
            </div>

          </div>

          <div className="login-brand-footer">
            <span>© 2026 TenantOS</span>
            <span>Built for modern organizations</span>
          </div>

        </div>
      </section>

      {/* RIGHT LOGIN SECTION */}

      <section className="login-form-section">
        <div className="login-form-container">

          <div className="login-mobile-logo">
            <div className="login-logo-icon">T</div>
            <span>TenantOS</span>
          </div>

          <div className="login-header">
            <span className="login-welcome-label">
              WELCOME BACK
            </span>

            <h2>Sign in to TenantOS</h2>

            <p>
              Choose your account type to access your workspace.
            </p>
          </div>

          {/* ACCOUNT TYPE SELECTION */}

          <div className="login-account-label">
            Continue as
          </div>

          <div className="login-account-options">

            {/* ORGANIZATION OWNER */}

            <button
              type="button"
              className={`login-account-card ${
                accountType === "owner" ? "selected" : ""
              }`}
              onClick={() => handleAccountChange("owner")}
              disabled={loading}
              aria-pressed={accountType === "owner"}
            >
              <div className="login-account-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 21h18" />
                  <path d="M5 21V7l8-4v18" />
                  <path d="M19 21V11l-6-4" />
                  <path d="M9 9v.01M9 12v.01M9 15v.01" />
                  <path d="M16 13v.01M16 16v.01M16 19v.01" />
                </svg>
              </div>

              <div className="login-account-info">
                <strong>Organization Owner</strong>
                <span>Manage your organization</span>
              </div>

              <span className="login-account-radio">
                {accountType === "owner" && <span />}
              </span>
            </button>

            {/* INDIVIDUAL EMPLOYEE */}

            <button
              type="button"
              className={`login-account-card ${
                accountType === "employee" ? "selected" : ""
              }`}
              onClick={() => handleAccountChange("employee")}
              disabled={loading}
              aria-pressed={accountType === "employee"}
            >
              <div className="login-account-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                </svg>
              </div>

              <div className="login-account-info">
                <strong>Employee</strong>
                <span>Access your personal workspace</span>
              </div>

              <span className="login-account-radio">
                {accountType === "employee" && <span />}
              </span>
            </button>

          </div>

          {/* LOGIN FORM */}

          <form
            className="login-form"
            onSubmit={handleSubmit}
          >

            <div className="login-form-group">
              <label htmlFor="login-email">
                Email Address
              </label>

              <input
                id="login-email"
                name="email"
                type="email"
                placeholder="name@company.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
                disabled={loading}
              />
            </div>

            <div className="login-form-group">
              <label htmlFor="login-password">
                Password
              </label>

              <div className="login-password-wrapper">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                  disabled={loading}
                />

                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  disabled={loading}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* ERROR MESSAGE */}

            {error && (
              <div
                className="login-error-message"
                role="alert"
              >
                <span>!</span>
                {error}
              </div>
            )}

            {/* SUBMIT BUTTON */}

            <button
              type="submit"
              className="login-submit-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="login-spinner" />
                  Authenticating...
                </>
              ) : (
                <>
                  {accountType === "owner"
                    ? "Sign in as Organization Owner"
                    : "Sign in as Employee"}

                  <span>→</span>
                </>
              )}
            </button>

          </form>

          {/* REGISTER REDIRECT */}

          <div className="login-bottom">
            Don't have an organization yet?

            <button
              type="button"
              onClick={() => navigate("/register")}
              disabled={loading}
            >
              Register your company
            </button>
          </div>

          <div className="login-security-note">
            <span>♢</span>
            Secure organization access powered by TenantOS
          </div>

        </div>
      </section>

    </main>
  );
}
