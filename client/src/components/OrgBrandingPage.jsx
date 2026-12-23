import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Moon,
  RotateCcw,
  Save,
  Sun,
  Upload,
} from 'lucide-react';
import {
  getDefaultBranding,
  loadOrgBranding,
} from '../utils/branding';

export function OrgBrandingPage({
  tenant,
  branding,
  onSaveBranding,
  onResetBranding,
  notify,
}) {
  const [draft, setDraft] = useState(() => branding || loadOrgBranding(tenant));

  useEffect(() => {
    setDraft(branding || loadOrgBranding(tenant));
  }, [tenant, branding]);

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({ ...prev, logoUrl: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    onSaveBranding(draft);
    if (notify) notify(`Branding saved for ${tenant}`);
  };

  const handleReset = () => {
    const reset = onResetBranding();
    setDraft(reset || getDefaultBranding(tenant));
    if (notify) notify(`Branding reset to default for ${tenant}`);
  };

  const sidebarBg =
    draft.sidebarTheme === 'dark'
      ? '#111827'
      : draft.sidebarTheme === 'slate'
      ? '#1e293b'
      : '#17244b';
  const previewMainBg = draft.themeMode === 'dark' ? '#0f172a' : draft.backgroundColor || '#f7f8fb';

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">CUSTOMIZATION</div>
          <h1>Organization branding</h1>
          <p>
            Customize appearance independently for <b>{tenant}</b>. Switching organizations loads
            its saved theme.
          </p>
        </div>
        <div className="head-actions">
          <button type="button" className="btn secondary" onClick={handleReset}>
            <RotateCcw size={15} /> Reset Theme
          </button>
          <button type="button" className="btn primary" onClick={handleSave}>
            <Save size={15} /> Save Changes
          </button>
        </div>
      </div>

      <div className="branding-layout">
        <section className="panel settings-panel">
          <div className="card-title">
            <div>
              <h3>Brand identity &amp; theme</h3>
              <p>Settings are stored per organization in your browser.</p>
            </div>
          </div>

          <form className="settings-form" onSubmit={handleSave}>
            <label>
              Organization name
              <input
                value={draft.orgName}
                onChange={(e) => setDraft({ ...draft, orgName: e.target.value })}
                placeholder="Acme Corporation"
              />
            </label>

            <div className="upload-group">
              <b>Organization logo</b>
              <div className="upload-box">
                <div
                  className="org-logo"
                  style={{ background: draft.primaryColor || '#5674e8' }}
                >
                  {draft.logoUrl ? (
                    <img src={draft.logoUrl} alt={`${draft.orgName} logo`} />
                  ) : (
                    (draft.orgName || tenant || 'T')[0].toUpperCase()
                  )}
                </div>
                <label className="upload-btn">
                  <Upload size={13} /> Upload logo
                  <input type="file" accept="image/*" onChange={handleLogoUpload} />
                </label>
                {draft.logoUrl && (
                  <button
                    type="button"
                    className="btn secondary"
                    onClick={() => setDraft({ ...draft, logoUrl: '' })}
                  >
                    Remove
                  </button>
                )}
                <span>PNG, JPG, SVG up to 2MB</span>
              </div>
            </div>

            <div className="color-fields">
              <label>
                Primary color
                <div className="color-input">
                  <input
                    type="color"
                    value={draft.primaryColor}
                    onChange={(e) => setDraft({ ...draft, primaryColor: e.target.value })}
                  />
                  <span>{draft.primaryColor}</span>
                </div>
              </label>

              <label>
                Secondary color
                <div className="color-input">
                  <input
                    type="color"
                    value={draft.secondaryColor}
                    onChange={(e) => setDraft({ ...draft, secondaryColor: e.target.value })}
                  />
                  <span>{draft.secondaryColor}</span>
                </div>
              </label>

              <label>
                Background color
                <div className="color-input">
                  <input
                    type="color"
                    value={draft.backgroundColor}
                    onChange={(e) => setDraft({ ...draft, backgroundColor: e.target.value })}
                  />
                  <span>{draft.backgroundColor}</span>
                </div>
              </label>

              <label>
                Sidebar theme
                <select
                  value={draft.sidebarTheme}
                  onChange={(e) => setDraft({ ...draft, sidebarTheme: e.target.value })}
                >
                  <option value="navy">Navy</option>
                  <option value="dark">Dark</option>
                  <option value="slate">Slate</option>
                </select>
              </label>
            </div>

            <div className="theme-field">
              <b>Appearance mode</b>
              <div className="theme-options">
                <button
                  type="button"
                  className={draft.themeMode === 'light' ? 'chosen' : ''}
                  onClick={() => setDraft({ ...draft, themeMode: 'light' })}
                >
                  <div className="theme-thumb">
                    <Sun size={16} />
                  </div>
                  <span>Light</span>
                  {draft.themeMode === 'light' && <CheckCircle2 size={14} />}
                </button>
                <button
                  type="button"
                  className={draft.themeMode === 'dark' ? 'chosen' : ''}
                  onClick={() => setDraft({ ...draft, themeMode: 'dark' })}
                >
                  <div className="theme-thumb theme-dark">
                    <Moon size={16} />
                  </div>
                  <span>Dark</span>
                  {draft.themeMode === 'dark' && <CheckCircle2 size={14} />}
                </button>
              </div>
            </div>
          </form>
        </section>

        <section className="preview-wrap">
          <div className="preview-label">
            <Eye size={14} /> LIVE PREVIEW ({tenant.toUpperCase()})
          </div>
          <div className="brand-preview" style={{ background: previewMainBg }}>
            <div className="preview-sidebar" style={{ background: sidebarBg }}>
              <div className="preview-brand">
                <span style={{ background: draft.primaryColor }}>
                  {draft.logoUrl ? (
                    <img
                      src={draft.logoUrl}
                      alt=""
                      style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 5 }}
                    />
                  ) : (
                    (draft.orgName || 'T')[0].toUpperCase()
                  )}
                </span>
                <b>{draft.orgName || tenant}</b>
              </div>
              <div className="preview-nav active" style={{ background: draft.primaryColor }}>
                Overview
              </div>
              <div className="preview-nav">Users</div>
              <div className="preview-nav">Roles</div>
              <div className="preview-nav">Branding</div>
            </div>
            <div
              className="preview-main"
              style={{
                color: draft.themeMode === 'dark' ? '#e2e8f0' : '#333d51',
              }}
            >
              <div className="preview-top">
                <span>Workspace Overview</span>
                <span
                  className="avatar"
                  style={{ background: draft.secondaryColor, color: '#fff' }}
                >
                  OR
                </span>
              </div>
              <div className="preview-body">
                <small>ORGANIZATION THEME</small>
                <h3>{draft.orgName || tenant}</h3>
                <p>Active theme: {draft.themeMode === 'dark' ? 'Dark' : 'Light'}</p>
                <div className="preview-cards">
                  <i />
                  <i />
                  <i />
                </div>
                <div
                  className="preview-chart"
                  style={{ borderTopColor: draft.primaryColor }}
                >
                  <div style={{ background: draft.secondaryColor }} />
                  <div style={{ background: draft.primaryColor }} />
                  <div style={{ background: draft.secondaryColor }} />
                  <div style={{ background: draft.primaryColor }} />
                  <div style={{ background: draft.secondaryColor }} />
                </div>
              </div>
            </div>
          </div>
          <div className="preview-note">
            <CheckCircle2 size={15} />
            <span>
              Switching organizations in the sidebar automatically loads that organization&apos;s
              saved theme.
            </span>
          </div>
        </section>
      </div>
    </>
  );
}
