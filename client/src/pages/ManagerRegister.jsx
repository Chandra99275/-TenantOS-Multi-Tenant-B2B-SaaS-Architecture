import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import "./Register.css";

export default function ManagerRegister() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    username: "",
    email: "",
    memberCount: "",
    password: "",
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    const username = form.username.trim();
    const email = form.email.trim().toLowerCase();
    const memberCount = Number(form.memberCount);
    const password = form.password;

    if (!username || !email || !form.memberCount || !password) {
      setError("Please complete all manager registration fields.");
      return;
    }

    if (
      !Number.isInteger(memberCount) ||
      memberCount < 1 ||
      memberCount > 100000
    ) {
      setError("Enter a valid number of team members.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setError(
      "Manager registration is not yet available. Backend support for Manager sign-up will be added in a future update."
    );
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

      {/* RIGHT REGISTRATION SECTION */}
      <section className="tenant-auth-section">
        <div className="tenant-auth-container">
          <div className="tenant-mobile-logo">
            <div className="tenant-logo-icon">T</div>
            <span>TenantOS</span>
          </div>

          <button
            type="button"
            className="tenant-back-link"
            onClick={() => navigate("/register")}
          >
            <ArrowLeft size={16} />
            Change Role
          </button>

          <div className="tenant-auth-header">
            <span className="tenant-welcome-label">
              MANAGER REGISTRATION
            </span>

            <h2>Register as Manager</h2>

            <p>
              Set up your manager account to coordinate teams on
              TenantOS.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="tenant-auth-form"
          >
            {/* USERNAME */}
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

            {/* EMAIL */}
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

            {/* NUMBER OF TEAM MEMBERS */}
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
                How many team members will you manage?
              </small>
            </div>

            {/* PASSWORD */}
            <div className="tenant-form-group">
              <label htmlFor="password">Set Password</label>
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
              <small>Use at least 8 characters.</small>
            </div>

            {error && (
              <div
                className="tenant-message tenant-error"
                role="alert"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="tenant-submit-button"
            >
              Register as Manager
              <span>→</span>
            </button>
          </form>

          <div className="tenant-auth-bottom">
            Already have an account?
            <button
              type="button"
              onClick={() => navigate("/login")}
            >
              Sign in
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
