import { useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SaveError, useApp, type SubmissionDraft } from '../state/AppState';
import { getStatus } from '../lib/status';
import { formatGMT } from '../lib/time';
import { EXAMPLES, validateGithubRepo, validateOptionalHttps, validateRequired, validateSummary, type Validation } from '../lib/validation';
import { ErrorSummary, TextArea, TextField, type SummaryError } from '../components/Fields';
import { Notice, PageHeader } from '../components/Common';
import { Countdown } from '../components/Countdown';
import { Icon } from '../components/Icon';
import { useChallengeFromParams } from './ChallengeDetail';
import NotFound from './NotFound';

type FieldKey = 'projectTitle' | 'repoUrl' | 'demoUrl' | 'summary' | 'confirm';
type Errors = Partial<Record<FieldKey, string>>;

const FIELD_VALIDATORS = {
  projectTitle: (v: string) => validateTitle(v),
  repoUrl: validateGithubRepo,
  demoUrl: validateOptionalHttps,
  summary: validateSummary,
} satisfies Record<Exclude<FieldKey, 'confirm'>, (v: string) => Validation>;

const FIELD_ORDER: FieldKey[] = ['projectTitle', 'repoUrl', 'demoUrl', 'summary', 'confirm'];

function validateTitle(v: string): Validation {
  const r = validateRequired(v, 'a project title');
  if (r.ok && r.value.length > 80) return { ok: false, error: 'Keep the title to 80 characters or fewer.' };
  return r;
}

export default function Submit() {
  const c = useChallengeFromParams();
  const { now, submissions, saveSubmission } = useApp();
  const navigate = useNavigate();
  const existing = c ? submissions[c.id] : undefined;

  const [draft, setDraft] = useState<SubmissionDraft>(() => ({
    projectTitle: existing?.projectTitle ?? '',
    repoUrl: existing?.repoUrl ?? '',
    demoUrl: existing?.demoUrl ?? '',
    summary: existing?.summary ?? '',
    tools: existing?.tools ?? '',
  }));
  const [confirmed, setConfirmed] = useState(!!existing);
  const [errors, setErrors] = useState<Errors>({});
  const [summaryErrors, setSummaryErrors] = useState<SummaryError[]>([]);
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const saveErrorRef = useRef<HTMLDivElement>(null);
  const statusAtMount = useRef(c ? getStatus(c, now) : null);

  if (!c) return <NotFound />;
  const status = getStatus(c, now);
  const isEdit = !!existing;
  // Closed while the form was on screen: keep the student's text visible but stop submission.
  const closedDuringSession = status === 'past' && statusAtMount.current === 'open';

  if (status !== 'open' && !closedDuringSession) {
    return (
      <div className="container stack-lg narrow">
        <PageHeader title={status === 'upcoming' ? 'Not open yet' : 'Submissions closed'} eyebrow={`Challenge ${c.id}: ${c.title}`} />
        <Notice tone="warning" title={status === 'upcoming' ? 'This challenge has not opened' : 'The deadline has passed'}>
          {status === 'upcoming'
            ? `Submissions open ${formatGMT(c.opensAt)}.`
            : `Submissions closed ${formatGMT(c.closesAt)}. ${existing ? 'Your saved entry is unchanged.' : 'No entry was saved for this challenge.'}`}
        </Notice>
        {saveError && <Notice tone="error" title="Your entry was not saved">{saveError}</Notice>}
        <div className="actions">
          <Link className="btn btn--primary" to={`/challenges/${c.id}`}>
            Back to the challenge
          </Link>
          {existing && (
            <Link className="btn btn--secondary" to={`/me/submissions/${c.id}`}>
              View your entry
            </Link>
          )}
          <Link className="btn btn--ghost" to="/challenges">
            All challenges
          </Link>
        </div>
      </div>
    );
  }

  const set = (k: keyof SubmissionDraft) => (e: { target: { value: string } }) => {
    const value = e.target.value;
    setDraft((d) => ({ ...d, [k]: value }));
    if (saveError) setSaveError('');
    // Once a field shows an error, re-check while typing so the error clears as soon as it is fixed
    // (rather than on blur, which would shift the layout under the next tap).
    if (k !== 'tools' && errors[k]) {
      const r = FIELD_VALIDATORS[k](value);
      setErrors((x) => ({ ...x, [k]: r.ok ? undefined : r.error }));
    }
  };

  const runValidation = (): { errors: Errors; clean: SubmissionDraft | null } => {
    const results = {
      projectTitle: validateTitle(draft.projectTitle),
      repoUrl: validateGithubRepo(draft.repoUrl),
      demoUrl: validateOptionalHttps(draft.demoUrl),
      summary: validateSummary(draft.summary),
    };
    const errs: Errors = {};
    (Object.keys(results) as (keyof typeof results)[]).forEach((k) => {
      const r = results[k];
      if (!r.ok) errs[k] = r.error;
    });
    if (!confirmed) errs.confirm = 'Confirm that this entry is your own work.';
    if (Object.keys(errs).length) return { errors: errs, clean: null };
    const v = (r: Validation) => (r.ok ? r.value : '');
    return {
      errors: {},
      clean: {
        projectTitle: v(results.projectTitle),
        repoUrl: v(results.repoUrl),
        demoUrl: v(results.demoUrl),
        summary: v(results.summary),
        tools: draft.tools.trim(),
      },
    };
  };

  /** Inline check when leaving a field, only once it has content or already shows an error. */
  const checkField = (k: keyof typeof FIELD_VALIDATORS) => {
    const value = draft[k];
    if (!value && !errors[k]) return;
    const r = FIELD_VALIDATORS[k](value);
    setErrors((e) => ({ ...e, [k]: r.ok ? undefined : r.error }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (savingRef.current || closedDuringSession) return; // guards against double taps and repeated Enter presses
    setSaveError('');
    const { errors: errs, clean } = runValidation();
    setErrors(errs);
    if (!clean) {
      const list = FIELD_ORDER.filter((k) => errs[k]).map((k) => ({ id: `f-${k}`, message: errs[k]! }));
      setSummaryErrors(list);
      setTimeout(() => summaryRef.current?.focus(), 0);
      return;
    }
    setSummaryErrors([]);
    savingRef.current = true;
    setSaving(true);
    try {
      await saveSubmission(c!.id, clean);
      navigate(`/challenges/${c!.id}/submitted`, { state: { mode: isEdit ? 'updated' : 'created' } });
    } catch (err) {
      setSaveError(err instanceof SaveError ? err.message : 'Something went wrong while saving.');
      setTimeout(() => saveErrorRef.current?.focus(), 0);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <div className="container stack-lg narrow">
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link to={`/challenges/${c.id}`}>
          <Icon name="arrowLeft" size={18} />
          Challenge {c.id}: {c.title}
        </Link>
      </nav>

      <PageHeader
        title={isEdit ? 'Edit your entry' : 'Submit your entry'}
        eyebrow={`Challenge ${c.id} of 6 · ${c.title}`}
        lead={isEdit ? 'Your entry is saved. Changes replace the saved version when you select Save changes.' : 'Fields marked optional can be left blank. Everything else is required.'}
      />

      <div className="deadline-strip">
        <Countdown target={c.closesAt} label="Deadline in" doneText="The deadline has passed. Submissions are closed." variant="compact" />
      </div>

      <form className="card form" noValidate onSubmit={onSubmit} aria-describedby="form-note">
        {closedDuringSession && (
          <Notice tone="warning" title="Submissions have closed">
            The deadline passed at {formatGMT(c.closesAt)}. This form can no longer be submitted.{' '}
            {existing ? 'Your previously saved entry is unchanged.' : 'Your text is still shown so you can copy it.'}
          </Notice>
        )}
        <ErrorSummary ref={summaryRef} errors={summaryErrors} />
        {saveError && (
          <div ref={saveErrorRef} tabIndex={-1} className="focus-target">
            <Notice tone="error" title="Your entry was not saved">
              {saveError} Your answers are still here, so you can try again.
            </Notice>
          </div>
        )}

        <TextField
          id="f-projectTitle"
          label="Project title"
          value={draft.projectTitle}
          onChange={set('projectTitle')}
          onBlur={() => checkField('projectTitle')}
          error={errors.projectTitle}
          autoComplete="off"
          maxLength={120}
        />

        <TextField
          id="f-repoUrl"
          label="GitHub repository link"
          hint={
            <>
              Must start with https://github.com/. Example: <span className="mono">{EXAMPLES.githubRepo}</span>
            </>
          }
          value={draft.repoUrl}
          onChange={set('repoUrl')}
          onBlur={() => checkField('repoUrl')}
          error={errors.repoUrl}
          type="url"
          inputMode="url"
          autoComplete="url"
          spellCheck={false}
          placeholder="https://github.com/"
        />

        <TextField
          id="f-demoUrl"
          label="Live demo link"
          optional
          hint={
            <>
              Must start with https://. Example: <span className="mono">{EXAMPLES.demo}</span>
            </>
          }
          value={draft.demoUrl}
          onChange={set('demoUrl')}
          onBlur={() => checkField('demoUrl')}
          error={errors.demoUrl}
          type="url"
          inputMode="url"
          spellCheck={false}
        />

        <TextArea
          id="f-summary"
          label="Project summary"
          hint="What does it do, who is it for and what are you proud of? 30 to 600 characters."
          value={draft.summary}
          onChange={set('summary')}
          onBlur={() => checkField('summary')}
          error={errors.summary}
          rows={6}
          max={600}
        />

        <TextField
          id="f-tools"
          label="Tools used"
          optional
          hint="For example: React, Python, Claude for code review."
          value={draft.tools}
          onChange={set('tools')}
          maxLength={200}
        />

        <div className={`field ${errors.confirm ? 'field--error' : ''}`}>
          {errors.confirm && (
            <p id="f-confirm-error" className="field__error">
              <Icon name="alert" size={18} />
              <span>
                <span className="sr-only">Error: </span>
                {errors.confirm}
              </span>
            </p>
          )}
          <label className="check">
            <input
              id="f-confirm"
              type="checkbox"
              checked={confirmed}
              onChange={(e) => {
                setConfirmed(e.target.checked);
                if (e.target.checked) setErrors((x) => ({ ...x, confirm: undefined }));
              }}
              aria-invalid={errors.confirm ? true : undefined}
              aria-describedby={errors.confirm ? 'f-confirm-error' : undefined}
            />
            <span>This entry is my own work, and I have credited any tools or code I used.</span>
          </label>
        </div>

        <p id="form-note" className="muted small">
          One entry per challenge. You can edit it until {formatGMT(c.closesAt)}.
        </p>

        <div className="actions">
          <button className="btn btn--primary btn--lg" type="submit" disabled={saving || closedDuringSession}>
            {saving ? (
              <>
                <span className="spinner" aria-hidden="true" />
                Saving...
              </>
            ) : (
              <>
                <Icon name={isEdit ? 'check' : 'upload'} />
                {isEdit ? 'Save changes' : 'Submit entry'}
              </>
            )}
          </button>
          <Link className="btn btn--ghost btn--lg" to={`/challenges/${c.id}`}>
            Cancel
          </Link>
        </div>
        <p className="sr-only" role="status">
          {saving ? 'Saving your entry' : ''}
        </p>
      </form>
    </div>
  );
}
