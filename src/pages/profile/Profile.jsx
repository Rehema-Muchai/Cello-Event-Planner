import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { collection, getDocs, query, where, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { useAuth } from '../../context/AuthContext';
import { Mail, Award, Users, Wallet, CheckCircle2, Pencil, LogOut, Sparkles, Shield, CalendarDays, Check, X } from 'lucide-react';
import ThemeToggle from '../../components/ui/ThemeToggle';

export default function Profile() {
  const { currentUser, profile, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ events: 0, completed: 0, guests: 0, budget: 0 });
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');

  useEffect(() => {
    setName(profile?.name || '');
  }, [profile]);

  useEffect(() => {
    async function load() {
      if (!currentUser?.uid) return;
      const q = query(collection(db, 'events'), where('hostId', '==', currentUser.uid));
      const snap = await getDocs(q);
      const evs = snap.docs.map((d) => d.data());
      setStats({
        events: evs.length,
        completed: evs.filter((e) => e.status === 'Completed').length,
        guests: evs.reduce((s, e) => s + (e.rsvpCount || 0), 0),
        budget: evs.reduce((s, e) => s + (e.budgetLimit || 0), 0),
      });
    }
    load();
  }, [currentUser]);

  async function saveName() {
    if (!name.trim()) return;
    await updateDoc(doc(db, 'users', currentUser.uid), { name: name.trim() });
    setEditing(false);
    window.location.reload();
  }

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  const displayName = profile?.name || currentUser?.email?.split('@')[0] || 'Planner';
  const initials = displayName.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    : 'Recently';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Identity Card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass relative overflow-hidden rounded-3xl border border-charcoal/10 p-8 dark:border-white/10">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-violet/10 blur-[80px]" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-gold/5 blur-[80px]" />

        <div className="relative flex flex-col items-center gap-6 sm:flex-row">
          <div className="relative">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-violet to-gold text-3xl font-extrabold text-white shadow-glow-violet">
              {initials}
            </div>
            <span className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-green-500 border-4 border-cream dark:border-charcoal">
              <Check size={14} className="text-white" />
            </span>
          </div>

          <div className="flex-1 text-center sm:text-left">
            {editing ? (
              <div className="flex items-center justify-center gap-2 sm:justify-start">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-xl border border-violet/40 bg-black/20 px-4 py-2 text-xl font-bold text-charcoal dark:text-cream outline-none"
                  autoFocus
                />
                <button onClick={saveName} className="rounded-lg bg-green-500/10 p-2 text-green-500 hover:bg-green-500/20"><Check size={18} /></button>
                <button onClick={() => { setEditing(false); setName(profile?.name || ''); }} className="rounded-lg bg-red-500/10 p-2 text-red-500 hover:bg-red-500/20"><X size={18} /></button>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 sm:justify-start">
                <h1 className="text-3xl font-extrabold tracking-tight text-charcoal dark:text-cream">{displayName}</h1>
                <button onClick={() => setEditing(true)} className="rounded-lg p-1.5 text-charcoal/40 hover:bg-charcoal/5 hover:text-violet dark:text-cream/40 dark:hover:bg-white/5" title="Edit name">
                  <Pencil size={16} />
                </button>
              </div>
            )}

            <p className="mt-1 flex items-center justify-center gap-2 text-sm text-charcoal/60 dark:text-cream/60 sm:justify-start">
              <Mail size={14} /> {currentUser?.email}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <span className="flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-glow">
                <Award size={12} /> Lead Planner • Organizer
              </span>
              <span className="flex items-center gap-1.5 rounded-full bg-charcoal/10 px-3 py-1 text-xs font-medium text-charcoal/60 dark:bg-white/10 dark:text-cream/60">
                <CalendarDays size={12} /> Member since {memberSince}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Career Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { icon: Sparkles, label: 'Events Hosted', value: stats.events, color: 'text-violet dark:text-violet-glow' },
          { icon: CheckCircle2, label: 'Completed', value: stats.completed, color: 'text-green-500' },
          { icon: Users, label: 'Total Guests', value: stats.guests, color: 'text-blue-500' },
          { icon: Wallet, label: 'Budget Managed', value: `$${stats.budget.toLocaleString()}`, color: 'text-gold dark:text-gold-glow' },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="glass rounded-2xl border border-charcoal/10 p-5 text-center dark:border-white/10">
            <s.icon className={`mx-auto mb-2 ${s.color}`} size={22} />
            <p className="text-2xl font-extrabold text-charcoal dark:text-cream">{s.value}</p>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-charcoal/50 dark:text-cream/50">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Preferences + Security */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="glass rounded-2xl border border-charcoal/10 p-6 dark:border-white/10">
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-charcoal/60 dark:text-cream/60">Appearance</h3>
          <div className="flex items-center justify-between rounded-xl border border-charcoal/10 bg-white/40 p-4 dark:border-white/10 dark:bg-white/5">
            <div>
              <p className="text-sm font-semibold text-charcoal dark:text-cream">Theme Mode</p>
              <p className="text-xs text-charcoal/50 dark:text-cream/50">Switch between Light & Dark Glow UI</p>
            </div>
            <ThemeToggle />
          </div>
        </div>

        <div className="glass rounded-2xl border border-charcoal/10 p-6 dark:border-white/10">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-charcoal/60 dark:text-cream/60">
            <Shield size={14} className="text-green-500" /> Session & Security
          </h3>
          <p className="mb-4 text-xs leading-relaxed text-charcoal/60 dark:text-cream/60">
            Your data is protected by server-side Firestore Security Rules. Only you can read, modify, or delete your events, vendors, and financial records.
          </p>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleLogout} className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 py-3 text-sm font-bold text-red-500 transition-colors hover:bg-red-500/20">
            <LogOut size={16} /> Sign Out
          </motion.button>
        </div>
      </div>
    </div>
  );
}