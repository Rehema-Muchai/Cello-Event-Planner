import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { addTask, getTasks, moveTask } from '../../services/taskService';
import EventTaskCard from './EventTaskCard';

const COLUMNS = ['To-Do', 'In-Progress', 'Done'];

export default function EventTasks({ event }) {
  const [tasks, setTasks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', assignee: '', priority: 'Medium', dueDate: '' });

  useEffect(() => {
    const loadTasks = async () => {
      const data = await getTasks(event.eventId);
      setTasks(data);
    };
    loadTasks();
  }, [event.eventId]);

  async function handleAddTask(e) {
    e.preventDefault();
    if (!newTask.title) return;

    await addTask(event.eventId, {
      title: newTask.title,
      assignee: newTask.assignee || 'Unassigned',
      priority: newTask.priority,
      dueDate: newTask.dueDate || null,
      status: 'To-Do',
    });

    setNewTask({ title: '', assignee: '', priority: 'Medium', dueDate: '' });
    setShowForm(false);
    
    // Refresh tasks
    const data = await getTasks(event.eventId);
    setTasks(data);
  }

  function handleDrop(e, status) {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      moveTask(event.eventId, taskId, status);
      // Optimistic UI update
      setTasks(prev => prev.map(t => t.taskId === taskId ? { ...t, status } : t));
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Add Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-charcoal dark:text-cream">Task Board</h2>
          <p className="text-sm text-charcoal/60 dark:text-cream/60">Drag and drop cards to update status.</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 rounded-xl bg-violet px-4 py-2.5 text-sm font-semibold text-white shadow-glow-violet transition-all hover:bg-violet-glow"
        >
          <Plus size={16} /> {showForm ? 'Cancel' : 'Add Task'}
        </motion.button>
      </div>

      {/* Add Task Form */}
      {showForm && (
        <motion.form 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleAddTask}
          className="glass rounded-2xl border border-violet/30 p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
        >
          <div className="md:col-span-4">
            <label className="text-xs font-medium text-charcoal/60 dark:text-cream/60 mb-1 block">Task Title</label>
            <input
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              placeholder="e.g., Confirm venue deposit"
              className="w-full rounded-xl bg-black/20 border border-white/10 p-2.5 text-sm text-cream placeholder-cream/40 outline-none focus:border-violet/50"
              required
            />
          </div>
          <div className="md:col-span-3">
            <label className="text-xs font-medium text-charcoal/60 dark:text-cream/60 mb-1 block">Assignee</label>
            <input
              value={newTask.assignee}
              onChange={(e) => setNewTask({ ...newTask, assignee: e.target.value })}
              placeholder="Name"
              className="w-full rounded-xl bg-black/20 border border-white/10 p-2.5 text-sm text-cream placeholder-cream/40 outline-none focus:border-violet/50"
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-charcoal/60 dark:text-cream/60 mb-1 block">Priority</label>
            <select
              value={newTask.priority}
              onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
              className="w-full rounded-xl bg-black/20 border border-white/10 p-2.5 text-sm text-cream outline-none focus:border-violet/50"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-charcoal/60 dark:text-cream/60 mb-1 block">Due Date</label>
            <input
              type="date"
              value={newTask.dueDate}
              onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
              className="w-full rounded-xl bg-black/20 border border-white/10 p-2.5 text-sm text-cream outline-none focus:border-violet/50 [color-scheme:dark]"
            />
          </div>
          <div className="md:col-span-1">
            <button type="submit" className="w-full rounded-xl bg-violet p-2.5 text-white hover:bg-violet-glow transition-colors flex justify-center">
              <Plus size={20} />
            </button>
          </div>
        </motion.form>
      )}

      {/* Kanban Columns */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {COLUMNS.map((status) => {
          const columnTasks = tasks.filter((t) => t.status === status);
          return (
            <div
              key={status}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, status)}
              className="glass rounded-2xl border border-charcoal/10 dark:border-white/10 p-4 min-h-[400px]"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal dark:text-cream">{status}</h3>
                <span className="rounded-full bg-charcoal/10 dark:bg-white/10 px-2 py-0.5 text-xs font-semibold text-charcoal/60 dark:text-cream/60">
                  {columnTasks.length}
                </span>
              </div>

              <div className="space-y-3">
                {columnTasks.map((task) => (
                  <EventTaskCard key={task.taskId} task={task} eventId={event.eventId} />
                ))}
                {columnTasks.length === 0 && (
                  <div className="rounded-xl border border-dashed border-charcoal/20 dark:border-white/20 p-6 text-center text-xs text-charcoal/40 dark:text-cream/40">
                    Drop tasks here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}