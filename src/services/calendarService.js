import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from './firebase';

// Normalize any date (string or Date) to a 'YYYY-MM-DD' key
export function dayKey(date) {
  if (!date) return null;
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  const d = new Date(date);
  if (isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// Fetch all events owned by the user + every task inside them
export async function getCalendarData(userId) {
  try {
    const q = query(collection(db, 'events'), where('hostId', '==', userId));
    const snap = await getDocs(q);
    const events = snap.docs.map((d) => ({ ...d.data(), eventId: d.id }));

    const tasks = [];
    for (const ev of events) {
      const tSnap = await getDocs(collection(db, 'events', ev.eventId, 'tasks'));
      tSnap.docs.forEach((td) => {
        const t = td.data();
        if (t.dueDate) {
          tasks.push({ ...t, taskId: td.id, eventId: ev.eventId, eventName: ev.name });
        }
      });
    }
    return { events, tasks };
  } catch (error) {
    console.error('Error loading calendar data:', error);
    return { events: [], tasks: [] };
  }
}

// Group events + tasks into a map: { 'YYYY-MM-DD': { events: [], tasks: [] } }
export function buildDayMap(events, tasks) {
  const map = {};
  const ensure = (key) => {
    if (!map[key]) map[key] = { events: [], tasks: [] };
    return map[key];
  };

  events.forEach((ev) => {
    const key = dayKey(ev.dateTime?.start);
    if (key) ensure(key).events.push(ev);
  });

  tasks.forEach((t) => {
    const key = dayKey(t.dueDate);
    if (key) ensure(key).tasks.push(t);
  });

  return map;
}

// Double-booking detector: same DAY (ignores time), per organizer
export function findEventConflicts(events, startDate, excludeEventId = null) {
  const key = dayKey(startDate);
  if (!key) return [];
  return events.filter(
    (ev) => ev.eventId !== excludeEventId && dayKey(ev.dateTime?.start) === key
  );
}