import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../state/AppState';
import { formatGMT } from '../lib/time';
import { Icon, type IconName } from './Icon';
import { Wordmark } from './Common';

const PRIMARY: { to: string; label: string; icon: IconName }[] = [
  { to: '/challenges', label: 'Challenges', icon: 'grid' },
  { to: '/rankings', label: 'Rankings', icon: 'trophy' },
  { to: '/me/submissions', label: 'Entries', icon: 'list' },
  { to: '/profile', label: 'Profile', icon: 'user' },
];

function initials(name: string) {
  return name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function Header() {
  const { user } = useApp();
  const { pathname } = useLocation();
  // On the home page the hero already offers Join and Sign in, so the header does not repeat them.
  const showAuth = !user && pathname !== '/';
  const authReturn = pathname.startsWith('/sign-in') || pathname.startsWith('/join') ? '' : `?next=${encodeURIComponent(pathname)}`;
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link to="/" className="site-header__brand" aria-label="CBC Holiday Challenge, home">
          <Wordmark />
        </Link>
        <nav className="desk-nav" aria-label="Main">
          <NavLink to="/challenges">Challenges</NavLink>
          <NavLink to="/rankings">Rankings</NavLink>
          <NavLink to="/community">Community</NavLink>
          {user && <NavLink to="/me/submissions">My entries</NavLink>}
        </nav>
        <div className="site-header__actions">
          {user ? (
            <Link to="/profile" className="avatar-link">
              <span className="avatar" aria-hidden="true">
                {initials(user.name)}
              </span>
              <span className="avatar-link__name">{user.name}</span>
              <span className="sr-only">, your profile</span>
            </Link>
          ) : showAuth ? (
            <>
              <Link className="btn btn--ghost btn--sm" to={`/sign-in${authReturn}`}>
                Sign in
              </Link>
              <Link className="btn btn--primary btn--sm hide-sm" to="/join">
                Join
              </Link>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}

function DemoBanner() {
  const { user, clockOffset, now } = useApp();
  const clockShifted = Math.abs(clockOffset) > 1000;
  if (!user?.isDemo && !clockShifted) return null;
  return (
    <div className="demo-banner">
      <div className="container demo-banner__inner">
        <p>
          <strong>Demo mode</strong>
          <span className="demo-banner__sep" aria-hidden="true">
            ·
          </span>
          {user?.isDemo ? 'Fictional data' : 'Prototype data'}
          {clockShifted && (
            <>
              <span className="demo-banner__sep" aria-hidden="true">
                ·
              </span>
              Demo clock: {formatGMT(now)}
            </>
          )}
        </p>
        <Link to="/demo">Demo controls</Link>
      </div>
    </div>
  );
}

function MobileNav() {
  return (
    <nav className="mobile-nav" aria-label="Main">
      {PRIMARY.map((item) => (
        <NavLink key={item.to} to={item.to} className="mobile-nav__item">
          <Icon name={item.icon} size={22} />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

function PauseControl() {
  const { motionPaused, setMotionPaused } = useApp();
  return (
    <button
      type="button"
      className="pause-control"
      aria-pressed={motionPaused}
      onClick={() => setMotionPaused(!motionPaused)}
      title="Pauses decorative animation only. Deadlines and countdowns keep running."
    >
      <Icon name={motionPaused ? 'play' : 'pause'} size={20} />
      <span>{motionPaused ? 'Resume motion' : 'Pause motion'}</span>
    </button>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div>
          <Wordmark />
          <p className="muted small">
            An independent prototype for University of Ghana students. All times are GMT. Challenge content, people and rankings shown here are illustrative.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="footer-links">
            <li>
              <Link to="/challenges">Challenges</Link>
            </li>
            <li>
              <Link to="/rankings">Rankings</Link>
            </li>
            <li>
              <Link to="/community">Community</Link>
            </li>
            <li>
              <Link to="/me/submissions">My entries</Link>
            </li>
            <li>
              <Link to="/demo">Demo controls</Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}

export function Layout() {
  const location = useLocation();
  const prevPath = useRef(location.pathname);

  // Move focus to the new page's heading so keyboard and screen reader users start at the top.
  useEffect(() => {
    if (location.hash) return;
    // Only on a real route change, never on first load (where the skip link should come first).
    if (prevPath.current === location.pathname) return;
    prevPath.current = location.pathname;
    window.scrollTo(0, 0);
    const id = window.setTimeout(() => {
      const h = document.querySelector<HTMLElement>('main h1');
      h?.focus({ preventScroll: true });
    }, 0);
    return () => window.clearTimeout(id);
  }, [location.pathname, location.hash]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <DemoBanner />
      <main id="main" className="site-main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <MobileNav />
      <PauseControl />
    </>
  );
}
