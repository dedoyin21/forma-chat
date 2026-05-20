import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Github,
  LockKeyhole,
  Mail,
  MessageSquareText,
  Moon,
  MonitorPlay,
  ShieldCheck,
  Sparkles,
  SunMedium,
  User2,
  Video,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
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

interface InputFieldProps {
  id: string;
  label: string;
  value: string;
  type?: 'text' | 'email' | 'password';
  placeholder: string;
  icon: ReactNode;
  error?: string;
  touched?: boolean;
  onBlur: () => void;
  onChange: (value: string) => void;
  showToggle?: boolean;
  revealed?: boolean;
  onToggleReveal?: () => void;
}

const workspaceStats = [
  { value: '12k+', label: 'daily conversations' },
  { value: '94%', label: 'faster team handoffs' },
  { value: '4.9/5', label: 'workflow satisfaction' },
];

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
    id: 'microsoft',
    label: 'Microsoft',
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#F25022" d="M2 2h9v9H2z" />
        <path fill="#7FBA00" d="M13 2h9v9h-9z" />
        <path fill="#00A4EF" d="M2 13h9v9H2z" />
        <path fill="#FFB900" d="M13 13h9v9h-9z" />
      </svg>
    ),
  },
  {
    id: 'github',
    label: 'GitHub',
    icon: <Github className="h-5 w-5" />,
  },
];

const testimonials = [
  {
    quote: 'Forma became our calm workspace layer across chat, calls, notes, and AI handoffs.',
    author: 'Sarah Reed',
    role: 'Head of Design, Luma',
  },
  {
    quote: "The interface feels premium without getting in the team's way. That is rare.",
    author: 'Daniel Okafor',
    role: 'Product Lead, Northline',
  },
  {
    quote: 'We replaced scattered tools with one shared operating space and adoption was instant.',
    author: 'Maya Chen',
    role: 'Operations Director, Marlow',
  },
];

const animationEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

const fieldClassName =
  'w-full rounded-2xl border bg-white/70 py-4 pl-12 text-[15px] text-slate-900 shadow-[0_12px_35px_rgba(15,23,42,0.08)] outline-none backdrop-blur-sm transition duration-200 placeholder:text-slate-400 dark:bg-slate-950/50 dark:text-slate-50 dark:placeholder:text-slate-500';

function InputField({
  id,
  label,
  value,
  type = 'text',
  placeholder,
  icon,
  error,
  touched,
  onBlur,
  onChange,
  showToggle,
  revealed,
  onToggleReveal,
}: InputFieldProps) {
  const hasError = Boolean(touched && error);

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium text-slate-700 dark:text-slate-200">
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500">
          {icon}
        </span>
        <input
          id={id}
          type={showToggle ? (revealed ? 'text' : 'password') : type}
          value={value}
          onBlur={onBlur}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${id}-error` : undefined}
          className={`${fieldClassName} ${
            hasError
              ? 'border-rose-300 focus:border-rose-400 focus:ring-4 focus:ring-rose-500/15 dark:border-rose-400/60 dark:focus:border-rose-300'
              : 'border-white/70 focus:border-[#f58a07]/80 focus:ring-4 focus:ring-[#f58a07]/15 dark:border-white/10 dark:focus:border-[#ff9a2f]/70'
          } ${showToggle ? 'pr-14' : 'pr-4'}`}
        />
        {showToggle && onToggleReveal ? (
          <button
            type="button"
            onClick={onToggleReveal}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200"
            aria-label={revealed ? 'Hide password' : 'Show password'}
          >
            {revealed ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        ) : null}
      </div>
      <AnimatePresence initial={false}>
        {hasError ? (
          <motion.p
            id={`${id}-error`}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="text-sm text-rose-500 dark:text-rose-300"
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
  onToggleDarkMode,
  title,
  subtitle,
}: AuthExperienceProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [touched, setTouched] = useState<Record<FieldName, boolean>>({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  });
  const [serverError, setServerError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTestimonialIndex((current) => (current + 1) % testimonials.length);
    }, 5000);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    setServerError(null);
    setInfoMessage(null);
    setTouched({
      name: false,
      email: false,
      password: false,
      confirmPassword: false,
    });
  }, [mode]);

  const fieldErrors = useMemo(() => {
    const nextErrors: Partial<Record<FieldName, string>> = {};
    const emailValue = email.trim();

    if (mode === 'signup' && !name.trim()) {
      nextErrors.name = 'Enter the full name you want visible to teammates.';
    }

    if (!emailValue) {
      nextErrors.email = 'Use your work email to continue.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!password.trim()) {
      nextErrors.password = 'Enter your password.';
    } else if (mode === 'signup' && password.trim().length < 6) {
      nextErrors.password = 'Use at least 6 characters for your password.';
    }

    if (mode === 'signup') {
      if (!confirmPassword.trim()) {
        nextErrors.confirmPassword = 'Confirm your password to finish creating the account.';
      } else if (confirmPassword !== password) {
        nextErrors.confirmPassword = 'Passwords do not match yet.';
      }
    }

    return nextErrors;
  }, [confirmPassword, email, mode, name, password]);

  const currentTitle =
    title ?? (mode === 'signin' ? 'Welcome back to your workspace' : 'Create a workspace account');
  const currentSubtitle =
    subtitle ??
    (mode === 'signin'
      ? 'Sign in to pick up conversations, meetings, and AI handoffs right where you left them.'
      : 'Create your account to start collaborating with your team in one calm, focused space.');

  const markTouched = (field: FieldName) => {
    setTouched((current) => ({ ...current, [field]: true }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setInfoMessage(null);
    setServerError(null);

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

    const hasErrors = requiredFields.some((field) => fieldErrors[field]);
    if (hasErrors) {
      return;
    }

    try {
      setIsSubmitting(true);
      await new Promise((resolve) => {
        window.setTimeout(resolve, 700);
      });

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
    setInfoMessage(`${provider} sign-in is not wired up yet in this local prototype.`);
  };

  const switchMode = (nextMode: AuthMode) => {
    if (nextMode === mode) {
      return;
    }

    if (nextMode === 'signin') {
      onNavigateSignIn();
      return;
    }

    onNavigateSignUp();
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f3efe9] text-slate-900 dark:bg-[#09090b] dark:text-slate-50">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-8 h-72 w-72 rounded-full bg-[#f58a07]/15 blur-3xl dark:bg-[#f58a07]/20" />
        <div className="absolute right-[-6rem] top-20 h-80 w-80 rounded-full bg-sky-300/35 blur-3xl dark:bg-sky-400/15" />
        <div className="absolute bottom-[-3rem] left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-emerald-200/30 blur-3xl dark:bg-emerald-400/10" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-[1600px] items-center px-4 py-4 sm:px-6 lg:px-8">
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: animationEase }}
          className="grid w-full overflow-hidden rounded-[32px] border border-white/70 bg-white/55 shadow-[0_30px_80px_rgba(15,23,42,0.16)] backdrop-blur-xl dark:border-white/10 dark:bg-white/5 dark:shadow-[0_30px_80px_rgba(2,8,23,0.45)] lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]"
        >
          <div className="relative flex min-h-full flex-col border-b border-slate-200/70 px-5 py-5 sm:px-8 sm:py-8 dark:border-white/10 lg:border-b-0 lg:border-r lg:px-12 lg:py-10">
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={onNavigateHome}
                className="inline-flex items-center gap-3 rounded-full border border-white/70 bg-white/70 px-3 py-2 text-left shadow-sm backdrop-blur-sm transition hover:border-[#f58a07]/30 hover:shadow-[0_12px_30px_rgba(245,138,7,0.12)] dark:border-white/10 dark:bg-white/5 dark:hover:border-[#f58a07]/40"
                aria-label="Forma home"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ff9a2f] via-[#f58a07] to-[#d86a00] text-white shadow-[0_14px_28px_rgba(245,138,7,0.28)]">
                  <MessageSquareText className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-[15px] font-semibold tracking-[-0.02em]">Forma</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">Workspace chat</span>
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleDarkMode}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white/70 text-slate-600 shadow-sm transition hover:border-[#f58a07]/30 hover:text-[#f58a07] dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-[#f58a07]/40 dark:hover:text-[#ffb35f]"
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {darkMode ? <SunMedium className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200/70 bg-emerald-50/80 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                Secure login
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/75 px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                <Sparkles className="h-3.5 w-3.5 text-[#f58a07]" />
                AI-ready workspace
              </span>
            </div>

            <div className="mt-8">
              <h1 className="max-w-xl text-[2.4rem] font-semibold leading-[1.04] tracking-[-0.04em] text-slate-950 dark:text-white sm:text-[3.1rem]">
                {currentTitle}
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-7 text-slate-600 dark:text-slate-300 sm:text-[16px]">
                {currentSubtitle}
              </p>
            </div>

            <div className="mt-8 rounded-[28px] border border-white/80 bg-white/72 p-1.5 shadow-[0_14px_36px_rgba(15,23,42,0.08)] backdrop-blur-sm dark:border-white/10 dark:bg-white/5">
              <div className="relative grid grid-cols-2 gap-1">
                <motion.div
                  layout
                  transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                  className={`absolute inset-y-0 w-[calc(50%-0.125rem)] rounded-[22px] bg-gradient-to-r from-[#ffb05a] via-[#f58a07] to-[#df7606] shadow-[0_14px_24px_rgba(245,138,7,0.28)] ${
                    mode === 'signin' ? 'left-0' : 'left-[calc(50%+0.125rem)]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className={`relative z-10 rounded-[22px] px-4 py-3 text-sm font-semibold transition sm:text-[15px] ${
                    mode === 'signin' ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className={`relative z-10 rounded-[22px] px-4 py-3 text-sm font-semibold transition sm:text-[15px] ${
                    mode === 'signup' ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Create account
                </button>
              </div>
            </div>

            <motion.form
              key={mode}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: animationEase }}
              onSubmit={handleSubmit}
              className="mt-8 space-y-5"
            >
              <AnimatePresence initial={false}>
                {mode === 'signup' ? (
                  <motion.div
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -8, height: 0 }}
                    transition={{ duration: 0.28, ease: animationEase }}
                  >
                    <InputField
                      id="signup-name"
                      label="Full name"
                      value={name}
                      placeholder="Jane Cooper"
                      icon={<User2 className="h-5 w-5" />}
                      error={fieldErrors.name}
                      touched={touched.name}
                      onBlur={() => markTouched('name')}
                      onChange={setName}
                    />
                  </motion.div>
                ) : null}
              </AnimatePresence>

              <InputField
                id="auth-email"
                label="Work email"
                type="email"
                value={email}
                placeholder="you@company.com"
                icon={<Mail className="h-5 w-5" />}
                error={fieldErrors.email}
                touched={touched.email}
                onBlur={() => markTouched('email')}
                onChange={setEmail}
              />

              <InputField
                id="auth-password"
                label="Password"
                value={password}
                placeholder={mode === 'signin' ? 'Enter your password' : 'At least 6 characters'}
                icon={<LockKeyhole className="h-5 w-5" />}
                error={fieldErrors.password}
                touched={touched.password}
                onBlur={() => markTouched('password')}
                onChange={setPassword}
                showToggle
                revealed={showPassword}
                onToggleReveal={() => setShowPassword((current) => !current)}
              />

              <AnimatePresence initial={false}>
                {mode === 'signup' ? (
                  <motion.div
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -8, height: 0 }}
                    transition={{ duration: 0.28, ease: animationEase }}
                  >
                    <InputField
                      id="signup-confirm-password"
                      label="Confirm password"
                      value={confirmPassword}
                      placeholder="Re-enter your password"
                      icon={<CheckCircle2 className="h-5 w-5" />}
                      error={fieldErrors.confirmPassword}
                      touched={touched.confirmPassword}
                      onBlur={() => markTouched('confirmPassword')}
                      onChange={setConfirmPassword}
                      showToggle
                      revealed={showConfirmPassword}
                      onToggleReveal={() => setShowConfirmPassword((current) => !current)}
                    />
                  </motion.div>
                ) : null}
              </AnimatePresence>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <label className="inline-flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                  <span className="relative flex h-5 w-5 items-center justify-center">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(event) => setRememberMe(event.target.checked)}
                      className="peer h-5 w-5 appearance-none rounded-md border border-slate-300 bg-white/80 shadow-sm outline-none transition checked:border-[#f58a07] checked:bg-[#f58a07] focus:ring-4 focus:ring-[#f58a07]/15 dark:border-white/15 dark:bg-white/5"
                    />
                    <CheckCircle2 className="pointer-events-none absolute h-3.5 w-3.5 scale-75 text-white opacity-0 transition peer-checked:scale-100 peer-checked:opacity-100" />
                  </span>
                  Keep me signed in on this device
                </label>
                <button
                  type="button"
                  onClick={onNavigateHome}
                  className="text-left text-sm font-semibold text-[#d66f04] transition hover:text-[#f58a07] dark:text-[#ffb35f] dark:hover:text-[#ffc57f]"
                >
                  Forgot password?
                </button>
              </div>

              <AnimatePresence initial={false}>
                {serverError ? (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="rounded-2xl border border-rose-200/80 bg-rose-50/90 px-4 py-3 text-sm text-rose-600 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-200"
                  >
                    {serverError}
                  </motion.div>
                ) : null}
              </AnimatePresence>

              <AnimatePresence initial={false}>
                {infoMessage ? (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="rounded-2xl border border-sky-200/80 bg-sky-50/90 px-4 py-3 text-sm text-sky-700 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-200"
                  >
                    {infoMessage}
                  </motion.div>
                ) : null}
              </AnimatePresence>

              <motion.button
                whileHover={{ y: -1, scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={isSubmitting}
                className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-[#ffb05a] via-[#f58a07] to-[#d66f04] px-5 py-4 text-[15px] font-semibold text-white shadow-[0_18px_34px_rgba(245,138,7,0.32)] transition disabled:cursor-not-allowed disabled:opacity-80"
              >
                <motion.span
                  className="absolute inset-y-0 left-0 bg-white/20"
                  initial={false}
                  animate={{ width: isSubmitting ? '100%' : '0%' }}
                  transition={{ duration: isSubmitting ? 0.7 : 0.2, ease: 'easeInOut' }}
                />
                <span className="relative z-10">
                  {isSubmitting
                    ? mode === 'signin'
                      ? 'Signing you in...'
                      : 'Creating your account...'
                    : mode === 'signin'
                      ? 'Continue to workspace'
                      : 'Create and continue'}
                </span>
                <span className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-white/20 transition group-hover:bg-white/30">
                  {isSubmitting ? (
                    <motion.span
                      animate={{ rotate: 360 }}
                      transition={{ duration: 0.9, repeat: Number.POSITIVE_INFINITY, ease: 'linear' }}
                      className="block h-3.5 w-3.5 rounded-full border-2 border-white/35 border-t-white"
                    />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                </span>
              </motion.button>
            </motion.form>

            <div className="my-8 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200/80 dark:bg-white/10" />
              <span className="text-xs font-medium uppercase tracking-[0.22em] text-slate-400 dark:text-slate-500">
                or continue with
              </span>
              <div className="h-px flex-1 bg-slate-200/80 dark:bg-white/10" />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {socialOptions.map((option) => (
                <motion.button
                  key={option.id}
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSocialClick(option.label)}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/75 bg-white/80 px-4 py-3 text-sm font-medium text-slate-700 shadow-sm transition hover:border-[#f58a07]/30 hover:text-slate-950 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-[#f58a07]/40"
                >
                  {option.icon}
                  <span>{option.label}</span>
                </motion.button>
              ))}
            </div>

            <div className="mt-8 rounded-[28px] border border-white/80 bg-white/65 p-5 backdrop-blur-sm dark:border-white/10 dark:bg-white/5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">Trusted by modern teams</p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Built for messaging, calls, files, and AI collaboration.</p>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1.5 text-xs font-medium text-white dark:bg-white dark:text-slate-900">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  SOC 2-ready UI
                </span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {workspaceStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-slate-200/80 bg-slate-50/90 px-4 py-3 dark:border-white/8 dark:bg-slate-950/35"
                  >
                    <div className="text-xl font-semibold tracking-[-0.03em] text-slate-900 dark:text-white">{stat.value}</div>
                    <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="relative min-h-[420px] overflow-hidden bg-[linear-gradient(145deg,#edf6ff_0%,#d6ebff_42%,#d7f4ee_100%)] px-5 py-8 dark:bg-[linear-gradient(145deg,#08101f_0%,#0f2036_48%,#0b1826_100%)] sm:px-8 lg:min-h-[820px] lg:px-10 lg:py-10">
            <div className="absolute inset-0 opacity-80">
              <div className="absolute inset-y-0 left-[18%] w-px bg-white/35 dark:bg-white/8" />
              <div className="absolute inset-y-0 right-[18%] w-px bg-white/25 dark:bg-white/6" />
              <div className="absolute left-[52%] top-10 h-24 w-px bg-white/25 dark:bg-white/8" />
              <div className="absolute right-12 top-28 h-[4.5rem] w-[4.5rem] rounded-full border border-white/25 bg-white/10 blur-sm dark:border-white/10 dark:bg-white/5" />
            </div>

            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 5.5, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' }}
              className="absolute left-6 top-6 rounded-full border border-white/50 bg-white/70 px-4 py-2 text-sm font-medium text-slate-700 shadow-[0_15px_30px_rgba(15,23,42,0.12)] backdrop-blur dark:border-white/10 dark:bg-white/8 dark:text-slate-200"
            >
              12 teammates online
            </motion.div>

            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 6.4, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' }}
              className="absolute right-6 top-16 rounded-[22px] border border-white/50 bg-white/78 p-4 shadow-[0_16px_40px_rgba(15,23,42,0.12)] backdrop-blur dark:border-white/10 dark:bg-white/8"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ffb668] to-[#f58a07] text-white shadow-[0_12px_24px_rgba(245,138,7,0.28)]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">AI handoff</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">3 summaries ready</div>
                </div>
              </div>
            </motion.div>

            <div className="relative mx-auto mt-[4.5rem] flex h-full max-w-[720px] items-center justify-center lg:mt-8">
              <motion.div
                animate={{ y: [0, -12, 0], rotate: [-7, -5, -7] }}
                transition={{ duration: 7.2, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' }}
                className="absolute left-4 top-[5.5rem] z-10 hidden w-44 rounded-[26px] border border-white/60 bg-white/70 p-4 shadow-[0_24px_50px_rgba(15,23,42,0.14)] backdrop-blur dark:border-white/10 dark:bg-white/8 md:block"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-200">
                    <Video className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">Standup live</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">5 people in room</div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, 10, 0], rotate: [8, 6, 8] }}
                transition={{ duration: 7.8, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' }}
                className="absolute bottom-10 right-4 z-10 hidden w-48 rounded-[28px] border border-white/60 bg-white/72 p-4 shadow-[0_24px_50px_rgba(15,23,42,0.14)] backdrop-blur dark:border-white/10 dark:bg-white/8 md:block"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">Shared board</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">2 comments added</div>
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-sky-100 text-sky-600 dark:bg-sky-400/10 dark:text-sky-200">
                    <MonitorPlay className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-4 h-2 rounded-full bg-slate-200 dark:bg-white/10">
                  <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-sky-400 to-emerald-400" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.7, ease: animationEase, delay: 0.15 }}
                className="relative w-full max-w-[520px]"
              >
                <div className="absolute inset-8 rounded-[40px] bg-[#f58a07]/20 blur-3xl dark:bg-[#f58a07]/12" />
                <div className="relative rounded-[40px] border border-white/60 bg-[linear-gradient(160deg,rgba(255,255,255,0.94),rgba(224,239,255,0.84))] p-5 shadow-[0_35px_90px_rgba(15,23,42,0.18)] backdrop-blur dark:border-white/10 dark:bg-[linear-gradient(160deg,rgba(15,23,42,0.82),rgba(8,15,28,0.92))] sm:p-6">
                  <div className="rounded-[32px] bg-[linear-gradient(165deg,#0f2036_0%,#17365d_42%,#285f8a_100%)] p-5 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] sm:p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium text-sky-100/80">Forma HQ</div>
                        <div className="mt-1 text-[1.65rem] font-semibold tracking-[-0.04em]">Team sync workspace</div>
                      </div>
                      <div className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-sky-50">
                        Active now
                      </div>
                    </div>

                    <div className="mt-6 grid gap-4 sm:grid-cols-[1.2fr_0.8fr]">
                      <div className="rounded-[28px] border border-white/10 bg-white/10 p-4 backdrop-blur">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="text-sm text-sky-100/70">Project room</div>
                            <div className="mt-1 text-lg font-semibold">Office Space rollout</div>
                          </div>
                          <div className="rounded-2xl bg-emerald-400/15 px-3 py-1 text-xs font-medium text-emerald-200">
                            6 online
                          </div>
                        </div>

                        <div className="mt-5 space-y-3">
                          {[
                            {
                              initials: 'SR',
                              name: 'Sarah',
                              text: 'Landing polish is ready for review.',
                              tone: 'from-[#ffb15f] to-[#ff8a00]',
                            },
                            {
                              initials: 'AI',
                              name: 'Forma AI',
                              text: 'I drafted the meeting recap and next actions.',
                              tone: 'from-[#4bd5ff] to-[#2c8dff]',
                            },
                            {
                              initials: 'DO',
                              name: 'Daniel',
                              text: 'Shipping auth flows after final QA.',
                              tone: 'from-[#66e1a7] to-[#2fb57a]',
                            },
                          ].map((item, index) => (
                            <motion.div
                              key={item.name}
                              initial={{ opacity: 0, x: -12 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.45, delay: 0.2 + index * 0.12, ease: animationEase }}
                              className="flex items-start gap-3 rounded-[22px] bg-slate-950/18 p-3"
                            >
                              <div
                                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${item.tone} text-sm font-semibold text-white shadow-[0_12px_24px_rgba(15,23,42,0.2)]`}
                              >
                                {item.initials}
                              </div>
                              <div>
                                <div className="text-sm font-semibold">{item.name}</div>
                                <div className="mt-1 text-sm leading-6 text-sky-50/78">{item.text}</div>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="rounded-[28px] border border-white/10 bg-white/10 p-4 backdrop-blur">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="text-sm text-sky-100/70">Meeting room</div>
                              <div className="mt-1 text-base font-semibold">Creative review</div>
                            </div>
                            <Video className="h-5 w-5 text-sky-100/80" />
                          </div>
                          <div className="mt-4 flex -space-x-3">
                            {['AJ', 'ML', 'PK', '+2'].map((participant, index) => (
                              <div
                                key={participant}
                                className={`flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#17365d] text-sm font-semibold ${
                                  index === 0
                                    ? 'bg-[#ff8a00] text-white'
                                    : index === 1
                                      ? 'bg-[#4bd5ff] text-[#0f2036]'
                                      : index === 2
                                        ? 'bg-[#66e1a7] text-[#0f2036]'
                                        : 'bg-white/12 text-sky-50'
                                }`}
                              >
                                {participant}
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="rounded-[28px] border border-white/10 bg-white/10 p-4 backdrop-blur">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="text-sm text-sky-100/70">Workspace score</div>
                              <div className="mt-1 text-[1.8rem] font-semibold tracking-[-0.04em]">87%</div>
                            </div>
                            <div className="rounded-full bg-white/10 px-3 py-1 text-xs text-sky-50">Focused</div>
                          </div>
                          <div className="mt-4 space-y-3">
                            <div>
                              <div className="mb-2 flex items-center justify-between text-xs text-sky-100/70">
                                <span>Project alignment</span>
                                <span>92%</span>
                              </div>
                              <div className="h-2 rounded-full bg-white/10">
                                <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-[#4bd5ff] to-[#6be7b4]" />
                              </div>
                            </div>
                            <div>
                              <div className="mb-2 flex items-center justify-between text-xs text-sky-100/70">
                                <span>Message response time</span>
                                <span>8 min</span>
                              </div>
                              <div className="h-2 rounded-full bg-white/10">
                                <div className="h-full w-[74%] rounded-full bg-gradient-to-r from-[#ffb15f] to-[#ff8a00]" />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto]">
                    <div className="rounded-[28px] border border-white/70 bg-white/72 p-4 text-slate-900 backdrop-blur dark:border-white/10 dark:bg-slate-950/45 dark:text-white">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                        <Sparkles className="h-3.5 w-3.5 text-[#f58a07]" />
                        Productivity signal
                      </div>
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={testimonialIndex}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.32 }}
                          className="mt-3"
                        >
                          <p className="text-[15px] leading-7 text-slate-700 dark:text-slate-200">
                            "{testimonials[testimonialIndex].quote}"
                          </p>
                          <div className="mt-3 text-sm font-semibold">{testimonials[testimonialIndex].author}</div>
                          <div className="text-sm text-slate-500 dark:text-slate-400">{testimonials[testimonialIndex].role}</div>
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-1">
                      {[
                        { label: 'Encrypted', value: '256-bit' },
                        { label: 'Teams onboarded', value: '2,400+' },
                      ].map((metric) => (
                        <div
                          key={metric.label}
                          className="rounded-[24px] border border-white/70 bg-white/72 px-4 py-4 text-slate-900 shadow-sm backdrop-blur dark:border-white/10 dark:bg-slate-950/45 dark:text-white"
                        >
                          <div className="text-xs uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">{metric.label}</div>
                          <div className="mt-2 text-xl font-semibold tracking-[-0.03em]">{metric.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
