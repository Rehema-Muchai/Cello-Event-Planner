import { motion } from 'framer-motion';
import { dayKey } from '../../services/calendarService';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function CalendarGrid({ year, month, dayMap, selectedKey, onSelectDay }) {
  const firstDay = new Date(year, month, 1);
  const offset = (firstDay.getDay() + 6) % 7; // Monday-first layout
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayKey = dayKey(new Date());

  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="glass rounded-2xl border border-charcoal/10 p-3 dark:border-white/10 sm:p-6">
      {/* Weekday headers */}
      <div className="mb-2 grid grid-cols-7 gap-1 sm:gap-2">
        {WEEKDAYS.map((w) => (
          <div key={w} className="text-center text-[10px] font-bold uppercase tracking-wider text-charcoal/50 dark:text-cream/50">
            {w}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {cells.map((d, i) => {
          if (d === null) return <div key={`blank-${i}`} />;

          const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          const data = dayMap[key];
          const isToday = key === todayKey;
          const isSelected = key === selectedKey;
          const hasOverdue = key < todayKey && data?.tasks.some((t) => t.status !== 'Done');
          const itemCount = data ? data.events.length + data.tasks.length : 0;

          return (
            <motion.button
              key={key}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => onSelectDay(key)}
              className={`relative flex min-h-[60px] flex-col items-center rounded-xl border p-1.5 pt-2 transition-all sm:min-h-[84px] ${
                isSelected
                  ? 'border-violet bg-violet/10 shadow-glow-violet'
                  : isToday
                  ? 'border-gold/50 bg-gold/5'
                  : 'border-charcoal/10 bg-white/40 hover:border-violet/30 dark:border-white/10 dark:bg-white/5 dark:hover:border-violet/30'
              }`}
            >
              <span className={`text-xs font-bold sm:text-sm ${isToday ? 'text-gold dark:text-gold-glow' : 'text-charcoal dark:text-cream'}`}>
                {d}
              </span>

              {/* Indicator dots */}
              <div className="mt-1 flex flex-wrap items-center justify-center gap-1">
                {data?.events.length > 0 && (
                  <span className="h-2 w-2 rounded-full bg-violet shadow-[0_0_6px_rgba(139,92,246,0.8)]" title="Event" />
                )}
                {data?.tasks.some((t) => t.status !== 'Done') && !hasOverdue && (
                  <span className="h-2 w-2 rounded-full bg-gold" title="Task due" />
                )}
                {hasOverdue && (
                  <span className="h-2 w-2 rounded-full bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.8)]" title="Overdue task" />
                )}
              </div>

              {itemCount > 0 && (
                <span className="mt-auto hidden text-[9px] font-semibold text-charcoal/50 dark:text-cream/50 sm:block">
                  {itemCount} item{itemCount > 1 ? 's' : ''}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-4 border-t border-charcoal/10 pt-3 text-[10px] font-medium text-charcoal/60 dark:border-white/10 dark:text-cream/60">
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-violet" /> Event</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-gold" /> Task due</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-red-500" /> Overdue</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full border border-gold/60" /> Today</span>
      </div>
    </div>
  );
}