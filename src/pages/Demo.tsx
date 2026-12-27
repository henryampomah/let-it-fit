import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../state/AppState';
import { getNextUpcoming, getOpenChallenge, getStatus, STATUS_LABEL } from '../lib/status';
import { DAY_MS, formatGMT, HOUR_MS } from '../lib/time';
import { Notice, PageHeader } from '../components/Common';
import { Icon } from '../components/Icon';

export default function Demo() {
  const app = useApp();
  const { now, clockOffset, challenges, user, enterDemo, jumpTo, setClockOffset, simulateSaveFailure, setSimulateSaveFailure, resetDemo } = app;
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [message, setMessage] = useState('');
  const open = getOpenChallenge(challenges, now);
  const nextUp = getNextUpcoming(challenges, now);
  const last = challenges[challenges.length - 1];
  const shifted = Math.abs(clockOffset) > 1000;

  const act = (fn: () => void, text: string) => {
    fn();
    setMessage(text);
  };

  return (
    <div className="container narrow stack-lg">
      <PageHeader
        title="Demo controls"
        eyebrow="For reviewers and executives"
        lead="Explore the prototype without an account. Everything here uses fictional data stored only in this browser."
      />

      <p className="sr-only" role="status">
        {message}
      </p>

      <section className="card" aria-labelledby="mode-h">
        <h2 id="mode-h" className="h3">
          Demo account
        </h2>
        {user?.isDemo ? (
          <p>
            You are signed in as <strong>{user.name}</strong>, a fictional student with one saved entry.
          </p>
        ) : (
          <p className="muted">{user ? `You are signed in as ${user.name}. Entering demo mode switches to the fictional demo account.` : 'You are not signed in.'}</p>
        )}
        <div className="actions">
          {!user?.isDemo && (
            <button
              type="button"
              className="btn btn--teal"
              onClick={() => {
                enterDemo();
                navigate('/challenges');
              }}
            >
              <Icon name="play" />
              Enter demo mode
            </button>
          )}
          <Link className="btn btn--secondary" to="/">
            Go to home
          </Link>
        </div>
      </section>

      <section className="card" aria-labelledby="clock-h">
        <h2 id="clock-h" className="h3">
          Demo clock
        </h2>
        <p>
          Challenge status and countdowns follow this clock. It is labelled in the banner whenever it differs from real time.
        </p>
        <dl className="receipt receipt--plain">
          <div>
            <dt>Clock in use</dt>
            <dd>
              {formatGMT(now)} {shifted ? <span className="tag">Demo time</span> : <span className="tag tag--teal">Real time</span>}
            </dd>
          </div>
          <div>
            <dt>Open challenge</dt>
            <dd>{open ? `Challenge ${open.id}: ${open.title}` : 'None'}</dd>
          </div>
        </dl>
        <div className="btn-grid">
          <button type="button" className="btn btn--secondary" onClick={() => act(() => setClockOffset(0), 'Clock reset to real time.')} disabled={!shifted}>
            <Icon name="clock" />
            Use real time
          </button>
          <button type="button" className="btn btn--secondary" onClick={() => act(() => setClockOffset(clockOffset + HOUR_MS), 'Clock moved forward one hour.')}>
            Forward 1 hour
          </button>
          <button type="button" className="btn btn--secondary" onClick={() => act(() => setClockOffset(clockOffset + DAY_MS), 'Clock moved forward one day.')}>
            Forward 1 day
          </button>
          {open && (
            <button type="button" className="btn btn--secondary" onClick={() => act(() => jumpTo(open.closesAt - 15000), `Clock set to 15 seconds before challenge ${open.id} closes.`)}>
              15 seconds before deadline
            </button>
          )}
          {nextUp && (
            <button type="button" className="btn btn--secondary" onClick={() => act(() => jumpTo(nextUp.opensAt - 15000), `Clock set to 15 seconds before challenge ${nextUp.id} opens.`)}>
              15 seconds before challenge {nextUp.id} opens
            </button>
          )}
          <button type="button" className="btn btn--secondary" onClick={() => act(() => jumpTo(last.closesAt + HOUR_MS), 'Clock set to after the final challenge. No challenge is open.')}>
            After the final challenge
          </button>
        </div>
        <ul className="mini-status" aria-label="Status of each challenge on the demo clock">
          {challenges.map((c) => (
            <li key={c.id}>
              <span>
                {c.id}. {c.title}
              </span>
              <span className={`mini-status__s mini-status__s--${getStatus(c, now)}`}>{STATUS_LABEL[getStatus(c, now)]}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card" aria-labelledby="fail-h">
        <h2 id="fail-h" className="h3">
          Test failure handling
        </h2>
        <label className="check">
          <input type="checkbox" checked={simulateSaveFailure} onChange={(e) => setSimulateSaveFailure(e.target.checked)} />
          <span>Simulate a failed save for entries and profile changes</span>
        </label>
        <p className="muted small">Use this to check that a failed save is reported honestly and your input is kept.</p>
      </section>

      <section className="card card--danger" aria-labelledby="reset-h">
        <h2 id="reset-h" className="h3">
          Reset demo
        </h2>
        <p>Clears all entries, accounts, profile changes and the demo clock in this browser, then regenerates the illustrative schedule.</p>
        <button type="button" className="btn btn--danger" onClick={() => dialogRef.current?.showModal()}>
          <Icon name="refresh" />
          Reset demo data
        </button>
      </section>

      <Notice title="About the motion control">The Pause motion button only stops decorative animation. Deadlines and countdowns always keep running.</Notice>

      <dialog ref={dialogRef} className="dialog" aria-labelledby="dlg-h" aria-describedby="dlg-d">
        <h2 id="dlg-h" className="h3">
          Reset all demo data?
        </h2>
        <p id="dlg-d">This removes every entry and account saved in this browser. This cannot be undone.</p>
        <form method="dialog" className="actions">
          <button className="btn btn--ghost" value="cancel" autoFocus>
            Cancel
          </button>
          <button
            className="btn btn--danger"
            value="confirm"
            onClick={() => {
              resetDemo();
              setMessage('Demo data reset.');
              navigate('/');
            }}
          >
            Yes, reset everything
          </button>
        </form>
      </dialog>
    </div>
  );
}
