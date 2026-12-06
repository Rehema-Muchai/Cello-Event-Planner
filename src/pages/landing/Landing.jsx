import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Sparkles, Mic, Wallet, Briefcase, UserCheck, FileText, Bell,
  ArrowRight, CheckCircle2, LayoutDashboard, Zap, Shield, Globe,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../../components/ui/ThemeToggle';

const features = [
  {
    icon: LayoutDashboard,
    title: 'The Event Hub',
    description: 'A Notion-style workspace for every event. Overview, Budget, Vendors, Tasks, Echo, Gate, Photos and Reports — all in one tabbed command center.',
    color: 'text-violet dark:text-violet-glow',
    bg: 'bg-violet/10',
  },
  {
    icon: Mic,
    title: 'Cello Echo AI',
    description: 'Speak your planning meetings out loud. Echo transcribes the session and extracts actionable tasks straight onto your Kanban board.',
    color: 'text-gold dark:text-gold-glow',
    bg: 'bg-gold/10',
  },
  {
    icon: Wallet,
    title: 'Budget Control',
    description: 'Set a budget limit, log expenses, and watch a live utilization bar glow from violet to gold to red before you overspend.',
    color: 'text-green-500',
    bg: 'bg-green-500/10',
  },
  {
    icon: Briefcase,
    title: 'Vendor Rolodex',
    description: 'A persistent CRM of trusted suppliers. Save a vendor once, import them into any future event with a single click.',
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
  },
  {
    icon: UserCheck,
    title: 'Gate Dashboard',
    description: 'Real-time check-ins at the door. A live counter syncs instantly across every device your volunteers are holding.',
    color: 'text-green-500',
    bg: 'bg-green-500/10',
  },
  {
    icon: FileText,
    title: 'Post-Event Report',
    description: 'When the event ends, Cello aggregates finances, tasks and attendance into an executive success score out of 100.',
    color: 'text-gold dark:text-gold-glow',
    bg: 'bg-gold/10',
  },
];

const steps = [
  { num: '01', title: 'Plan with AI', text: 'Launch the Event Wizard, capture planning meetings with Cello Echo, and let AI build your task board.' },
  { num: '02', title: 'Execute in real-time', text: 'Manage budgets, vendors and gate check-ins live — every device stays synced through Firestore listeners.' },
  { num: '03', title: 'Measure & improve', text: 'Close the event and receive an automatic analytics report with a success score and executive summary.' },
];

export default function Landing() {
  const { currentUser } = useAuth();

  return (
    <div className="min-h-screen bg-cream text-charcoal transition-colors duration-300 dark:bg-charcoal dark:text-cream">
      {/* Ambient Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-[10%] -top-[10%] h-[600px] w-[600px] rounded-full bg-violet/10 blur-[120px]" />
        <div className="absolute -bottom-[10%] -right-[10%] h-[600px] w-[600px] rounded-full bg-gold/5 blur-[120px]" />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-8">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet/20 shadow-glow-violet">
            <Sparkles className="text-violet dark:text-violet-glow" size={20} />
          </div>
          <span className="text-xl font-bold tracking-tight">Cello</span>
        </div>
        <div className="hidden items-center gap-6 text-sm font-medium text-charcoal/70 dark:text-cream/70 md:flex">
          <a href="#features" className="transition-colors hover:text-charcoal dark:hover:text-cream">Features</a>
          <a href="#how" className="transition-colors hover:text-charcoal dark:hover:text-cream">How it works</a>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          {currentUser ? (
            <Link to="/dashboard" className="flex items-center gap-2 rounded-xl bg-violet px-4 py-2 text-sm font-semibold text-white shadow-glow-violet transition-all hover:bg-violet-glow">
              Open Dashboard <ArrowRight size={16} />
            </Link>
          ) : (
            <>
              <Link to="/login" className="hidden text-sm font-medium text-charcoal/70 transition-colors hover:text-charcoal dark:text-cream/70 dark:hover:text-cream sm:block">
                Log in
              </Link>
              <Link to="/register" className="flex items-center gap-2 rounded-xl bg-violet px-4 py-2 text-sm font-semibold text-white shadow-glow-violet transition-all hover:bg-violet-glow">
                Get Started <ArrowRight size={16} />
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8">
        <section className="pb-20 pt-14 text-center sm:pt-20">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet/20 bg-violet/10 px-4 py-1.5 text-xs font-medium text-violet dark:text-violet-glow sm:text-sm">
              <Sparkles size={14} /> The Organizer OS — built for event planners
            </div>

            <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
              Plan flawless events.{' '}
              <span className="bg-gradient-to-r from-violet to-gold bg-clip-text text-transparent">Zero friction.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base text-charcoal/60 dark:text-cream/60 sm:text-lg">
              Cello is the all-in-one workspace for event organizers — AI meeting notes, real-time Kanban boards,
              budget control, vendor CRM, live gate check-ins and post-event analytics. One system, start to finish.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                to={currentUser ? '/dashboard' : '/register'}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet px-8 py-4 text-base font-bold text-white shadow-glow-violet transition-all hover:scale-105 hover:bg-violet-glow sm:w-auto"
              >
                Start Planning for Free <ArrowRight size={18} />
              </Link>
              <Link
                to={currentUser ? '/dashboard' : '/login'}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-charcoal/10 bg-white/50 px-8 py-4 text-base font-semibold text-charcoal transition-all hover:bg-white/80 dark:border-white/10 dark:bg-white/5 dark:text-cream dark:hover:bg-white/10 sm:w-auto"
              >
                {currentUser ? 'Go to Dashboard' : 'View Live Demo'}
              </Link>
            </div>
          </motion.div>

          {/* Stylized App Preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            className="mx-auto mt-16 max-w-4xl rounded-3xl border border-charcoal/10 bg-white/80 p-4 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-white/5 sm:p-6"
          >
            <div className="mb-4 flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-red-400" />
              <span className="h-3 w-3 rounded-full bg-gold" />
              <span className="h-3 w-3 rounded-full bg-green-400" />
              <span className="ml-3 hidden rounded-md bg-charcoal/5 px-3 py-1 text-[10px] text-charcoal/50 dark:bg-white/5 dark:text-cream/50 sm:block">
                cello-planner.web.app/events/tech-fest
              </span>
            </div>
            <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
              {['Overview', 'Budget', 'Vendors', 'Tasks', 'Cello Echo', 'Gate', 'Report'].map((t, i) => (
                <span key={t} className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold ${i === 1 ? 'bg-violet/15 text-violet dark:text-violet-glow' : 'text-charcoal/50 dark:text-cream/50'}`}>
                  {t}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-charcoal/10 bg-charcoal/5 p-4 text-left dark:border-white/10 dark:bg-white/5">
                <p className="text-[10px] uppercase tracking-wider text-charcoal/50 dark:text-cream/50">Total Budget</p>
                <p className="mt-1 text-2xl font-bold">$5,000</p>
              </div>
              <div className="rounded-xl border border-charcoal/10 bg-charcoal/5 p-4 text-left dark:border-white/10 dark:bg-white/5">
                <p className="text-[10px] uppercase tracking-wider text-charcoal/50 dark:text-cream/50">Spent</p>
                <p className="mt-1 text-2xl font-bold text-violet dark:text-violet-glow">$2,300</p>
                <div className="mt-2 h-1.5 w-full rounded-full bg-charcoal/10 dark:bg-white/10">
                  <div className="h-full w-[46%] rounded-full bg-violet shadow-glow-violet" />
                </div>
              </div>
              <div className="rounded-xl border border-charcoal/10 bg-charcoal/5 p-4 text-left dark:border-white/10 dark:bg-white/5">
                <p className="text-[10px] uppercase tracking-wider text-charcoal/50 dark:text-cream/50">Checked In</p>
                <p className="mt-1 text-2xl font-bold text-green-500">45<span className="text-sm text-charcoal/40 dark:text-cream/40">/100</span></p>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Stats Band */}
        <section className="grid grid-cols-2 gap-4 pb-20 md:grid-cols-4">
          {[
            { icon: Zap, label: 'Real-time sync', sub: 'Firestore listeners' },
            { icon: Sparkles, label: 'AI-native', sub: 'Gemini-powered Echo' },
            { icon: Shield, label: 'Secure by design', sub: 'Server-side RBAC rules' },
            { icon: Globe, label: 'Works everywhere', sub: 'Desktop, tablet & phone' },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              className="rounded-2xl border border-charcoal/10 bg-white/60 p-5 text-center backdrop-blur-lg dark:border-white/10 dark:bg-white/5"
            >
              <s.icon className="mx-auto mb-2 text-violet dark:text-violet-glow" size={22} />
              <p className="text-sm font-bold">{s.label}</p>
              <p className="text-xs text-charcoal/50 dark:text-cream/50">{s.sub}</p>
            </motion.div>
          ))}
        </section>

        {/* Features */}
        <section id="features" className="pb-20">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">Everything an organizer needs</h2>
            <p className="mx-auto mt-3 max-w-xl text-charcoal/60 dark:text-cream/60">
              Eight integrated modules inside every Event Hub — no app-switching, no spreadsheets.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="rounded-2xl border border-charcoal/10 bg-white/60 p-6 text-left backdrop-blur-lg transition-all hover:-translate-y-1 hover:border-violet/30 dark:border-white/10 dark:bg-white/5 dark:hover:border-violet/30"
              >
                <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${f.bg}`}>
                  <f.icon className={f.color} size={24} />
                </div>
                <h3 className="mb-2 text-lg font-bold">{f.title}</h3>
                <p className="text-sm leading-relaxed text-charcoal/60 dark:text-cream/60">{f.description}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="pb-20">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">From idea to after-report</h2>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <motion.div
                key={s.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative rounded-2xl border border-charcoal/10 bg-white/60 p-6 backdrop-blur-lg dark:border-white/10 dark:bg-white/5"
              >
                <span className="text-4xl font-extrabold text-violet/30 dark:text-violet-glow/30">{s.num}</span>
                <h3 className="mb-2 mt-2 text-lg font-bold">{s.title}</h3>
                <p className="text-sm leading-relaxed text-charcoal/60 dark:text-cream/60">{s.text}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="pb-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="rounded-3xl border border-violet/20 bg-violet/5 p-10 text-center dark:bg-violet/10 sm:p-14"
          >
            <h2 className="text-3xl font-bold sm:text-4xl">Ready to elevate your events?</h2>
            <p className="mx-auto mt-4 max-w-xl text-charcoal/60 dark:text-cream/60">
              Join the organizers who plan, execute and measure their celebrations in one beautiful workspace.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-sm font-medium text-charcoal/80 dark:text-cream/80">
              <span className="flex items-center gap-2"><CheckCircle2 size={16} className="text-green-500" /> Free to start</span>
              <span className="flex items-center gap-2"><CheckCircle2 size={16} className="text-green-500" /> Real-time collaboration</span>
              <span className="flex items-center gap-2"><Bell size={16} className="text-gold dark:text-gold-glow" /> Live notifications</span>
            </div>
            <Link
              to={currentUser ? '/dashboard' : '/register'}
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-violet px-8 py-4 text-base font-bold text-white shadow-glow-violet transition-all hover:scale-105 hover:bg-violet-glow"
            >
              Launch Cello <ArrowRight size={18} />
            </Link>
          </motion.div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-charcoal/10 py-8 dark:border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-sm text-charcoal/50 dark:text-cream/50 sm:flex-row sm:px-8">
          <p>© 2026 Cello — The Organizer OS. Final Year Project.</p>
          <p className="flex items-center gap-1">Built with <Sparkles size={12} className="text-violet dark:text-violet-glow" /> on Firebase</p>
        </div>
      </footer>
    </div>
  );
}