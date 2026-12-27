import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { buildChallenges, type Challenge } from '../data/challenges';
import {
  clearState,
  DEMO_EMAIL,
  initialState,
  loadState,
  saveState,
  seedDemo,
  type PersistedState,
  type Profile,
  type Submission,
  type User,
} from './storage';

export type SubmissionDraft = Pick<Submission, 'projectTitle' | 'repoUrl' | 'demoUrl' | 'summary' | 'tools'>;

export class SaveError extends Error {}

interface AppStateValue {
  /** Current time used for statuses and countdowns: real time plus the demo clock offset. */
  now: number;
  clockOffset: number;
  challenges: Challenge[];
  user: User | null;
  profile: Profile | null;
  submissions: Record<number, Submission>;
  submittedCount: number;
  simulateSaveFailure: boolean;
  motionPaused: boolean;
  motionPreference: boolean | null;
  signIn(email: string): { ok: true } | { ok: false; error: string };
  join(name: string, email: string): { ok: true } | { ok: false; error: string };
  enterDemo(): void;
  signOut(): void;
  saveSubmission(challengeId: number, draft: SubmissionDraft): Promise<Submission>;
  saveProfile(profile: Profile): Promise<void>;
  setClockOffset(ms: number): void;
  jumpTo(time: number): void;
  setSimulateSaveFailure(v: boolean): void;
  setMotionPaused(v: boolean): void;
  resetDemo(): void;
}

const Ctx = createContext<AppStateValue | null>(null);

const SAVE_DELAY_MS = 600;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const stateRef = useRef(state);
  stateRef.current = state;

  const [realNow, setRealNow] = useState(() => Date.now());
  const [systemReduced, setSystemReduced] = useState(prefersReducedMotion);

  // One shared one-second tick drives every countdown and status change. The motion
  // control never touches this: pausing motion must not pause deadlines.
  useEffect(() => {
    const id = window.setInterval(() => setRealNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const onChange = () => setSystemReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  /** Persist and apply. Used for non-critical changes where a storage failure is tolerable. */
  const commit = useCallback((next: PersistedState) => {
    try {
      saveState(next);
    } catch {
      /* storage full or blocked: keep in memory for this session */
    }
    stateRef.current = next;
    setState(next);
  }, []);

  /** Persist first, apply only if the save succeeded. Used where a false success would mislead. */
  const commitStrict = useCallback((next: PersistedState) => {
    if (next.simulateSaveFailure) throw new SaveError('Simulated save failure (demo setting).');
    try {
      saveState(next);
    } catch {
      throw new SaveError('Your browser could not save this. Storage may be full or blocked.');
    }
    stateRef.current = next;
    setState(next);
  }, []);

  const now = realNow + state.clockOffset;
  const challenges = useMemo(() => buildChallenges(state.scheduleAnchor), [state.scheduleAnchor]);
  const user = state.session;
  const submissions = (user && state.submissions[user.email]) || {};
  const profile = user ? (state.profiles[user.email] ?? { name: user.name, github: '', linkedin: '' }) : null;
  const motionPaused = state.motionPaused ?? systemReduced;

  useEffect(() => {
    document.documentElement.dataset.motion = motionPaused ? 'paused' : 'on';
  }, [motionPaused]);

  const value: AppStateValue = {
    now,
    clockOffset: state.clockOffset,
    challenges,
    user,
    profile,
    submissions,
    submittedCount: Object.keys(submissions).length,
    simulateSaveFailure: state.simulateSaveFailure,
    motionPaused,
    motionPreference: state.motionPaused,

    signIn(email) {
      const s = stateRef.current;
      if (email === DEMO_EMAIL) {
        commit(seedDemo(s));
        return { ok: true };
      }
      const account = s.accounts[email];
      if (!account) return { ok: false, error: 'No account with this email exists in this browser. Join first, or explore demo mode.' };
      commit({ ...s, session: { name: account.name, email, isDemo: false } });
      return { ok: true };
    },

    join(name, email) {
      const s = stateRef.current;
      if (s.accounts[email] || email === DEMO_EMAIL)
        return { ok: false, error: 'An account with this email already exists in this browser. Sign in instead.' };
      commit({
        ...s,
        accounts: { ...s.accounts, [email]: { name } },
        profiles: { ...s.profiles, [email]: { name, github: '', linkedin: '' } },
        session: { name, email, isDemo: false },
      });
      return { ok: true };
    },

    enterDemo() {
      commit(seedDemo(stateRef.current));
    },

    signOut() {
      commit({ ...stateRef.current, session: null });
    },

    async saveSubmission(challengeId, draft) {
      await wait(SAVE_DELAY_MS);
      const s = stateRef.current;
      const u = s.session;
      if (!u) throw new SaveError('You are signed out. Sign in and try again.');
      const c = buildChallenges(s.scheduleAnchor).find((x) => x.id === challengeId);
      const at = Date.now() + s.clockOffset;
      if (!c) throw new SaveError('This challenge does not exist.');
      if (at < c.opensAt) throw new SaveError('This challenge is not open yet.');
      if (at >= c.closesAt) throw new SaveError('The deadline passed before your entry could be saved.');
      const existing = s.submissions[u.email]?.[challengeId];
      const entry: Submission = {
        challengeId,
        ...draft,
        submittedAt: existing?.submittedAt ?? at,
        updatedAt: at,
      };
      commitStrict({
        ...s,
        submissions: { ...s.submissions, [u.email]: { ...s.submissions[u.email], [challengeId]: entry } },
      });
      return entry;
    },

    async saveProfile(p) {
      await wait(SAVE_DELAY_MS);
      const s = stateRef.current;
      const u = s.session;
      if (!u) throw new SaveError('You are signed out. Sign in and try again.');
      const accounts = s.accounts[u.email] ? { ...s.accounts, [u.email]: { name: p.name } } : s.accounts;
      commitStrict({
        ...s,
        accounts,
        session: { ...u, name: p.name },
        profiles: { ...s.profiles, [u.email]: p },
      });
    },

    setClockOffset(ms) {
      commit({ ...stateRef.current, clockOffset: ms });
    },

    jumpTo(time) {
      commit({ ...stateRef.current, clockOffset: time - Date.now() });
    },

    setSimulateSaveFailure(v) {
      commit({ ...stateRef.current, simulateSaveFailure: v });
    },

    setMotionPaused(v) {
      commit({ ...stateRef.current, motionPaused: v });
    },

    resetDemo() {
      const wasDemo = !!stateRef.current.session?.isDemo;
      const motion = stateRef.current.motionPaused;
      clearState();
      const fresh = { ...initialState(), motionPaused: motion };
      commit(wasDemo ? seedDemo(fresh) : fresh);
    },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppStateValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside AppStateProvider');
  return v;
}
