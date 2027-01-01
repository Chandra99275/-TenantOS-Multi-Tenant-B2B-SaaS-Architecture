
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  EyeOff,
  UserRound,
  Mail,
  LockKeyhole,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Building2,
  BriefcaseBusiness,
} from "lucide-react";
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

  const validateForm = () => {
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();

    if (!name || !email || !form.password || !form.confirmPassword) {
      return "Please complete all fields.";
    }

    if (name.length < 2) {
      return "Full name must contain at least 2 characters.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return "Please enter a valid email address.";
    }

    if (form.password.length < 8) {
      return "Password must contain at least 8 characters.";
    }

    if (!/(?=.*[A-Za-z])(?=.*\d)/.test(form.password)) {
      return "Password must contain at least one letter and one number.";
    }

    if (form.password !== form.confirmPassword) {
      return "Passwords do not match.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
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
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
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
            : response.status === 400
              ? "Please check your registration details."
              : "Registration failed. Please try again.");

        throw new Error(message);
      }

      const data = result.data || result;

      const accessToken =
        data.accessToken ||
        data.token ||
        data.access_token ||
        result.accessToken ||
        result.token;

      const user = data.user || result.user;

      if (!accessToken || !user) {
        throw new Error(
          "Registration response is incomplete. Check your backend response."
        );
      }

      // Individual registration must receive an employee/requester role.
      const role = String(
        user.role || user.roleName || user.role_name || ""
      ).toLowerCase();

      if (role && !["employee", "requester"].includes(role)) {
        throw new Error(
          "Unexpected account role received. Please contact support."
        );
      }

      // Store authentication information.
      localStorage.setItem("token", accessToken);
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("authToken", accessToken);
      localStorage.setItem("user", JSON.stringify(user));

      if (data.tenant) {
        localStorage.setItem("tenant", JSON.stringify(data.tenant));
      }

      if (data.refreshToken) {
        localStorage.setItem("refreshToken", data.refreshToken);
      }

      setSuccess("Your account has been created successfully!");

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
      <div className="individual-background-shape shape-one" />
      <div className="individual-background-shape shape-two" />

      <section className="individual-register-shell">

        {/* LEFT BRAND PANEL */}

        <aside className="individual-register-brand">

          <Link to="/" className="individual-brand-logo">
            <span className="individual-brand-icon">T</span>
            <span>TenantOS</span>
          </Link>

          <div className="individual-brand-content">

            <span className="individual-eyebrow">
              PERSONAL WORKSPACE
            </span>

            <h1>
              Work smarter.
              <br />
              <span>Grow together.</span>
            </h1>

            <p>
              Create your personal TenantOS account and bring
              your everyday work, tasks and productivity into
              one organized workspace.
            </p>

            <div className="individual-benefits">

              <div className="individual-benefit">
                <div className="benefit-icon">
                  <UserRound size={19} />
                </div>

                <div>
                  <strong>Personal workspace</strong>
                  <small>
                    Manage your individual work profile.
                  </small>
                </div>
              </div>

              <div className="individual-benefit">
                <div className="benefit-icon">
                  <BriefcaseBusiness size={19} />
                </div>

                <div>
                  <strong>Manage your work</strong>
                  <small>
                    Access tasks and employee activities.
                  </small>
                </div>
              </div>

              <div className="individual-benefit">
                <div className="benefit-icon">
                  <ShieldCheck size={19} />
                </div>

                <div>
                  <strong>Secure account access</strong>
                  <small>
                    Protected authentication and account access.
                  </small>
                </div>
              </div>

            </div>
          </div>

          <div className="individual-brand-footer">
            <span>© {new Date().getFullYear()} TenantOS</span>
            <span>Built for productive teams and individuals.</span>
          </div>

        </aside>

        {/* RIGHT REGISTRATION PANEL */}

        <section className="individual-register-panel">

          <div className="individual-mobile-logo">
            <Link to="/" className="individual-brand-logo">
              <span className="individual-brand-icon">T</span>
              <span>TenantOS</span>
            </Link>
          </div>

          <div className="individual-form-heading">

            <span className="individual-form-eyebrow">
              CREATE PERSONAL ACCOUNT
            </span>

            <h2>Create your account</h2>

            <p>
              Enter your information to get started with TenantOS.
            </p>

          </div>

          <form
            className="individual-register-form"
            onSubmit={handleSubmit}
            noValidate
          >

            {/* FULL NAME */}

            <div className="individual-field">

              <label htmlFor="individual-name">
                Full name
              </label>

              <div className="individual-input-wrap">
                <UserRound size={18} />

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

            </div>

            {/* EMAIL */}

            <div className="individual-field">

              <label htmlFor="individual-email">
                Email address
              </label>

              <div className="individual-input-wrap">
                <Mail size={18} />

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

            </div>

            {/* PASSWORD */}

            <div className="individual-field">

              <label htmlFor="individual-password">
                Password
              </label>

              <div className="individual-input-wrap">
                <LockKeyhole size={18} />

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
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>

              </div>

              <small className="individual-field-hint">
                Minimum 8 characters, including a letter and number.
              </small>

            </div>

            {/* CONFIRM PASSWORD */}

            <div className="individual-field">

              <label htmlFor="individual-confirm-password">
                Confirm password
              </label>

              <div className="individual-input-wrap">
                <LockKeyhole size={18} />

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
                    showConfirmPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>

              </div>

            </div>

            {/* ERROR MESSAGE */}

            {error && (
              <div
                className="individual-message individual-error"
                role="alert"
              >
                <AlertCircle size={19} />
                <span>{error}</span>
              </div>
            )}

            {/* SUCCESS MESSAGE */}

            {success && (
              <div
                className="individual-message individual-success"
                role="status"
              >
                <CheckCircle2 size={19} />
                <span>{success}</span>
              </div>
            )}

            {/* SUBMIT */}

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
                  <ArrowRight size={19} />
                </>
              )}
            </button>

          </form>

          {/* LOGIN */}

          <div className="individual-login-link">
            Already have an account?
            <Link to="/login"> Sign in</Link>
          </div>

          <div className="individual-divider">
            <span>OR</span>
          </div>

          {/* ORGANIZATION REGISTRATION */}

          <div className="individual-org-link">

            <div className="individual-org-icon">
              <Building2 size={21} />
            </div>

            <div className="individual-org-content">
              <strong>Register your organization</strong>

              <p>
                Create a dedicated workspace for your company
                and manage your entire team.
              </p>

              <Link to="/register">
                Register organization
                <ArrowRight size={16} />
              </Link>
            </div>

          </div>

          <p className="individual-terms">
            By creating an account, you agree to the TenantOS
            terms and privacy policy.
          </p>

        </section>

      </section>
    </main>
  );
}
