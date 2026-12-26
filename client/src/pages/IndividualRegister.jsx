
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./IndividualRegister.css";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

const REGISTER_ENDPOINT = `${API_BASE_URL}/auth/register/individual`;

export default function IndividualRegister() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const password = form.password;

    if (!name || !email || !password || !form.confirmPassword) {
      setError("Please complete all fields.");
      return;
    }

    if (name.length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(REGISTER_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message =
          result.message ||
          result.error ||
          result.errors?.[0]?.message ||
          (response.status === 409
            ? "This email is already registered. Please sign in."
            : "Registration failed. Please try again.");

        throw new Error(message);
      }

      // Supports both { data: { token, user } } and { token, user }.
      const data = result.data || result;

      const accessToken =
        data.accessToken ||
        data.token ||
        data.access_token ||
        result.accessToken ||
        result.token;

      const user = data.user || result.user;

      if (!accessToken) {
        throw new Error(
          "Registration completed, but the server did not return an authentication token. Check your backend response."
        );
      }

      if (!user) {
        throw new Error(
          "Registration completed, but user information was not returned. Check your backend response."
        );
      }

      // The backend must assign the employee role.
      if (
        user.role &&
        !["employee", "requester"].includes(
          String(user.role).toLowerCase()
        )
      ) {
        throw new Error(
          "Your account was created with an unexpected role. Please contact support."
        );
      }

      // Store authentication information consistently.
      localStorage.setItem("token", accessToken);
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("authToken", accessToken);
      localStorage.setItem("user", JSON.stringify(user));

      if (data.tenant) {
        localStorage.setItem("tenant", JSON.stringify(data.tenant));
      }

      setSuccess("Account created successfully!");

      // Redirect to the employee dashboard.
      navigate("/employee/dashboard", {
        replace: true,
        state: {
          registrationSuccess: true,
        },
      });
    } catch (err) {
      console.error("Individual registration error:", err);

      setError(
        err.message || "Unable to create your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="individual-register-page">
      <div className="individual-register-glow glow-one" />
      <div className="individual-register-glow glow-two" />

      <section className="individual-register-shell">
        {/* LEFT BRAND SECTION */}
        <div className="individual-register-brand">
          <Link to="/" className="individual-brand-logo">
            <span className="individual-brand-icon">T</span>
            <span>TenantOS</span>
          </Link>

          <div className="individual-brand-content">
            <span className="individual-eyebrow">
              YOUR PERSONAL WORKSPACE
            </span>

            <h1>
              Your work.
              <br />
              <span>Your space.</span>
            </h1>

            <p>
              Create your personal TenantOS account and manage
              your everyday work from one simple workspace.
            </p>

            <div className="individual-benefits">
              <div className="individual-benefit">
                <span className="benefit-check">✓</span>
                <div>
                  <strong>Simple account setup</strong>
                  <small>No organization registration required.</small>
                </div>
              </div>

              <div className="individual-benefit">
                <span className="benefit-check">✓</span>
                <div>
                  <strong>Your own workspace</strong>
                  <small>Access your personal employee dashboard.</small>
                </div>
              </div>

              <div className="individual-benefit">
                <span className="benefit-check">✓</span>
                <div>
                  <strong>Secure access</strong>
                  <small>Your account is protected by authentication.</small>
                </div>
              </div>
            </div>
          </div>

          <div className="individual-brand-footer">
            © {new Date().getFullYear()} TenantOS
            <span>Built for productive teams and individuals.</span>
          </div>
        </div>

        {/* RIGHT REGISTRATION FORM */}
        <div className="individual-register-panel">
          <div className="individual-mobile-logo">
            <Link to="/" className="individual-brand-logo">
              <span className="individual-brand-icon">T</span>
              <span>TenantOS</span>
            </Link>
          </div>

          <div className="individual-form-heading">
            <span className="individual-form-eyebrow">
              INDIVIDUAL ACCOUNT
            </span>

            <h2>Create your account</h2>

            <p>
              Enter your details to get started with TenantOS.
            </p>
          </div>

          <form
            className="individual-register-form"
            onSubmit={handleSubmit}
          >
            <div className="individual-field">
              <label htmlFor="individual-name">Full name</label>

              <input
                id="individual-name"
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
                minLength={2}
                maxLength={100}
                required
                disabled={loading}
              />
            </div>

            <div className="individual-field">
              <label htmlFor="individual-email">Email address</label>

              <input
                id="individual-email"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
                disabled={loading}
              />
            </div>

            <div className="individual-field">
              <label htmlFor="individual-password">Password</label>

              <div className="individual-password-wrap">
                <input
                  id="individual-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  minLength={8}
                  required
                  disabled={loading}
                />

                <button
                  type="button"
                  className="individual-password-toggle"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              <small className="individual-field-hint">
                Use at least 8 characters.
              </small>
            </div>

            <div className="individual-field">
              <label htmlFor="individual-confirm-password">
                Confirm password
              </label>

              <div className="individual-password-wrap">
                <input
                  id="individual-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                  disabled={loading}
                />

                <button
                  type="button"
                  className="individual-password-toggle"
                  onClick={() =>
                    setShowConfirmPassword((value) => !value)
                  }
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && (
              <div
                className="individual-message individual-error"
                role="alert"
              >
                <span>!</span>
                {error}
              </div>
            )}

            {success && (
              <div
                className="individual-message individual-success"
                role="status"
              >
                <span>✓</span>
                {success}
              </div>
            )}

            <button
              type="submit"
              className="individual-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="individual-spinner" />
                  Creating account...
                </>
              ) : (
                <>
                  Create personal account
                  <span>→</span>
                </>
              )}
            </button>
          </form>

          <div className="individual-login-link">
            Already have an account?
            <Link to="/login"> Sign in</Link>
          </div>

          <div className="individual-divider">
            <span>OR</span>
          </div>

          <div className="individual-org-link">
            <div>
              <strong>Creating an organization?</strong>
              <p>Set up a dedicated workspace for your company.</p>
            </div>

            <Link to="/register">
              Register organization →
            </Link>
          </div>

          <p className="individual-terms">
            By creating an account, you agree to the TenantOS
            terms and privacy policy.
          </p>
        </div>
      </section>
    </main>
  );
}
