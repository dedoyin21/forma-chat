import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Eye,
  EyeOff,
  Github,
  LockKeyhole,
  Mail,
  MessageSquareText,
  Moon,
  Sun,
  User2,
} from 'lucide-react';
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

interface InputFieldProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  icon: ReactNode;
  touched?: boolean;
  error?: string;
  type?: 'text' | 'email' | 'password';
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

function InputField({
  id,
  label,
  value,
  placeholder,
  icon,
  touched,
  error,
  type = 'text',
  revealable,
  revealed,
  onToggleReveal,
  onBlur,
  onChange,
}: InputFieldProps) {
  const hasError = Boolean(touched && error);

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {label}
      </label>
      <div
        className={`relative rounded-2xl border bg-white transition dark:bg-zinc-900 ${
          hasError
            ? 'border-red-300 dark:border-red-500/50'
            : 'border-zinc-200 focus-within:border-[#FB8E0B] dark:border-zinc-700 dark:focus-within:border-[#FB8E0B]'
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
          className="h-14 w-full rounded-2xl bg-transparent pl-12 pr-12 text-[15px] text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-500"
        />
        {revealable && onToggleReveal ? (
          <button
            type="button"
            onClick={onToggleReveal}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 transition hover:text-zinc-700 dark:hover:text-zinc-200"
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
            className="text-xs text-red-500 dark:text-red-300"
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [socialMessage, setSocialMessage] = useState<string | null>(null);
  const [touched, setTouched] = useState<Record<FieldName, boolean>>({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  });

  const currentTitle = title ?? (mode === 'signin' ? 'Welcome Back' : 'Create Account');
  const currentSubtitle =
    subtitle ??
    (mode === 'signin'
      ? 'Welcome back, please enter your details'
      : 'Create your account to start chatting with your team');

  const errors = useMemo(() => {
    const nextErrors: Partial<Record<FieldName, string>> = {};
    const normalizedEmail = email.trim();

    if (mode === 'signup' && !name.trim()) {
      nextErrors.name = 'Please enter your full name.';
    }

    if (!normalizedEmail) {
      nextErrors.email = 'Please enter your work email.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password.trim()) {
      nextErrors.password = 'Please enter your password.';
    } else if (mode === 'signup' && password.trim().length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    if (mode === 'signup') {
      if (!confirmPassword.trim()) {
        nextErrors.confirmPassword = 'Please confirm your password.';
      } else if (confirmPassword !== password) {
        nextErrors.confirmPassword = 'Passwords do not match.';
      }
    }

    return nextErrors;
  }, [confirmPassword, email, mode, name, password]);

  const setFieldTouched = (field: FieldName) => {
    setTouched((current) => ({ ...current, [field]: true }));
  };

  const switchMode = (nextMode: AuthMode) => {
    setServerError(null);
    setSocialMessage(null);

    if (nextMode === mode) {
      return;
    }

    if (nextMode === 'signin') {
      onNavigateSignIn();
      return;
    }

    onNavigateSignUp();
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
    setSocialMessage(`${provider} login is not connected yet.`);
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-[#18181b]' : 'bg-[#f3f3f3]'} px-4 py-4 sm:px-6 sm:py-6`}>
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className={`mx-auto grid min-h-[calc(100vh-2rem)] max-w-[1320px] overflow-hidden rounded-[32px] border ${
          darkMode
            ? 'border-zinc-800 bg-[#111111]'
            : 'border-zinc-200 bg-white'
        } shadow-[0_20px_60px_rgba(15,23,42,0.08)] lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]`}
      >
        <div className="flex flex-col justify-between px-6 py-7 sm:px-10 sm:py-10 lg:px-16 lg:py-14">
          <div>
            <div className="flex items-center justify-between gap-4">
              <button onClick={onNavigateHome} className="inline-flex items-center gap-3" aria-label="Forma home">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FB8E0B] text-white">
                  <MessageSquareText className="h-5 w-5" />
                </span>
                <span className="text-xl font-semibold tracking-[-0.02em]">
                  <span className="text-[#f58a07]">F</span>
                  <span className={darkMode ? 'text-white' : 'text-[#f27106]'}>orma</span>
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleDarkMode}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                  darkMode
                    ? 'border-zinc-700 text-zinc-300 hover:border-zinc-600'
                    : 'border-zinc-200 text-zinc-600 hover:border-zinc-300'
                }`}
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>

            <div className="mx-auto mt-12 w-full max-w-[360px] lg:mt-20">
              <h1 className={`text-[2.2rem] font-semibold tracking-[-0.04em] ${darkMode ? 'text-white' : 'text-zinc-900'}`}>
                {currentTitle}
              </h1>
              <p className={`mt-2 text-sm ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>{currentSubtitle}</p>

              <div className={`mt-8 rounded-2xl p-1 ${darkMode ? 'bg-zinc-900' : 'bg-zinc-100'}`}>
                <div className="relative grid grid-cols-2">
                  <motion.div
                    layout
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className={`absolute inset-y-0 w-1/2 rounded-[14px] ${
                      darkMode ? 'bg-zinc-800' : 'bg-white shadow-sm'
                    } ${mode === 'signin' ? 'left-0' : 'left-1/2'}`}
                  />
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className={`relative z-10 rounded-[14px] px-4 py-3 text-sm font-medium ${
                      mode === 'signin'
                        ? darkMode
                          ? 'text-white'
                          : 'text-zinc-900'
                        : 'text-zinc-500'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className={`relative z-10 rounded-[14px] px-4 py-3 text-sm font-medium ${
                      mode === 'signup'
                        ? darkMode
                          ? 'text-white'
                          : 'text-zinc-900'
                        : 'text-zinc-500'
                    }`}
                  >
                    Signup
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <AnimatePresence initial={false}>
                  {mode === 'signup' ? (
                    <motion.div
                      initial={{ opacity: 0, y: -6, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: 'auto' }}
                      exit={{ opacity: 0, y: -6, height: 0 }}
                      transition={{ duration: 0.22 }}
                    >
                      <InputField
                        id="signup-name"
                        label="Full Name"
                        value={name}
                        placeholder="Jane Cooper"
                        icon={<User2 className="h-4 w-4" />}
                        touched={touched.name}
                        error={errors.name}
                        onBlur={() => setFieldTouched('name')}
                        onChange={setName}
                      />
                    </motion.div>
                  ) : null}
                </AnimatePresence>

                <InputField
                  id="auth-email"
                  label="Email Address"
                  value={email}
                  placeholder="you@company.com"
                  type="email"
                  icon={<Mail className="h-4 w-4" />}
                  touched={touched.email}
                  error={errors.email}
                  onBlur={() => setFieldTouched('email')}
                  onChange={setEmail}
                />

                <InputField
                  id="auth-password"
                  label="Password"
                  value={password}
                  placeholder={mode === 'signin' ? 'Enter password' : 'At least 6 characters'}
                  icon={<LockKeyhole className="h-4 w-4" />}
                  touched={touched.password}
                  error={errors.password}
                  revealable
                  revealed={showPassword}
                  onToggleReveal={() => setShowPassword((current) => !current)}
                  onBlur={() => setFieldTouched('password')}
                  onChange={setPassword}
                />

                <AnimatePresence initial={false}>
                  {mode === 'signup' ? (
                    <motion.div
                      initial={{ opacity: 0, y: -6, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: 'auto' }}
                      exit={{ opacity: 0, y: -6, height: 0 }}
                      transition={{ duration: 0.22 }}
                    >
                      <InputField
                        id="signup-confirm-password"
                        label="Confirm Password"
                        value={confirmPassword}
                        placeholder="Confirm password"
                        icon={<LockKeyhole className="h-4 w-4" />}
                        touched={touched.confirmPassword}
                        error={errors.confirmPassword}
                        revealable
                        revealed={showConfirmPassword}
                        onToggleReveal={() => setShowConfirmPassword((current) => !current)}
                        onBlur={() => setFieldTouched('confirmPassword')}
                        onChange={setConfirmPassword}
                      />
                    </motion.div>
                  ) : null}
                </AnimatePresence>

                <div className="flex items-center justify-between gap-4 pt-1">
                  <label className={`inline-flex items-center gap-3 text-sm ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    <span className="relative flex h-5 w-5 items-center justify-center">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(event) => setRememberMe(event.target.checked)}
                        className="peer h-5 w-5 appearance-none rounded-md border border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900"
                      />
                      <Check className="pointer-events-none absolute h-3.5 w-3.5 text-[#FB8E0B] opacity-0 peer-checked:opacity-100" />
                    </span>
                    Remember me
                  </label>

                  <button type="button" onClick={onNavigateHome} className="text-sm font-medium text-[#f58a07]">
                    Forgot password?
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {serverError ? (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200"
                    >
                      {serverError}
                    </motion.div>
                  ) : null}
                </AnimatePresence>

                <AnimatePresence initial={false}>
                  {socialMessage ? (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                    >
                      {socialMessage}
                    </motion.div>
                  ) : null}
                </AnimatePresence>

                <motion.button
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.99 }}
                  type="submit"
                  disabled={isSubmitting}
                  className="flex h-14 w-full items-center justify-center rounded-2xl bg-[#FB8E0B] text-sm font-semibold text-white transition hover:bg-[#e47e06] disabled:cursor-not-allowed disabled:opacity-75"
                >
                  {isSubmitting ? 'Please wait...' : 'Continue'}
                </motion.button>
              </form>

              <div className="my-6 flex items-center gap-4">
                <div className={`h-px flex-1 ${darkMode ? 'bg-zinc-800' : 'bg-zinc-200'}`} />
                <span className={`text-sm ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Or Continue With</span>
                <div className={`h-px flex-1 ${darkMode ? 'bg-zinc-800' : 'bg-zinc-200'}`} />
              </div>

              <div className="flex items-center justify-center gap-4">
                {socialOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleSocialClick(option.label)}
                    className={`flex h-12 w-12 items-center justify-center rounded-full border transition ${
                      darkMode
                        ? 'border-zinc-700 bg-zinc-900 text-white hover:border-zinc-600'
                        : 'border-zinc-200 bg-white text-zinc-900 hover:border-zinc-300'
                    }`}
                    aria-label={`Continue with ${option.label}`}
                  >
                    {option.icon}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className={`mx-auto mt-10 hidden max-w-[360px] text-center text-sm leading-6 lg:block ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
            Trusted by modern teams to keep conversations, decisions, and collaboration in one place.
          </p>
        </div>

        <div className="relative hidden overflow-hidden bg-[linear-gradient(180deg,#dff0ff_0%,#bfe2ff_100%)] lg:flex lg:items-center lg:justify-center dark:bg-[linear-gradient(180deg,#142338_0%,#1a314f_100%)]">
          <div className="absolute inset-0">
            <div className="absolute left-[22%] top-0 h-full w-px bg-white/35 dark:bg-white/10" />
            <div className="absolute right-[24%] top-0 h-full w-px bg-white/25 dark:bg-white/8" />
            <div className="absolute left-[55%] top-16 h-24 w-px bg-white/25 dark:bg-white/8" />
            <div className="absolute left-[35%] bottom-12 h-20 w-px bg-white/20 dark:bg-white/6" />
          </div>

          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 5, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' }}
            className="relative"
          >
            <div className="absolute inset-0 scale-110 rounded-[42px] bg-[#60b8ff]/30 blur-3xl dark:bg-[#60b8ff]/15" />
            <div className="relative rounded-[40px] bg-[linear-gradient(180deg,#66b8ff_0%,#2d83dd_100%)] p-8 shadow-[0_35px_80px_rgba(57,132,222,0.28)]">
              <div className="rounded-[34px] bg-[linear-gradient(180deg,#1c5ea2_0%,#15497c_100%)] p-8 shadow-[inset_0_2px_10px_rgba(255,255,255,0.12)]">
                <div className="flex h-[320px] w-[290px] flex-col justify-between rounded-[28px] border border-white/10 bg-[radial-gradient(circle_at_top,#2d6fae_0%,#174a7c_70%)] p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-[0.22em] text-sky-100/70">Workspace</p>
                      <p className="mt-1 text-2xl font-semibold tracking-[-0.03em]">Forma</p>
                    </div>
                    <div className="rounded-full bg-white/10 px-3 py-1 text-xs">Secure</div>
                  </div>

                  <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-[32px] bg-[linear-gradient(180deg,#6fd8f0_0%,#4ba6ea_100%)] shadow-[inset_0_8px_20px_rgba(255,255,255,0.25)]">
                    <div className="flex h-24 w-24 items-center justify-center rounded-[26px] bg-[linear-gradient(180deg,#1c5f9d_0%,#174976_100%)] shadow-[0_16px_24px_rgba(4,45,87,0.28)]">
                      <MessageSquareText className="h-10 w-10 text-white" />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="rounded-2xl bg-white/10 px-4 py-3 text-sm text-sky-50/90">Remote teamwork</div>
                    <div className="rounded-2xl bg-white/10 px-4 py-3 text-sm text-sky-50/90">Team collaboration</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>
    </div>
  );
}
