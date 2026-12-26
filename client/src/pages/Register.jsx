
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Register.css";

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

export default function Register({ onAuthSuccess }) {
  const navigate = useNavigate();

  const [accountType, setAccountType] = useState("organization");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    username: "",
    name: "",
    email: "",
    companyName: "",
    password: "",
    confirmPassword: "",
    companySize: "",
    memberCount: "",
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const changeAccountType = (type) => {
    setAccountType(type);
    setError("");
    setSuccess("");
    setShowPassword(false);
  };

  const saveSession = (data) => {
    const token =
      data?.accessToken ||
      data?.access_token ||
      data?.token;

    const user = data?.user;
    const tenant = data?.tenant;

    if (!token) {
      throw new Error(
        "Backend did not return an authentication token. Check your registration API response."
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

    return { token, user, tenant };
  };

  const registerOrganization = async () => {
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
      throw new Error("Please complete all organization registration fields.");
    }

    if (password.length < 8) {
      throw new Error("Password must contain at least 8 characters.");
    }

    if (
      !Number.isInteger(memberCount) ||
      memberCount < 1 ||
      memberCount > 100000
    ) {
      throw new Error("Enter a valid number of team members.");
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

    return apiRequest("/auth/register", payload);
  };

  const registerIndividual = async () => {
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const password = form.password;
    const confirmPassword = form.confirmPassword;

    if (!name || !email || !password || !confirmPassword) {
      throw new Error("Please complete all personal registration fields.");
    }

    if (password.length < 8) {
      throw new Error("Password must contain at least 8 characters.");
    }

    if (password !== confirmPassword) {
      throw new Error("Passwords do not match.");
    }

    // This endpoint must be implemented by your backend.
    return apiRequest("/auth/register/individual", {
      name,
      username: name,
      email,
      password,
      accountType: "individual",
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const data =
        accountType === "organization"
          ? await registerOrganization()
          : await registerIndividual();

      const session = saveSession(data);

      if (onAuthSuccess) {
        await onAuthSuccess({
          ...data,
          ...session,
        });
      }

      setSuccess(
        accountType === "organization"
          ? "Organization registered successfully!"
          : "Your account has been created successfully!"
      );

      navigate(
        accountType === "organization"
          ? "/organization/dashboard"
          : "/employee/dashboard",
        {
          replace: true,
          state: {
            justRegistered: true,
            tenant: session.tenant,
          },
        }
      );
    } catch (err) {
      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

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
              YOUR WORKSPACE. YOUR CONTROL.
            </span>

            <h1>
              Work smarter.
              <br />
              <span>Grow without limits.</span>
            </h1>

            <p>
              One intelligent platform for individuals and
              organizations to collaborate, manage work, and
              stay connected.
            </p>
          </div>

          <div className="tenant-feature-list">
            <div className="tenant-feature">
              <div className="tenant-feature-icon">01</div>
              <div>
                <h3>One Connected Workspace</h3>
                <p>
                  Bring your work, people, and productivity together.
                </p>
              </div>
            </div>

            <div className="tenant-feature">
              <div className="tenant-feature-icon">02</div>
              <div>
                <h3>Secure by Design</h3>
                <p>
                  Keep your account protected with controlled access.
                </p>
              </div>
            </div>

            <div className="tenant-feature">
              <div className="tenant-feature-icon">03</div>
              <div>
                <h3>Built to Scale</h3>
                <p>
                  Start individually or build a workspace for your team.
                </p>
              </div>
            </div>
          </div>

          <div className="tenant-brand-footer">
            <span>© 2026 TenantOS</span>
            <span>Built for modern work</span>
          </div>
        </div>
      </section>

      {/* RIGHT REGISTRATION SECTION */}
      <section className="tenant-auth-section">
        <div className="tenant-auth-container">
          <div className="tenant-mobile-logo">
            <div className="tenant-logo-icon">T</div>
            <span>TenantOS</span>
          </div>

          <div className="tenant-auth-header">
            <span className="tenant-welcome-label">
              CREATE YOUR ACCOUNT
            </span>

            <h2>Get started with TenantOS</h2>

            <p>
              Choose how you want to use your workspace.
            </p>
          </div>

          {/* ACCOUNT TYPE SELECTOR */}
          <div className="tenant-account-selector">
            <button
              type="button"
              className={`tenant-account-option ${
                accountType === "organization" ? "active" : ""
              }`}
              onClick={() => changeAccountType("organization")}
              disabled={loading}
              aria-pressed={accountType === "organization"}
            >
              <span className="tenant-option-icon">▦</span>
              <span className="tenant-option-copy">
                <strong>Organization</strong>
                <small>For companies and teams</small>
              </span>
              <span className="tenant-option-check">
                {accountType === "organization" ? "✓" : ""}
              </span>
            </button>

            <button
              type="button"
              className={`tenant-account-option ${
                accountType === "individual" ? "active" : ""
              }`}
              onClick={() => changeAccountType("individual")}
              disabled={loading}
              aria-pressed={accountType === "individual"}
            >
              <span className="tenant-option-icon">◉</span>
              <span className="tenant-option-copy">
                <strong>Individual</strong>
                <small>For personal accounts</small>
              </span>
              <span className="tenant-option-check">
                {accountType === "individual" ? "✓" : ""}
              </span>
            </button>
          </div>

          <div className="tenant-form-intro">
            <div>
              <h3>
                {accountType === "organization"
                  ? "Register your organization"
                  : "Create your personal account"}
              </h3>
              <p>
                {accountType === "organization"
                  ? "Set up a dedicated workspace for your team."
                  : "Create an account and access your personal workspace."}
              </p>
            </div>
            <span className="tenant-form-step">01 / 01</span>
          </div>

          <form onSubmit={handleSubmit} className="tenant-auth-form">
            {accountType === "organization" ? (
              <>
                <div className="tenant-form-grid">
                  <div className="tenant-form-group">
                    <label htmlFor="username">Username</label>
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
                    <label htmlFor="companyName">Company Name</label>
                    <input
                      id="companyName"
                      name="companyName"
                      type="text"
                      placeholder="Enter company name"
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
                </div>

                <div className="tenant-form-group">
                  <label htmlFor="email">Work Email Address</label>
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

                <div className="tenant-form-grid">
                  <div className="tenant-form-group">
                    <label htmlFor="companySize">Company Size</label>
                    <select
                      id="companySize"
                      name="companySize"
                      value={form.companySize}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select company size</option>
                      {COMPANY_SIZES.map((size) => (
                        <option key={size.value} value={size.value}>
                          {size.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="tenant-form-group">
                    <label htmlFor="memberCount">Team Members</label>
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
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="tenant-form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={handleChange}
                    autoComplete="name"
                    maxLength={100}
                    required
                  />
                </div>

                <div className="tenant-form-group">
                  <label htmlFor="email">Email Address</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                  />
                </div>
              </>
            )}

            <div className="tenant-form-group">
              <label htmlFor="password">Password</label>
              <div className="tenant-password-wrapper">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a secure password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  className="tenant-password-toggle"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <small>Use at least 8 characters.</small>
            </div>

            {accountType === "individual" && (
              <div className="tenant-form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>
            )}

            {error && (
              <div className="tenant-message tenant-error" role="alert">
                <span>!</span>
                {error}
              </div>
            )}

            {success && (
              <div className="tenant-message tenant-success" role="status">
                {success}
              </div>
            )}

            <button
              type="submit"
              className="tenant-submit-button"
              disabled={loading}
            >
              {loading
                ? "Creating your account..."
                : accountType === "organization"
                ? "Create Organization"
                : "Create Individual Account"}
              {!loading && <span>→</span>}
            </button>

            <p className="tenant-terms">
              By continuing, you agree to the TenantOS terms and privacy policy.
            </p>
          </form>

          <div className="tenant-auth-bottom">
            Already have an account?
            <button
              type="button"
              onClick={() => navigate("/login")}
              disabled={loading}
            >
              Sign in
            </button>
          </div>

          <div className="tenant-security-note">
            <span>♢</span>
            Secure access powered by TenantOS
          </div>
        </div>
      </section>
    </main>
  );
}
