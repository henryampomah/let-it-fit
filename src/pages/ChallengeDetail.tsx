import { Link, useLocation, useParams } from 'react-router-dom';
import { useApp } from '../state/AppState';
import { getEntryState, getStatus } from '../lib/status';
import { formatGMT } from '../lib/time';
import { EntryBadge, StatusBadge } from '../components/Badges';
import { Countdown } from '../components/Countdown';
import { Notice, usePageTitle } from '../components/Common';
import { Icon } from '../components/Icon';
import { pad } from '../components/ChallengeParts';
import NotFound from './NotFound';

export function useChallengeFromParams() {
  const { id } = useParams();
  const { challenges } = useApp();
  return challenges.find((c) => String(c.id) === id) ?? null;
}

export default function ChallengeDetail() {
  const c = useChallengeFromParams();
  const { now, user, submissions } = useApp();
  const location = useLocation();
  usePageTitle(c ? `Challenge ${c.id}: ${c.title}` : 'Challenge not found');
  if (!c) return <NotFound />;

  const status = getStatus(c, now);
  const entry = submissions[c.id];
  const entryState = getEntryState(c, now, !!entry);
  const prev = c.id > 1 ? c.id - 1 : null;
  const next = c.id < 6 ? c.id + 1 : null;

  return (
    <div className="container stack-lg">
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link to="/challenges">
          <Icon name="arrowLeft" size={18} />
          All challenges
        </Link>
      </nav>

      <header className={`detail-hero detail-hero--${status}`}>
        <div className="detail-hero__main">
          <div className="detail-hero__meta">
            <span className="detail-hero__num" aria-hidden="true">
              {pad(c.id)}
            </span>
            <StatusBadge status={status} />
            {user && <EntryBadge state={entryState} />}
          </div>
          <p className="eyebrow">
            Challenge {c.id} of 6 · {c.theme}
          </p>
          <h1 tabIndex={-1}>{c.title}</h1>
          <p className="lead">{c.summary}</p>
          <dl className="detail-hero__dates">
            <div>
              <dt>Opens</dt>
              <dd>{formatGMT(c.opensAt)}</dd>
            </div>
            <div>
              <dt>Deadline</dt>
              <dd>{formatGMT(c.closesAt)}</dd>
            </div>
          </dl>
        </div>

        <div className="detail-hero__side">
          {status === 'open' && (
            <>
              <Countdown target={c.closesAt} label="Submissions close in" doneText="Submissions for this challenge have closed." />
              {user ? (
                <Link className="btn btn--primary btn--lg btn--block" to={`/challenges/${c.id}/submit`}>
                  <Icon name={entry ? 'edit' : 'upload'} />
                  {entry ? 'Edit your entry' : 'Submit your entry'}
                </Link>
              ) : (
                <Link className="btn btn--primary btn--lg btn--block" to={`/sign-in?next=${encodeURIComponent(`/challenges/${c.id}/submit`)}`}>
                  Sign in to submit
                </Link>
              )}
              {entry && (
                <p className="small">
                  Saved {formatGMT(entry.updatedAt)}. You can edit until the deadline.
                </p>
              )}
            </>
          )}
          {status === 'upcoming' && (
            <>
              <Countdown target={c.opensAt} label="Opens in" doneText="This challenge is now open." />
              <p className="small">Submissions open at {formatGMT(c.opensAt)}. You can read the brief now and plan ahead.</p>
            </>
          )}
          {status === 'past' && (
            <div className="closed-box">
              <Icon name="lock" size={28} />
              <p className="closed-box__title">Submissions closed</p>
              <p>This challenge closed on {formatGMT(c.closesAt)}. The brief is read-only.</p>
              {entry ? (
                <Link className="btn btn--on-dark btn--block" to={`/me/submissions/${c.id}`}>
                  <Icon name="eye" />
                  View your entry
                </Link>
              ) : user ? (
                <p className="small">You did not submit an entry for this challenge.</p>
              ) : null}
            </div>
          )}
        </div>
      </header>

      {status === 'open' && !user && (
        <Notice title="Signed out">
          <Link to={`/sign-in?next=${encodeURIComponent(location.pathname)}`}>Sign in</Link> or <Link to="/join">join</Link> to submit an entry.
        </Notice>
      )}

      <div className="detail-body">
        <section className="card prose" aria-labelledby="brief-h">
          <h2 id="brief-h">The brief</h2>
          {c.brief.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </section>

        <section className="card" aria-labelledby="req-h">
          <h2 id="req-h">Requirements</h2>
          <ul className="checklist">
            {c.requirements.map((r) => (
              <li key={r}>
                <Icon name="checkCircle" size={20} />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card" aria-labelledby="sub-h">
          <h2 id="sub-h">What to submit</h2>
          <ul className="plain-list">
            <li>A project title and a public GitHub repository link (starting with https://github.com/).</li>
            <li>A short summary, 30 to 600 characters, explaining what you built.</li>
            <li>Optionally, a live demo link and the tools you used.</li>
          </ul>
          <p className="muted small">One entry per challenge. You can edit it until the deadline.</p>
        </section>

        <section className="card" aria-labelledby="judge-h">
          <h2 id="judge-h">How entries are judged</h2>
          <ul className="tag-list">
            {c.judging.map((j) => (
              <li key={j} className="tag">
                {j}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <nav className="pager" aria-label="Other challenges">
        {prev ? (
          <Link className="btn btn--ghost" to={`/challenges/${prev}`}>
            <Icon name="arrowLeft" />
            Challenge {prev}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link className="btn btn--ghost" to={`/challenges/${next}`}>
            Challenge {next}
            <Icon name="arrowRight" />
          </Link>
        )}
      </nav>
    </div>
  );
}
