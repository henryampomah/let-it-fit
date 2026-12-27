// All displayed times are GMT. Ghana observes GMT (UTC+0) all year, so UTC is used.

const DAY_MS = 24 * 60 * 60 * 1000;
export const HOUR_MS = 60 * 60 * 1000;
export { DAY_MS };

const dateTimeFmt = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'UTC',
});

const dateFmt = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

const timeFmt = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
  timeZone: 'UTC',
});

/** "Tue 29 Dec, 09:00 GMT" */
export function formatGMT(ms: number): string {
  const parts = dateTimeFmt.formatToParts(new Date(ms));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('weekday')} ${get('day')} ${get('month')}, ${get('hour')}:${get('minute')} GMT`;
}

/** "Tue 29 Dec" */
export function formatDateGMT(ms: number): string {
  return dateFmt.format(new Date(ms)).replace(',', '');
}

/** "14:03:22 GMT" */
export function formatClockGMT(ms: number): string {
  return `${timeFmt.format(new Date(ms))} GMT`;
}

/** Start of the GMT day containing ms. */
export function startOfDayGMT(ms: number): number {
  const d = new Date(ms);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

export interface Remaining {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
}

/** Time left until `target`, clamped at zero so a countdown stops rather than going negative. */
export function remaining(target: number, now: number): Remaining {
  const totalMs = Math.max(0, target - now);
  const totalSec = Math.floor(totalMs / 1000);
  return {
    totalMs,
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
    done: totalMs === 0,
  };
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Coarse, screen-reader friendly description: "1 day 4 hours", "35 minutes", "under a minute". */
export function describeRemaining(r: Remaining): string {
  if (r.done) return 'no time';
  if (r.days > 0) return r.hours > 0 ? `${plural(r.days, 'day')} ${plural(r.hours, 'hour')}` : plural(r.days, 'day');
  if (r.hours > 0) return r.minutes > 0 ? `${plural(r.hours, 'hour')} ${plural(r.minutes, 'minute')}` : plural(r.hours, 'hour');
  if (r.minutes > 0) return plural(r.minutes, 'minute');
  return 'under a minute';
}

export function greetingFor(ms: number): string {
  const h = new Date(ms).getUTCHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
