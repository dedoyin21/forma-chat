import { useState } from 'react';
import type { FormEvent } from 'react';

interface SignInPageProps {
  onNavigateHome: () => void;
  onNavigateSignUp: () => void;
  onSubmit: (email: string, password: string) => string | null;
}

export default function SignInPage({
  onNavigateHome,
  onNavigateSignUp,
  onSubmit,
}: SignInPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextError = onSubmit(email, password);
    setError(nextError);
  };

  return (
    <div className="min-h-screen bg-[#19130b] text-white overflow-hidden">
      <section className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
        {/* Left side - Branding */}
        <div className="hidden min-h-screen flex-col justify-between bg-[#1e1304] px-10 py-10 lg:flex">
          <div>
            <button onClick={onNavigateHome} className="mb-16 inline-flex items-center gap-4" aria-label="Forma home">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#ff8a00]">
                <span className="text-xl font-bold text-white">F</span>
              </div>
              <span className="text-2xl font-medium text-white">Nexus</span>
            </button>

            <div className="mb-20 max-w-md">
              <h2 className="text-[49px] font-semibold leading-[1.08] tracking-[-0.03em] text-white">
                Your digital office,<br />always open.
              </h2>
              <p className="mt-7 max-w-sm text-[17px] leading-8 text-[#a9aac1]">
                Chat, call, and collaborate — all in one place.<br />No switching tabs, no lost context.
              </p>
            </div>
          </div>

          <div>
            <div className="rounded-2xl border border-white/8 bg-[#2a2114] p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
              <div className="mb-4 flex items-center gap-2 text-sm text-[#bab9c0]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#19c37d]"></span>
                <span>Design team · 4 online</span>
              </div>
              <p className="text-[15px] leading-7 text-white">
                "Switched from 3 tools to Nexus — never looked back."
              </p>
              <p className="mt-3 text-sm text-[#8b8d9a]">— Sarah R., Head of Design at Luma</p>
            </div>

            <div className="mt-8 flex items-center gap-3 text-xs text-[#8b8d9a]">
              <div className="flex -space-x-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ff8a00] text-white font-medium text-sm">AJ</div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2a9df4] text-white font-medium text-sm">SR</div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#18c08a] text-white font-medium text-sm">ML</div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f08fff] text-white font-medium text-sm">PK</div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3f4454] text-white text-xs font-medium">+18</div>
              </div>
              <span className="text-[15px] text-[#7f8292]">Trusted by 2,000+ teams worldwide</span>
            </div>
          </div>
        </div>

        {/* Right side - Form */}
        <div className="flex min-h-screen flex-col justify-center overflow-y-auto bg-[#34332f] px-6 py-8 sm:px-8 lg:px-12">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8">
              <h1 className="text-[42px] font-normal leading-tight text-white">Welcome back</h1>
              <p className="mt-2 text-[16px] text-[#b7b3a9]">Sign in to your workspace</p>
            </div>

            <div className="mb-6 flex gap-3">
              <button
                type="button"
                className="flex-1 rounded-lg border border-[#55514b] bg-[#3c3934] py-2.5 text-[16px] font-medium text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)] transition"
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={onNavigateSignUp}
                className="flex-1 rounded-lg border border-[#55514b] bg-transparent py-2.5 text-[16px] font-medium text-[#d3cec2] transition"
              >
                Create account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="signin-email" className="mb-2 block text-[16px] font-normal text-[#c8c3b7]">
                  Work email
                </label>
                <input
                  id="signin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full rounded-lg border border-[#55514b] bg-[#3c3934] px-4 py-3.5 text-[18px] text-white placeholder-[#8f8a80] outline-none transition focus:border-[#ff8a00] focus:ring-2 focus:ring-[#ff8a00]/20"
                  placeholder="sarah@luma.co"
                />
              </div>

              <div>
                <label htmlFor="signin-password" className="mb-2 block text-[16px] font-normal text-[#c8c3b7]">
                  Password
                </label>
                <input
                  id="signin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-lg border border-[#55514b] bg-[#3c3934] px-4 py-3.5 text-[18px] text-white placeholder-[#8f8a80] outline-none transition focus:border-[#ff8a00] focus:ring-2 focus:ring-[#ff8a00]/20"
                  placeholder="••••••••••"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-[#55514b] bg-[#3c3934] accent-[#ff8a00]"
                  />
                  <span className="text-[15px] text-[#c8c3b7]">Remember me</span>
                </label>
                <button type="button" onClick={onNavigateHome} className="text-[15px] text-[#ff8a00] hover:text-[#ff9f2e]">
                  Forgot password?
                </button>
              </div>

              {error && (
                <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-lg bg-[#ff8a00] py-3.5 text-[18px] font-medium text-white transition hover:bg-[#ff9a1f]"
              >
                Sign in to Nexus
              </button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#55514b]"></div>
              </div>
              <div className="relative flex justify-center">
                <span className="bg-[#34332f] px-2 text-[15px] text-[#b7b3a9]">or continue with</span>
              </div>
            </div>

            <button
              type="button"
              className="w-full rounded-lg border border-[#55514b] bg-[#3c3934] py-3.5 font-medium text-white transition hover:bg-[#454039]"
            >
              <div className="flex items-center justify-center gap-2">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continue with Google
              </div>
            </button>

            <p className="mt-6 text-center text-[13px] text-[#9a968c]">
              By continuing, you agree to our{' '}
              <button type="button" className="text-[#ff8a00] hover:text-[#ff9f2e]">
                Terms
              </button>
              {' '}and{' '}
              <button type="button" className="text-[#ff8a00] hover:text-[#ff9f2e]">
                Privacy Policy
              </button>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
