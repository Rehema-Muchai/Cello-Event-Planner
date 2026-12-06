import { collection, addDoc, serverTimestamp, doc, updateDoc, getDocs, query, orderBy, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';

// Creates a new event document in the 'events' collection
export async function createEvent(eventData) {
  try {
    const docRef = await addDoc(collection(db, 'events'), {
      ...eventData,
      createdAt: serverTimestamp(),
      rsvpCount: 0,
      status: 'Draft',
    });
    return docRef.id;
  } catch (error) {
    console.error("Error creating event: ", error);
    throw error;
  }
}

// Updates the lifecycle status of an event
export async function updateEventStatus(eventId, newStatus) {
  try {
    const eventRef = doc(db, 'events', eventId);
    await updateDoc(eventRef, {
      status: newStatus,
    });
  } catch (error) {
    console.error("Error updating event status: ", error);
    throw error;
  }
}

// Add a new expense to an event
export async function addExpense(eventId, expenseData) {
  try {
    const expensesRef = collection(db, 'events', eventId, 'expenses');
    await addDoc(expensesRef, {
      ...expenseData,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error adding expense: ", error);
    throw error;
  }
}

// Fetch all expenses for an event
export async function getExpenses(eventId) {
  try {
    const expensesRef = collection(db, 'events', eventId, 'expenses');
    const q = query(expensesRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
  } catch (error) {
    console.error("Error fetching expenses: ", error);
    return [];
  }
}

// Delete an expense
export async function deleteExpense(eventId, expenseId) {
  try {
    await deleteDoc(doc(db, 'events', eventId, 'expenses', expenseId));
  } catch (error) {
    console.error("Error deleting expense: ", error);
    throw error;
  }
}

// Delete an entire event
export async function deleteEvent(eventId) {
  try {
    await deleteDoc(doc(db, 'events', eventId));
  } catch (error) {
    console.error("Error deleting event: ", error);
    throw error;
  }
}

// Updates an existing event document
export async function updateEvent(eventId, eventData) {
  try {
    const eventRef = doc(db, 'events', eventId);
    await updateDoc(eventRef, {
      name: eventData.name,
      description: eventData.description,
      category: eventData.category,
      accessLogic: eventData.accessLogic,
      location: { address: eventData.address, lat: 0, lng: 0, placeId: '' },
      dateTime: { start: eventData.start, end: eventData.end },
      budgetLimit: Number(eventData.budgetLimit) || 0,
    });
  } catch (error) {
    console.error("Error updating event: ", error);
    throw error;
  }
}
// Update an existing expense (status changes, edits)
export async function updateExpense(eventId, expenseId, data) {
  try {
    const ref = doc(db, 'events', eventId, 'expenses', expenseId);
    await updateDoc(ref, data);
  } catch (error) {
    console.error("Error updating expense: ", error);
    throw error;
  }
}