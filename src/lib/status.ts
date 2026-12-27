import type { Challenge } from '../data/challenges';

export type ChallengeStatus = 'open' | 'upcoming' | 'past';

/**
 * Entry states shown to a signed-in student.
 * - submitted: a saved entry exists for the challenge
 * - pending: the challenge is open and no entry has been saved yet
 * - missed: the challenge closed without an entry
 * - notyet: the challenge has not opened (not one of the three core states, shown neutrally)
 */
export type EntryState = 'submitted' | 'pending' | 'missed' | 'notyet';

export function getStatus(c: Pick<Challenge, 'opensAt' | 'closesAt'>, now: number): ChallengeStatus {
  if (now < c.opensAt) return 'upcoming';
  if (now < c.closesAt) return 'open';
  return 'past';
}

export function getEntryState(c: Challenge, now: number, hasEntry: boolean): EntryState {
  if (hasEntry) return 'submitted';
  const s = getStatus(c, now);
  if (s === 'open') return 'pending';
  if (s === 'past') return 'missed';
  return 'notyet';
}

export function getOpenChallenge(list: Challenge[], now: number): Challenge | null {
  return list.find((c) => getStatus(c, now) === 'open') ?? null;
}

export function getNextUpcoming(list: Challenge[], now: number): Challenge | null {
  return list.filter((c) => getStatus(c, now) === 'upcoming').sort((a, b) => a.opensAt - b.opensAt)[0] ?? null;
}

export const STATUS_LABEL: Record<ChallengeStatus, string> = {
  open: 'Open',
  upcoming: 'Upcoming',
  past: 'Past',
};

export const ENTRY_LABEL: Record<EntryState, string> = {
  submitted: 'Submitted',
  pending: 'Pending',
  missed: 'Missed',
  notyet: 'Not open yet',
};

export const ENTRY_DESCRIPTION: Record<EntryState, string> = {
  submitted: 'Your entry is saved.',
  pending: 'Open now. You have not submitted yet.',
  missed: 'Closed without an entry.',
  notyet: 'Opens later.',
};
