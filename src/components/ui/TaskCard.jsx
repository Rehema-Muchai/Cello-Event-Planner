import { Trash2, User } from 'lucide-react';
import { deleteTask } from '../../services/taskService';

export default function TaskCard({ task, eventId }) {
  return (
    <div
      draggable
      onDragStart={(e) => e.dataTransfer.setData('text/plain', task.taskId)}
      className="cursor-grab rounded-xl border border-charcoal/10 dark:border-white/10 bg-white dark:bg-charcoal-light p-3 shadow-sm transition-all hover:shadow-md hover:border-violet/30 dark:hover:border-violet/30 active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-charcoal dark:text-cream">{task.title}</p>
        <button
          onClick={() => deleteTask(eventId, task.taskId)}
          className="text-charcoal/40 dark:text-cream/40 transition-colors hover:text-red-500"
          title="Delete task"
        >
          <Trash2 size={14} />
        </button>
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-xs text-charcoal/60 dark:text-cream/60">
        <User size={12} /> {task.assignee}
      </p>
    </div>
  );
}