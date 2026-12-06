import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { collection, onSnapshot, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Plus, Calendar, Briefcase, CheckCircle2, TrendingUp, Sparkles } from 'lucide-react';

export default function Dashboard() {
  const { currentUser, profile } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [vendorCount, setVendorCount] = useState(0);

  // Live listener — scoped to MY events only (rules-compliant + real-time)
  useEffect(() => {
    if (!currentUser?.uid) return;
    const q = query(collection(db, 'events'), where('hostId', '==', currentUser.uid));
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        setEvents(snap.docs.map((d) => ({ ...d.data(), eventId: d.id })));
      },
      (err) => console.error('Dashboard listener error:', err)
    );
    return unsubscribe;
  }, [currentUser]);

  // Rolodex vendor count
  useEffect(() => {
    async function loadVendors() {
      if (!currentUser?.uid) return;
      const snap = await getDocs(collection(db, 'users', currentUser.uid, 'rolodex'));
      setVendorCount(snap.size);
    }
    loadVendors();
  }, [currentUser]);

  const activeEvents = events.filter(
    (e) => e.status === 'Event Live' || e.status === 'Draft' || e.status === 'Invites Sent'
  ).length;
  const completedEvents = events.filter((e) => e.status === 'Completed').length;

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-bold tracking-tight text-charcoal dark:text-cream"
        >
          {greeting()}, {profile?.name?.split(' ')[0] || 'Planner'} 👋
        </motion.h1>
        <p className="mt-2 text-lg text-charcoal/60 dark:text-cream/60">
          Here is what is happening with your events today.
        </p>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          { label: 'Active Events', value: activeEvents, icon: Calendar, color: 'text-violet dark:text-violet-glow', bg: 'bg-violet/10' },
          { label: 'Completed Events', value: completedEvents, icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500/10' },
          { label: 'Total Vendors', value: vendorCount, icon: Briefcase, color: 'text-gold dark:text-gold-glow', bg: 'bg-gold/10' },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="glass rounded-2xl p-6 border border-charcoal/10 dark:border-white/10"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-charcoal/60 dark:text-cream/60">{stat.label}</p>
                <p className="mt-2 text-3xl font-bold text-charcoal dark:text-cream">{stat.value}</p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bg}`}>
                <stat.icon className={stat.color} size={24} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-charcoal dark:text-cream">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/events')}
            className="flex items-center gap-4 rounded-2xl border border-violet/30 bg-violet/10 p-6 text-left transition-all hover:bg-violet/20 dark:bg-violet/10"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet text-white shadow-glow-violet">
              <Plus size={24} />
            </div>
            <div>
              <p className="font-bold text-charcoal dark:text-cream">Create New Event</p>
              <p className="text-sm text-charcoal/60 dark:text-cream/60">Start planning from scratch</p>
            </div>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/vendors')}
            className="flex items-center gap-4 rounded-2xl border border-gold/30 bg-gold/10 p-6 text-left transition-all hover:bg-gold/20 dark:bg-gold/10"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold text-charcoal shadow-glow-gold">
              <Briefcase size={24} />
            </div>
            <div>
              <p className="font-bold text-charcoal dark:text-cream">Vendor Rolodex</p>
              <p className="text-sm text-charcoal/60 dark:text-cream/60">Manage your trusted suppliers</p>
            </div>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/calendar')}
            className="flex items-center gap-4 rounded-2xl border border-charcoal/10 bg-white/50 p-6 text-left transition-all hover:bg-white/80 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-charcoal/10 text-charcoal dark:bg-white/10 dark:text-cream">
              <TrendingUp size={24} />
            </div>
            <div>
              <p className="font-bold text-charcoal dark:text-cream">View Calendar</p>
              <p className="text-sm text-charcoal/60 dark:text-cream/60">Track deadlines & conflicts</p>
            </div>
          </motion.button>
        </div>
      </div>

      {/* Recent Events Preview */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-charcoal dark:text-cream">Active Events</h2>
          <button onClick={() => navigate('/events')} className="text-sm font-medium text-violet hover:text-violet-glow dark:text-violet-glow">
            View All →
          </button>
        </div>

        {events.length === 0 ? (
          <div className="glass rounded-2xl border border-dashed border-charcoal/20 p-12 text-center dark:border-white/20">
            <Sparkles className="mx-auto mb-4 text-charcoal/30 dark:text-cream/30" size={48} />
            <p className="text-charcoal/60 dark:text-cream/60">No events yet. Create your first event to get started!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {events.slice(0, 3).map((event, index) => (
              <motion.div
                key={event.eventId}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => navigate(`/events/${event.eventId}`)}
                className="glass flex cursor-pointer items-center justify-between rounded-xl border border-charcoal/10 p-4 transition-all hover:border-violet/30 dark:border-white/10 dark:hover:border-violet/30"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet/10 text-violet dark:text-violet-glow">
                    <Calendar size={20} />
                  </div>
                  <div>
                    <p className="font-semibold text-charcoal dark:text-cream">{event.name}</p>
                    <p className="text-xs text-charcoal/60 dark:text-cream/60">
                      {event.dateTime?.start ? new Date(event.dateTime.start).toLocaleDateString() : 'Date TBD'}
                    </p>
                  </div>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                  event.status === 'Event Live' ? 'bg-green-500/20 text-green-600 dark:text-green-300' :
                  event.status === 'Completed' ? 'bg-gold/20 text-gold-700 dark:text-gold-glow' :
                  'bg-charcoal/10 text-charcoal/60 dark:bg-white/10 dark:text-cream/60'
                }`}>
                  {event.status}
                </span>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}