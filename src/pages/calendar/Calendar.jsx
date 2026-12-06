import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getCalendarData, buildDayMap, MONTH_NAMES } from '../../services/calendarService';
import CalendarGrid from '../../components/ui/CalendarGrid';
import DayDetailPanel from '../../components/ui/DayDetailPanel';

export default function Calendar() {
  const { currentUser } = useAuth();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [dayMap, setDayMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedKey, setSelectedKey] = useState(null);

  useEffect(() => {
    async function load() {
      if (!currentUser?.uid) return;
      setLoading(true);
      const { events, tasks } = await getCalendarData(currentUser.uid);
      setDayMap(buildDayMap(events, tasks));
      setLoading(false);
    }
    load();
  }, [currentUser]);

  function changeMonth(delta) {
    let m = month + delta;
    let y = year;
    if (m < 0) { m = 11; y -= 1; }
    if (m > 11) { m = 0; y += 1; }
    setMonth(m);
    setYear(y);
  }

  function goToday() {
    const t = new Date();
    setYear(t.getFullYear());
    setMonth(t.getMonth());
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold tracking-tight text-charcoal dark:text-cream">
            <CalendarDays className="text-violet dark:text-violet-glow" /> Master Calendar
          </h1>
          <p className="mt-1 text-charcoal/60 dark:text-cream/60">Every event and deadline across your entire portfolio.</p>
        </div>

        {/* Month navigation */}
        <div className="glass flex items-center gap-2 rounded-xl border border-charcoal/10 p-2 dark:border-white/10">
          <button onClick={() => changeMonth(-1)} className="rounded-lg p-2 text-charcoal/60 hover:bg-charcoal/5 hover:text-charcoal dark:text-cream/60 dark:hover:bg-white/5 dark:hover:text-cream">
            <ChevronLeft size={18} />
          </button>
          <span className="min-w-[140px] text-center text-sm font-bold text-charcoal dark:text-cream">
            {MONTH_NAMES[month]} {year}
          </span>
          <button onClick={() => changeMonth(1)} className="rounded-lg p-2 text-charcoal/60 hover:bg-charcoal/5 hover:text-charcoal dark:text-cream/60 dark:hover:bg-white/5 dark:hover:text-cream">
            <ChevronRight size={18} />
          </button>
          <button onClick={goToday} className="ml-1 rounded-lg bg-violet/10 px-3 py-1.5 text-xs font-bold text-violet transition-colors hover:bg-violet/20 dark:text-violet-glow">
            Today
          </button>
        </div>
      </div>

      {/* Calendar + Panel */}
      {loading ? (
        <div className="flex h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-violet border-t-transparent" />
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <CalendarGrid
              year={year}
              month={month}
              dayMap={dayMap}
              selectedKey={selectedKey}
              onSelectDay={setSelectedKey}
            />
          </div>
          <div>
            <DayDetailPanel
              dayKeyStr={selectedKey}
              data={dayMap[selectedKey]}
              onClose={() => setSelectedKey(null)}
            />
          </div>
        </motion.div>
      )}
    </div>
  );
}