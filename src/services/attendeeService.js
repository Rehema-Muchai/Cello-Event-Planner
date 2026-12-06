import { collection, addDoc, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db } from './firebase';

// Add a new guest to an event's attendee sub-collection
export async function addAttendee(eventId, name, email) {
  try {
    const attendeesRef = collection(db, 'events', eventId, 'attendees');
    const docRef = await addDoc(attendeesRef, {
      name,
      email,
      has_attended: false, // Default state for new guests
      createdAt: new Date().toISOString(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding attendee: ", error);
    throw error;
  }
}

// Fetch all attendees for a specific event (used for the list view)
export async function fetchAttendees(eventId) {
  try {
    const attendeesRef = collection(db, 'events', eventId, 'attendees');
    const snapshot = await getDocs(attendeesRef);
    return snapshot.docs.map((doc) => ({ ...doc.data(), attendeeId: doc.id }));
  } catch (error) {
    console.error("Error fetching attendees: ", error);
    return [];
  }
}

// Remove a guest from the list
export async function removeAttendee(eventId, attendeeId) {
  try {
    await deleteDoc(doc(db, 'events', eventId, 'attendees', attendeeId));
  } catch (error) {
    console.error("Error removing attendee: ", error);
    throw error;
  }
}