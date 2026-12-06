import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Timer, CheckCircle2 } from 'lucide-react';
import { dayKey } from '../../services/calendarService';

export default function Countdown({ startISO, endISO }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (!startISO) return null;

  const start = new Date(startISO).getTime();
  const end = endISO ? new Date(endISO).getTime() : null;
  const isSameDay = dayKey(new Date(now)) === dayKey(new Date(start));

  // ===== STATE 1: Counting down =====
  if (now < start) {
    let diff = Math.floor((start - now) / 1000);
    const days = Math.floor(diff / 86400);
    diff %= 86400;
    const hours = Math.floor(diff / 3600);
    diff %= 3600;
    const mins = Math.floor(diff / 60);
    const secs = diff % 60;

    const units = [
      { label: 'Days', value: days },
      { label: 'Hrs', value: hours },
      { label: 'Min', value: mins },
      { label: 'Sec', value: secs },
    ];

    return (
      <div className="glass flex items-center gap-4 rounded-2xl border border-violet/20 px-5 py-3">
        <Timer className="text-violet dark:text-violet-glow" size={22} />
        <div className="flex items-center gap-3">
          {units.map((u) => (
            <div key={u.label} className="text-center">
              <p className="font-mono text-2xl font-extrabold leading-none text-charcoal dark:text-cream">
                {String(u.value).padStart(2, '0')}
              </p>
              <p className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-charcoal/50 dark:text-cream/50">
                {u.label}
              </p>
            </div>
          ))}
        </div>
        <span className="hidden text-[10px] font-bold uppercase tracking-wider text-violet dark:text-violet-glow sm:block">
          Until doors open
        </span>
      </div>
    );
  }

  // ===== STATE 2: LIVE NOW =====
  const isLive = end ? now >= start && now <= end : isSameDay;
  if (isLive || isSameDay) {
    return (
      <motion.div
        animate={{ opacity: [1, 0.65, 1] }}
        transition={{ duration: 1.6, repeat: Infinity }}
        className="glass flex items-center gap-3 rounded-2xl border border-red-500/40 bg-red-500/10 px-5 py-3.5"
      >
        <span className="h-3 w-3 rounded-full bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.9)]" />
        <span className="text-sm font-extrabold uppercase tracking-widest text-red-500">
          Event Live Now
        </span>
      </motion.div>
    );
  }

  // ===== STATE 3: Concluded =====
  return (
    <div className="glass flex items-center gap-2 rounded-2xl border border-charcoal/10 px-5 py-3.5 dark:border-white/10">
      <CheckCircle2 className="text-gold dark:text-gold-glow" size={18} />
      <span className="text-sm font-semibold text-charcoal/60 dark:text-cream/60">Event concluded</span>
    </div>
  );
}