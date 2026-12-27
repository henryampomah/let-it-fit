import { Link } from 'react-router-dom';
import { useApp } from '../state/AppState';
import { getOpenChallenge } from '../lib/status';
import { greetingFor } from '../lib/time';
import { Journey, TodayCard } from '../components/ChallengeParts';
import { ProgressTracker, usePageTitle } from '../components/Common';
import { Icon } from '../components/Icon';

function SunriseArt() {
  // Flat-colour illustration: a 9am sun over six steps. The rays turn slowly (optional motion).
  return (
    <svg className="sunrise" viewBox="0 0 320 240" aria-hidden="true" focusable="false">
      <g className="sunrise__rays" stroke="#F47732" strokeWidth="6" strokeLinecap="round">
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return <line key={i} x1={160 + Math.cos(a) * 78} y1={130 + Math.sin(a) * 78} x2={160 + Math.cos(a) * 100} y2={130 + Math.sin(a) * 100} />;
        })}
      </g>
      <circle cx="160" cy="130" r="60" fill="#F47732" />
      <circle cx="160" cy="130" r="38" fill="#FFFFFF" />
      <text x="160" y="142" textAnchor="middle" className="sunrise__text">
        09:00
      </text>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={28 + i * 46} y={214 - i * 8} width="40" height={12 + i * 8} rx="6" fill={i < 2 ? '#17233D' : i === 2 ? '#087F82' : '#E8ECF2'} />
      ))}
    </svg>
  );
}

export default function Home() {
  usePageTitle('Home');
  const { user, now, challenges } = useApp();
  const open = getOpenChallenge(challenges, now);
  const firstName = user?.name.split(' ')[0];

  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__copy">
            {user ? (
              <>
                <p className="eyebrow">{greetingFor(now)}, {firstName}</p>
                <h1 tabIndex={-1} className="display">
                  Ready to build today?
                </h1>
                <p className="lead">
                  {open ? `Challenge ${open.id}, ${open.title}, is open now.` : 'There is no challenge open right now.'} Pick up where you left off, or check your progress.
                </p>
                <div className="hero__actions">
                  <Link className="btn btn--primary btn--lg" to={open ? `/challenges/${open.id}` : '/challenges'}>
                    {open ? "Go to today's challenge" : 'See all challenges'}
                    <Icon name="arrowRight" />
                  </Link>
                  <Link className="btn btn--secondary btn--lg" to="/profile">
                    <Icon name="user" />
                    Your profile
                  </Link>
                </div>
              </>
            ) : (
              <>
                <p className="eyebrow">University of Ghana · Holiday 2026</p>
                <h1 tabIndex={-1} className="display">
                  Six challenges. <span className="display__accent">One holiday.</span> Build something real.
                </h1>
                <p className="lead">
                  The Claude Builders Club Holiday Challenge: a new build brief every two days at 09:00 GMT. Submit before the deadline, climb the rankings and finish the holiday with six projects.
                </p>
                <div className="hero__actions">
                  <Link className="btn btn--primary btn--lg" to="/join">
                    Join the challenge
                    <Icon name="arrowRight" />
                  </Link>
                  <Link className="btn btn--secondary btn--lg" to="/sign-in">
                    Sign in
                  </Link>
                </div>
                <p className="hero__demo">
                  Reviewing the prototype? <Link to="/demo">Explore demo mode</Link> with fictional data, no account needed.
                </p>
              </>
            )}
          </div>
          <div className="hero__art">
            <SunriseArt />
          </div>
        </div>
      </section>

      <div className="container stack-lg home-body">
        <TodayCard />

        {user && <ProgressTracker />}

        <section aria-labelledby="journey-h">
          <div className="section-head">
            <h2 id="journey-h">The six-challenge journey</h2>
            <Link to="/challenges" className="link-arrow">
              All challenges <Icon name="arrowRight" size={18} />
            </Link>
          </div>
          <Journey />
        </section>

        <section aria-labelledby="how-h">
          <h2 id="how-h">How it works</h2>
          <ol className="steps">
            <li className="step">
              <span className="step__icon">
                <Icon name="user" size={24} />
              </span>
              <h3 className="h3">Join in a minute</h3>
              <p className="muted">Create an account with your name and email. Add your GitHub and LinkedIn later.</p>
            </li>
            <li className="step">
              <span className="step__icon">
                <Icon name="code" size={24} />
              </span>
              <h3 className="h3">Build and submit</h3>
              <p className="muted">Each brief stays open for 48 hours. Submit your repository link before the 09:00 GMT deadline.</p>
            </li>
            <li className="step">
              <span className="step__icon">
                <Icon name="trophy" size={24} />
              </span>
              <h3 className="h3">Climb the rankings</h3>
              <p className="muted">Every entry counts. Track your progress out of six and see how you compare.</p>
            </li>
          </ol>
        </section>
      </div>
    </>
  );
}
