import { useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SaveError, useApp } from '../state/AppState';
import { EXAMPLES, validateGithubProfile, validateLinkedin, validateName, type Validation } from '../lib/validation';
import { ErrorSummary, TextField, type SummaryError } from '../components/Fields';
import { Notice, PageHeader, ProgressTracker } from '../components/Common';
import { Icon } from '../components/Icon';

type Key = 'name' | 'github' | 'linkedin';
const VALIDATORS: Record<Key, (v: string) => Validation> = {
  name: validateName,
  github: validateGithubProfile,
  linkedin: validateLinkedin,
};
const LABELS: Record<Key, string> = { name: 'Display name', github: 'GitHub profile link', linkedin: 'LinkedIn profile link' };

export default function Profile() {
  const { user, profile, saveProfile, signOut } = useApp();
  const navigate = useNavigate();
  const [values, setValues] = useState<Record<Key, string>>({
    name: profile?.name ?? '',
    github: profile?.github ?? '',
    linkedin: profile?.linkedin ?? '',
  });
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [summary, setSummary] = useState<SummaryError[]>([]);
  const [status, setStatus] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  const update = (k: Key) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    setStatus(null);
    // Once a field shows an error, re-check as the student types so the error clears as soon as it is fixed.
    if (errors[k]) {
      const r = VALIDATORS[k](e.target.value);
      setErrors((x) => ({ ...x, [k]: r.ok ? undefined : r.error }));
    }
  };

  const blur = (k: Key) => () => {
    if (!values[k].trim() && k !== 'name') return;
    const r = VALIDATORS[k](values[k]);
    setErrors((x) => ({ ...x, [k]: r.ok ? undefined : r.error }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (savingRef.current) return;
    const results = { name: validateName(values.name), github: validateGithubProfile(values.github), linkedin: validateLinkedin(values.linkedin) };
    const errs: Partial<Record<Key, string>> = {};
    (Object.keys(results) as Key[]).forEach((k) => {
      const r = results[k];
      if (!r.ok) errs[k] = r.error;
    });
    setErrors(errs);
    const list = (Object.keys(errs) as Key[]).map((k) => ({ id: `p-${k}`, message: `${LABELS[k]}: ${errs[k]}` }));
    setSummary(list);
    if (list.length) {
      setStatus(null);
      setTimeout(() => summaryRef.current?.focus(), 0);
      return;
    }
    const clean = {
      name: results.name.ok ? results.name.value : '',
      github: results.github.ok ? results.github.value : '',
      linkedin: results.linkedin.ok ? results.linkedin.value : '',
    };
    savingRef.current = true;
    setSaving(true);
    try {
      await saveProfile(clean);
      setValues(clean);
      setStatus({ tone: 'success', text: 'Profile saved.' });
    } catch (err) {
      setStatus({ tone: 'error', text: `${err instanceof SaveError ? err.message : 'Something went wrong.'} Your changes were not saved and are still in the form.` });
    } finally {
      savingRef.current = false;
      setSaving(false);
      setTimeout(() => statusRef.current?.focus(), 0);
    }
  }

  return (
    <div className="container narrow stack-lg">
      <PageHeader title="Your profile" lead="Judges and other students see your name and links on the rankings." />

      <ProgressTracker compact />

      <form className="card form" noValidate onSubmit={onSubmit}>
        <h2 className="h3">Public details</h2>
        <ErrorSummary ref={summaryRef} errors={summary} />
        {status && (
          <div ref={statusRef} tabIndex={-1} className="focus-target" role={status.tone === 'error' ? 'alert' : 'status'}>
            <Notice tone={status.tone} title={status.tone === 'success' ? 'Saved' : 'Not saved'}>
              {status.text}
            </Notice>
          </div>
        )}

        <TextField id="p-name" label="Display name" value={values.name} onChange={update('name')} onBlur={blur('name')} error={errors.name} autoComplete="name" />

        <TextField
          id="p-github"
          label="GitHub profile link"
          optional
          hint={
            <>
              Links must start with https://. Example: <span className="mono">{EXAMPLES.github}</span>
            </>
          }
          value={values.github}
          onChange={update('github')}
          onBlur={blur('github')}
          error={errors.github}
          type="url"
          inputMode="url"
          spellCheck={false}
          autoComplete="url"
        />

        <TextField
          id="p-linkedin"
          label="LinkedIn profile link"
          optional
          hint={
            <>
              Links must start with https://. Example: <span className="mono">{EXAMPLES.linkedin}</span>
            </>
          }
          value={values.linkedin}
          onChange={update('linkedin')}
          onBlur={blur('linkedin')}
          error={errors.linkedin}
          type="url"
          inputMode="url"
          spellCheck={false}
        />

        <div className="actions">
          <button className="btn btn--primary btn--lg" type="submit" disabled={saving}>
            {saving ? (
              <>
                <span className="spinner" aria-hidden="true" />
                Saving...
              </>
            ) : (
              <>
                <Icon name="check" />
                Save profile
              </>
            )}
          </button>
        </div>
      </form>

      <section className="card" aria-labelledby="account-h">
        <h2 id="account-h" className="h3">
          Account
        </h2>
        <dl className="receipt receipt--plain">
          <div>
            <dt>Email</dt>
            <dd className="break">{user?.email}</dd>
          </div>
          <div>
            <dt>Account type</dt>
            <dd>{user?.isDemo ? 'Demo account with fictional data' : 'Prototype account stored in this browser only'}</dd>
          </div>
        </dl>
        <div className="actions">
          <Link className="btn btn--secondary" to="/me/submissions">
            <Icon name="list" />
            My entries
          </Link>
          {user?.isDemo && (
            <Link className="btn btn--ghost" to="/demo">
              <Icon name="sliders" />
              Demo controls
            </Link>
          )}
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              signOut();
              navigate('/');
            }}
          >
            <Icon name="logout" />
            Sign out
          </button>
        </div>
      </section>
    </div>
  );
}
