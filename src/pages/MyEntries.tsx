import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../state/AppState';
import { ENTRY_DESCRIPTION, getEntryState, getOpenChallenge, getStatus, type EntryState } from '../lib/status';
import { formatGMT } from '../lib/time';
import { EntryBadge, StatusBadge } from '../components/Badges';
import { EmptyState, Notice, PageHeader, ProgressTracker, usePageTitle } from '../components/Common';
import { Icon } from '../components/Icon';
import { pad, useChallengeAction } from '../components/ChallengeParts';
import type { Challenge } from '../data/challenges';
import { useChallengeFromParams } from './ChallengeDetail';
import NotFound from './NotFound';

type Filter = 'all' | 'submitted' | 'pending' | 'missed';
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'pending', label: 'Pending' },
  { value: 'missed', label: 'Missed' },
];

function EntryRow({ c, state }: { c: Challenge; state: EntryState }) {
  const { now, submissions } = useApp();
  const entry = submissions[c.id];
  const action = useChallengeAction(c);
  const status = getStatus(c, now);
  const date = entry
    ? `Submitted ${formatGMT(entry.submittedAt)}${entry.updatedAt !== entry.submittedAt ? `, edited ${formatGMT(entry.updatedAt)}` : ''}`
    : status === 'open'
      ? `Due ${formatGMT(c.closesAt)}`
      : status === 'past'
        ? `Closed ${formatGMT(c.closesAt)}`
        : `Opens ${formatGMT(c.opensAt)}`;

  return (
    <li className={`entry-row entry-row--${state}`}>
      <span className="entry-row__num" aria-hidden="true">
        {pad(c.id)}
      </span>
      <div className="entry-row__body">
        <h3 className="entry-row__title">
          <Link to={`/challenges/${c.id}`}>
            Challenge {c.id}: {c.title}
          </Link>
        </h3>
        {entry && <p className="entry-row__project">{entry.projectTitle}</p>}
        <p className="entry-row__date">{date}</p>
      </div>
      <div className="entry-row__side">
        <EntryBadge state={state} />
        {state === 'submitted' && status === 'open' && (
          <div className="entry-row__btns">
            <Link className="btn btn--ghost btn--sm" to={`/me/submissions/${c.id}`}>
              View<span className="sr-only"> entry for challenge {c.id}</span>
            </Link>
            <Link className="btn btn--secondary btn--sm" to={`/challenges/${c.id}/submit`}>
              <Icon name="edit" size={18} />
              Edit<span className="sr-only"> entry for challenge {c.id}</span>
            </Link>
          </div>
        )}
        {state === 'submitted' && status === 'past' && (
          <Link className="btn btn--ghost btn--sm" to={`/me/submissions/${c.id}`}>
            <Icon name="eye" size={18} />
            View<span className="sr-only"> entry for challenge {c.id}</span>
          </Link>
        )}
        {state === 'pending' && (
          <Link className="btn btn--primary btn--sm" to={action.to}>
            Submit now<span className="sr-only"> for challenge {c.id}</span>
          </Link>
        )}
      </div>
    </li>
  );
}

export default function MyEntries() {
  const { now, challenges, submissions, submittedCount } = useApp();
  const [params, setParams] = useSearchParams();
  const raw = params.get('state');
  const filter: Filter = raw === 'submitted' || raw === 'pending' || raw === 'missed' ? raw : 'all';
  const rows = challenges.map((c) => ({ c, state: getEntryState(c, now, !!submissions[c.id]) }));
  const counts: Record<Filter, number> = { all: rows.length, submitted: 0, pending: 0, missed: 0 };
  rows.forEach((r) => {
    if (r.state !== 'notyet') counts[r.state]++;
  });
  const shown = filter === 'all' ? rows : rows.filter((r) => r.state === filter);
  const open = getOpenChallenge(challenges, now);

  return (
    <div className="container stack-lg">
      <PageHeader title="My entries" lead="Every challenge and where you stand on it. Times are GMT." />

      <ProgressTracker compact />

      {submittedCount === 0 && (
        <EmptyState
          title="No entries yet"
          action={
            <Link className="btn btn--primary" to={open ? `/challenges/${open.id}` : '/challenges'}>
              {open ? "Start today's challenge" : 'Browse challenges'}
              <Icon name="arrowRight" size={18} />
            </Link>
          }
        >
          When you submit an entry it appears here, and you can edit it until the deadline.
        </EmptyState>
      )}

      <section aria-labelledby="legend-h" className="legend">
        <h2 id="legend-h" className="sr-only">
          What the entry states mean
        </h2>
        <ul>
          {(['submitted', 'pending', 'missed'] as const).map((s) => (
            <li key={s}>
              <EntryBadge state={s} />
              <span className="muted small">{ENTRY_DESCRIPTION[s]}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="entries-h">
        <h2 id="entries-h" className="sr-only">
          Entries
        </h2>
        <div className="filters" role="group" aria-label="Filter entries by state">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              className="chip"
              aria-pressed={filter === f.value}
              onClick={() => setParams(f.value === 'all' ? {} : { state: f.value }, { replace: true })}
            >
              {f.label}
              <span className="chip__count">{counts[f.value]}</span>
            </button>
          ))}
        </div>
        <p className="sr-only" role="status">
          Showing {shown.length} {shown.length === 1 ? 'challenge' : 'challenges'}
        </p>
        {shown.length === 0 ? (
          <EmptyState
            title={`No ${filter} entries`}
            action={
              <Link className="btn btn--secondary" to="/challenges">
                Go to challenges
              </Link>
            }
          >
            {filter === 'missed' ? 'You have not missed any challenges. Keep it up.' : filter === 'pending' ? 'Nothing is waiting for you right now.' : 'Nothing here yet.'}
          </EmptyState>
        ) : (
          <ul className="entry-list">
            {shown.map(({ c, state }) => (
              <EntryRow key={c.id} c={c} state={state} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/** Read-only view of a saved entry. Editing is offered only while the challenge is open. */
export function EntryDetail() {
  const c = useChallengeFromParams();
  const { now, submissions } = useApp();
  usePageTitle(c ? `Your entry for challenge ${c.id}` : 'Entry not found');
  if (!c) return <NotFound />;
  const entry = submissions[c.id];
  const status = getStatus(c, now);

  return (
    <div className="container narrow stack-lg">
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link to="/me/submissions">
          <Icon name="arrowLeft" size={18} />
          My entries
        </Link>
      </nav>
      <header className="page-header">
        <p className="eyebrow">
          Challenge {c.id} of 6 · {c.title}
        </p>
        <h1 tabIndex={-1}>Your entry</h1>
        <div className="row-gap">
          <StatusBadge status={status} />
          <EntryBadge state={getEntryState(c, now, !!entry)} />
        </div>
      </header>

      {!entry ? (
        <EmptyState
          title="No entry for this challenge"
          action={
            <Link className="btn btn--primary" to={`/challenges/${c.id}`}>
              Go to the challenge
            </Link>
          }
        >
          {status === 'open' ? 'This challenge is open. You can still submit before the deadline.' : status === 'past' ? 'This challenge closed without an entry.' : 'This challenge has not opened yet.'}
        </EmptyState>
      ) : (
        <>
          {status === 'past' && (
            <Notice title="Read-only">
              This challenge closed {formatGMT(c.closesAt)}, so the entry can no longer be changed.
            </Notice>
          )}
          <article className="card">
            <h2>{entry.projectTitle}</h2>
            <dl className="receipt receipt--plain">
              <div>
                <dt>Repository</dt>
                <dd className="mono break">{entry.repoUrl}</dd>
              </div>
              {entry.demoUrl && (
                <div>
                  <dt>Live demo</dt>
                  <dd className="mono break">{entry.demoUrl}</dd>
                </div>
              )}
              <div>
                <dt>Summary</dt>
                <dd>{entry.summary}</dd>
              </div>
              {entry.tools && (
                <div>
                  <dt>Tools used</dt>
                  <dd>{entry.tools}</dd>
                </div>
              )}
              <div>
                <dt>First submitted</dt>
                <dd>{formatGMT(entry.submittedAt)}</dd>
              </div>
              <div>
                <dt>Last saved</dt>
                <dd>{formatGMT(entry.updatedAt)}</dd>
              </div>
            </dl>
          </article>
          <div className="actions">
            {status === 'open' && (
              <Link className="btn btn--primary" to={`/challenges/${c.id}/submit`}>
                <Icon name="edit" />
                Edit entry
              </Link>
            )}
            <Link className="btn btn--secondary" to="/me/submissions">
              Back to my entries
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
