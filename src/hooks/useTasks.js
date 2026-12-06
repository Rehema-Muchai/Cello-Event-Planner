import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../services/firebase';

// Live task list for one event's sub-collection
export function useTasks(eventId) {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    if (!eventId) {
      setTasks([]);
      return;
    }
    const unsubscribe = onSnapshot(
      collection(db, 'events', eventId, 'tasks'),
      (snap) => {
        setTasks(snap.docs.map((d) => ({ ...d.data(), taskId: d.id })));
      }
    );
    return unsubscribe;
  }, [eventId]); // re-subscribes automatically when the event changes

  return { tasks };
}