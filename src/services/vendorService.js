import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc, arrayUnion, query, where } from 'firebase/firestore';
import { db } from './firebase';
import { dayKey } from './calendarService';

export async function addGlobalVendor(userId, vendorData) {
  try {
    const vendorsRef = collection(db, 'users', userId, 'rolodex');
    await addDoc(vendorsRef, { ...vendorData, createdAt: new Date().toISOString(), reviews: [] });
  } catch (error) {
    console.error('Error adding global vendor: ', error);
    throw error;
  }
}

export async function getGlobalVendors(userId) {
  try {
    const vendorsRef = collection(db, 'users', userId, 'rolodex');
    const snapshot = await getDocs(vendorsRef);
    return snapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
  } catch (error) {
    console.error('Error fetching global vendors: ', error);
    return [];
  }
}

export async function addEventVendor(eventId, vendorData) {
  try {
    const eventVendorsRef = collection(db, 'events', eventId, 'vendors');
    await addDoc(eventVendorsRef, { ...vendorData, status: 'Pending', addedAt: new Date().toISOString() });
  } catch (error) {
    console.error('Error adding event vendor: ', error);
    throw error;
  }
}

export async function getEventVendors(eventId) {
  try {
    const eventVendorsRef = collection(db, 'events', eventId, 'vendors');
    const snapshot = await getDocs(eventVendorsRef);
    return snapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
  } catch (error) {
    console.error('Error fetching event vendors: ', error);
    return [];
  }
}

export async function deleteGlobalVendor(userId, vendorId) {
  try {
    await deleteDoc(doc(db, 'users', userId, 'rolodex', vendorId));
  } catch (error) {
    console.error('Error deleting global vendor: ', error);
    throw error;
  }
}

export async function deleteEventVendor(eventId, vendorId) {
  try {
    await deleteDoc(doc(db, 'events', eventId, 'vendors', vendorId));
  } catch (error) {
    console.error('Error deleting event vendor: ', error);
    throw error;
  }
}

// Append a review to a global vendor document
export async function addVendorReview(userId, vendorId, review) {
  try {
    const ref = doc(db, 'users', userId, 'rolodex', vendorId);
    await updateDoc(ref, { reviews: arrayUnion(review) });
  } catch (error) {
    console.error('Error adding vendor review: ', error);
    throw error;
  }
}

// Average star rating (0 if none)
export function averageRating(vendor) {
  const reviews = vendor?.reviews || [];
  if (!reviews.length) return 0;
  return reviews.reduce((s, r) => s + (r.stars || 0), 0) / reviews.length;
}

// Cross-check: which vendors are already booked on the SAME DAY in other events?
// Returns a map: { 'vendor name (lowercase)': ['Other Event Name', ...] }
export async function getVendorDayConflicts(userId, dateISO, excludeEventId) {
  const map = {};
  try {
    const q = query(collection(db, 'events'), where('hostId', '==', userId));
    const snap = await getDocs(q);
    const key = dayKey(dateISO);
    if (!key) return map;

    for (const d of snap.docs) {
      if (d.id === excludeEventId) continue;
      const ev = d.data();
      if (dayKey(ev.dateTime?.start) !== key) continue; // same day only

      const vs = await getDocs(collection(db, 'events', d.id, 'vendors'));
      vs.docs.forEach((v) => {
        const name = (v.data().name || '').toLowerCase();
        if (!name) return;
        if (!map[name]) map[name] = [];
        map[name].push(ev.name);
      });
    }
  } catch (error) {
    console.error('Error checking vendor day conflicts:', error);
  }
  return map;
}