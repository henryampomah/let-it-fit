import { Link } from 'react-router-dom';
import type { Challenge } from '../data/challenges';
import { getEntryState, getNextUpcoming, getOpenChallenge, getStatus, STATUS_LABEL } from '../lib/status';
import { formatDateGMT, formatGMT } from '../lib/time';
import { useApp } from '../state/AppState';
import { EntryBadge, StatusBadge } from './Badges';
import { Countdown } from './Countdown';
import { Icon } from './Icon';

export const pad = (n: number) => String(n).padStart(2, '0');

export function dateLine(c: Challenge, now: number): string {
  const s = getStatus(c, now);
  if (s === 'open') return `Closes ${formatGMT(c.closesAt)}`;
  if (s === 'upcoming') return `Opens ${formatGMT(c.opensAt)}`;
  return `Closed ${formatGMT(c.closesAt)}`;
}

/** Primary action for a challenge, taking the student's entry into account. */
export function useChallengeAction(c: Challenge) {
  const { now, submissions } = useApp();
  const s = getStatus(c, now);
  const has = !!submissions[c.id];
  if (s === 'open') return has ? { to: `/challenges/${c.id}/submit`, label: 'Edit entry', icon: 'edit' as const } : { to: `/challenges/${c.id}/submit`, label: 'Submit entry', icon: 'upload' as const };
  if (s === 'upcoming') return { to: `/challenges/${c.id}`, label: 'Preview brief', icon: 'arrowRight' as const };
  return has ? { to: `/me/submissions/${c.id}`, label: 'View entry', icon: 'eye' as const } : { to: `/challenges/${c.id}`, label: 'View brief', icon: 'arrowRight' as const };
}

export function ChallengeCard({ c }: { c: Challenge }) {
  const { now, user, submissions } = useApp();
  const status = getStatus(c, now);
  const action = useChallengeAction(c);
  const entry = getEntryState(c, now, !!submissions[c.id]);
  const titleId = `ch-${c.id}-title`;
  return (
    <article className={`ccard ccard--${status}`} aria-labelledby={titleId}>
      <div className="ccard__top">
        <span className="ccard__num" aria-hidden="true">
          {pad(c.id)}
        </span>
        <StatusBadge status={status} />
      </div>
      <p className="ccard__theme">
        Challenge {c.id} of 6 · {c.theme}
      </p>
      <h3 className="ccard__title" id={titleId}>
        <Link to={`/challenges/${c.id}`}>{c.title}</Link>
      </h3>
      <p className="ccard__summary">{c.summary}</p>
      <p className="ccard__date">
        <Icon name={status === 'upcoming' ? 'calendar' : 'clock'} size={18} />
        {dateLine(c, now)}
      </p>
      <div className="ccard__foot">
        {user ? <EntryBadge state={entry} /> : <span className="ccard__hint">Sign in to submit</span>}
        <Link className={`btn ${status === 'open' ? 'btn--primary' : status === 'past' ? 'btn--on-dark' : 'btn--secondary'} btn--sm`} to={action.to}>
          {action.label}
          <span className="sr-only">: {c.title}</span>
          <Icon name={action.icon} size={18} />
        </Link>
      </div>
    </article>
  );
}

/** Today's challenge shortcut. Links straight to the open challenge, or explains why there is none. */
export function TodayCard({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const { now, challenges, submissions, user } = useApp();
  const open = getOpenChallenge(challenges, now);
  const H = headingLevel === 2 ? 'h2' : 'h3';

  if (!open) {
    const next = getNextUpcoming(challenges, now);
    return (
      <section className="today today--none" aria-labelledby="today-h">
        <p className="eyebrow">Today's challenge</p>
        <H id="today-h" className="h2">
          No challenge is open right now
        </H>
        {next ? (
          <>
            <p>
              Challenge {next.id}, <strong>{next.title}</strong>, opens {formatGMT(next.opensAt)}.
            </p>
            <div className="today__actions">
              <Link className="btn btn--secondary" to={`/challenges/${next.id}`}>
                Preview challenge {next.id}
                <Icon name="arrowRight" size={18} />
              </Link>
            </div>
          </>
        ) : (
          <>
            <p>All six challenges have closed. Thank you for building with us this holiday.</p>
            <div className="today__actions">
              <Link className="btn btn--secondary" to="/rankings">
                See final rankings
                <Icon name="trophy" size={18} />
              </Link>
            </div>
          </>
        )}
      </section>
    );
  }

  const has = !!submissions[open.id];
  return (
    <section className="today" aria-labelledby="today-h">
      <div className="today__main">
        <div className="today__meta">
          <p className="eyebrow eyebrow--dark">Today's challenge · {open.id} of 6</p>
          <StatusBadge status="open" />
        </div>
        <H id="today-h" className="today__title">
          {open.title}
        </H>
        <p className="today__summary">{open.summary}</p>
        <div className="today__actions">
          <Link className="btn btn--primary" to={`/challenges/${open.id}`}>
            Go to today's challenge
            <Icon name="arrowRight" size={18} />
          </Link>
          {user && (
            <Link className="btn btn--secondary" to={`/challenges/${open.id}/submit`}>
              {has ? 'Edit your entry' : 'Submit entry'}
            </Link>
          )}
        </div>
        {user && <EntryBadge state={has ? 'submitted' : 'pending'} />}
      </div>
      <Countdown target={open.closesAt} label="Submissions close in" doneText="Submissions for this challenge have closed." variant="compact" />
    </section>
  );
}

/** The six-step journey: a compact ordered list showing where the series is. */
export function Journey() {
  const { now, challenges, submissions, user } = useApp();
  return (
    <ol className="journey" aria-label="The six challenges">
      {challenges.map((c) => {
        const s = getStatus(c, now);
        const has = !!submissions[c.id];
        return (
          <li key={c.id} className={`journey__step journey__step--${s}`}>
            <Link to={`/challenges/${c.id}`} className="journey__link">
              <span className="journey__dot" aria-hidden="true">
                {user && has ? <Icon name="check" size={18} /> : pad(c.id)}
              </span>
              <span className="journey__body">
                <span className="journey__title">{c.title}</span>
                <span className="journey__meta">
                  {STATUS_LABEL[s]} · {formatDateGMT(c.opensAt)}
                  {user && has ? ' · Submitted' : ''}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
