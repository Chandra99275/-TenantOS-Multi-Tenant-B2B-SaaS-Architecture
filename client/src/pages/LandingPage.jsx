
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ShieldCheck,
  Building2,
  Users,
  Database,
  Globe,
  LockKeyhole,
  CheckCircle2,
  Menu,
  X
} from "lucide-react";
import "./LandingPage.css";

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  const features = [
    {
      icon: Building2,
      title: "Multi-Tenant Management",
      description:
        "Manage multiple organizations from one centralized platform with separate workspaces."
    },
    {
      icon: ShieldCheck,
      title: "Enterprise Security",
      description:
        "Protect organization data with tenant-aware authentication and access controls."
    },
    {
      icon: Users,
      title: "User & Role Management",
      description:
        "Create users, assign roles and manage permissions across organizations."
    },
    {
      icon: Database,
      title: "Database Isolation",
      description:
        "Keep tenant information separated through a tenant-aware data architecture."
    },
    {
      icon: Globe,
      title: "Custom Domains",
      description:
        "Give each organization a branded experience with its own domain."
    },
    {
      icon: LockKeyhole,
      title: "Access Control",
      description:
        "Control who can access resources with flexible role-based permissions."
    }
  ];

  return (
    <div className="tenantos-page">

      {/* HERO AND NAVBAR */}
      <section className="hero-section" id="home">

        <header className="navbar">
          <a href="#home" className="brand">
            <div className="brand-icon">T</div>
            <span>TenantOS</span>
          </a>

          <nav className={menuOpen ? "nav-links show" : "nav-links"}>
            <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
            <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
            <a href="#architecture" onClick={() => setMenuOpen(false)}>Architecture</a>
            <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          </nav>

          {/* AUTHENTICATION NAVIGATION */}
          <div className="nav-actions">
            <Link to="/login" className="sign-in">
              Sign In
            </Link>

            <Link to="/register" className="get-started">
              Get Started
            </Link>
          </div>

          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </header>

        <div className="hero-container">

          {/* LEFT CONTENT */}
          <div className="hero-text">
            <div className="welcome-label">
              WELCOME TO TENANTOS
            </div>

            <h1>
              One Platform.
              <br />
              Every Business.
              <br />
              <span>One Secure Space.</span>
            </h1>

            <p className="hero-description">
              A smarter way to manage multiple organizations.
              TenantOS brings secure multi-tenancy, user management,
              flexible permissions and enterprise administration
              together in one platform.
            </p>

            <div className="hero-buttons">
              <Link to="/register" className="hero-primary-button">
                Get Started <ArrowRight size={18} />
              </Link>

              <a href="#features" className="hero-secondary-button">
                Explore Platform
              </a>
            </div>

            <div className="hero-trust">
              <div>
                <CheckCircle2 size={16} />
                Secure by design
              </div>
              <div>
                <CheckCircle2 size={16} />
                Built for scale
              </div>
            </div>
          </div>

          {/* RIGHT DASHBOARD PREVIEW */}
          <div className="hero-dashboard">

            <div className="dashboard-window">

              <div className="dashboard-topbar">
                <div className="window-dots">
                  <span />
                  <span />
                  <span />
                </div>

                <strong>TenantOS Platform</strong>

                <div className="live-status">
                  <span />
                  Live overview
                </div>
              </div>

              <div className="dashboard-content">

                <div className="dashboard-heading">
                  <div>
                    <span>PLATFORM OVERVIEW</span>
                    <h2>Economic Dashboard</h2>
                  </div>

                  <button>This month⌄</button>
                </div>

                <div className="dashboard-stats">
                  <div>
                    <span>Organizations</span>
                    <strong>128</strong>
                    <small>Tenant workspaces</small>
                  </div>

                  <div>
                    <span>Total users</span>
                    <strong>2,480</strong>
                    <small>Across organizations</small>
                  </div>
                </div>

                <div className="chart-legend">
                  <span><i className="blue" /> Active tenants</span>
                  <span><i className="orange" /> New users</span>
                  <span><i className="cyan" /> Usage</span>
                </div>

                <div className="chart-area">
                  {[
                    ["48%", "14%", "7%"],
                    ["62%", "16%", "8%"],
                    ["54%", "15%", "8%"],
                    ["68%", "18%", "9%"],
                    ["68%", "18%", "9%"],
                    ["68%", "18%", "9%"],
                    ["68%", "18%", "9%"]
                  ].map((bar, index) => (
                    <div className="chart-column" key={index}>
                      <div className="bar-stack">
                        <div
                          className="bar-cyan"
                          style={{ height: bar[2] }}
                        />
                        <div
                          className="bar-orange"
                          style={{ height: bar[1] }}
                        />
                        <div
                          className="bar-blue"
                          style={{ height: bar[0] }}
                        />
                      </div>

                      <span>
                        {["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL"][index]}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="dashboard-bottom">
                  <div>
                    <ShieldCheck size={18} />
                    <span>Secure Tenant Access</span>
                  </div>
                  <strong>Protected</strong>
                </div>

              </div>
            </div>

            <div className="security-float">
              <div className="security-float-icon">
                <ShieldCheck size={22} />
              </div>
              <div>
                <strong>Enterprise Security</strong>
                <span>Tenant data protection</span>
              </div>
            </div>

          </div>
        </div>

        <div className="hero-bottom">
          <span>BUILT FOR MODERN ENTERPRISES</span>
          <div />
          <span>SECURE</span>
          <div />
          <span>SCALABLE</span>
          <div />
          <span>FLEXIBLE</span>
        </div>
      </section>

      {/* FEATURES */}
      <section className="features-section" id="features">
        <div className="section-heading">
          <span className="section-tag">PLATFORM FEATURES</span>
          <h2>Everything your organization needs.</h2>
          <p>
            One unified platform to manage organizations, users,
            permissions and enterprise resources.
          </p>
        </div>

        <div className="features-grid">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <article className="feature-card" key={index}>
                <div className="feature-icon">
                  <Icon size={25} />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* ABOUT */}
      <section className="about-section" id="about">
        <div className="about-container">
          <div className="about-text">
            <span className="section-tag">ABOUT TENANTOS</span>
            <h2>One platform. Multiple organizations. Complete control.</h2>

            <p>
              TenantOS is designed to simplify enterprise SaaS
              administration. It provides a centralized platform for
              managing organizations while keeping their users,
              permissions and data logically separated.
            </p>

            <a href="#architecture" className="about-link">
              Explore our architecture <ArrowRight size={17} />
            </a>
          </div>

          <div className="about-card">
            <div className="about-card-icon">
              <ShieldCheck size={32} />
            </div>
            <h3>Security at every layer</h3>
            <p>
              Tenant-aware access management and isolated organization
              environments form the foundation of the platform.
            </p>
            <div className="about-card-footer">
              <CheckCircle2 size={17} />
              <span>Designed for enterprise use</span>
            </div>
          </div>
        </div>
      </section>

      {/* ARCHITECTURE */}
      <section className="architecture-section" id="architecture">
        <div className="section-heading">
          <span className="section-tag">OUR ARCHITECTURE</span>
          <h2>One platform. Independent tenant environments.</h2>
          <p>
            A centralized management layer connects to separate
            organization environments.
          </p>
        </div>

        <div className="architecture-diagram">
          <div className="architecture-main">
            <LockKeyhole size={23} />
            <div>
              <strong>TenantOS Platform</strong>
              <span>Centralized management layer</span>
            </div>
          </div>

          <div className="architecture-lines">
            <span />
            <span />
            <span />
          </div>

          <div className="architecture-tenants">
            {["Organization A", "Organization B", "Organization C"].map(
              (name) => (
                <div className="architecture-tenant" key={name}>
                  <Building2 size={24} />
                  <strong>{name}</strong>
                  <span>Tenant workspace</span>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="contact-section" id="contact">
        <div>
          <span>START WITH TENANTOS</span>
          <h2>Build your enterprise platform with confidence.</h2>
          <p>
            Bring organization management and secure access control
            into one platform.
          </p>
        </div>

        <Link to="/register">
          Get Started <ArrowRight size={18} />
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <a href="#home" className="brand">
          <div className="brand-icon">T</div>
          <span>TenantOS</span>
        </a>

        <p>
          © {new Date().getFullYear()} TenantOS. All rights reserved.
        </p>

        <a href="#home">Back to top ↑</a>
      </footer>

    </div>
  );
}
