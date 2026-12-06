import emailjs from '@emailjs/browser';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
const TEMPLATE_CONFIRM = import.meta.env.VITE_EMAILJS_TEMPLATE_CONFIRM;
const TEMPLATE_REMINDER = import.meta.env.VITE_EMAILJS_TEMPLATE_REMINDER;

export function emailConfigured() {
  return Boolean(SERVICE_ID && PUBLIC_KEY && TEMPLATE_CONFIRM && TEMPLATE_REMINDER);
}

export async function sendEventConfirmation({ to_email, to_name, event_name, event_date, event_location, event_budget }) {
  if (!emailConfigured()) return false;
  await emailjs.send(
    SERVICE_ID,
    TEMPLATE_CONFIRM,
    { to_email, to_name, event_name, event_date, event_location, event_budget, app_url: 'https://cello-planner.web.app' },
    PUBLIC_KEY
  );
  return true;
}

export async function sendReminderDigest({ to_email, to_name, horizon, items }) {
  if (!emailConfigured()) return false;
  const lines = items
    .map((i) => `• [${i.kind}] ${i.title} — due ${i.when}${i.event ? ` (event: ${i.event})` : ''}`)
    .join('\n');
  await emailjs.send(
    SERVICE_ID,
    TEMPLATE_REMINDER,
    { to_email, to_name, horizon, item_count: items.length, items_list: lines, app_url: 'https://cello-planner.web.app' },
    PUBLIC_KEY
  );
  return true;
}

// Exactly-once guard: deterministic log doc per user+day+horizon (or per event confirm).
export async function alreadySent(userId, key) {
  const snap = await getDoc(doc(db, 'users', userId, 'emailLog', key));
  return snap.exists();
}

export async function markSent(userId, key, meta) {
  await setDoc(doc(db, 'users', userId, 'emailLog', key), { ...meta, sentAt: serverTimestamp() });
}