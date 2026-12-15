
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./TenantAuth.css";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

const COMPANY_SIZES = [
  { value: "startup", label: "Startup (1–10 employees)" },
  { value: "small", label: "Small (11–50 employees)" },
  { value: "medium", label: "Medium (51–200 employees)" },
  { value: "large", label: "Large (201–1000 employees)" },
  { value: "enterprise", label: "Enterprise (1000+ employees)" },
];

const createSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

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
      `Cannot connect to TenantOS backend at ${API_BASE_URL}. Make sure your backend is running.`
    );
  }

  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.success === false) {
    throw new Error(
      result.message ||
        result.error ||
        result.errors?.[0]?.message ||
        `Request failed (${response.status})`
    );
  }

  return result.data ?? result;
}

export default function TenantAuth({ onAuthSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState(
    location.pathname === "/register" ? "register" : "login"
  );

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    username: "",
    email: "",
    companyName: "",
    password: "",
    companySize: "",
    memberCount: "",
  });

  const isRegister = activeTab === "register";

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setError("");
    setSuccess("");
    setShowPassword(false);

    navigate(tab === "register" ? "/register" : "/login", {
      replace: true,
    });
  };

  // ------------------------------------------------
  // SAVE AUTHENTICATED SESSION
  // ------------------------------------------------

  const saveSession = (data) => {
    const token =
      data?.accessToken ||
      data?.access_token ||
      data?.token;

    const user = data?.user;
    const tenant = data?.tenant;

    if (!token) {
      throw new Error(
        "Backend did not return an authentication token. Check your auth controller response."
      );
    }

    localStorage.removeItem("token");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    localStorage.removeItem("tenant");

    localStorage.setItem("token", token);
    localStorage.setItem("accessToken", token);
    localStorage.setItem("authToken", token);

    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    }

    if (tenant) {
      localStorage.setItem("tenant", JSON.stringify(tenant));
    }

    return {
      token,
      user,
      tenant,
    };
  };

  // ------------------------------------------------
  // COMPLETE AUTHENTICATION
  // ------------------------------------------------

  const completeAuthentication = async (
    data,
    justRegistered = false
  ) => {
    const session = saveSession(data);

    if (onAuthSuccess) {
      await onAuthSuccess({
        ...data,
        ...session,
      });
    }

    navigate("/organization/dashboard", {
      replace: true,
      state: {
        justRegistered,
        tenant: session.tenant,
      },
    });
  };

  // ------------------------------------------------
  // COMPANY REGISTRATION
  // Registration flow preserved
  // ------------------------------------------------

  const registerCompany = async () => {
    const username = form.username.trim();
    const email = form.email.trim().toLowerCase();
    const companyName = form.companyName.trim();
    const password = form.password;
    const companySize = form.companySize;
    const memberCount = Number(form.memberCount);

    if (
      !username ||
      !email ||
      !companyName ||
      !password ||
      !companySize ||
      !form.memberCount
    ) {
      throw new Error(
        "Please complete all company registration fields."
      );
    }

    if (password.length < 8) {
      throw new Error(
        "Password must contain at least 8 characters."
      );
    }

    if (
      !Number.isInteger(memberCount) ||
      memberCount < 1 ||
      memberCount > 100000
    ) {
      throw new Error(
        "Enter a valid number of team members."
      );
    }

    const tenantSlug = createSlug(companyName);

    if (!tenantSlug) {
      throw new Error("Please enter a valid company name.");
    }

    const payload = {
      username,
      name: username,
      email,
      password,
      companyName,
      tenantName: companyName,
      tenantSlug,
      companySize,
      memberCount,
    };

    const data = await apiRequest("/auth/register", payload);

    const token =
      data?.accessToken ||
      data?.access_token ||
      data?.token;

    if (!token) {
      throw new Error(
        "Company registration did not return an authentication token. Check your backend registration response."
      );
    }

    await completeAuthentication(data, true);
  };

  // ------------------------------------------------
  // LOGIN WITH EMAIL AND PASSWORD ONLY
  // ------------------------------------------------

  const loginCompany = async () => {
    const email = form.email.trim().toLowerCase();
    const password = form.password;

    if (!email || !password) {
      throw new Error(
        "Please enter your email address and password."
      );
    }

    const payload = {
      email,
      password,
    };

    // Backend identifies the user's tenant.
    const data = await apiRequest("/auth/login", payload);

    await completeAuthentication(data, false);
  };

  // ------------------------------------------------
  // FORM SUBMISSION
  // ------------------------------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (isRegister) {
        await registerCompany();
      } else {
        await loginCompany();
      }
    } catch (err) {
      setError(
        err.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // ------------------------------------------------
  // UI
  // ------------------------------------------------

  return (
    <main className="tenant-auth-page">

      {/* LEFT BRAND SECTION */}

      <section className="tenant-brand-section">
        <div className="tenant-brand-content">

          <div className="tenant-logo">
            <div className="tenant-logo-icon">T</div>
            <span>TenantOS</span>
          </div>

          <div className="tenant-brand-heading">
            <span className="tenant-eyebrow">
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

          <div className="tenant-feature-list">

            <div className="tenant-feature">
              <div className="tenant-feature-icon">01</div>
              <div>
                <h3>Independent Workspaces</h3>
                <p>
                  Keep every organization and its data separate.
                </p>
              </div>
            </div>

            <div className="tenant-feature">
              <div className="tenant-feature-icon">02</div>
              <div>
                <h3>Secure Access Control</h3>
                <p>
                  Manage permissions with role-based access.
                </p>
              </div>
            </div>

            <div className="tenant-feature">
              <div className="tenant-feature-icon">03</div>
              <div>
                <h3>Scalable Architecture</h3>
                <p>
                  Grow your organization without complexity.
                </p>
              </div>
            </div>

          </div>

          <div className="tenant-brand-footer">
            <span>© 2026 TenantOS</span>
            <span>Built for modern organizations</span>
          </div>

        </div>
      </section>

      {/* RIGHT AUTHENTICATION SECTION */}

      <section className="tenant-auth-section">
        <div className="tenant-auth-container">

          <div className="tenant-mobile-logo">
            <div className="tenant-logo-icon">T</div>
            <span>TenantOS</span>
          </div>

          <div className="tenant-auth-header">
            <span className="tenant-welcome-label">
              {isRegister
                ? "COMPANY REGISTRATION"
                : "WELCOME BACK"}
            </span>

            <h2>
              {isRegister
                ? "Register your company"
                : "Sign in to your account"}
            </h2>

            <p>
              {isRegister
                ? "Create your organization's private workspace on TenantOS."
                : "Enter your email and password to access your organization."}
            </p>
          </div>

          {/* AUTH TABS */}

          <div className="tenant-auth-tabs">
            <button
              type="button"
              className={!isRegister ? "active" : ""}
              onClick={() => switchTab("login")}
              disabled={loading}
            >
              Sign In
            </button>

            <button
              type="button"
              className={isRegister ? "active" : ""}
              onClick={() => switchTab("register")}
              disabled={loading}
            >
              Register Company
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="tenant-auth-form"
          >

            {/* REGISTRATION FIELDS - UNCHANGED */}

            {isRegister && (
              <>
                <div className="tenant-form-group">
                  <label htmlFor="username">
                    Username
                  </label>

                  <input
                    id="username"
                    name="username"
                    type="text"
                    placeholder="Enter your username"
                    value={form.username}
                    onChange={handleChange}
                    autoComplete="username"
                    maxLength={80}
                    required
                  />
                </div>

                <div className="tenant-form-group">
                  <label htmlFor="companyName">
                    Company Name
                  </label>

                  <input
                    id="companyName"
                    name="companyName"
                    type="text"
                    placeholder="Enter your company name"
                    value={form.companyName}
                    onChange={handleChange}
                    autoComplete="organization"
                    maxLength={150}
                    required
                  />

                  {form.companyName.trim() && (
                    <small>
                      Workspace ID: {createSlug(form.companyName)}
                    </small>
                  )}
                </div>
              </>
            )}

            {/* EMAIL */}

            <div className="tenant-form-group">
              <label htmlFor="email">
                Email Address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="name@company.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            {/* COMPANY SIZE - REGISTRATION ONLY */}

            {isRegister && (
              <div className="tenant-form-group">
                <label htmlFor="companySize">
                  Company Size
                </label>

                <select
                  id="companySize"
                  name="companySize"
                  value={form.companySize}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Select company size
                  </option>

                  {COMPANY_SIZES.map((size) => (
                    <option
                      key={size.value}
                      value={size.value}
                    >
                      {size.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* MEMBER COUNT - REGISTRATION ONLY */}

            {isRegister && (
              <div className="tenant-form-group">
                <label htmlFor="memberCount">
                  Number of Team Members
                </label>

                <input
                  id="memberCount"
                  name="memberCount"
                  type="number"
                  min="1"
                  max="100000"
                  placeholder="Example: 25"
                  value={form.memberCount}
                  onChange={handleChange}
                  required
                />

                <small>
                  How many members will use your company workspace?
                </small>
              </div>
            )}

            {/* PASSWORD */}

            <div className="tenant-form-group">
              <label htmlFor="password">
                {isRegister ? "Set Password" : "Password"}
              </label>

              <div className="tenant-password-wrapper">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder={
                    isRegister
                      ? "Create a secure password"
                      : "Enter your password"
                  }
                  value={form.password}
                  onChange={handleChange}
                  autoComplete={
                    isRegister
                      ? "new-password"
                      : "current-password"
                  }
                  minLength={isRegister ? 8 : undefined}
                  required
                />

                <button
                  type="button"
                  className="tenant-password-toggle"
                  onClick={() =>
                    setShowPassword((value) => !value)
                  }
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              {isRegister && (
                <small>
                  Use at least 8 characters.
                </small>
              )}
            </div>

            {/* LOGIN OPTIONS */}

            {!isRegister && (
              <div className="tenant-form-options">
                <label className="tenant-remember">
                  <input type="checkbox" />
                  <span>Remember me</span>
                </label>

                <span className="tenant-forgot">
                  Forgot password?
                </span>
              </div>
            )}

            {/* ERROR */}

            {error && (
              <div
                className="tenant-message tenant-error"
                role="alert"
              >
                {error}
              </div>
            )}

            {/* SUCCESS */}

            {success && (
              <div
                className="tenant-message tenant-success"
                role="status"
              >
                {success}
              </div>
            )}

            {/* SUBMIT */}

            <button
              type="submit"
              className="tenant-submit-button"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isRegister
                  ? "Register Company"
                  : "Sign In"}

              {!loading && <span>→</span>}
            </button>

          </form>

          <div className="tenant-auth-bottom">
            {isRegister
              ? "Already have an account?"
              : "New to TenantOS?"}

            <button
              type="button"
              onClick={() =>
                switchTab(isRegister ? "login" : "register")
              }
              disabled={loading}
            >
              {isRegister ? "Sign in" : "Register company"}
            </button>
          </div>

          <div className="tenant-security-note">
            <span>♢</span>
            Secure organization access powered by TenantOS
          </div>

        </div>
      </section>
    </main>
  );
}
