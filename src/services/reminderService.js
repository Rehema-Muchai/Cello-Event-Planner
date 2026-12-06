import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from './firebase';
import { dayKey } from './calendarService';
import { sendReminderDigest, alreadySent, markSent, emailConfigured } from './emailService';
import { createNotification } from './notificationService';

const HORIZONS = [7, 3, 1];

function daysUntil(today, key) {
  const [y, m, d] = key.split('-').map(Number);
  return Math.round((new Date(y, m - 1, d) - today) / 86400000);
}

// Bundles every event/task hitting a 7/3/1-day horizon into ONE digest per horizon per day.
export async function runReminderSweep(user) {
  if (!emailConfigured() || !user?.uid || !user?.email) return;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const buckets = { 7: [], 3: [], 1: [] };
  const eventsSnap = await getDocs(query(collection(db, 'events'), where('hostId', '==', user.uid)));

  for (const d of eventsSnap.docs) {
    const ev = { ...d.data(), eventId: d.id };
    const startKey = dayKey(ev.dateTime?.start);
    if (startKey) {
      const diff = daysUntil(today, startKey);
      if (HORIZONS.includes(diff)) {
        buckets[diff].push({ kind: 'Event', title: ev.name, when: startKey, event: '' });
      }
    }
    const tSnap = await getDocs(collection(db, 'events', d.id, 'tasks'));
    tSnap.docs.forEach((td) => {
      const t = td.data();
      if (t.status === 'Done' || !t.dueDate) return;
      const dueKey = dayKey(t.dueDate);
      const diff = daysUntil(today, dueKey);
      if (HORIZONS.includes(diff)) {
        buckets[diff].push({ kind: 'Task', title: t.title, when: dueKey, event: ev.name });
      }
    });
  }

  for (const h of HORIZONS) {
    const items = buckets[h];
    if (!items.length) continue;
    const logKey = `digest_${dayKey(new Date())}_h${h}`;
    if (await alreadySent(user.uid, logKey)) continue; // already emailed today
    try {
      await sendReminderDigest({
        to_email: user.email,
        to_name: user.displayName || 'Organizer',
        horizon: h,
        items,
      });
      await markSent(user.uid, logKey, { horizon: h, count: items.length });
      await createNotification(user.uid, {
        type: 'status',
        title: `${h}-day reminder emailed`,
        message: `A single digest of ${items.length} item(s) due in ${h} day(s) was sent to ${user.email}.`,
        link: '/calendar',
      });
    } catch (e) {
      console.error('Reminder digest failed:', e);
    }
  }
}