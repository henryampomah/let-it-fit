import { Icon, type IconName } from './Icon';
import { ENTRY_LABEL, STATUS_LABEL, type ChallengeStatus, type EntryState } from '../lib/status';

const STATUS_ICON: Record<ChallengeStatus, IconName> = { open: 'clock', upcoming: 'calendar', past: 'lock' };

export function StatusBadge({ status }: { status: ChallengeStatus }) {
  return (
    <span className={`badge badge--${status}`}>
      {status === 'open' ? <span className="pulse-dot" aria-hidden="true" /> : <Icon name={STATUS_ICON[status]} size={16} />}
      <span>
        <span className="sr-only">Status: </span>
        {STATUS_LABEL[status]}
      </span>
    </span>
  );
}

const ENTRY_ICON: Record<EntryState, IconName> = {
  submitted: 'checkCircle',
  pending: 'hourglass',
  missed: 'xCircle',
  notyet: 'calendar',
};

export function EntryBadge({ state }: { state: EntryState }) {
  return (
    <span className={`entry entry--${state}`}>
      <Icon name={ENTRY_ICON[state]} size={16} />
      <span>
        <span className="sr-only">Your entry: </span>
        {ENTRY_LABEL[state]}
      </span>
    </span>
  );
}
