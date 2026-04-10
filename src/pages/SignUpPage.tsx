import { useState } from 'react';
import type { FormEvent } from 'react';
import { Moon, Sparkles, Sun, UserPlus } from 'lucide-react';

interface SignUpPageProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onNavigateHome: () => void;
  onNavigateSignIn: () => void;
  onSubmit: (name: string, email: string, password: string) => string | null;
}

export default function SignUpPage({
  darkMode,
  onToggleDarkMode,
  onNavigateHome,
  onNavigateSignIn,
  onSubmit,
}: SignUpPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextError = onSubmit(name, email, password);
    setError(nextError);
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(155deg,#fef2f2_0%,#ffedd5_40%,#ecfeff_100%)] px-5 py-8 dark:bg-[linear-gradient(165deg,#020617_0%,#312e81_45%,#0f172a_100%)]">
      <div className="mx-auto w-full max-w-5xl rounded-3xl border border-white/80 bg-white/75 p-5 shadow-2xl shadow-rose-200/20 backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/80 dark:shadow-black/20 sm:p-8">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <button onClick={onNavigateHome} className="font-['Space_Grotesk'] text-xl font-bold text-slate-900 dark:text-slate-100">
            Forma Chat
          </button>
          <button
            onClick={onToggleDarkMode}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {darkMode ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </header>

        <div className="grid gap-8 lg:grid-cols-2">
          <section className="space-y-4 rounded-2xl bg-slate-100 p-6 dark:bg-slate-800/70">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-rose-500">
              <Sparkles size={14} />
              Free signup
            </p>
            <h1 className="font-['Space_Grotesk'] text-3xl font-bold leading-tight text-slate-900 dark:text-slate-100">
              Create your workspace and invite your team in minutes.
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Keep communication human and fast with shared channels, direct messages, and simple scheduling.
            </p>
          </section>

          <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
            <div className="space-y-2">
              <label htmlFor="signup-name" className="text-sm font-semibold text-slate-700 dark:text-slate-200">Full name</label>
              <input
                id="signup-name"
                type="text"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none ring-rose-200 transition focus:border-rose-400 focus:ring dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                placeholder="Jane Cooper"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="signup-email" className="text-sm font-semibold text-slate-700 dark:text-slate-200">Email</label>
              <input
                id="signup-email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none ring-rose-200 transition focus:border-rose-400 focus:ring dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                placeholder="you@company.com"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="signup-password" className="text-sm font-semibold text-slate-700 dark:text-slate-200">Password</label>
              <input
                id="signup-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none ring-rose-200 transition focus:border-rose-400 focus:ring dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                placeholder="At least 6 characters"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-500 dark:bg-amber-300 dark:text-slate-900 dark:hover:bg-amber-200"
            >
              <UserPlus size={16} />
              Create Account
            </button>

            <p className="text-center text-sm text-slate-600 dark:text-slate-300">
              Already have an account?{' '}
              <button type="button" onClick={onNavigateSignIn} className="font-semibold text-rose-500 hover:underline dark:text-amber-300">
                Sign in
              </button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
