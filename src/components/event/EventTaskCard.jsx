import { motion } from 'framer-motion';
import { Trash2, User, Calendar, AlertTriangle } from 'lucide-react';
import { deleteTask } from '../../services/taskService';

export default function EventTaskCard({ task, eventId }) {
  // Check if task is overdue
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Done';
  
  // Priority styling
  const getPriorityStyle = () => {
    if (task.priority === 'High') return 'border-red-500/50 shadow-[0_0_10px_rgba(239,68,68,0.15)] bg-red-500/5';
    if (task.priority === 'Medium') return 'border-gold/30 bg-gold/5';
    return 'border-charcoal/10 dark:border-white/10 bg-white/50 dark:bg-white/5';
  };

  const getPriorityBadge = () => {
    if (task.priority === 'High') return 'bg-red-500/20 text-red-400';
    if (task.priority === 'Medium') return 'bg-gold/20 text-gold-700 dark:text-gold-glow';
    return 'bg-charcoal/10 text-charcoal/60 dark:bg-white/10 dark:text-cream/60';
  };

  return (
    <motion.div
      layout
      draggable
      onDragStart={(e) => e.dataTransfer.setData('text/plain', task.taskId)}
      className={`cursor-grab rounded-xl border p-3 transition-all hover:shadow-md active:cursor-grabbing ${getPriorityStyle()}`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-sm font-medium text-charcoal dark:text-cream leading-snug">{task.title}</p>
        <button
          onClick={() => deleteTask(eventId, task.taskId)}
          className="text-charcoal/40 dark:text-cream/40 transition-colors hover:text-red-500 shrink-0"
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs text-charcoal/60 dark:text-cream/60">
        <span className={`rounded px-1.5 py-0.5 font-semibold ${getPriorityBadge()}`}>
          {task.priority}
        </span>
        
        {task.dueDate && (
          <span className={`flex items-center gap-1 rounded px-1.5 py-0.5 ${isOverdue ? 'bg-red-500/20 text-red-400 font-semibold' : ''}`}>
            {isOverdue ? <AlertTriangle size={12} /> : <Calendar size={12} />}
            {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </span>
        )}
      </div>

      <div className="mt-3 flex items-center gap-1.5 text-xs text-charcoal/50 dark:text-cream/50 border-t border-charcoal/10 dark:border-white/10 pt-2">
        <User size={12} /> 
        <span className="truncate">{task.assignee}</span>
      </div>
    </motion.div>
  );
}