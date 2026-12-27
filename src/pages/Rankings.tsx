import { Link } from 'react-router-dom';
import { useApp } from '../state/AppState';
import { PARTICIPANTS, POINTS_PER_ENTRY } from '../data/community';
import { Notice, PageHeader } from '../components/Common';
import { Icon } from '../components/Icon';

export default function Rankings() {
  const { user, submittedCount } = useApp();
  const me = user ? { name: user.name, hall: 'You', entries: submittedCount, points: submittedCount * POINTS_PER_ENTRY, isMe: true } : null;
  const rows = [...PARTICIPANTS.map((p) => ({ ...p, isMe: false })), ...(me ? [me] : [])].sort((a, b) => b.points - a.points || b.entries - a.entries);
  let rank = 0;
  let last = -1;
  const ranked = rows.map((r, i) => {
    if (r.points !== last) rank = i + 1;
    last = r.points;
    return { ...r, rank };
  });
  const myRow = ranked.find((r) => r.isMe);

  return (
    <div className="container stack-lg">
      <PageHeader title="Rankings" eyebrow="Holiday 2026" lead="Points come from entries: 100 points per entry plus judges' quality points." />
      <Notice title="Illustrative rankings">All participants below are fictional. Your own row uses your real entries in this prototype.</Notice>

      {myRow ? (
        <section className="card my-rank" aria-labelledby="myrank-h">
          <div>
            <h2 id="myrank-h" className="h3">
              Your position
            </h2>
            <p className="my-rank__big">
              <span className="sr-only">Rank </span>
              {myRow.rank}
              <span className="my-rank__of"> of {ranked.length}</span>
            </p>
          </div>
          <dl className="my-rank__stats">
            <div>
              <dt>Entries</dt>
              <dd>{myRow.entries}</dd>
            </div>
            <div>
              <dt>Points</dt>
              <dd>{myRow.points}</dd>
            </div>
          </dl>
          <Link className="btn btn--secondary" to="/challenges">
            Earn points
            <Icon name="arrowRight" size={18} />
          </Link>
        </section>
      ) : (
        <section className="card my-rank" aria-labelledby="myrank-h">
          <div>
            <h2 id="myrank-h" className="h3">
              See where you stand
            </h2>
            <p className="muted">Sign in to see your own position in the table.</p>
          </div>
          <Link className="btn btn--secondary" to="/sign-in?next=%2Frankings">
            Sign in
          </Link>
        </section>
      )}

      <section aria-labelledby="table-h">
        <h2 id="table-h">Overall standings</h2>
        <div className="table-wrap">
          <table className="rank-table">
            <caption className="sr-only">Overall standings, ranked by points</caption>
            <thead>
              <tr>
                <th scope="col">Rank</th>
                <th scope="col">Participant</th>
                <th scope="col" className="num">
                  Entries
                </th>
                <th scope="col" className="num">
                  Points
                </th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((r) => (
                <tr key={r.name + r.hall} className={r.isMe ? 'is-me' : r.rank <= 3 ? 'is-top' : ''}>
                  <td>
                    <span className={`rank-pill ${r.rank <= 3 ? 'rank-pill--top' : ''}`}>{r.rank}</span>
                  </td>
                  <th scope="row">
                    <span className="rank-name">
                      {r.name}
                      {r.isMe && <span className="you-tag">You</span>}
                    </span>
                    <span className="rank-hall">{r.isMe ? 'Your account' : r.hall}</span>
                  </th>
                  <td className="num">{r.entries} / 6</td>
                  <td className="num strong">{r.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
