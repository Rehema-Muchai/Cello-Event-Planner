import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { getTasks } from '../../services/taskService';
import { getEventVendors } from '../../services/vendorService';
import { dayKey } from '../../services/calendarService';
import { Radio, Users, ListChecks, Phone, ScanLine, AlertTriangle } from 'lucide-react';

export default function CommandCenter({ event }) {
  const navigate = useNavigate();
  const [attendees, setAttendees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [vendors, setVendors] = useState([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'events', event.eventId, 'attendees'), (snap) => {
      setAttendees(snap.docs.map((d) => ({ ...d.data(), id: d.id })));
    });
    return unsubscribe;
  }, [event.eventId]);

  useEffect(() => {
    async function load() {
      const t = await getTasks(event.eventId);
      setTasks(t);
      const v = await getEventVendors(event.eventId);
      setVendors(v);
    }
    load();
  }, [event.eventId]);

  const todayKey = dayKey(new Date());
  const urgentTasks = tasks.filter((t) => t.status !== 'Done' && t.dueDate && dayKey(t.dueDate) <= todayKey);
  const checkedIn = attendees.filter((a) => a.has_attended).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-3xl border border-red-500/30 bg-red-500/5 p-6"
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-red-500/10 blur-[70px]" />

      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-lg font-extrabold uppercase tracking-widest text-red-500">
          <Radio size={18} /> Day-Of Command Center
        </h3>
        <motion.span
          animate={{ opacity: [1, 0.4, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="flex items-center gap-2 rounded-full bg-red-500/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-red-500"
        >
          <span className="h-2 w-2 rounded-full bg-red-500" /> Operational
        </motion.span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Gate telemetry */}
        <div className="glass rounded-2xl border border-charcoal/10 p-5 dark:border-white/10">
          <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-charcoal/60 dark:text-cream/60">
            <Users size={14} className="text-green-500" /> Gate Telemetry
          </p>
          <p className="text-3xl font-extrabold text-charcoal dark:text-cream">
            {checkedIn}
            <span className="text-lg text-charcoal/40 dark:text-cream/40"> / {attendees.length}</span>
          </p>
          <p className="mt-1 text-xs text-charcoal/50 dark:text-cream/50">guests checked in</p>
          <button
            onClick={() => navigate(`/events/${event.eventId}`)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-green-500/10 py-2.5 text-sm font-bold text-green-600 transition-colors hover:bg-green-500/20 dark:text-green-400"
          >
            <ScanLine size={16} /> Open Gate Dashboard
          </button>
        </div>

        {/* Urgent tasks */}
        <div className="glass rounded-2xl border border-charcoal/10 p-5 dark:border-white/10">
          <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-charcoal/60 dark:text-cream/60">
            <ListChecks size={14} className="text-gold dark:text-gold-glow" /> Urgent Tasks
          </p>
          {urgentTasks.length === 0 ? (
            <p className="text-sm text-charcoal/50 dark:text-cream/50">All clear — nothing pending today. 🎉</p>
          ) : (
            <div className="space-y-2">
              {urgentTasks.slice(0, 3).map((t) => (
                <div key={t.taskId} className="flex items-center gap-2 text-sm text-charcoal dark:text-cream">
                  <AlertTriangle size={13} className={dayKey(t.dueDate) < todayKey ? 'text-red-500' : 'text-gold dark:text-gold-glow'} />
                  <span className="truncate">{t.title}</span>
                </div>
              ))}
              {urgentTasks.length > 3 && (
                <p className="text-xs text-charcoal/50 dark:text-cream/50">+{urgentTasks.length - 3} more…</p>
              )}
            </div>
          )}
        </div>

        {/* Vendor hotline */}
        <div className="glass rounded-2xl border border-charcoal/10 p-5 dark:border-white/10">
          <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-charcoal/60 dark:text-cream/60">
            <Phone size={14} className="text-violet dark:text-violet-glow" /> Vendor Hotline
          </p>
          {vendors.length === 0 ? (
            <p className="text-sm text-charcoal/50 dark:text-cream/50">No vendors on this event.</p>
          ) : (
            <div className="space-y-2">
              {vendors.slice(0, 3).map((v) => (
                <div key={v.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate font-medium text-charcoal dark:text-cream">{v.name}</span>
                  {v.phone ? (
                    <a href={`tel:${v.phone}`} className="flex shrink-0 items-center gap-1 rounded-lg bg-violet/10 px-2 py-1 text-xs font-bold text-violet hover:bg-violet/20 dark:text-violet-glow">
                      <Phone size={11} /> Call
                    </a>
                  ) : (
                    <span className="text-xs text-charcoal/40 dark:text-cream/40">no phone</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}