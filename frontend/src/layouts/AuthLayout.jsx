import { ShieldCheck } from 'lucide-react';
import { env } from '@/config/env';
import '@/styles/layouts/authLayout.css';

function AuthLayout({ children }) {
  return (
    <div className="auth-layout">
      <aside className="auth-brand" aria-label="Product overview">
        <div className="auth-brand__glow" aria-hidden="true" />
        <div className="auth-brand__top">
          <div className="auth-brand__logo" aria-hidden="true">
            <ShieldCheck size={20} />
          </div>
          <span className="auth-brand__name">{env.appName}</span>
        </div>

        <div className="auth-brand__body">
          <h1 className="auth-brand__title">Employee &amp; Leave Management System</h1>
          <p className="auth-brand__description">
            Manage employee profiles, track annual leave balances, and streamline
            manager-scoped approval workflows in one secure workspace.
          </p>

          <svg
            viewBox="0 0 360 200"
            fill="none"
            className="auth-brand__illustration"
            aria-hidden="true"
          >
            <rect x="8" y="16" width="344" height="168" rx="14" fill="#1E293B" stroke="#334155" />
            <circle cx="34" cy="40" r="5" fill="#475569" />
            <circle cx="52" cy="40" r="5" fill="#475569" />
            <circle cx="70" cy="40" r="5" fill="#475569" />
            <rect x="28" y="64" width="96" height="96" rx="8" fill="#0F172A" />
            <rect x="42" y="80" width="68" height="8" rx="4" fill="#2563EB" />
            <rect x="42" y="100" width="56" height="7" rx="3.5" fill="#334155" />
            <rect x="42" y="118" width="62" height="7" rx="3.5" fill="#334155" />
            <rect x="42" y="136" width="48" height="7" rx="3.5" fill="#334155" />
            <rect x="140" y="64" width="192" height="44" rx="8" fill="#0F172A" />
            <circle cx="164" cy="86" r="10" fill="#2563EB" fillOpacity="0.25" />
            <rect x="184" y="78" width="84" height="7" rx="3.5" fill="#E2E8F0" fillOpacity="0.85" />
            <rect x="184" y="92" width="54" height="6" rx="3" fill="#64748B" />
            <rect x="284" y="80" width="34" height="14" rx="7" fill="#16A34A" fillOpacity="0.25" />
            <rect x="140" y="118" width="192" height="42" rx="8" fill="#0F172A" />
            <circle cx="164" cy="139" r="10" fill="#D97706" fillOpacity="0.25" />
            <rect x="184" y="131" width="96" height="7" rx="3.5" fill="#E2E8F0" fillOpacity="0.7" />
            <rect x="184" y="145" width="48" height="6" rx="3" fill="#64748B" />
            <rect x="284" y="132" width="34" height="14" rx="7" fill="#D97706" fillOpacity="0.25" />
          </svg>
        </div>

        <p className="auth-brand__footer">
          Secure role-based access for Admin, Manager, and Employee accounts.
        </p>
      </aside>

      <main className="auth-panel">
        <div className="auth-panel__inner">{children}</div>
      </main>
    </div>
  );
}

export default AuthLayout;
