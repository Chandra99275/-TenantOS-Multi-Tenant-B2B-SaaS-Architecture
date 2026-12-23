import React, { useState } from 'react';
import { Check, Sparkles, AlertTriangle, X, ShieldCheck } from 'lucide-react';

export const SUBSCRIPTION_PLANS = {
  free: {
    id: 'free',
    name: 'FREE',
    title: 'Free Plan',
    price: '₹0/month',
    memberLimit: 3,
    orgLimit: 1,
    description: 'Essential workspace tools for small teams getting started.',
    features: [
      'Up to 3 team members',
      '1 organization',
      'Basic dashboard',
      'Basic user management',
      'Basic roles and permissions',
      'Standard organization branding',
      'Limited usage analytics',
      'Basic activity history',
    ],
  },
  pro: {
    id: 'pro',
    name: 'PRO',
    title: 'Pro Plan',
    price: '₹499/month',
    memberLimit: 25,
    orgLimit: 1,
    recommended: true,
    description: 'Advanced analytics, custom roles, and branding for growing teams.',
    features: [
      'Up to 25 team members',
      '1 organization',
      'Advanced dashboard analytics',
      'Advanced user management',
      'Custom roles and permissions',
      'Advanced organization branding',
      'Detailed usage analytics',
      'Extended activity history',
      'Downloadable reports',
      'Priority support',
    ],
  },
};

export function BillingSection({
  currentPlanId,
  onPlanChange,
  memberCount = 8,
  notify,
}) {
  const [confirmPlanId, setConfirmPlanId] = useState(null);
  const currentPlan = SUBSCRIPTION_PLANS[currentPlanId] || SUBSCRIPTION_PLANS.free;
  const freeLimitReached = currentPlan.id === 'free' && memberCount >= currentPlan.memberLimit;
  const usagePercent = Math.min(100, Math.round((memberCount / currentPlan.memberLimit) * 100));

  const confirmSwitch = () => {
    if (!confirmPlanId) return;
    onPlanChange(confirmPlanId);
    const nextPlan = SUBSCRIPTION_PLANS[confirmPlanId];
    if (notify && nextPlan) {
      notify(`Demo subscription updated to ${nextPlan.title} (${nextPlan.price})`);
    }
    setConfirmPlanId(null);
  };

  return (
    <div className="billing-plans-wrap">
      {freeLimitReached && (
        <div className="upgrade-banner" role="status">
          <AlertTriangle size={18} />
          <div>
            <b>Free plan member limit reached ({memberCount} / {currentPlan.memberLimit} team members)</b>
            <small>
              Upgrade to the Pro Plan (₹499/month) to support up to 25 team members, custom roles,
              and downloadable reports.
            </small>
          </div>
          <button
            type="button"
            className="btn primary"
            onClick={() => setConfirmPlanId('pro')}
          >
            Upgrade Plan
          </button>
        </div>
      )}

      <div className="panel usage-limit-panel">
        <div className="usage-limit-head">
          <div>
            <h3>Current Demo Subscription: {currentPlan.title}</h3>
            <p>
              {currentPlan.price} &mdash; Frontend demo configuration only (no real payment or
              billing charge).
            </p>
          </div>
          <span className="plan-badge">{currentPlan.name}</span>
        </div>
        <div className="usage-line">
          <span>Team members used</span>
          <b>
            {memberCount} <small>/ {currentPlan.memberLimit} limit</small>
          </b>
        </div>
        <div className="progress">
          <i style={{ width: `${usagePercent}%` }} />
        </div>
      </div>

      <div className="pricing-grid">
        {Object.values(SUBSCRIPTION_PLANS).map((plan) => {
          const isCurrent = plan.id === currentPlan.id;
          return (
            <section
              key={plan.id}
              className={`panel pricing-card ${plan.recommended ? 'recommended' : ''} ${
                isCurrent ? 'current' : ''
              }`}
            >
              <div className="pricing-card-head">
                <span className={`plan-label ${plan.id}`}>{plan.name}</span>
                {plan.recommended && (
                  <span className="recommended-badge">
                    <Sparkles size={12} /> Recommended
                  </span>
                )}
              </div>

              <div className="pricing-price">
                <b>{plan.price}</b>
              </div>
              <p className="pricing-desc">{plan.description}</p>

              <ul className="pricing-features">
                {plan.features.map((feat) => (
                  <li key={feat}>
                    <Check size={14} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                className={`btn ${isCurrent ? 'secondary' : 'primary'} pricing-cta`}
                disabled={isCurrent}
                onClick={() => setConfirmPlanId(plan.id)}
              >
                {isCurrent
                  ? 'Current Plan'
                  : plan.id === 'pro'
                  ? 'Upgrade Plan'
                  : 'Select Plan'}
              </button>
            </section>
          );
        })}
      </div>

      {confirmPlanId && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => e.target === e.currentTarget && setConfirmPlanId(null)}
        >
          <div className="modal" role="dialog" aria-modal="true">
            <header>
              <div>
                <h3>Confirm Plan Change</h3>
                <p>
                  Switch demo subscription to{' '}
                  <b>{SUBSCRIPTION_PLANS[confirmPlanId].title}</b> (
                  {SUBSCRIPTION_PLANS[confirmPlanId].price})?
                </p>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setConfirmPlanId(null)}
                aria-label="Close"
              >
                <X size={17} />
              </button>
            </header>
            <div className="form-note">
              <ShieldCheck size={16} />
              <span>
                Demo mode only: this updates your frontend plan limits and does not process any
                payment.
              </span>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn secondary"
                onClick={() => setConfirmPlanId(null)}
              >
                Cancel
              </button>
              <button type="button" className="btn primary" onClick={confirmSwitch}>
                Confirm Change
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
