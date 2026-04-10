import { ArrowRight, CheckCircle2, Moon, Sparkles, Sun } from 'lucide-react';
import Navbar from '../components/navbar';

interface HeroLandingProps {
  onSignIn: () => void;
  onSignUp: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

const highlights = [
  'Live team messaging',
  '1:1 and group calls',
  'Secure workspace login',
  'Calendar and meeting planning',
];

const stats = [
  { label: 'Teams launched', value: '1.2K+' },
  { label: 'Messages delivered', value: '8.4M' },
  { label: 'Weekly uptime', value: '99.98%' },
];

export default function HeroLanding({ onSignIn, onSignUp, darkMode, onToggleDarkMode }: HeroLandingProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_20%_20%,#fde68a_0%,transparent_34%),radial-gradient(circle_at_80%_15%,#bae6fd_0%,transparent_30%),radial-gradient(circle_at_70%_80%,#fecdd3_0%,transparent_28%),linear-gradient(160deg,#f8fafc_0%,#fff7ed_48%,#ecfeff_100%)] text-slate-900 dark:bg-[radial-gradient(circle_at_20%_20%,#7c2d12_0%,transparent_34%),radial-gradient(circle_at_80%_15%,#0c4a6e_0%,transparent_30%),radial-gradient(circle_at_70%_80%,#881337_0%,transparent_28%),linear-gradient(170deg,#020617_0%,#0f172a_45%,#111827_100%)] dark:text-slate-100">
      <div className="pointer-events-none absolute inset-0 opacity-50 [background-image:linear-gradient(to_right,rgba(15,23,42,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.04)_1px,transparent_1px)] [background-size:42px_42px] dark:[background-image:linear-gradient(to_right,rgba(226,232,240,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(226,232,240,0.07)_1px,transparent_1px)]" />

      <Navbar />

      <main className="relative z-10 mx-auto grid max-w-7xl gap-12 px-6 pb-16 pt-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-10 lg:pt-20">
        <section className="space-y-8">
          <p className="inline-flex items-center gap-2 rounded-full border border-orange-300/70 bg-white/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-orange-600 dark:border-amber-300/40 dark:bg-slate-900/80 dark:text-amber-200">
            Human-first collaboration
          </p>

          <h1 className="font-['Space_Grotesk'] text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Build real team momentum with a landing experience that feels alive.
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-700 dark:text-slate-300 sm:text-lg">
            Forma Chat combines calls, messaging, and planning in one focused workspace so your team can ship faster and stay connected without app-hopping.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onSignUp}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-400 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-300/40 transition hover:-translate-y-0.5"
            >
              Start Free
              <ArrowRight size={16} />
            </button>
            <button
              onClick={onSignIn}
              className="rounded-2xl border border-slate-300/80 bg-white/80 px-6 py-3 text-sm font-bold text-slate-700 transition hover:border-orange-300 hover:text-orange-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              I already have an account
            </button>
          </div>

          <ul id="why" className="grid gap-3 sm:grid-cols-2">
            {highlights.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2 rounded-xl border border-white/80 bg-white/70 p-3 text-sm font-medium text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200"
              >
                <CheckCircle2 size={16} className="text-orange-500 dark:text-amber-300" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="relative">
          <div className="absolute -inset-8 -z-10 rounded-[2rem] bg-gradient-to-br from-orange-300/30 via-amber-200/30 to-cyan-300/30 blur-2xl dark:from-orange-500/20 dark:via-amber-400/10 dark:to-cyan-300/10" />
          <div className="space-y-5 rounded-[2rem] border border-slate-200/70 bg-white/80 p-6 shadow-2xl shadow-slate-300/20 backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/85 dark:shadow-black/20">
            <div className="flex items-center justify-between">
              <span className="font-['Space_Grotesk'] text-lg font-semibold">Team Pulse</span>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">Live</span>
            </div>

            <div className="space-y-4" id="features">
              <div className="rounded-2xl bg-slate-100 p-4 dark:bg-slate-800">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Daily standup</p>
                <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">9:30 AM in Product Ops room</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-orange-100 p-4 dark:bg-orange-900/30">
                  <p className="text-xs font-semibold uppercase text-orange-600 dark:text-orange-200">Voice rooms</p>
                  <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">24</p>
                </div>
                <div className="rounded-2xl bg-cyan-100 p-4 dark:bg-cyan-900/30">
                  <p className="text-xs font-semibold uppercase text-cyan-700 dark:text-cyan-200">Files shared</p>
                  <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">513</p>
                </div>
              </div>
            </div>

            <div id="stats" className="grid grid-cols-3 gap-2">
              {stats.map((stat) => (
                <article key={stat.label} className="rounded-xl border border-slate-200 bg-white p-3 text-center dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{stat.value}</p>
                  <p className="mt-1 text-[11px] uppercase tracking-wider text-slate-500">{stat.label}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
