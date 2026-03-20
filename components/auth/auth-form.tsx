'use client';

import { useState, useCallback, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { validate } from '@/lib/validation';
import { getErrorMessage } from '@/lib/utils';

type Mode = 'login' | 'register';

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  form?: string;
}

export function AuthForm() {
  const { login, register, isLoading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('login');

  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);

  const updateField = useCallback(
    (field: keyof typeof values) =>
      (e: React.ChangeEvent<HTMLInputElement>) => {
        setValues((prev) => ({ ...prev, [field]: e.target.value }));
        // Clear field error on type
        setErrors((prev) => ({ ...prev, [field]: undefined, form: undefined }));
      },
    [],
  );

  const switchMode = useCallback((m: Mode) => {
    setMode(m);
    setErrors({});
    setValues({ name: '', email: '', password: '', confirmPassword: '' });
  }, []);

  const validateForm = (): boolean => {
    const errs: FormErrors = {};

    if (mode === 'register') {
      const nameErr = validate.name(values.name);
      if (nameErr) errs.name = nameErr;
    }

    const emailErr = validate.email(values.email);
    if (emailErr) errs.email = emailErr;

    const pwErr = validate.password(values.password);
    if (pwErr) errs.password = pwErr;

    if (mode === 'register') {
      const confirmErr = validate.passwordConfirm(values.password, values.confirmPassword);
      if (confirmErr) errs.confirmPassword = confirmErr;
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    if (!validateForm()) return;

    try {
      if (mode === 'login') {
        await login({ email: values.email.trim(), password: values.password });
        toast.success(`Welcome back!`);
      } else {
        await register({
          name: values.name.trim(),
          email: values.email.trim(),
          password: values.password,
        });
        toast.success('Account created! Welcome aboard.');
      }
      router.replace('/dashboard');
    } catch (err) {
      setErrors({ form: getErrorMessage(err) });
    }
  };

  const isLogin = mode === 'login';

  return (
    <div
      className="w-full max-w-[420px] rounded-2xl p-8 sm:p-9 animate-slide-up"
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5 mb-7">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'var(--color-accent)' }}
        >
          <LogoMark />
        </div>
        <span className="text-[17px] font-bold tracking-tight" style={{ color: 'var(--color-text)' }}>
          TaskFlow
        </span>
      </div>

      <h1 className="text-xl font-bold mb-1.5" style={{ color: 'var(--color-text)' }}>
        {isLogin ? 'Sign in to your account' : 'Create an account'}
      </h1>
      <p className="text-sm mb-6" style={{ color: 'var(--color-text-2)' }}>
        {isLogin
          ? 'Enter your credentials to continue.'
          : 'Start organizing your work in seconds.'}
      </p>

      {/* Form error banner */}
      {errors.form && (
        <div
          className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-lg mb-4 text-sm animate-fade-in"
          style={{ background: 'var(--color-red-bg)', color: 'var(--color-red)' }}
          role="alert"
        >
          <AlertIcon className="mt-0.5 flex-shrink-0" />
          {errors.form}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {/* Name (register only) */}
        {!isLogin && (
          <Field label="Full name" error={errors.name} required>
            <input
              type="text"
              value={values.name}
              onChange={updateField('name')}
              placeholder="Alex Chen"
              autoComplete="name"
              disabled={isLoading}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? 'err-name' : undefined}
            />
            {errors.name && <FieldError id="err-name">{errors.name}</FieldError>}
          </Field>
        )}

        {/* Email */}
        <Field label="Email" error={errors.email} required>
          <input
            type="email"
            value={values.email}
            onChange={updateField('email')}
            placeholder="you@company.com"
            autoComplete="email"
            disabled={isLoading}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'err-email' : undefined}
          />
          {errors.email && <FieldError id="err-email">{errors.email}</FieldError>}
        </Field>

        {/* Password */}
        <Field label="Password" error={errors.password} required>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={values.password}
              onChange={updateField('password')}
              placeholder={isLogin ? '••••••••' : 'Min. 8 chars, 1 uppercase, 1 number'}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              disabled={isLoading}
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? 'err-password' : undefined}
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--color-text-3)', background: 'none', border: 'none', cursor: 'pointer' }}
              tabIndex={-1}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
          {errors.password && <FieldError id="err-password">{errors.password}</FieldError>}
        </Field>

        {/* Confirm password (register only) */}
        {!isLogin && (
          <Field label="Confirm password" error={errors.confirmPassword} required>
            <input
              type="password"
              value={values.confirmPassword}
              onChange={updateField('confirmPassword')}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              disabled={isLoading}
              aria-invalid={!!errors.confirmPassword}
              aria-describedby={errors.confirmPassword ? 'err-confirm' : undefined}
            />
            {errors.confirmPassword && (
              <FieldError id="err-confirm">{errors.confirmPassword}</FieldError>
            )}
          </Field>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold mt-2 transition-all"
          style={{
            background: isLoading ? 'var(--color-accent-hover)' : 'var(--color-accent)',
            color: 'white',
            border: 'none',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            opacity: isLoading ? 0.8 : 1,
          }}
        >
          {isLoading ? (
            <>
              <Spinner />
              {isLogin ? 'Signing in…' : 'Creating account…'}
            </>
          ) : isLogin ? (
            'Sign in'
          ) : (
            'Create account'
          )}
        </button>
      </form>

      {/* Mode switch */}
      <p className="text-sm text-center mt-5" style={{ color: 'var(--color-text-2)' }}>
        {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
        <button
          type="button"
          onClick={() => switchMode(isLogin ? 'register' : 'login')}
          className="font-medium transition-colors"
          style={{ color: 'var(--color-accent)', background: 'none', border: 'none', cursor: 'pointer' }}
        >
          {isLogin ? 'Sign up' : 'Sign in'}
        </button>
      </p>

      {/* Demo hint */}
      {isLogin && (
        <div
          className="mt-4 px-3 py-2.5 rounded-lg text-xs"
          style={{
            background: 'var(--color-bg-3)',
            color: 'var(--color-text-3)',
          }}
        >
          <span style={{ color: 'var(--color-text-2)' }}>Demo: </span>
          <code style={{ color: 'var(--color-text-2)' }}>demo@taskflow.io</code>
          {' / '}
          <code style={{ color: 'var(--color-text-2)' }}>Demo1234!</code>
        </div>
      )}
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────

function Field({
  label,
  error,
  required,
  children,
}: {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-4">
      <label
        className="block text-xs font-semibold uppercase tracking-wide mb-1.5"
        style={{ color: 'var(--color-text-2)' }}
      >
        {label}
        {required && <span style={{ color: 'var(--color-red)', marginLeft: 2 }}>*</span>}
      </label>
      <div
        className="[&_input]:w-full [&_input]:px-3 [&_input]:py-2 [&_input]:rounded-md [&_input]:text-sm [&_input]:outline-none [&_input]:transition-all"
        style={
          {
            '--input-bg': 'var(--color-bg-3)',
            '--input-border': error ? 'var(--color-red)' : 'var(--color-border-2)',
          } as React.CSSProperties
        }
      >
        <style>{`
          input {
            background: var(--input-bg);
            border: 1px solid var(--input-border);
            color: var(--color-text);
          }
          input:focus {
            border-color: ${error ? 'var(--color-red)' : 'var(--color-accent)'};
            box-shadow: 0 0 0 3px ${error ? 'rgba(240,80,80,0.12)' : 'var(--color-accent-glow)'};
          }
          input:disabled { opacity: 0.6; cursor: not-allowed; }
          input::placeholder { color: var(--color-text-3); }
        `}</style>
        {children}
      </div>
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="mt-1.5 text-xs" style={{ color: 'var(--color-red)' }} role="alert">
      {children}
    </p>
  );
}

function Spinner() {
  return (
    <div
      className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin"
      style={{ borderColor: 'rgba(255,255,255,0.5)', borderTopColor: 'transparent' }}
    />
  );
}

function LogoMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="white">
      <path d="M10 2L3 7v6l7 5 7-5V7L10 2zm0 2.3l5 3.5v4.4l-5 3.6-5-3.6V7.8l5-3.5z" />
      <circle cx="10" cy="10" r="2" />
    </svg>
  );
}

function AlertIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}
