import { collection, addDoc, serverTimestamp, doc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';

// Save a real transcript produced by the browser's Speech Recognition
export async function saveTranscript(eventId, { duration, raw_text, summary, extracted_tasks, language }) {
  try {
    const ref = collection(db, 'events', eventId, 'transcripts');
    const docRef = await addDoc(ref, {
      duration,
      raw_text,
      summary,
      extracted_tasks,
      language: language || 'en-US',
      date_recorded: serverTimestamp(),
      status: 'completed',
    });
    return docRef.id;
  } catch (error) {
    console.error('Error saving transcript:', error);
    throw error;
  }
}

// Delete a transcript + its report
export async function deleteTranscript(eventId, transcriptId) {
  try {
    await deleteDoc(doc(db, 'events', eventId, 'transcripts', transcriptId));
  } catch (error) {
    console.error('Error deleting transcript:', error);
    throw error;
  }
}