import { useEffect, useRef, useState } from 'react';
import { useApp } from '../state/AppState';
import { describeRemaining, formatGMT, remaining } from '../lib/time';

interface Props {
  target: number;
  /** "Closes in" or "Opens in" */
  label: string;
  doneText: string;
  variant?: 'full' | 'compact';
  tone?: 'light' | 'dark';
}

/**
 * Live countdown to a real target time. The digits are hidden from screen readers (they would
 * be announced every second). Assistive tech gets a static sentence with the exact time, plus a
 * single polite announcement when the countdown reaches zero. It stops at zero.
 */
export function Countdown({ target, label, doneText, variant = 'full', tone = 'light' }: Props) {
  const { now } = useApp();
  const r = remaining(target, now);
  const wasDone = useRef(r.done);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    if (r.done && !wasDone.current) setAnnouncement(doneText);
    wasDone.current = r.done;
  }, [r.done, doneText]);

  const urgent = !r.done && r.totalMs < 60 * 60 * 1000;
  const units: [number, string][] = [
    [r.days, r.days === 1 ? 'day' : 'days'],
    [r.hours, 'hrs'],
    [r.minutes, 'min'],
    [r.seconds, 'sec'],
  ];

  return (
    <div className={`countdown countdown--${variant} countdown--${tone} ${urgent ? 'is-urgent' : ''} ${r.done ? 'is-done' : ''}`}>
      <p className="countdown__label">{r.done ? doneText : label}</p>
      {!r.done && (
        <>
          <div className="countdown__digits" aria-hidden="true">
            {units.map(([n, u]) => (
              <span className="countdown__unit" key={u}>
                <span className="countdown__num">{String(n).padStart(2, '0')}</span>
                <span className="countdown__u">{u}</span>
              </span>
            ))}
          </div>
          <p className="sr-only">
            {label} about {describeRemaining(r)}, at {formatGMT(target)}.
          </p>
        </>
      )}
      <p className="countdown__when">{formatGMT(target)}</p>
      <div className="sr-only" aria-live="polite" role="status">
        {announcement}
      </div>
    </div>
  );
}
