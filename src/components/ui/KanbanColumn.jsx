import { useState } from 'react';
import TaskCard from './TaskCard';
import { moveTask } from '../../services/taskService';

export default function KanbanColumn({ status, tasks, eventId }) {
  const [over, setOver] = useState(false);

  function handleDrop(e) {
    e.preventDefault();
    setOver(false);
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) moveTask(eventId, taskId, status);
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={handleDrop}
      className={`min-h-[420px] rounded-2xl border p-4 transition-all ${
        over 
          ? 'border-violet/50 bg-violet/5 dark:bg-violet/10 shadow-[0_0_20px_rgba(139,92,246,0.2)]' 
          : 'border-charcoal/10 dark:border-white/10 bg-white/50 dark:bg-white/5'
      }`}
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wider text-charcoal dark:text-cream">{status}</h2>
        <span className="rounded-full bg-charcoal/10 dark:bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-charcoal dark:text-cream">
          {tasks.length}
        </span>
      </div>

      <div className="space-y-3">
        {tasks.map((task) => (
          <TaskCard key={task.taskId} task={task} eventId={eventId} />
        ))}
        {tasks.length === 0 && (
          <p className="rounded-xl border border-dashed border-charcoal/20 dark:border-white/20 p-4 text-center text-xs text-charcoal/50 dark:text-cream/50">
            Drop tasks here
          </p>
        )}
      </div>
    </div>
  );
}