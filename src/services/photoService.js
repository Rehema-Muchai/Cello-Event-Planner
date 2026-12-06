import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { storage, db } from './firebase';

// Uploads an image file to Storage and saves the URL to Firestore
export async function uploadPhoto(eventId, file) {
  // Create a unique filename
  const fileName = `${Date.now()}_${file.name}`;
  const storageRef = ref(storage, `events/${eventId}/photos/${fileName}`);
  
  // Upload the file
  const snapshot = await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(snapshot.ref);

  // Save the URL to Firestore
  await addDoc(collection(db, 'events', eventId, 'photos'), {
    url: downloadURL,
    uploadedAt: serverTimestamp(),
  });

  return downloadURL;
}