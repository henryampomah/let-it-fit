import { describe, expect, it } from 'vitest';
import { validateGithubProfile, validateGithubRepo, validateLinkedin, validateOptionalHttps, validateSummary, validateEmail } from './validation';
import { getEntryState, getOpenChallenge, getStatus } from './status';
import { buildChallenges, defaultScheduleAnchor } from '../data/challenges';
import { describeRemaining, formatGMT, remaining } from './time';

describe('GitHub profile validation', () => {
  it.each([
    ['https://github.com/ama-dev', 'https://github.com/ama-dev'],
    ['https://www.github.com/ama-dev/', 'https://github.com/ama-dev'],
    ['  https://GitHub.com/ama  ', 'https://github.com/ama'],
    ['', ''],
  ])('accepts %s', (input, out) => {
    expect(validateGithubProfile(input)).toEqual({ ok: true, value: out });
  });

  it.each([
    ['http://github.com/ama', /https:\/\//],
    ['github.com/ama', /Start the link with https:\/\//],
    ['https://github.com.evil.io/ama', /not github\.com/],
    ['https://evilgithub.com/ama', /not github\.com/],
    ['https://githуb.com/ama', /look-alike/], // Cyrillic letter
    ['https://github.com@evil.io/ama', /sign-in details/],
    ['https://github.com:8443/ama', /port/],
    ['https://github.com/', /Add your username/],
    ['https://github.com/ama/repo', /profile link/],
    ['https://github.com/settings', /username/],
    ['https://evil.io/github.com/ama', /not github\.com/],
  ])('rejects %s', (input, msg) => {
    const r = validateGithubProfile(input);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(msg);
  });
});

describe('GitHub repository validation', () => {
  it('requires owner and repo', () => {
    expect(validateGithubRepo('https://github.com/ama/route-finder').ok).toBe(true);
    expect(validateGithubRepo('https://github.com/ama').ok).toBe(false);
    expect(validateGithubRepo('').ok).toBe(false);
  });
});

describe('LinkedIn validation', () => {
  it('accepts profile links', () => {
    expect(validateLinkedin('https://www.linkedin.com/in/ama-mensah')).toEqual({ ok: true, value: 'https://www.linkedin.com/in/ama-mensah' });
    expect(validateLinkedin('https://gh.linkedin.com/in/ama-mensah/').ok).toBe(true);
    expect(validateLinkedin('').ok).toBe(true);
  });
  it.each(['https://linkedin.com.example.org/in/ama', 'https://www.linked-in.com/in/ama', 'https://www.linkedin.com/company/x', 'http://www.linkedin.com/in/ama', 'https://lnkd.in/abc'])('rejects %s', (u) => {
    expect(validateLinkedin(u).ok).toBe(false);
  });
});

describe('other validators', () => {
  it('optional https link', () => {
    expect(validateOptionalHttps('').ok).toBe(true);
    expect(validateOptionalHttps('https://demo.vercel.app').ok).toBe(true);
    expect(validateOptionalHttps('http://demo.vercel.app').ok).toBe(false);
  });
  it('summary length', () => {
    expect(validateSummary('short').ok).toBe(false);
    expect(validateSummary('x'.repeat(40)).ok).toBe(true);
    expect(validateSummary('x'.repeat(601)).ok).toBe(false);
  });
  it('email', () => {
    expect(validateEmail('Ama@Example.com')).toEqual({ ok: true, value: 'ama@example.com' });
    expect(validateEmail('ama@').ok).toBe(false);
  });
});

describe('schedule and status', () => {
  const firstVisit = Date.UTC(2026, 11, 27, 14, 0); // Sun 27 Dec 2026, 14:00 GMT
  const list = buildChallenges(defaultScheduleAnchor(firstVisit));

  it('has exactly one open challenge (challenge 3) on the first visit', () => {
    expect(list.map((c) => getStatus(c, firstVisit))).toEqual(['past', 'past', 'open', 'upcoming', 'upcoming', 'upcoming']);
    expect(getOpenChallenge(list, firstVisit)?.id).toBe(3);
  });

  it('opens at 09:00 GMT and closes 48 hours later', () => {
    expect(formatGMT(list[2].opensAt)).toBe('Sun 27 Dec, 09:00 GMT');
    expect(formatGMT(list[2].closesAt)).toBe('Tue 29 Dec, 09:00 GMT');
  });

  it('changes status exactly at the deadline', () => {
    const c = list[2];
    expect(getStatus(c, c.closesAt - 1)).toBe('open');
    expect(getStatus(c, c.closesAt)).toBe('past');
    expect(getOpenChallenge(list, c.closesAt)?.id).toBe(4);
  });

  it('reports no open challenge after the final deadline', () => {
    expect(getOpenChallenge(list, list[5].closesAt + 1)).toBeNull();
  });

  it('derives entry states', () => {
    expect(getEntryState(list[0], firstVisit, true)).toBe('submitted');
    expect(getEntryState(list[0], firstVisit, false)).toBe('missed');
    expect(getEntryState(list[2], firstVisit, false)).toBe('pending');
    expect(getEntryState(list[4], firstVisit, false)).toBe('notyet');
  });
});

describe('countdown maths', () => {
  it('stops at zero', () => {
    const r = remaining(1000, 5000);
    expect(r.done).toBe(true);
    expect(r.totalMs).toBe(0);
    expect([r.days, r.hours, r.minutes, r.seconds]).toEqual([0, 0, 0, 0]);
  });
  it('splits units', () => {
    const r = remaining(0 + 90061000, 0);
    expect([r.days, r.hours, r.minutes, r.seconds]).toEqual([1, 1, 1, 1]);
    expect(describeRemaining(r)).toBe('1 day 1 hour');
  });
});
