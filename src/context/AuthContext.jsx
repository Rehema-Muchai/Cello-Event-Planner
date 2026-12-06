import { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase';

const AuthContext = createContext(null);

// Convenience hook so any component can call useAuth()
export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null); // Firebase Auth user
  const [profile, setProfile] = useState(null);         // Firestore users/{uid} doc
  const [loading, setLoading] = useState(true);         // true while session resolves

  useEffect(() => {
    // Observer: fires on first load AND on every login/logout
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        const ref = doc(db, 'users', user.uid);
        const snap = await getDoc(ref);
        setProfile(snap.exists() ? snap.data() : null);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsubscribe; // cleanup on unmount
  }, []);

  // Email + password registration; writes the role into Firestore
  async function register({ name, email, password, role }) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const profileData = {
      uid: cred.user.uid,
      role,
      name,
      email: cred.user.email,
    };
    await setDoc(doc(db, 'users', cred.user.uid), profileData);
    setProfile(profileData);
    return cred;
  }

  async function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  // Google sign-in. If this Google account is brand new,
  // create its profile with the given role (default: collaborator).
  async function loginWithGoogle(role = 'collaborator') {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const ref = doc(db, 'users', result.user.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const profileData = {
        uid: result.user.uid,
        role,
        name: result.user.displayName || result.user.email.split('@')[0],
        email: result.user.email,
      };
      await setDoc(ref, profileData);
      setProfile(profileData);
    }
    return result;
  }

  async function logout() {
    return signOut(auth);
  }

  const value = { currentUser, profile, loading, register, login, loginWithGoogle, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}