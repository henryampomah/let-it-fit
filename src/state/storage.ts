import { defaultScheduleAnchor, CHALLENGE_LENGTH_MS } from '../data/challenges';

/**
 * Prototype state saved in localStorage. Nothing here is sensitive: passwords are never
 * stored, sent or kept after a form is submitted.
 */
export interface User {
  name: string;
  email: string;
  isDemo: boolean;
}

export interface Profile {
  name: string;
  github: string;
  linkedin: string;
}

export interface Submission {
  challengeId: number;
  projectTitle: string;
  repoUrl: string;
  demoUrl: string;
  summary: string;
  tools: string;
  submittedAt: number;
  updatedAt: number;
}

export interface PersistedState {
  version: 1;
  scheduleAnchor: number;
  /** Demo clock offset in ms, added to real time. 0 means real time. */
  clockOffset: number;
  session: User | null;
  /** Accounts created with Join, keyed by email. Holds names only, never passwords. */
  accounts: Record<string, { name: string }>;
  profiles: Record<string, Profile>;
  submissions: Record<string, Record<number, Submission>>;
  simulateSaveFailure: boolean;
  /** null follows the system reduced-motion preference. */
  motionPaused: boolean | null;
}

const KEY = 'cbc-holiday-prototype-v1';
export const DEMO_EMAIL = 'demo.executive@cbc-demo.example';

export function initialState(now = Date.now()): PersistedState {
  return {
    version: 1,
    scheduleAnchor: defaultScheduleAnchor(now),
    clockOffset: 0,
    session: null,
    accounts: {},
    profiles: {},
    submissions: {},
    simulateSaveFailure: false,
    motionPaused: null,
  };
}

/** Fictional data for demo mode: one saved entry for challenge 1; challenge 2 was missed. */
export function seedDemo(state: PersistedState): PersistedState {
  const submittedAt = state.scheduleAnchor + CHALLENGE_LENGTH_MS / 2;
  return {
    ...state,
    session: { name: 'Demo Executive', email: DEMO_EMAIL, isDemo: true },
    profiles: {
      ...state.profiles,
      [DEMO_EMAIL]: state.profiles[DEMO_EMAIL] ?? {
        name: 'Demo Executive',
        github: 'https://github.com/cbc-demo-exec',
        linkedin: '',
      },
    },
    submissions: {
      ...state.submissions,
      [DEMO_EMAIL]: state.submissions[DEMO_EMAIL] ?? {
        1: {
          challengeId: 1,
          projectTitle: 'Legon Walks (demo entry)',
          repoUrl: 'https://github.com/cbc-demo-exec/legon-walks',
          demoUrl: '',
          summary:
            'Fictional demo entry. A one-screen route finder that lists eight campus locations and gives plain-language walking steps with time estimates.',
          tools: 'React, TypeScript',
          submittedAt,
          updatedAt: submittedAt,
        },
      },
    },
  };
}

export function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initialState();
    const parsed = JSON.parse(raw) as PersistedState;
    if (parsed?.version !== 1 || typeof parsed.scheduleAnchor !== 'number') return initialState();
    return { ...initialState(), ...parsed };
  } catch {
    return initialState();
  }
}

/** Throws if the browser refuses to save, so callers never report a failed save as a success. */
export function saveState(state: PersistedState): void {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function clearState(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
