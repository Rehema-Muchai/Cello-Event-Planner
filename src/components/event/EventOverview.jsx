import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Clock, AlertTriangle, CheckCircle2, Sparkles } from 'lucide-react';
import { getTasks } from '../../services/taskService';
import CommandCenter from './CommandCenter';
import { dayKey } from '../../services/calendarService';

export default function EventOverview({ event }) {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const loadTasks = async () => {
      const data = await getTasks(event.eventId);
      setTasks(data);
    };
    loadTasks();
  }, [event.eventId]);

  // Calculate "Due Soon" and "Overdue" tasks
  const today = new Date();
  const nextWeek = new Date();
  nextWeek.setDate(today.getDate() + 7);

  const urgentTasks = tasks.filter(t => {
    if (!t.dueDate || t.status === 'Done') return false;
    const due = new Date(t.dueDate);
    return due <= nextWeek; // Due within 7 days OR overdue
  }).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  const overdueTasks = urgentTasks.filter(t => new Date(t.dueDate) < today);
  const dueSoonTasks = urgentTasks.filter(t => new Date(t.dueDate) >= today);

  const isDayOf =
    event.dateTime?.start &&
    (dayKey(event.dateTime.start) === dayKey(new Date()) || event.status === 'Event Live');

  return (
    <div className="space-y-8">
      {isDayOf && <CommandCenter event={event} />}
      {/* Event Summary Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-8 border border-charcoal/10 dark:border-white/10 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet/10 rounded-full blur-[100px] pointer-events-none" />
        
        <h2 className="text-2xl font-bold text-charcoal dark:text-cream mb-4 flex items-center gap-2">
          <Sparkles className="text-violet dark:text-violet-glow" /> Event Brief
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-charcoal dark:text-cream">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-charcoal/50 dark:text-cream/50 mb-1">Description</p>
              <p className="text-sm leading-relaxed text-charcoal/80 dark:text-cream/80">
                {event.description || 'No description provided for this event.'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-violet/10 text-violet dark:text-violet-glow">
                <Calendar size={18} />
              </div>
              <div>
                <p className="text-xs text-charcoal/50 dark:text-cream/50">Date & Time</p>
                <p className="text-sm font-medium">
                  {event.dateTime?.start ? new Date(event.dateTime.start).toLocaleString() : 'TBD'}
                </p>
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gold/10 text-gold dark:text-gold-glow">
                <MapPin size={18} />
              </div>
              <div>
                <p className="text-xs text-charcoal/50 dark:text-cream/50">Location</p>
                <p className="text-sm font-medium">{event.location?.address || 'Location TBD'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10 text-green-500">
                <Clock size={18} />
              </div>
              <div>
                <p className="text-xs text-charcoal/50 dark:text-cream/50">Category</p>
                <p className="text-sm font-medium">{event.category || 'General'}</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Due Soon / Action Items Section */}
      <div>
        <h3 className="text-xl font-bold text-charcoal dark:text-cream mb-4 flex items-center gap-2">
          <AlertTriangle className="text-gold dark:text-gold-glow" /> Action Items & Due Soon
        </h3>

        {urgentTasks.length === 0 ? (
          <div className="glass rounded-2xl p-8 text-center border border-dashed border-charcoal/20 dark:border-white/20">
            <CheckCircle2 className="mx-auto mb-3 text-green-500" size={32} />
            <p className="text-charcoal/60 dark:text-cream/60">You're all caught up! No tasks are due in the next 7 days.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {overdueTasks.map((task) => (
              <motion.div
                key={task.taskId}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass flex items-center justify-between rounded-xl border border-red-500/30 bg-red-500/5 p-4"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-red-500/20 text-red-500">
                    <AlertTriangle size={18} />
                  </div>
                  <div>
                    <p className="font-semibold text-charcoal dark:text-cream">{task.title}</p>
                    <p className="text-xs text-red-500 font-medium">Overdue: {new Date(task.dueDate).toLocaleDateString()}</p>
                  </div>
                </div>
                <span className="text-xs font-bold uppercase text-red-500 bg-red-500/10 px-2 py-1 rounded">High Priority</span>
              </motion.div>
            ))}

            {dueSoonTasks.map((task) => (
              <motion.div
                key={task.taskId}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass flex items-center justify-between rounded-xl border border-gold/30 bg-gold/5 p-4"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-gold/10 text-gold dark:text-gold-glow">
                    <Clock size={18} />
                  </div>
                  <div>
                    <p className="font-semibold text-charcoal dark:text-cream">{task.title}</p>
                    <p className="text-xs text-charcoal/60 dark:text-cream/60">Due: {new Date(task.dueDate).toLocaleDateString()}</p>
                  </div>
                </div>
                <span className={`text-xs font-bold uppercase px-2 py-1 rounded ${
                  task.priority === 'High' ? 'text-red-500 bg-red-500/10' : 
                  task.priority === 'Medium' ? 'text-gold-700 dark:text-gold-glow bg-gold/10' : 
                  'text-charcoal/60 dark:text-cream/60 bg-charcoal/10 dark:bg-white/10'
                }`}>
                  {task.priority}
                </span>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}