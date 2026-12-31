import { CheckCircle2 } from 'lucide-react';
import { env } from '@/config/env';
import '@/styles/pages/setup.css';

function SetupPage() {
  return (
    <main className="setup-page">
      <section className="setup-card">
        <span className="setup-badge">{env.appName}</span>
        <h1 className="setup-title">Employee &amp; Leave Management System</h1>
        <p className="setup-subtitle">Frontend setup successful</p>
        <div className="setup-status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Ready for Phase 2</span>
        </div>
      </section>
    </main>
  );
}

export default SetupPage;
