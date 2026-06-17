import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff, Globe, LockKeyhole, Mail, MessageSquareText, User2, ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';

type AuthMode = 'signin' | 'signup';
type SubmitResult = string | null | Promise<string | null>;
type FieldName = 'name' | 'email' | 'password' | 'confirmPassword';

interface AuthExperienceProps {
  darkMode: boolean;
  mode: AuthMode;
  onNavigateHome: () => void;
  onNavigateSignIn: () => void;
  onNavigateSignUp: () => void;
  onSubmitSignIn: (email: string, password: string) => SubmitResult;
  onSubmitSignUp: (name: string, email: string, password: string) => SubmitResult;
  onToggleDarkMode: () => void;
  title?: string;
  subtitle?: string;
}

interface FieldProps {
  id: string;
  type?: 'text' | 'email' | 'password';
  placeholder: string;
  icon: ReactNode;
  value: string;
  error?: string;
  touched?: boolean;
  revealable?: boolean;
  revealed?: boolean;
  onToggleReveal?: () => void;
  onBlur: () => void;
  onChange: (value: string) => void;
}

const socialOptions = [
  {
    id: 'google',
    label: 'Google',
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-.9 2.4-2 3.1l3.2 2.5c1.9-1.8 3-4.4 3-7.5 0-.7-.1-1.4-.2-2H12Z" />
        <path fill="#34A853" d="M6.2 14.3 5.5 16l-2.9 2.3A11 11 0 0 0 12 23c2.9 0 5.3-1 7.1-2.6l-3.2-2.5c-.9.6-2.1 1-3.9 1-2.9 0-5.3-1.9-6.2-4.6Z" />
        <path fill="#4A90E2" d="M2.6 5.7A11 11 0 0 0 1 12c0 2 .5 3.9 1.4 5.7l3.8-3c-.2-.7-.4-1.4-.4-2.2 0-.8.1-1.6.4-2.2l-3.8-3Z" />
        <path fill="#FBBC05" d="M12 5.1c1.6 0 3 .5 4.1 1.5l3-3C17.3 1.9 14.9 1 12 1a11 11 0 0 0-9.4 4.7l3.8 3C7.3 7 9.4 5.1 12 5.1Z" />
      </svg>
    ),
  },
  {
    id: 'apple',
    label: 'Apple',
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M16.7 12.6c0-2.1 1.7-3.1 1.8-3.2-1-.1-2.6-1.1-4.1-1.1-1.7 0-2.5 1-3.4 1-.9 0-2-.9-3.3-.9-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.3.9 1.3 1.9 2.7 3.3 2.7 1.3-.1 1.8-.8 3.4-.8s2.1.8 3.4.8c1.4 0 2.3-1.2 3.2-2.5 1-1.5 1.4-3 1.4-3.1-.1 0-2.8-1.1-2.8-4.7Zm-3.3-6.3c.7-.9 1.2-2.1 1-3.3-1 .1-2.3.7-3 1.6-.7.8-1.2 2-1 3.2 1.1.1 2.3-.6 3-1.5Z"
        />
      </svg>
    ),
  },
];

function AuthField({
  id,
  type = 'text',
  placeholder,
  icon,
  value,
  error,
  touched,
  revealable,
  revealed,
  onToggleReveal,
  onBlur,
  onChange,
}: FieldProps) {
  const hasError = Boolean(touched && error);

  return (
    <div>
      <div
        className={`relative rounded-2xl border transition ${
          hasError ? 'border-red-300' : 'border-zinc-300 focus-within:border-[#FB8E0B]'
        }`}
      >
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400">
          {icon}
        </span>
        <input
          id={id}
          type={revealable ? (revealed ? 'text' : 'password') : type}
          value={value}
          onBlur={onBlur}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-invalid={hasError}
          className="h-11 w-full leading-5 rounded-2xl bg-transparent pl-12 pr-12 text-[15px] text-zinc-900 outline-none placeholder:text-zinc-500 dark:text-white dark:placeholder:text-zinc-400"
        />
        {revealable && onToggleReveal ? (
          <button
            type="button"
            onClick={onToggleReveal}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 transition hover:text-zinc-700"
            aria-label={revealed ? 'Hide password' : 'Show password'}
          >
            {revealed ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        ) : null}
      </div>
      <AnimatePresence initial={false}>
        {hasError ? (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="mt-2 text-sm text-red-500"
          >
            {error}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default function AuthExperience({
  darkMode,
  mode,
  onNavigateHome,
  onNavigateSignIn,
  onNavigateSignUp,
  onSubmitSignIn,
  onSubmitSignUp,
}: AuthExperienceProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [socialMessage, setSocialMessage] = useState<string | null>(null);
  const [touched, setTouched] = useState<Record<FieldName, boolean>>({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  });

  const heading =
    mode === 'signin' ? 'Enter your email to sign in' : 'Create your account';
  const subheading =
    mode === 'signin'
      ? 'Or choose another way to sign in.'
      : 'Use your details to create your account.';

  const errors = useMemo(() => {
    const nextErrors: Partial<Record<FieldName, string>> = {};
    const normalizedEmail = email.trim();

    if (mode === 'signup' && !name.trim()) {
      nextErrors.name = 'Enter your full name.';
    }

    if (!normalizedEmail) {
      nextErrors.email = 'Enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!password.trim()) {
      nextErrors.password = 'Enter your password.';
    } else if (mode === 'signup' && password.trim().length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    if (mode === 'signup') {
      if (!confirmPassword.trim()) {
        nextErrors.confirmPassword = 'Confirm your password.';
      } else if (confirmPassword !== password) {
        nextErrors.confirmPassword = 'Passwords do not match.';
      }
    }

    return nextErrors;
  }, [confirmPassword, email, mode, name, password]);

  const markTouched = (field: FieldName) => {
    setTouched((current) => ({ ...current, [field]: true }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);
    setSocialMessage(null);

    const requiredFields: FieldName[] =
      mode === 'signin'
        ? ['email', 'password']
        : ['name', 'email', 'password', 'confirmPassword'];

    setTouched((current) => {
      const nextTouched = { ...current };
      requiredFields.forEach((field) => {
        nextTouched[field] = true;
      });
      return nextTouched;
    });

    const hasErrors = requiredFields.some((field) => errors[field]);
    if (hasErrors) {
      return;
    }

    try {
      setIsSubmitting(true);
      const result =
        mode === 'signin'
          ? await onSubmitSignIn(email, password)
          : await onSubmitSignUp(name, email, password);

      if (result) {
        setServerError(result);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSocialClick = (provider: string) => {
    setServerError(null);
    setSocialMessage(`${provider} sign-in is not connected yet.`);
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-[#111111] text-white' : 'bg-white text-zinc-900'} px-5 py-5 sm:px-6 sm:py-6`}>
      <div className="mx-auto flex min-h-[calc(100vh-2.5rem)] w-full max-w-295 flex-col">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onNavigateHome}
            aria-label="Forma home"
            className="inline-flex items-center gap-2"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FB8E0B] text-white">
              <MessageSquareText className="h-4 w-4" />
            </span>
            <span className="text-base font-semibold tracking-[-0.04em]">
              <span className="text-[#f58a07]">F</span>
              <span className={darkMode ? 'text-white' : 'text-zinc-900'}>orma</span>
            </span>
          </button>
          
          {mode === 'signin' ? (
            <div className="flex items-center gap-1 text-[13px]">
              <span className={darkMode ? 'text-zinc-400' : 'text-zinc-500'}>New to Forma?</span>
              <button
                type="button"
                onClick={onNavigateSignUp}
                className="font-semibold text-[#0f62a8] hover:underline inline-flex items-center gap-1"
              >
                Create an account
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-[13px]">
              <span className={darkMode ? 'text-zinc-400' : 'text-zinc-500'}>Already have an account?</span>
              <button
                type="button"
                onClick={onNavigateSignIn}
                className="font-semibold text-[#0f62a8] hover:underline inline-flex items-center gap-1"
              >
                Sign in
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mx-auto flex w-full flex-1 flex-col items-center justify-center pt-8"
        >
          <h1 className="text-center text-[2.25rem] font-bold leading-[1.05] tracking-[-0.05em] sm:text-[2.9rem]">
            {heading}
          </h1>
          <p className={`mt-6 text-center text-[0.98rem] sm:text-[1rem] ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
            {subheading}
          </p>

          <form onSubmit={handleSubmit} className="mt-8 w-full max-w-100">
            <div className="space-y-3">
              <AnimatePresence initial={false}>
                {mode === 'signup' ? (
                  <motion.div
                    initial={{ opacity: 0, y: -6, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -6, height: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <AuthField
                      id="signup-name"
                      placeholder="Full name"
                      icon={<User2 className="h-5 w-5" />}
                      value={name}
                      error={errors.name}
                      touched={touched.name}
                      onBlur={() => markTouched('name')}
                      onChange={setName}
                    />
                  </motion.div>
                ) : null}
              </AnimatePresence>

              <AuthField
                id="auth-email"
                type="email"
                placeholder="Email"
                icon={<Mail className="h-5 w-5" />}
                value={email}
                error={errors.email}
                touched={touched.email}
                onBlur={() => markTouched('email')}
                onChange={setEmail}
              />

              <AuthField
                id="auth-password"
                placeholder="Password"
                icon={<LockKeyhole className="h-5 w-5" />}
                value={password}
                error={errors.password}
                touched={touched.password}
                revealable
                revealed={showPassword}
                onToggleReveal={() => setShowPassword((current) => !current)}
                onBlur={() => markTouched('password')}
                onChange={setPassword}
              />

              <AnimatePresence initial={false}>
                {mode === 'signup' ? (
                  <motion.div
                    initial={{ opacity: 0, y: -6, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -6, height: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <AuthField
                      id="signup-confirm-password"
                      placeholder="Confirm password"
                      icon={<LockKeyhole className="h-5 w-5" />}
                      value={confirmPassword}
                      error={errors.confirmPassword}
                      touched={touched.confirmPassword}
                      revealable
                      revealed={showConfirmPassword}
                      onToggleReveal={() => setShowConfirmPassword((current) => !current)}
                      onBlur={() => markTouched('confirmPassword')}
                      onChange={setConfirmPassword}
                    />
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>

            <AnimatePresence initial={false}>
              {serverError ? (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                  {serverError}
                </motion.div>
              ) : null}
            </AnimatePresence>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-4 h-13 w-full rounded-2xl bg-[#FB8E0B] text-[15px] font-semibold text-white transition hover:bg-[#e47e06] disabled:cursor-not-allowed disabled:opacity-75 inline-flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <span>Please wait...</span>
                </>
              ) : (
                <>
                  <span>
                    {mode === 'signin' ? 'Sign In' : 'Create Account'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 flex w-full items-center gap-4 max-w-100">
            <div className="h-px flex-1 bg-[#dbd5d5] dark:bg-zinc-800" />
            <span className="text-[0.85rem] uppercase tracking-normal text-black font-semibold dark:text-zinc-300">
              OR SIGN IN WITH
            </span>
            <div className="h-px flex-1 bg-[#dbd5d5] dark:bg-zinc-800" />
          </div>

          <div className="mt-6 grid w-full grid-cols-1 gap-3 sm:grid-cols-2 max-w-100">
            {socialOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => handleSocialClick(option.label)}
                className="flex h-13 items-center justify-center gap-3 rounded-2xl border-2 border-zinc-300 text-[15px] font-semibold text-black transition hover:border-zinc-400 dark:border-zinc-700 dark:text-white dark:hover:border-zinc-600"
              >
                {option.icon}
                <span>{option.label}</span>
              </button>
            ))}
          </div>

          <AnimatePresence initial={false}>
            {socialMessage ? (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className={`mt-4 text-sm ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}
              >
                {socialMessage}
              </motion.div>
            ) : null}
          </AnimatePresence>

          <p className="mt-7 text-center text-[1.12rem] font-semibold">
            Having trouble?{' '}
            <button type="button" className="font-semibold text-[#0f62a8]">
              Try entering a workspace URL
            </button>
          </p>
        </motion.div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[16px] text-[#5c5b5b] dark:text-zinc-400">
          <button type="button">Privacy &amp; Terms</button>
          <button type="button">Contact Us</button>
          <button type="button" className="inline-flex items-center gap-2">
            <Globe className="h-4 w-4" />
            Change region
          </button>
        </div>
      </div>
    </div>
  );
}
