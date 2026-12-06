// Central Firebase connection point for Cello Planner.
// We initialize the app ONCE (singleton pattern) and export
// ready-to-use service instances for the whole React app.

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// ⬇️ PASTE YOUR OWN VALUES FROM THE FIREBASE CONSOLE HERE ⬇️
const firebaseConfig = {
  apiKey: "REDACTED",
  authDomain: "cello-planner.firebaseapp.com",
  projectId: "cello-planner",
  storageBucket: "cello-planner.firebasestorage.app",
  messagingSenderId: "839549041275",
  appId: "1:839549041275:web:510d5de34a8b5cd61840de"
};

// Initialize the Firebase app instance
const app = initializeApp(firebaseConfig);

// Initialize each service once, bound to the app instance
export const auth = getAuth(app);        // Authentication (Step 4)
export const db = getFirestore(app);     // Firestore database (Steps 5, 7, 8)
export const storage = getStorage(app);  // Cloud Storage for audio (Steps 6, 7)

// Dev-only sanity check: proves the SDK loaded in the browser console
if (import.meta.env.DEV) {
  console.info('[Cello Planner] Firebase initialized:', app.name);
}

export default app;