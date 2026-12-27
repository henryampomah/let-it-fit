import { useRef, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../state/AppState';
import { validateEmail, validateName, validatePassword } from '../lib/validation';
import { ErrorSummary, PasswordField, TextField, type SummaryError } from '../components/Fields';
import { Notice, usePageTitle } from '../components/Common';
import { Icon } from '../components/Icon';

const DESTINATIONS: Record<string, string> = {
  '/challenges': 'Challenges',
  '/me/submissions': 'My entries',
  '/profile': 'Your profile',
  '/rankings': 'Rankings',
  '/community': 'Community',
};

/** Only same-site paths are accepted as a return destination. */
function useNext(): { next: string; label: string | null; query: string } {
  const [params] = useSearchParams();
  const raw = params.get('next') ?? '';
  const safe = raw.startsWith('/') && !raw.startsWith('//') ? raw : '';
  const next = safe || '/';
  const m = safe.match(/^\/challenges\/(\d)(\/submit)?/);
  const label = m ? (m[2] ? `the entry form for challenge ${m[1]}` : `challenge ${m[1]}`) : (DESTINATIONS[safe.split('?')[0]] ?? null);
  return { next, label, query: safe ? `?next=${encodeURIComponent(safe)}` : '' };
}

function DemoNotice() {
  return (
    <Notice title="Prototype sign-in">
      This is a demo. Your password is never stored or sent anywhere. Do not use a real password you use elsewhere.
    </Notice>
  );
}

function DemoEntry({ next }: { next: string }) {
  const { enterDemo } = useApp();
  const navigate = useNavigate();
  return (
    <section className="demo-entry" aria-labelledby="demo-h">
      <h2 id="demo-h" className="h3">
        Just looking?
      </h2>
      <p className="muted">Explore every screen with a fictional student account. No sign-up needed.</p>
      <button
        type="button"
        className="btn btn--teal btn--block"
        onClick={() => {
          enterDemo();
          navigate(next === '/' ? '/challenges' : next);
        }}
      >
        <Icon name="play" />
        Explore demo mode
      </button>
    </section>
  );
}

export function SignIn() {
  usePageTitle('Sign in');
  const { user, signIn } = useApp();
  const navigate = useNavigate();
  const { next, label, query } = useNext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [summary, setSummary] = useState<SummaryError[]>([]);
  const summaryRef = useRef<HTMLDivElement>(null);

  if (user) return <Navigate to={next} replace />;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const em = validateEmail(email);
    const pw = validatePassword(password, 'signin');
    const errs: typeof errors = {};
    if (!em.ok) errs.email = em.error;
    if (!pw.ok) errs.password = pw.error;
    if (em.ok && pw.ok) {
      const r = signIn(em.value);
      if (r.ok) {
        setPassword('');
        navigate(next, { replace: true });
        return;
      }
      errs.email = r.error;
    }
    setErrors(errs);
    const list: SummaryError[] = [];
    if (errs.email) list.push({ id: 'si-email', message: errs.email });
    if (errs.password) list.push({ id: 'si-password', message: errs.password });
    setSummary(list);
    setTimeout(() => summaryRef.current?.focus(), 0);
  }

  return (
    <div className="container auth">
      <div className="auth__panel">
        <header className="page-header">
          <p className="eyebrow">Welcome back</p>
          <h1 tabIndex={-1}>Sign in</h1>
          <p className="lead">Sign in to submit entries and track your progress.</p>
          {label && (
            <p className="return-to">
              <Icon name="arrowRight" size={18} />
              After signing in you will go to {label}.
            </p>
          )}
        </header>
        <form className="card form" noValidate onSubmit={onSubmit}>
          <ErrorSummary ref={summaryRef} errors={summary} />
          <TextField id="si-email" label="Email address" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} spellCheck={false} />
          <PasswordField id="si-password" label="Password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
          <button className="btn btn--primary btn--lg btn--block" type="submit">
            Sign in
          </button>
          <p className="center">
            New here? <Link to={`/join${query}`}>Join the challenge</Link>
          </p>
        </form>
        <DemoNotice />
      </div>
      <DemoEntry next={next} />
    </div>
  );
}

export function Join() {
  usePageTitle('Join');
  const { user, join } = useApp();
  const navigate = useNavigate();
  const { next, label, query } = useNext();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({});
  const [summary, setSummary] = useState<SummaryError[]>([]);
  const summaryRef = useRef<HTMLDivElement>(null);

  if (user) return <Navigate to={next === '/' ? '/challenges' : next} replace />;

  const set = (k: keyof typeof values) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [k]: e.target.value }));

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const n = validateName(values.name);
    const em = validateEmail(values.email);
    const pw = validatePassword(values.password, 'join');
    const errs: typeof errors = {};
    if (!n.ok) errs.name = n.error;
    if (!em.ok) errs.email = em.error;
    if (!pw.ok) errs.password = pw.error;
    if (n.ok && em.ok && pw.ok) {
      const r = join(n.value, em.value);
      if (r.ok) {
        navigate(next === '/' ? '/challenges' : next, { replace: true });
        return;
      }
      errs.email = r.error;
    }
    setErrors(errs);
    const list: SummaryError[] = [];
    if (errs.name) list.push({ id: 'j-name', message: errs.name });
    if (errs.email) list.push({ id: 'j-email', message: errs.email });
    if (errs.password) list.push({ id: 'j-password', message: errs.password });
    setSummary(list);
    setTimeout(() => summaryRef.current?.focus(), 0);
  }

  return (
    <div className="container auth">
      <div className="auth__panel">
        <header className="page-header">
          <p className="eyebrow">Holiday 2026</p>
          <h1 tabIndex={-1}>Join the challenge</h1>
          <p className="lead">Create your account to submit entries. It takes under a minute.</p>
          {label && (
            <p className="return-to">
              <Icon name="arrowRight" size={18} />
              After joining you will go to {label}.
            </p>
          )}
        </header>
        <form className="card form" noValidate onSubmit={onSubmit}>
          <ErrorSummary ref={summaryRef} errors={summary} />
          <TextField id="j-name" label="Full name" hint="Shown on the rankings. You can change it later." autoComplete="name" value={values.name} onChange={set('name')} error={errors.name} />
          <TextField id="j-email" label="Email address" type="email" autoComplete="email" inputMode="email" value={values.email} onChange={set('email')} error={errors.email} spellCheck={false} />
          <PasswordField id="j-password" label="Create a password" hint="At least 8 characters." autoComplete="new-password" value={values.password} onChange={set('password')} error={errors.password} />
          <button className="btn btn--primary btn--lg btn--block" type="submit">
            Create account
          </button>
          <p className="center">
            Already joined? <Link to={`/sign-in${query}`}>Sign in</Link>
          </p>
        </form>
        <DemoNotice />
      </div>
      <DemoEntry next={next} />
    </div>
  );
}
