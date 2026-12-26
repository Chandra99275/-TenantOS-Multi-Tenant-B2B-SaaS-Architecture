
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, ShieldCheck, Building2, Users, Database,
  Globe, LockKeyhole, CheckCircle2, Menu, X,
  Layers3, Activity, Zap, ChevronRight
} from "lucide-react";
import "./LandingPage.css";

const features = [
  {
    icon: Building2,
    title: "Multi-Tenant Management",
    description: "Manage multiple organizations through one centralized platform with independent workspaces."
  },
  {
    icon: ShieldCheck,
    title: "Enterprise Security",
    description: "Protect organizational information with tenant-aware authentication and secure access controls."
  },
  {
    icon: Users,
    title: "User & Role Management",
    description: "Invite team members, assign roles and manage permissions across your organization."
  },
  {
    icon: Database,
    title: "Database Isolation",
    description: "Maintain logical separation of tenant information through a tenant-aware data architecture."
  },
  {
    icon: Globe,
    title: "Custom Domains",
    description: "Create a branded experience for every organization with domain-ready infrastructure."
  },
  {
    icon: LockKeyhole,
    title: "Access Control",
    description: "Control access to platform resources through flexible role-based permissions."
  }
];

const metrics = [
  { value: "128+", label: "Organizations" },
  { value: "2,480+", label: "Platform users" },
  { value: "99.9%", label: "Target availability" },
  { value: "24/7", label: "Platform access" }
];

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="tenantos-page">

      {/* NAVIGATION */}
      <section className="hero-section" id="home">
        <header className="navbar">
          <a href="#home" className="brand">
            <div className="brand-icon">
              <Layers3 size={23} />
            </div>
            <span>Tenant<span className="brand-highlight">OS</span></span>
          </a>

          <nav className={`nav-links ${menuOpen ? "show" : ""}`}>
            {["Home", "Features", "About", "Architecture", "Contact"].map(
              (item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  onClick={() => setMenuOpen(false)}
                >
                  {item}
                </a>
              )
            )}
          </nav>

          <div className="nav-actions">
            <Link to="/login" className="sign-in">
              Sign In
            </Link>

            <Link to="/register-organization" className="get-started">
  Create Organization <ArrowRight size={16} />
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

        {/* HERO */}
        <div className="hero-container">
          <div className="hero-text">
            <div className="welcome-label">
              <span className="welcome-dot" />
              THE NEXT GENERATION OF SAAS MANAGEMENT
            </div>

            <h1>
              One Platform.
              <br />
              Every Business.
              <br />
              <span>Infinite Possibilities.</span>
            </h1>

            <p className="hero-description">
              A powerful multi-tenant SaaS management platform.
              Bring organizations, teams, permissions and enterprise
              administration together in one secure environment.
            </p>

            <div className="hero-buttons">
              <Link
                to="/register-organization"
                className="hero-primary-button"
              >
                Create Your Organization
                <ArrowRight size={18} />
              </Link>

              <a href="#features" className="hero-secondary-button">
                Explore Platform <ChevronRight size={17} />
              </a>
            </div>

            <div className="hero-trust">
              <div><CheckCircle2 size={17} /> Tenant-aware architecture</div>
              <div><CheckCircle2 size={17} /> Built for scalability</div>
            </div>

            <div className="hero-mini-metrics">
              <div>
                <strong>Multi-tenant</strong>
                <span>Architecture</span>
              </div>
              <div>
                <strong>Role-based</strong>
                <span>Permissions</span>
              </div>
              <div>
                <strong>Centralized</strong>
                <span>Administration</span>
              </div>
            </div>
          </div>

          {/* DASHBOARD PREVIEW */}
          <div className="hero-dashboard">
            <div className="dashboard-glow" />

            <div className="dashboard-window">
              <div className="dashboard-topbar">
                <div className="window-dots">
                  <span /><span /><span />
                </div>

                <strong>TenantOS / Overview</strong>

                <div className="live-status">
                  <span /> LIVE
                </div>
              </div>

              <div className="dashboard-content">
                <div className="dashboard-heading">
                  <div>
                    <span>WORKSPACE OVERVIEW</span>
                    <h2>Platform Dashboard</h2>
                  </div>
                  <div className="dashboard-period">Last 7 months⌄</div>
                </div>

                <div className="dashboard-stats">
                  <div>
                    <span>Organizations</span>
                    <strong>128</strong>
                    <small className="positive">↑ Active workspaces</small>
                  </div>
                  <div>
                    <span>Total users</span>
                    <strong>2,480</strong>
                    <small className="positive">↑ Growing teams</small>
                  </div>
                </div>

                <div className="chart-header">
                  <strong>Platform activity</strong>
                  <span>Monthly overview</span>
                </div>

                <div className="chart-legend">
                  <span><i className="blue" /> Organizations</span>
                  <span><i className="orange" /> New users</span>
                  <span><i className="cyan" /> Usage</span>
                </div>

                <div className="chart-area">
                  {[
                    [48, 14, 7],
                    [62, 16, 8],
                    [54, 15, 8],
                    [68, 18, 9],
                    [59, 20, 8],
                    [76, 17, 10],
                    [82, 21, 11]
                  ].map((bar, index) => (
                    <div className="chart-column" key={index}>
                      <div className="bar-stack">
                        <div className="bar-cyan" style={{ height: `${bar[2]}%` }} />
                        <div className="bar-orange" style={{ height: `${bar[1]}%` }} />
                        <div className="bar-blue" style={{ height: `${bar[0]}%` }} />
                      </div>
                      <span>{["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL"][index]}</span>
                    </div>
                  ))}
                </div>

                <div className="dashboard-bottom">
                  <div>
                    <ShieldCheck size={19} />
                    <span>Tenant security status</span>
                  </div>
                  <strong><span /> Protected</strong>
                </div>
              </div>
            </div>

            <div className="security-float">
              <div className="security-float-icon">
                <ShieldCheck size={23} />
              </div>
              <div>
                <strong>Enterprise Security</strong>
                <span>Tenant data protection</span>
              </div>
              <CheckCircle2 className="float-check" size={19} />
            </div>

            <div className="activity-float">
              <div className="activity-icon"><Activity size={19} /></div>
              <div>
                <strong>Platform activity</strong>
                <span>Centralized monitoring</span>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-bottom">
          <span>BUILT FOR MODERN ENTERPRISES</span>
          <i />
          <span>SECURE</span>
          <i />
          <span>SCALABLE</span>
          <i />
          <span>FLEXIBLE</span>
        </div>
      </section>

      {/* METRICS */}
      <section className="metrics-section">
        <div className="metrics-grid">
          {metrics.map((metric) => (
            <div className="metric-item" key={metric.label}>
              <strong>{metric.value}</strong>
              <span>{metric.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="features-section" id="features">
        <div className="section-heading">
          <span className="section-tag">WHAT WE OFFER</span>
          <h2>Everything your organization needs.</h2>
          <p>
            A unified ecosystem designed to simplify organization
            management, improve security and support business growth.
          </p>
        </div>

        <div className="features-grid">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <article className="feature-card" key={feature.title}>
                <div className="feature-icon">
                  <Icon size={25} />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <div className="feature-link">
                  Explore capability <ArrowRight size={15} />
                </div>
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
              TenantOS simplifies enterprise SaaS administration through
              centralized organization management and logically separated
              tenant environments.
            </p>

            <div className="about-points">
              <div><CheckCircle2 /> Independent organization workspaces</div>
              <div><CheckCircle2 /> Centralized administration</div>
              <div><CheckCircle2 /> Flexible team permissions</div>
            </div>

            <a href="#architecture" className="about-link">
              Explore our architecture <ArrowRight size={17} />
            </a>
          </div>

          <div className="about-card">
            <div className="about-card-icon"><ShieldCheck size={32} /></div>
            <span className="about-card-label">SECURITY FIRST</span>
            <h3>Security at every layer.</h3>
            <p>
              Tenant-aware access management and isolated organization
              environments form the foundation of the platform.
            </p>
            <div className="about-card-footer">
              <CheckCircle2 size={17} />
              Designed for enterprise use
            </div>
          </div>
        </div>
      </section>

      {/* ARCHITECTURE */}
      <section className="architecture-section" id="architecture">
        <div className="section-heading">
          <span className="section-tag">PLATFORM ARCHITECTURE</span>
          <h2>One platform. Independent tenant environments.</h2>
          <p>
            A centralized management layer connects to independent
            organization workspaces.
          </p>
        </div>

        <div className="architecture-diagram">
          <div className="architecture-main">
            <div className="architecture-main-icon">
              <LockKeyhole size={25} />
            </div>
            <div>
              <strong>TenantOS Platform</strong>
              <span>Centralized management layer</span>
            </div>
            <badge-placeholder />
          </div>

          <div className="architecture-lines">
            <span /><span /><span />
          </div>

          <div className="architecture-tenants">
            {["Organization A", "Organization B", "Organization C"].map(
              (name, index) => (
                <div className="architecture-tenant" key={name}>
                  <Building2 size={25} />
                  <strong>{name}</strong>
                  <span>Independent workspace</span>
                  <small><CheckCircle2 size={13} /> Tenant isolated</small>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="contact-section" id="contact">
        <div className="contact-content">
          <span>YOUR ORGANIZATION. YOUR WORKSPACE.</span>
          <h2>Build your business on a smarter platform.</h2>
          <p>
            Start managing your organization with centralized
            administration and tenant-aware access management.
          </p>
        </div>

        <Link to="/register-organization" className="contact-button">
          Create Your Organization <ArrowRight size={18} />
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <a href="#home" className="brand">
          <div className="brand-icon"><Layers3 size={21} /></div>
          <span>Tenant<span className="brand-highlight">OS</span></span>
        </a>

        <p>© {new Date().getFullYear()} TenantOS. All rights reserved.</p>

        <div className="footer-links">
          <Link to="/login">Sign In</Link>
          <Link to="/register-organization">Register Organization</Link>
          <a href="#home">Back to top ↑</a>
        </div>
      </footer>
    </main>
  );
}
