import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ShieldCheck,
  Building2,
  Users,
  Layers3,
  LockKeyhole,
  Database,
  Cloud,
  CheckCircle2,
  Menu,
  Globe,
  Settings,
  BarChart3,
  Workflow,
} from "lucide-react";

import "./LandingPage.css";

const LandingPage = () => {
  const features = [
    {
      icon: <Building2 />,
      title: "Multi-Tenant Architecture",
      description:
        "Manage multiple organizations independently with secure tenant-level data isolation.",
    },
    {
      icon: <ShieldCheck />,
      title: "Role-Based Access Control",
      description:
        "Control access with flexible permissions and organization-level user roles.",
    },
    {
      icon: <Users />,
      title: "User Management",
      description:
        "Manage employees, teams, and organization members from one central platform.",
    },
    {
      icon: <Database />,
      title: "Secure Data Management",
      description:
        "Keep organization data protected with structured database isolation and security.",
    },
    {
      icon: <Workflow />,
      title: "Workflow Automation",
      description:
        "Simplify business operations with organized processes and approval workflows.",
    },
    {
      icon: <BarChart3 />,
      title: "Business Analytics",
      description:
        "Understand business activity through centralized dashboards and reports.",
    },
  ];

  return (
    <div className="tenantos-landing">

      {/* NAVBAR */}
      <header className="landing-navbar">
        <div className="landing-container navbar-content">

          <Link to="/" className="brand-logo">
            <div className="brand-icon">
              <Layers3 size={23} />
            </div>

            <span>
              Tenant<span>OS</span>
            </span>
          </Link>

          <nav className="nav-links">
            <a href="#home">Home</a>
            <a href="#features">Features</a>
            <a href="#about">About</a>
            <a href="#architecture">Architecture</a>
          </nav>

          <div className="navbar-actions">
            <Link to="/login" className="login-link">
              Login
            </Link>

            <Link to="/register" className="nav-button">
              Get Started <ArrowRight size={16} />
            </Link>
          </div>

          <button className="mobile-menu" aria-label="Open navigation">
            <Menu size={25} />
          </button>

        </div>
      </header>

      {/* HERO SECTION */}
      <section className="hero-section" id="home">
        <div className="landing-container hero-grid">

          <div className="hero-content">

            <div className="hero-label">
              <span className="status-dot"></span>
              MULTI-TENANT SAAS PLATFORM
            </div>

            <h1>
              One Platform.
              <br />
              Every Business.
              <br />
              <span>One Secure Space.</span>
            </h1>

            <p className="hero-description">
              A unified multi-tenant SaaS platform designed to help
              businesses manage organizations, users, permissions,
              and operations securely from one place.
            </p>

            <div className="hero-buttons">
              <Link to="/register" className="primary-button">
                Get Started <ArrowRight size={18} />
              </Link>

              <a href="#about" className="secondary-button">
                Explore Platform
              </a>
            </div>

            <div className="hero-trust">
              <div>
                <CheckCircle2 size={17} />
                Secure Architecture
              </div>

              <div>
                <CheckCircle2 size={17} />
                Scalable Platform
              </div>
            </div>

          </div>

          {/* DASHBOARD PREVIEW */}
          <div className="hero-visual">

            <div className="dashboard-window">

              <div className="dashboard-topbar">
                <div className="dashboard-brand">
                  <div className="mini-brand-icon">
                    <Layers3 size={15} />
                  </div>
                  TenantOS
                </div>

                <div className="dashboard-profile">
                  <span></span>
                  Admin
                </div>
              </div>

              <div className="dashboard-body">

                <div className="dashboard-sidebar">
                  <div className="sidebar-item active">
                    <BarChart3 size={16} />
                    Overview
                  </div>

                  <div className="sidebar-item">
                    <Building2 size={16} />
                    Organizations
                  </div>

                  <div className="sidebar-item">
                    <Users size={16} />
                    Users
                  </div>

                  <div className="sidebar-item">
                    <ShieldCheck size={16} />
                    Security
                  </div>

                  <div className="sidebar-item">
                    <Settings size={16} />
                    Settings
                  </div>
                </div>

                <div className="dashboard-main">

                  <div className="dashboard-heading">
                    <div>
                      <h3>Dashboard Overview</h3>
                      <p>Welcome back, Administrator</p>
                    </div>

                    <span className="dashboard-date">
                      Today
                    </span>
                  </div>

                  <div className="dashboard-stats">

                    <div className="stat-card">
                      <div className="stat-icon blue">
                        <Building2 size={18} />
                      </div>
                      <p>Organizations</p>
                      <h3>24</h3>
                      <small>Active tenants</small>
                    </div>

                    <div className="stat-card">
                      <div className="stat-icon cyan">
                        <Users size={18} />
                      </div>
                      <p>Total Users</p>
                      <h3>1,280</h3>
                      <small>Registered users</small>
                    </div>

                    <div className="stat-card">
                      <div className="stat-icon purple">
                        <ShieldCheck size={18} />
                      </div>
                      <p>Security</p>
                      <h3>100%</h3>
                      <small>Access protected</small>
                    </div>

                  </div>

                  <div className="dashboard-lower">

                    <div className="chart-card">
                      <h4>Organization Activity</h4>
                      <p>Platform usage overview</p>

                      <div className="chart-bars">
                        {[42, 65, 50, 80, 60, 95, 70, 88].map(
                          (height, index) => (
                            <div
                              className="chart-bar"
                              key={index}
                              style={{ height: `${height}%` }}
                            ></div>
                          )
                        )}
                      </div>

                      <div className="chart-labels">
                        <span>Mon</span>
                        <span>Tue</span>
                        <span>Wed</span>
                        <span>Thu</span>
                        <span>Fri</span>
                        <span>Sat</span>
                        <span>Sun</span>
                      </div>
                    </div>

                    <div className="activity-card">
                      <h4>Platform Status</h4>

                      <div className="activity-status">
                        <span className="activity-dot"></span>
                        All systems operational
                      </div>

                      <div className="activity-line">
                        <span>Database</span>
                        <strong>Healthy</strong>
                      </div>

                      <div className="activity-line">
                        <span>Authentication</span>
                        <strong>Active</strong>
                      </div>

                      <div className="activity-line">
                        <span>API Services</span>
                        <strong>Running</strong>
                      </div>
                    </div>

                  </div>

                </div>
              </div>
            </div>

            <div className="floating-security">
              <div className="floating-icon">
                <LockKeyhole size={20} />
              </div>

              <div>
                <strong>Secure by Design</strong>
                <span>Tenant-level isolation</span>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="features-section" id="features">
        <div className="landing-container">

          <div className="section-heading">
            <span className="section-label">PLATFORM FEATURES</span>

            <h2>
              Everything Your Business Needs
              <span> in One Platform</span>
            </h2>

            <p>
              Powerful tools and infrastructure to simplify
              organization management and business operations.
            </p>
          </div>

          <div className="features-grid">
            {features.map((feature, index) => (
              <div className="feature-card" key={index}>

                <div className="feature-icon">
                  {feature.icon}
                </div>

                <h3>{feature.title}</h3>

                <p>{feature.description}</p>

                <a href="#architecture">
                  Learn more <ArrowRight size={15} />
                </a>

              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="about-section" id="about">
        <div className="landing-container about-grid">

          <div className="about-visual">

            <div className="about-main-card">
              <div className="about-card-heading">
                <div className="about-icon">
                  <Building2 size={22} />
                </div>

                <div>
                  <h3>Organization Management</h3>
                  <p>Centralized administration</p>
                </div>
              </div>

              <div className="organization-row">
                <div className="org-avatar">A</div>
                <div>
                  <strong>Organization A</strong>
                  <span>Independent workspace</span>
                </div>
                <CheckCircle2 size={19} />
              </div>

              <div className="organization-row">
                <div className="org-avatar cyan-bg">B</div>
                <div>
                  <strong>Organization B</strong>
                  <span>Independent workspace</span>
                </div>
                <CheckCircle2 size={19} />
              </div>

              <div className="organization-row">
                <div className="org-avatar purple-bg">C</div>
                <div>
                  <strong>Organization C</strong>
                  <span>Independent workspace</span>
                </div>
                <CheckCircle2 size={19} />
              </div>

            </div>

            <div className="about-floating-card">
              <ShieldCheck size={23} />
              <div>
                <strong>Data Isolation</strong>
                <span>Tenant-level security</span>
              </div>
            </div>

          </div>

          <div className="about-content">
            <span className="section-label">ABOUT TENANTOS</span>

            <h2>
              Built for Businesses.
              <br />
              Designed for <span>Growth.</span>
            </h2>

            <p>
              TenantOS is a multi-tenant B2B SaaS architecture
              designed to provide businesses with a centralized
              environment for managing organizations, users,
              and access permissions.
            </p>

            <p>
              Each organization operates within its own isolated
              environment while sharing a scalable application
              infrastructure.
            </p>

            <div className="about-points">
              <div>
                <CheckCircle2 />
                Independent tenant environments
              </div>

              <div>
                <CheckCircle2 />
                Centralized platform administration
              </div>

              <div>
                <CheckCircle2 />
                Secure authentication and authorization
              </div>

              <div>
                <CheckCircle2 />
                Scalable business infrastructure
              </div>
            </div>

            <Link to="/register" className="primary-button">
              Explore TenantOS <ArrowRight size={17} />
            </Link>
          </div>

        </div>
      </section>

      {/* ARCHITECTURE SECTION */}
      <section className="architecture-section" id="architecture">
        <div className="landing-container">

          <div className="section-heading">
            <span className="section-label">SYSTEM ARCHITECTURE</span>

            <h2>
              One Infrastructure.
              <span> Multiple Organizations.</span>
            </h2>

            <p>
              A structured architecture that supports independent
              organizations through a shared application platform.
            </p>
          </div>

          <div className="architecture-card">

            <div className="architecture-platform">
              <div className="architecture-icon">
                <Cloud size={25} />
              </div>

              <div>
                <h3>TenantOS Platform</h3>
                <p>Centralized application infrastructure</p>
              </div>
            </div>

            <div className="architecture-connector"></div>

            <div className="architecture-services">
              <div>
                <ShieldCheck />
                <span>Authentication</span>
              </div>

              <div>
                <Users />
                <span>User Management</span>
              </div>

              <div>
                <LockKeyhole />
                <span>Access Control</span>
              </div>
            </div>

            <div className="architecture-connector"></div>

            <div className="tenant-grid">

              <div className="tenant-box">
                <div className="tenant-box-icon">
                  <Building2 />
                </div>
                <h4>Tenant A</h4>
                <p>Organization Workspace</p>
                <span>Isolated Data</span>
              </div>

              <div className="tenant-box">
                <div className="tenant-box-icon">
                  <Building2 />
                </div>
                <h4>Tenant B</h4>
                <p>Organization Workspace</p>
                <span>Isolated Data</span>
              </div>

              <div className="tenant-box">
                <div className="tenant-box-icon">
                  <Building2 />
                </div>
                <h4>Tenant C</h4>
                <p>Organization Workspace</p>
                <span>Isolated Data</span>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* CTA SECTION */}
      <section className="cta-section">
        <div className="landing-container cta-content">

          <div>
            <span>GET STARTED WITH TENANTOS</span>

            <h2>
              Manage Every Organization.
              <br />
              From One Secure Platform.
            </h2>

            <p>
              Build a more organized and scalable business
              environment with TenantOS.
            </p>
          </div>

          <Link to="/register" className="cta-button">
            Get Started <ArrowRight size={18} />
          </Link>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div className="landing-container">

          <div className="footer-main">

            <div className="footer-brand">
              <Link to="/" className="brand-logo">
                <div className="brand-icon">
                  <Layers3 size={22} />
                </div>

                <span>
                  Tenant<span>OS</span>
                </span>
              </Link>

              <p>
                A unified multi-tenant platform for
                secure and scalable business management.
              </p>
            </div>

            <div className="footer-links">
              <h4>Platform</h4>
              <a href="#features">Features</a>
              <a href="#about">About Us</a>
              <a href="#architecture">Architecture</a>
            </div>

            <div className="footer-links">
              <h4>Account</h4>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </div>

            <div className="footer-links">
              <h4>Technology</h4>
              <span>React</span>
              <span>Node.js</span>
              <span>PostgreSQL</span>
            </div>

          </div>

          <div className="footer-bottom">
            <p>© {new Date().getFullYear()} TenantOS. All rights reserved.</p>

            <span>
              Built for secure, scalable business management.
            </span>
          </div>

        </div>
      </footer>

    </div>
  );
};

export default LandingPage;