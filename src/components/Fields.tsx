import { forwardRef, useState, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { Icon } from './Icon';

interface FieldShellProps {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  children: ReactNode;
  counter?: ReactNode;
}

function FieldShell({ id, label, hint, error, optional, children, counter }: FieldShellProps) {
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      <label htmlFor={id} className="field__label">
        {label}
        {optional ? <span className="field__opt"> (optional)</span> : null}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="field__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="field__error">
          <Icon name="alert" size={18} />
          <span>
            <span className="sr-only">Error: </span>
            {error}
          </span>
        </p>
      )}
      {children}
      {counter}
    </div>
  );
}

function describedBy(id: string, hint?: ReactNode, error?: string) {
  return [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined;
}

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
};

export const TextField = forwardRef<HTMLInputElement, InputProps>(function TextField({ id, label, hint, error, optional, ...rest }, ref) {
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional}>
      <input
        ref={ref}
        id={id}
        name={id}
        className="input"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        {...rest}
      />
    </FieldShell>
  );
});

type AreaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> & {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  max?: number;
};

export function TextArea({ id, label, hint, error, optional, max, value, ...rest }: AreaProps) {
  const len = String(value ?? '').trim().length;
  return (
    <FieldShell
      id={id}
      label={label}
      hint={hint}
      error={error}
      optional={optional}
      counter={
        max ? (
          <p className={`field__counter ${len > max ? 'is-over' : ''}`} aria-hidden="true">
            {len} / {max}
          </p>
        ) : null
      }
    >
      <textarea
        id={id}
        name={id}
        className="input input--area"
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        {...rest}
      />
    </FieldShell>
  );
}

export const PasswordField = forwardRef<HTMLInputElement, InputProps>(function PasswordField({ id, label, hint, error, ...rest }, ref) {
  const [visible, setVisible] = useState(false);
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <div className="password">
        <input
          ref={ref}
          id={id}
          name={id}
          className="input"
          type={visible ? 'text' : 'password'}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          {...rest}
        />
        <button type="button" className="password__toggle" aria-pressed={visible} aria-controls={id} onClick={() => setVisible((v) => !v)}>
          <Icon name={visible ? 'eyeOff' : 'eye'} />
          <span>{visible ? 'Hide' : 'Show'}</span>
          <span className="sr-only"> password</span>
        </button>
      </div>
    </FieldShell>
  );
});

export interface SummaryError {
  id: string;
  message: string;
}

/** Listed at the top of a form after a failed submit; receives focus so the problem is announced. */
export const ErrorSummary = forwardRef<HTMLDivElement, { errors: SummaryError[] }>(function ErrorSummary({ errors }, ref) {
  if (errors.length === 0) return null;
  return (
    <div className="error-summary" ref={ref} tabIndex={-1} role="alert" aria-labelledby="error-summary-title">
      <p id="error-summary-title" className="error-summary__title">
        <Icon name="alert" size={20} />
        {errors.length === 1 ? 'There is 1 problem to fix' : `There are ${errors.length} problems to fix`}
      </p>
      <ul>
        {errors.map((e) => (
          <li key={e.id}>
            <a
              href={`#${e.id}`}
              onClick={(ev) => {
                ev.preventDefault();
                document.getElementById(e.id)?.focus();
              }}
            >
              {e.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
});
