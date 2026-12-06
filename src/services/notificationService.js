import { collection, addDoc, serverTimestamp, query, orderBy, limit, onSnapshot, updateDoc, doc, writeBatch } from 'firebase/firestore';
import { db } from './firebase';

export async function createNotification(userId, { title, message, type = 'system', link = null }) {
  try {
    await addDoc(collection(db, 'users', userId, 'notifications'), {
      title, message, type, link, read: false, createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error creating notification:', error);
  }
}

export function subscribeToNotifications(userId, callback) {
  const q = query(
    collection(db, 'users', userId, 'notifications'),
    orderBy('createdAt', 'desc'),
    limit(20)
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ ...d.data(), id: d.id })));
  }, (err) => console.error('Notification listener error:', err));
}

export async function markAsRead(userId, notificationId) {
  await updateDoc(doc(db, 'users', userId, 'notifications', notificationId), { read: true });
}

export async function markAllAsRead(userId, notifications) {
  const batch = writeBatch(db);
  notifications.filter((n) => !n.read).forEach((n) => {
    batch.update(doc(db, 'users', userId, 'notifications', n.id), { read: true });
  });
  await batch.commit();
}