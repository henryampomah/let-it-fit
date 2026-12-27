import { useSearchParams } from 'react-router-dom';
import { useApp } from '../state/AppState';
import { getStatus, type ChallengeStatus } from '../lib/status';
import { ChallengeCard, TodayCard } from '../components/ChallengeParts';
import { EmptyState, PageHeader, ProgressTracker } from '../components/Common';

type Filter = 'all' | ChallengeStatus;
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
];

const EMPTY: Record<ChallengeStatus, string> = {
  open: 'No challenge is open right now. Check Upcoming to see when the next one starts.',
  upcoming: 'There are no upcoming challenges. Every challenge has opened.',
  past: 'No challenges have closed yet. The first deadline is still ahead.',
};

export default function Challenges() {
  const { now, challenges } = useApp();
  const [params, setParams] = useSearchParams();
  const raw = params.get('status');
  const filter: Filter = raw === 'open' || raw === 'upcoming' || raw === 'past' ? raw : 'all';

  const counts = { all: challenges.length, open: 0, upcoming: 0, past: 0 } as Record<Filter, number>;
  challenges.forEach((c) => counts[getStatus(c, now)]++);
  const shown = filter === 'all' ? challenges : challenges.filter((c) => getStatus(c, now) === filter);

  return (
    <div className="container stack-lg">
      <PageHeader title="Challenges" eyebrow="Holiday 2026" lead="Six challenges, one every two days. Each opens at 09:00 GMT and stays open for 48 hours." />

      <div className="split">
        <TodayCard />
        <ProgressTracker />
      </div>

      <section aria-labelledby="all-h">
        <div className="section-head">
          <h2 id="all-h">All challenges</h2>
        </div>
        <div className="filters" role="group" aria-label="Filter challenges by status">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              className="chip"
              aria-pressed={filter === f.value}
              onClick={() => setParams(f.value === 'all' ? {} : { status: f.value }, { replace: true })}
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
          <EmptyState title={`No ${filter} challenges`}>{EMPTY[filter as ChallengeStatus]}</EmptyState>
        ) : (
          <div className="card-grid">
            {shown.map((c) => (
              <ChallengeCard key={c.id} c={c} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
