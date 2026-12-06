import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  DollarSign, CheckCircle2, Users, TrendingUp, 
  Award, AlertTriangle, Sparkles 
} from 'lucide-react';
import { getExpenses } from '../../services/eventService';
import { getTasks } from '../../services/taskService';
import { fetchAttendees } from '../../services/attendeeService';

export default function EventReport({ event }) {
  const [data, setData] = useState({
    expenses: [],
    tasks: [],
    attendees: [],
    loading: true
  });

  useEffect(() => {
    async function loadData() {
      const expenses = await getExpenses(event.eventId);
      const tasks = await getTasks(event.eventId);
      const attendees = await fetchAttendees(event.eventId);
      setData({ expenses, tasks, attendees, loading: false });
    }
    loadData();
  }, [event.eventId]);

  if (data.loading) {
    return <div className="p-8 text-center text-charcoal/60 dark:text-cream/60">Analyzing event data...</div>;
  }

  // --- Calculations ---
  const budgetLimit = event.budgetLimit || 0;
  const totalSpent = data.expenses.reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0);
  const budgetHealth = budgetLimit > 0 ? Math.max(0, 100 - ((totalSpent / budgetLimit) * 100)) : 0;

  const totalTasks = data.tasks.length;
  const completedTasks = data.tasks.filter(t => t.status === 'Done').length;
  const taskCompletionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  const totalGuests = data.attendees.length;
  const checkedInGuests = data.attendees.filter(a => a.has_attended).length;
  const attendanceRate = totalGuests > 0 ? (checkedInGuests / totalGuests) * 100 : 0;

  // Overall Event Score (Simple algorithm for defense)
  const overallScore = Math.round((budgetHealth + taskCompletionRate + attendanceRate) / 3);

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-gold dark:text-gold-glow';
    return 'text-red-500';
  };

    return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-charcoal dark:text-cream flex items-center gap-2">
            <Award className="text-gold dark:text-gold-glow" /> {event.status === 'Completed' ? 'Post-Event Report' : 'Progress Report'}
          </h2>
          <p className="text-sm text-charcoal/60 dark:text-cream/60">
            {event.status === 'Completed' 
              ? `Comprehensive analytics for "${event.name}"` 
              : `Live tracking for "${event.name}" (Mark as Completed for full analytics)`}
          </p>
        </div>
      </div>

      {/* Overall Score Card - Only show full score if completed */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`glass rounded-3xl p-8 border border-charcoal/10 dark:border-white/10 text-center relative overflow-hidden ${
          event.status !== 'Completed' ? 'opacity-75 grayscale-[50%]' : ''
        }`}
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet/10 rounded-full blur-[100px] pointer-events-none" />
        
        {event.status !== 'Completed' && (
          <div className="absolute top-4 right-4 rounded-full bg-gold/20 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-gold-700 dark:text-gold-glow border border-gold/30">
            In Progress
          </div>
        )}

        <p className="text-sm font-semibold uppercase tracking-wider text-charcoal/60 dark:text-cream/60 mb-2">
          {event.status === 'Completed' ? 'Overall Event Success Score' : 'Current Progress Score'}
        </p>
        <h3 className={`text-7xl font-extrabold ${getScoreColor(overallScore)}`}>
          {overallScore}<span className="text-3xl text-charcoal/40 dark:text-cream/40">/100</span>
        </h3>
        <p className="mt-4 text-charcoal/80 dark:text-cream/80 max-w-2xl mx-auto">
          {event.status === 'Completed' 
            ? (overallScore >= 80 ? "🏆 Outstanding execution!..." : overallScore >= 60 ? "✅ Good job..." : "⚠️ Needs improvement...")
            : "📊 This score is updating live as you complete tasks, manage your budget, and check in guests. Finalize the event status to lock in the official report."}
        </p>
      </motion.div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Financial Health */}
        <div className="glass rounded-2xl p-6 border border-charcoal/10 dark:border-white/10">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-violet/10 text-violet dark:text-violet-glow">
              <DollarSign size={20} />
            </div>
            <h4 className="font-bold text-charcoal dark:text-cream">Financial Health</h4>
          </div>
          <div className="mb-2">
            <span className="text-3xl font-bold text-charcoal dark:text-cream">${totalSpent.toLocaleString()}</span>
            <span className="text-sm text-charcoal/50 dark:text-cream/50"> / ${budgetLimit.toLocaleString()}</span>
          </div>
          <div className="h-2 w-full bg-charcoal/10 dark:bg-white/10 rounded-full overflow-hidden">
            <div 
              className={`h-full ${budgetHealth < 20 ? 'bg-red-500' : 'bg-violet'}`} 
              style={{ width: `${Math.min((totalSpent/budgetLimit)*100, 100)}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-charcoal/60 dark:text-cream/60">
            {budgetHealth < 20 ? "Over budget!" : `${budgetHealth.toFixed(0)}% budget remaining`}
          </p>
        </div>

        {/* Task Completion */}
        <div className="glass rounded-2xl p-6 border border-charcoal/10 dark:border-white/10">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-gold/10 text-gold dark:text-gold-glow">
              <CheckCircle2 size={20} />
            </div>
            <h4 className="font-bold text-charcoal dark:text-cream">Task Completion</h4>
          </div>
          <div className="mb-2">
            <span className="text-3xl font-bold text-charcoal dark:text-cream">{completedTasks}</span>
            <span className="text-sm text-charcoal/50 dark:text-cream/50"> / {totalTasks} tasks</span>
          </div>
          <div className="h-2 w-full bg-charcoal/10 dark:bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-gold" style={{ width: `${taskCompletionRate}%` }} />
          </div>
          <p className="mt-2 text-xs text-charcoal/60 dark:text-cream/60">
            {taskCompletionRate.toFixed(0)}% of planned tasks executed
          </p>
        </div>

        {/* Attendance Rate */}
        <div className="glass rounded-2xl p-6 border border-charcoal/10 dark:border-white/10">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-green-500/10 text-green-500">
              <Users size={20} />
            </div>
            <h4 className="font-bold text-charcoal dark:text-cream">Attendance Rate</h4>
          </div>
          <div className="mb-2">
            <span className="text-3xl font-bold text-charcoal dark:text-cream">{checkedInGuests}</span>
            <span className="text-sm text-charcoal/50 dark:text-cream/50"> / {totalGuests} guests</span>
          </div>
          <div className="h-2 w-full bg-charcoal/10 dark:bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-green-500" style={{ width: `${attendanceRate}%` }} />
          </div>
          <p className="mt-2 text-xs text-charcoal/60 dark:text-cream/60">
            {attendanceRate.toFixed(0)}% of invited guests checked in
          </p>
        </div>
      </div>

      {/* AI Executive Summary Placeholder */}
      <div className="glass rounded-2xl p-6 border border-violet/20 bg-violet/5 dark:bg-violet/10">
        <div className="flex items-center gap-3 mb-4">
          <Sparkles className="text-violet dark:text-violet-glow" size={20} />
          <h4 className="font-bold text-charcoal dark:text-cream">AI Executive Summary</h4>
        </div>
        <p className="text-sm text-charcoal/80 dark:text-cream/80 leading-relaxed">
          <strong>Event: {event.name}</strong> concluded with an overall success score of <strong>{overallScore}/100</strong>. 
          Financially, the event utilized <strong>${totalSpent.toLocaleString()}</strong> of the allocated budget. 
          Operationally, the committee successfully completed <strong>{completedTasks} out of {totalTasks}</strong> planned tasks. 
          Finally, the event achieved a <strong>{attendanceRate.toFixed(0)}%</strong> attendance rate, with <strong>{checkedInGuests}</strong> guests successfully checked in via the QR gate system.
        </p>
      </div>
    </div>
  );
}