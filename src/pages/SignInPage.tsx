import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

interface SignInPageProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onNavigateHome: () => void;
  onNavigateSignUp: () => void;
  onSubmit: (email: string, password: string) => string | null;
}

export default function SignInPage({
  darkMode,
  onToggleDarkMode,
  onNavigateHome,
  onNavigateSignUp,
  onSubmit,
}: SignInPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextError = onSubmit(email, password);
    setError(nextError);
  };

  return (
    <div className="min-h-screen bg-[#f3f3f3] text-zinc-900">
      <header className="border-b border-zinc-200 bg-[#f3f3f3]">
        <div className="mx-auto flex min-h-16 w-full max-w-340 items-center justify-between px-4 sm:px-6 lg:px-8">
          <button onClick={onNavigateHome} className="text-[24px] font-bold leading-none tracking-[-0.03em] sm:text-[32px]" aria-label="Forma home">
            <span className="text-[#f58a07]">F</span>
            <span className="text-[#f27106]">orma</span>
          </button>

          <div className="hidden items-center gap-8 md:flex">
            <p className="text-sm text-zinc-600">
              Already have an account?{' '}
              <button type="button" onClick={onNavigateSignUp} className="font-semibold text-[#FB8E0B] hover:text-[#e47e06]">
                Sign Up
              </button>
            </p>
            <button type="button" onClick={onNavigateHome} className="text-sm font-medium text-zinc-600 hover:text-[#FB8E0B]">
              Support
            </button>
            <button type="button" onClick={onToggleDarkMode} className="text-sm font-medium text-zinc-600 hover:text-[#FB8E0B]">
              {darkMode ? 'Light' : 'Dark'}
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto grid w-full max-w-340 grid-cols-1 lg:min-h-[calc(100vh-64px)] lg:grid-cols-2">
        <div className="border-b border-zinc-200 bg-[#ededed] px-4 py-8 sm:px-6 lg:border-b-0 lg:border-r lg:px-8 lg:py-10">
          <div className="mx-auto max-w-140">
            <div className="flex h-60 items-center justify-center rounded-2xl bg-[#e5e5e5] sm:h-75 lg:h-85">
              <img src="/video.png" alt="Team meeting illustration" className="h-full w-full object-contain p-6" />
            </div>

            <div className="mt-6 rounded-3xl border border-zinc-200 bg-[#f7f7f7] p-6 sm:p-8">
              <h2 className="text-[32px] font-bold leading-[1.15] tracking-[-0.03em] text-zinc-900">
                Sign in to your account
              </h2>

              <ul className="mt-6 space-y-4">
                <li className="flex items-start gap-3 text-[18px] leading-7 text-zinc-700">
                  <CheckCircle2 size={22} className="mt-1 shrink-0 text-[#FB8E0B]" />
                  Access all your chats and customer threads instantly
                </li>
                <li className="flex items-start gap-3 text-[18px] leading-7 text-zinc-700">
                  <CheckCircle2 size={22} className="mt-1 shrink-0 text-[#FB8E0B]" />
                  Continue where your team left off in real time
                </li>
                <li className="flex items-start gap-3 text-[18px] leading-7 text-zinc-700">
                  <CheckCircle2 size={22} className="mt-1 shrink-0 text-[#FB8E0B]" />
                  Secure workspace with fast, simple onboarding
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="px-4 py-10 sm:px-6 lg:flex lg:items-center lg:px-8">
          <div className="mx-auto w-full max-w-130">
            <h1 className="text-[46px] font-bold leading-[1.1] tracking-[-0.03em] text-zinc-900 sm:text-[56px]">
              Welcome back
            </h1>
            <p className="mt-4 text-[18px] leading-8 text-zinc-600">
              Sign in to continue your customer conversations.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
              <div>
                <label htmlFor="signin-email" className="mb-2 block text-sm font-semibold text-zinc-900">
                  Email address
                </label>
                <input
                  id="signin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3.5 text-[18px] text-zinc-900 outline-none transition focus:border-[#FB8E0B] focus:ring-2 focus:ring-[#FB8E0B]/20"
                  placeholder="you@company.com"
                />
              </div>

              <div>
                <label htmlFor="signin-password" className="mb-2 block text-sm font-semibold text-zinc-900">
                  Password
                </label>
                <input
                  id="signin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3.5 text-[18px] text-zinc-900 outline-none transition focus:border-[#FB8E0B] focus:ring-2 focus:ring-[#FB8E0B]/20"
                  placeholder="Enter your password"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FB8E0B] px-6 py-3.5 text-[18px] font-semibold text-white transition-colors hover:bg-[#e47e06]"
              >
                Sign In
                <ArrowRight size={18} />
              </button>
            </form>

            <div className="relative my-7">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-zinc-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-[#f3f3f3] px-3 text-zinc-500">or</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-zinc-600">
              <button type="button" onClick={onNavigateSignUp} className="font-semibold text-[#FB8E0B] hover:text-[#e47e06]">
                Create an account
              </button>
              <button type="button" onClick={onNavigateHome} className="font-medium hover:text-zinc-900">
                Continue as guest
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
