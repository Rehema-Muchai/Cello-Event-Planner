import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../services/firebase';

// Live list of all events for the selector dropdown
export function useEvents() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'events'), (snap) => {
      setEvents(snap.docs.map((d) => ({ ...d.data(), eventId: d.id })));
    });
    return unsubscribe; // closes the WebSocket when component unmounts
  }, []);

  return { events };
}