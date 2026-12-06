import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Calendar as CalendarIcon, CheckSquare, Clock, AlertTriangle, ArrowRight, X } from 'lucide-react';
import { dayKey } from '../../services/calendarService';

export default function DayDetailPanel({ dayKeyStr, data, onClose }) {
  const navigate = useNavigate();

  if (!dayKeyStr) {
    return (
      <div className="glass flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-charcoal/20 p-8 text-center dark:border-white/20">
        <CalendarIcon className="mb-3 text-charcoal/30 dark:text-cream/30" size={40} />
        <p className="text-sm font-medium text-charcoal/60 dark:text-cream/60">Select a day on the calendar</p>
        <p className="mt-1 text-xs text-charcoal/40 dark:text-cream/40">Events and task deadlines for that day will appear here.</p>
      </div>
    );
  }

  const [y, m, d] = dayKeyStr.split('-').map(Number);
  const pretty = new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });

  const todayKey = dayKey(new Date());
  const isPastDay = dayKeyStr < todayKey;
  const events = data?.events || [];
  const tasks = data?.tasks || [];

  return (
    <motion.div
      key={dayKeyStr}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl border border-charcoal/10 p-5 dark:border-white/10"
    >
      {/* Header */}
      <div className="mb-4 flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-violet dark:text-violet-glow">Selected Day</p>
          <h3 className="text-lg font-bold text-charcoal dark:text-cream">{pretty}</h3>
        </div>
        <button onClick={onClose} className="rounded-lg p-1.5 text-charcoal/40 hover:bg-charcoal/5 hover:text-charcoal dark:text-cream/40 dark:hover:bg-white/5 dark:hover:text-cream">
          <X size={16} />
        </button>
      </div>

      {events.length === 0 && tasks.length === 0 ? (
        <p className="rounded-xl border border-dashed border-charcoal/20 p-6 text-center text-sm text-charcoal/50 dark:border-white/20 dark:text-cream/50">
          Nothing scheduled on this day. You're free! 🎉
        </p>
      ) : (
        <div className="space-y-5">
          {/* Events */}
          {events.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-charcoal/50 dark:text-cream/50">
                <CalendarIcon size={14} className="text-violet dark:text-violet-glow" /> Events ({events.length})
              </p>
              <div className="space-y-2">
                {events.map((ev) => (
                  <button
                    key={ev.eventId}
                    onClick={() => navigate(`/events/${ev.eventId}`)}
                    className="flex w-full items-center justify-between rounded-xl border border-violet/20 bg-violet/5 p-3 text-left transition-all hover:border-violet/40 hover:bg-violet/10"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-charcoal dark:text-cream">{ev.name}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-charcoal/60 dark:text-cream/60">
                        <Clock size={12} />
                        {ev.dateTime?.start ? new Date(ev.dateTime.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Time TBD'}
                        <span className="mx-1">•</span>
                        {ev.status}
                      </p>
                    </div>
                    <ArrowRight size={16} className="shrink-0 text-violet dark:text-violet-glow" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tasks */}
          {tasks.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-charcoal/50 dark:text-cream/50">
                <CheckSquare size={14} className="text-gold dark:text-gold-glow" /> Task Deadlines ({tasks.length})
              </p>
              <div className="space-y-2">
                {tasks.map((t) => {
                  const overdue = isPastDay && t.status !== 'Done';
                  return (
                    <button
                      key={t.taskId}
                      onClick={() => navigate(`/events/${t.eventId}`)}
                      className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition-all ${
                        overdue
                          ? 'border-red-500/30 bg-red-500/5 hover:border-red-500/50'
                          : 'border-gold/20 bg-gold/5 hover:border-gold/40 hover:bg-gold/10'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-charcoal dark:text-cream">{t.title}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-charcoal/60 dark:text-cream/60">
                          {overdue && <AlertTriangle size={12} className="text-red-500" />}
                          {t.eventName} • {t.priority} priority
                        </p>
                      </div>
                      <ArrowRight size={16} className="shrink-0 text-gold dark:text-gold-glow" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}