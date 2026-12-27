import { Link, Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../state/AppState';
import { getStatus } from '../lib/status';
import { formatGMT } from '../lib/time';
import { usePageTitle } from '../components/Common';
import { Icon } from '../components/Icon';
import { TOTAL_CHALLENGES } from '../data/challenges';
import { useChallengeFromParams } from './ChallengeDetail';
import NotFound from './NotFound';

/** Shown only after a save has actually been written. If no saved entry exists, it redirects away. */
export default function Confirmation() {
  const c = useChallengeFromParams();
  const { now, submissions, submittedCount } = useApp();
  const location = useLocation();
  const mode = (location.state as { mode?: string } | null)?.mode === 'updated' ? 'updated' : 'created';
  usePageTitle(mode === 'updated' ? 'Entry updated' : 'Entry submitted');
  if (!c) return <NotFound />;
  const entry = submissions[c.id];
  if (!entry) return <Navigate to={`/challenges/${c.id}`} replace />;
  const open = getStatus(c, now) === 'open';

  return (
    <div className="container narrow stack-lg">
      <section className="success" aria-labelledby="success-h">
        <span className="success__icon">
          <Icon name="checkCircle" size={44} />
        </span>
        <p className="eyebrow">Challenge {c.id} of 6 · {c.title}</p>
        <h1 id="success-h" tabIndex={-1}>
          {mode === 'updated' ? 'Your changes are saved' : 'Your entry is submitted'}
        </h1>
        <p className="lead">
          {mode === 'updated' ? 'We saved the new version of your entry.' : 'Nice work. Your entry is saved and counts towards your progress.'}
        </p>
        <dl className="receipt">
          <div>
            <dt>Project</dt>
            <dd>{entry.projectTitle}</dd>
          </div>
          <div>
            <dt>Repository</dt>
            <dd className="mono break">{entry.repoUrl}</dd>
          </div>
          <div>
            <dt>Saved</dt>
            <dd>{formatGMT(entry.updatedAt)}</dd>
          </div>
          <div>
            <dt>Progress</dt>
            <dd>
              {submittedCount} of {TOTAL_CHALLENGES} submitted
            </dd>
          </div>
        </dl>
        {open && <p className="small">You can edit this entry until {formatGMT(c.closesAt)}.</p>}
      </section>

      <section aria-labelledby="next-h">
        <h2 id="next-h" className="h3">
          What next?
        </h2>
        <div className="actions">
          <Link className="btn btn--primary btn--lg" to="/me/submissions">
            <Icon name="list" />
            View my entries
          </Link>
          <Link className="btn btn--secondary btn--lg" to="/challenges">
            <Icon name="grid" />
            Back to challenges
          </Link>
          {open && (
            <Link className="btn btn--ghost btn--lg" to={`/challenges/${c.id}/submit`}>
              <Icon name="edit" />
              Edit entry
            </Link>
          )}
          <Link className="btn btn--ghost btn--lg" to="/rankings">
            <Icon name="trophy" />
            See rankings
          </Link>
        </div>
      </section>
    </div>
  );
}
