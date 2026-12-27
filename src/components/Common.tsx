import { useEffect, type ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Icon } from './Icon';
import { useApp } from '../state/AppState';
import { TOTAL_CHALLENGES } from '../data/challenges';

export function Wordmark({ size = 'md' }: { size?: 'md' | 'lg' }) {
  return (
    <span className={`wordmark wordmark--${size}`}>
      <span className="wordmark__tile" aria-hidden="true">
        <span className="wordmark__letters">CBC</span>
        <span className="wordmark__sun" />
      </span>
      <span className="wordmark__text">
        <span className="wordmark__name">Holiday Challenge</span>
        <span className="wordmark__sub">Claude Builders Club · UG</span>
      </span>
    </span>
  );
}

/** Sets the document title. Focus moves to the page h1 on navigation (see Layout). */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · CBC Holiday Challenge`;
  }, [title]);
}

export function PageHeader({ title, lead, eyebrow, children }: { title: string; lead?: ReactNode; eyebrow?: string; children?: ReactNode }) {
  usePageTitle(title);
  return (
    <header className="page-header">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 tabIndex={-1}>{title}</h1>
      {lead && <p className="lead">{lead}</p>}
      {children}
    </header>
  );
}

export function ProgressTracker({ compact = false }: { compact?: boolean }) {
  const { user, submittedCount } = useApp();
  const location = useLocation();
  if (!user) {
    return (
      <section className="card progress progress--guest" aria-labelledby="progress-h">
        <div>
          <h2 id="progress-h" className="h3">
            Track your progress
          </h2>
          <p className="muted">Sign in to see how many of the six challenges you have completed.</p>
        </div>
        <Link className="btn btn--secondary" to={`/sign-in?next=${encodeURIComponent(location.pathname)}`}>
          Sign in
        </Link>
      </section>
    );
  }
  const pct = Math.round((submittedCount / TOTAL_CHALLENGES) * 100);
  return (
    <section className={`card progress ${compact ? 'progress--compact' : ''}`} aria-labelledby="progress-h">
      <div className="progress__head">
        <h2 id="progress-h" className="h3">
          Your progress
        </h2>
        <p className="progress__count">
          <strong>{submittedCount}</strong> of {TOTAL_CHALLENGES} submitted
        </p>
      </div>
      <div
        className="progress__bar"
        role="progressbar"
        aria-label="Challenges submitted"
        aria-valuemin={0}
        aria-valuemax={TOTAL_CHALLENGES}
        aria-valuenow={submittedCount}
        aria-valuetext={`${submittedCount} of ${TOTAL_CHALLENGES} challenges submitted`}
      >
        <span className="progress__fill" style={{ width: `${pct}%` }} />
        {Array.from({ length: TOTAL_CHALLENGES - 1 }, (_, i) => (
          <span key={i} className="progress__tick" style={{ left: `${((i + 1) / TOTAL_CHALLENGES) * 100}%` }} />
        ))}
      </div>
      {!compact && (
        <p className="muted small">
          {submittedCount === TOTAL_CHALLENGES
            ? 'All six submitted. Outstanding work.'
            : submittedCount === 0
              ? 'Submit your first entry to start your streak.'
              : `${TOTAL_CHALLENGES - submittedCount} to go. Keep building.`}
        </p>
      )}
    </section>
  );
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useApp();
  const location = useLocation();
  if (!user) return <Navigate to={`/sign-in?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  return <>{children}</>;
}

export function Notice({ tone = 'info', title, children }: { tone?: 'info' | 'success' | 'warning' | 'error'; title?: string; children: ReactNode }) {
  const icon = tone === 'success' ? 'checkCircle' : tone === 'info' ? 'info' : 'alert';
  return (
    <div className={`notice notice--${tone}`}>
      <Icon name={icon} size={22} />
      <div>
        {title && <p className="notice__title">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <Icon name="flag" size={32} />
      <h2 className="h3">{title}</h2>
      <p className="muted">{children}</p>
      {action}
    </div>
  );
}
