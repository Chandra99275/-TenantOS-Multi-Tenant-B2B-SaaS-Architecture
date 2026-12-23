import React, { useState } from 'react';
import { Mail, Shield, X, Send, Info } from 'lucide-react';

const INVITE_ROLES = ['Admin', 'Manager', 'Employee'];

export function InviteTeammateModal({ onClose, onInvite, notify }) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid teammate email address.');
      return;
    }
    if (!role) {
      setError('Please select a role for the teammate.');
      return;
    }
    setError('');
    onInvite({
      id: Date.now(),
      email: trimmed,
      role,
      invitedAt: 'Just now',
    });
    if (notify) {
      notify(`Demo invitation added for ${trimmed} (${role})`);
    }
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="invite-modal-title">
        <header>
          <div>
            <h3 id="invite-modal-title">Invite Teammate</h3>
            <p>Add a teammate to your demo workspace pending invitations list.</p>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close">
            <X size={17} />
          </button>
        </header>

        <form className="form" onSubmit={handleSubmit} noValidate>
          <label>
            Teammate email address
            <div className="input-with-icon">
              <Mail size={15} />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="teammate@company.com"
                autoFocus
              />
            </div>
          </label>

          <label>
            Role
            <div className="input-with-icon">
              <Shield size={15} />
              <select
                value={role}
                onChange={(e) => {
                  setRole(e.target.value);
                  if (error) setError('');
                }}
              >
                <option value="">Select a role</option>
                {INVITE_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </label>

          {error && (
            <div className="field-error" role="alert">
              {error}
            </div>
          )}

          <div className="form-note">
            <Info size={15} />
            <span>
              Frontend demo mode: invitations are stored locally and no real email is sent.
            </span>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn primary">
              <Send size={14} /> Send Invitation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
