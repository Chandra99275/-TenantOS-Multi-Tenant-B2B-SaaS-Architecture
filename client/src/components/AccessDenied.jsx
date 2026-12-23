import React from 'react';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function AccessDenied({ role, section }) {
  const navigate = useNavigate();

  return (
    <section className="panel access-denied-panel">
      <div className="access-denied-icon">
        <ShieldAlert size={26} />
      </div>
      <h2>Access restricted</h2>
      <p>
        Your current demo role (<b>{role || 'Employee'}</b>) does not have permission to view{' '}
        <b>{section || 'this section'}</b>.
      </p>
      <small>
        Note: Frontend role restrictions are for demonstration and user experience only. Real
        authorization is enforced by the backend.
      </small>
      <button type="button" className="btn primary" onClick={() => navigate('/')}>
        <ArrowLeft size={15} /> Back to Dashboard
      </button>
    </section>
  );
}
