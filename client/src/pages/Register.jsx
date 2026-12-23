import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Users, UserCheck, ArrowLeft } from "lucide-react";
import "./Register.css";

const ROLES = [
  {
    id: "admin",
    title: "Admin",
    description:
      "Register a new organization and manage your company workspace.",
    icon: ShieldCheck,
    route: "/register/admin",
  },
  {
    id: "manager",
    title: "Manager",
    description:
      "Coordinate teams and oversee department workflows.",
    icon: Users,
    route: "/register/manager",
  },
  {
    id: "employee",
    title: "Employee",
    description:
      "Access your organization workspace and collaborate with your team.",
    icon: UserCheck,
    route: "/register/employee",
  },
];

export default function Register() {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState("admin");

  const handleContinue = () => {
    const role = ROLES.find((item) => item.id === selectedRole);
    if (role) {
      navigate(role.route);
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

      {/* RIGHT ROLE SELECTION SECTION */}
      <section className="tenant-auth-section">
        <div className="tenant-auth-container">
          <div className="tenant-mobile-logo">
            <div className="tenant-logo-icon">T</div>
            <span>TenantOS</span>
          </div>

          <button
            type="button"
            className="tenant-back-link"
            onClick={() => navigate("/")}
          >
            <ArrowLeft size={16} />
            Back to Home
          </button>

          <div className="tenant-auth-header">
            <span className="tenant-welcome-label">
              GET STARTED
            </span>

            <h2>Choose your role</h2>

            <p>
              Select how you will be using TenantOS to continue
              registration.
            </p>
          </div>

          <div
            className="tenant-role-cards"
            role="radiogroup"
            aria-label="Select your role"
          >
            {ROLES.map((role) => {
              const Icon = role.icon;
              const isSelected = selectedRole === role.id;

              return (
                <button
                  key={role.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`tenant-role-card ${
                    isSelected ? "is-selected" : ""
                  }`}
                  onClick={() => setSelectedRole(role.id)}
                >
                  <div className="tenant-role-card-icon">
                    <Icon size={22} />
                  </div>
                  <div className="tenant-role-card-body">
                    <h3>{role.title}</h3>
                    <p>{role.description}</p>
                  </div>
                  <div className="tenant-role-card-check" aria-hidden="true">
                    <span />
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="tenant-submit-button"
            onClick={handleContinue}
          >
            Continue
            <span>→</span>
          </button>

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
