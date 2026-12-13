
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./TenantAuth.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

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
    name: "",
    email: "",
    password: "",
    tenantSlug: "",
    invitationToken: "",
  });

  const isRegister = activeTab === "register";

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        name === "tenantSlug"
          ? value.toLowerCase().trim().replace(/\s+/g, "-")
          : value,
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

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.email.trim() || !form.password) {
      setError("Please enter your email and password.");
      return;
    }

    if (isRegister) {
      if (!form.name.trim() || !form.tenantSlug.trim()) {
        setError("Please complete all required fields.");
        return;
      }

      if (!form.invitationToken.trim()) {
        setError("An invitation token is required.");
        return;
      }

      if (form.password.length < 8) {
        setError("Password must contain at least 8 characters.");
        return;
      }
    }

    setLoading(true);

    try {
      const endpoint = isRegister
        ? "/auth/register"
        : "/auth/login";

      const payload = isRegister
        ? {
            name: form.name.trim(),
            email: form.email.trim().toLowerCase(),
            password: form.password,
            tenantSlug: form.tenantSlug,
            invitationToken: form.invitationToken.trim(),
          }
        : {
            email: form.email.trim().toLowerCase(),
            password: form.password,
            tenantSlug: form.tenantSlug.trim(),
          };

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.message ||
            result.error ||
            result.errors?.[0]?.message ||
            "Authentication failed. Please check your details."
        );
      }

      const responseData = result.data || result;
      const accessToken =
        responseData.accessToken || responseData.token;
      const user = responseData.user;

      if (!accessToken) {
        throw new Error(
          "The server did not return an access token. Check your login API response."
        );
      }

      localStorage.setItem("token", accessToken);
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("authToken", accessToken);

      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      }

      setSuccess(
        isRegister
          ? "Registration successful!"
          : "Login successful! Redirecting..."
      );

      if (onAuthSuccess) {
        onAuthSuccess(responseData);
      } else {
        navigate("/organization/dashboard", { replace: true });
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="tenant-auth-page">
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
                <p>Keep every organization and its data separate.</p>
              </div>
            </div>

            <div className="tenant-feature">
              <div className="tenant-feature-icon">02</div>
              <div>
                <h3>Secure Access Control</h3>
                <p>Manage permissions with role-based access.</p>
              </div>
            </div>

            <div className="tenant-feature">
              <div className="tenant-feature-icon">03</div>
              <div>
                <h3>Scalable Architecture</h3>
                <p>Grow your organization without complexity.</p>
              </div>
            </div>
          </div>

          <div className="tenant-brand-footer">
            <span>© 2026 TenantOS</span>
            <span>Built for modern organizations</span>
          </div>
        </div>
      </section>

      <section className="tenant-auth-section">
        <div className="tenant-auth-container">
          <div className="tenant-mobile-logo">
            <div className="tenant-logo-icon">T</div>
            <span>TenantOS</span>
          </div>

          <div className="tenant-auth-header">
            <span className="tenant-welcome-label">
              {isRegister ? "GET STARTED" : "WELCOME BACK"}
            </span>

            <h2>
              {isRegister
                ? "Create your account"
                : "Sign in to your account"}
            </h2>

            <p>
              {isRegister
                ? "Join your organization on TenantOS."
                : "Enter your details to access your workspace."}
            </p>
          </div>

          <div className="tenant-auth-tabs">
            <button
              type="button"
              className={!isRegister ? "active" : ""}
              onClick={() => switchTab("login")}
            >
              Sign In
            </button>

            <button
              type="button"
              className={isRegister ? "active" : ""}
              onClick={() => switchTab("register")}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="tenant-auth-form">
            {isRegister && (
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
                  required
                />
              </div>
            )}

            <div className="tenant-form-group">
              <label htmlFor="email">Email Address</label>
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

            <div className="tenant-form-group">
              <label htmlFor="tenantSlug">
                Organization Slug
                <span className="optional-label">
                  {isRegister ? "Required" : "Optional"}
                </span>
              </label>

              <input
                id="tenantSlug"
                name="tenantSlug"
                type="text"
                placeholder="your-organization"
                value={form.tenantSlug}
                onChange={handleChange}
                required={isRegister}
              />

              <small>
                Enter your organization's unique identifier.
              </small>
            </div>

            {isRegister && (
              <div className="tenant-form-group">
                <label htmlFor="invitationToken">
                  Invitation Token
                </label>
                <input
                  id="invitationToken"
                  name="invitationToken"
                  type="text"
                  placeholder="Enter your invitation token"
                  value={form.invitationToken}
                  onChange={handleChange}
                  required
                />
              </div>
            )}

            <div className="tenant-form-group">
              <label htmlFor="password">Password</label>

              <div className="tenant-password-wrapper">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete={
                    isRegister ? "new-password" : "current-password"
                  }
                  minLength={isRegister ? 8 : undefined}
                  required
                />

                <button
                  type="button"
                  className="tenant-password-toggle"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              {isRegister && (
                <small>Use at least 8 characters.</small>
              )}
            </div>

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

            {error && (
              <div className="tenant-message tenant-error" role="alert">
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
                ? "Please wait..."
                : isRegister
                  ? "Create Account"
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
            >
              {isRegister ? "Sign in" : "Create account"}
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
