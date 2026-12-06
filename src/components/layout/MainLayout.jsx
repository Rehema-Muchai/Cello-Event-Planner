import { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Calendar, CalendarDays, Briefcase, CircleUser,
  LogOut, Sparkles, Menu, X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../ui/ThemeToggle';
import NotificationCenter from '../ui/NotificationCenter';
import { runReminderSweep } from '../../services/reminderService';

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/calendar', icon: CalendarDays, label: 'Calendar' },
  { path: '/events', icon: Calendar, label: 'My Events' },
  { path: '/vendors', icon: Briefcase, label: 'Vendor Rolodex' },
  { path: '/settings', icon: CircleUser, label: 'My Profile' },
];

function SidebarContent({ onNavigate }) {
  const { currentUser, profile, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  const displayName = profile?.name || currentUser?.email?.split('@')[0] || 'Planner';
  const initials = displayName.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  return (
    <>
      {/* Logo + Notification bell */}
      <div className="mb-8 flex items-center gap-3 px-2 pt-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet/20 shadow-glow-violet">
          <Sparkles className="text-violet dark:text-violet-glow" size={20} />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-charcoal dark:text-cream">Cello</h1>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-charcoal/50 dark:text-cream/50">Organizer OS</p>
        </div>
        <div className="ml-auto"><NotificationCenter /></div>
      </div>

      {/* Navigation */}
      <nav className="no-scrollbar flex-1 space-y-1 overflow-y-auto">
        {navItems.map((item, index) => (
          <NavLink key={item.path} to={item.path} onClick={onNavigate} className="block">
            {({ isActive }) => (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition-all ${
                  isActive
                    ? 'border-violet/20 bg-violet/10 text-violet shadow-glow-violet dark:text-violet-glow'
                    : 'border-transparent text-charcoal/60 hover:bg-charcoal/5 hover:text-charcoal dark:text-cream/60 dark:hover:bg-white/5 dark:hover:text-cream'
                }`}
              >
                <item.icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                {item.label}
              </motion.div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Profile + theme + logout */}
      <div className="mt-auto space-y-3 border-t border-charcoal/10 pt-4 dark:border-white/10">
        <div className="flex items-center gap-3 rounded-xl bg-charcoal/5 p-3 dark:bg-white/5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet to-gold text-xs font-bold text-white">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-charcoal dark:text-cream">{displayName}</p>
            <p className="text-[10px] uppercase tracking-wide text-gold dark:text-gold-glow">
              {profile?.role === 'lead' ? 'Lead Planner' : 'Committee Member'}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <ThemeToggle />
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={handleLogout}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-transparent px-3 py-2.5 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10"
          >
            <LogOut size={18} /> Exit
          </motion.button>
        </div>
      </div>
    </>
  );
}

export default function MainLayout() {
  const { currentUser } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Reminder engine: sweep once on login, then hourly while the app is open.
  // The exactly-once log guard inside runReminderSweep prevents duplicate emails.
  useEffect(() => {
    if (!currentUser?.uid) return;
    runReminderSweep(currentUser);
    const timer = setInterval(() => runReminderSweep(currentUser), 60 * 60 * 1000);
    return () => clearInterval(timer);
  }, [currentUser]);

  return (
    <div className="min-h-screen bg-cream text-charcoal transition-colors duration-300 dark:bg-charcoal dark:text-cream">
      {/* Ambient glows */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-[10%] -top-[10%] h-[600px] w-[600px] rounded-full bg-violet/10 blur-[120px]" />
        <div className="absolute -bottom-[10%] -right-[10%] h-[600px] w-[600px] rounded-full bg-gold/5 blur-[120px]" />
      </div>

      {/* Desktop floating sidebar */}
      <aside className="fixed left-4 top-4 z-40 hidden h-[calc(100vh-2rem)] w-64 flex-col rounded-3xl border border-charcoal/10 bg-white/80 p-4 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-charcoal-light/60 md:flex">
        <SidebarContent />
      </aside>

      {/* Mobile top bar */}
      <header className="fixed left-0 right-0 top-0 z-40 flex items-center justify-between border-b border-charcoal/10 bg-white/80 px-4 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-charcoal/80 md:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet/20">
            <Sparkles className="text-violet dark:text-violet-glow" size={16} />
          </div>
          <span className="font-bold text-charcoal dark:text-cream">Cello</span>
        </div>
        <div className="flex items-center gap-1">
          <NotificationCenter />
          <button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-charcoal hover:bg-charcoal/5 dark:text-cream dark:hover:bg-white/5">
            <Menu size={22} />
          </button>
        </div>
      </header>

      {/* Mobile slide-in drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-charcoal/10 bg-white p-4 dark:border-white/10 dark:bg-charcoal md:hidden"
            >
              <button onClick={() => setMobileOpen(false)} className="mb-4 self-end rounded-lg p-2 text-charcoal hover:bg-charcoal/5 dark:text-cream dark:hover:bg-white/5">
                <X size={20} />
              </button>
              <SidebarContent onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <main className="relative z-10 min-h-screen p-4 pt-20 md:ml-72 md:p-8 md:pt-8">
        <div className="mx-auto max-w-7xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}