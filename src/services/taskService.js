import { collection, addDoc, updateDoc, doc, deleteDoc, query, orderBy, getDocs } from 'firebase/firestore';
import { db } from './firebase';

// Add a new task to an event
export async function addTask(eventId, taskData) {
  try {
    const tasksRef = collection(db, 'events', eventId, 'tasks');
    await addDoc(tasksRef, {
      title: taskData.title,
      assignee: taskData.assignee || 'Unassigned',
      status: taskData.status || 'To-Do',
      priority: taskData.priority || 'Medium',
      dueDate: taskData.dueDate || null,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error adding task: ", error);
    throw error;
  }
}

// Move a task to a new status (column)
export async function moveTask(eventId, taskId, newStatus) {
  try {
    const taskRef = doc(db, 'events', eventId, 'tasks', taskId);
    await updateDoc(taskRef, { status: newStatus });
  } catch (error) {
    console.error("Error moving task: ", error);
  }
}

// Delete a task
export async function deleteTask(eventId, taskId) {
  try {
    await deleteDoc(doc(db, 'events', eventId, 'tasks', taskId));
  } catch (error) {
    console.error("Error deleting task: ", error);
  }
}

// Fetch all tasks for an event, ordered by creation date
export async function getTasks(eventId) {
  try {
    const tasksRef = collection(db, 'events', eventId, 'tasks');
    const q = query(tasksRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({ ...d.data(), taskId: d.id }));
  } catch (error) {
    console.error("Error fetching tasks: ", error);
    return [];
  }
}