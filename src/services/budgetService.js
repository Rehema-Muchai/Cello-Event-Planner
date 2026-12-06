import { doc, updateDoc, deleteField } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from './firebase';

// Persist per-category planned allocations on the event document.
export async function saveAllocations(eventId, allocations) {
  await updateDoc(doc(db, 'events', eventId), { allocations });
}

// Upload an invoice / receipt and link it to a single ledger line.
export async function attachReceipt(eventId, expenseId, file) {
  const safe = file.name.replace(/[^\w.\-]+/g, '_');
  const path = `events/${eventId}/receipts/${expenseId}_${Date.now()}_${safe}`;
  const r = ref(storage, path);
  await uploadBytes(r, file, { contentType: file.type || 'application/octet-stream' });
  const url = await getDownloadURL(r);
  await updateDoc(doc(db, 'events', eventId, 'expenses', expenseId), {
    receiptUrl: url,
    receiptName: file.name,
    receiptPath: path,
  });
  return url;
}

// Detach + delete the stored receipt for a ledger line.
export async function removeReceipt(eventId, expense) {
  if (expense.receiptPath) {
    try {
      await deleteObject(ref(storage, expense.receiptPath));
    } catch (e) {
      // object may already be gone; ignore
    }
  }
  await updateDoc(doc(db, 'events', eventId, 'expenses', expense.id), {
    receiptUrl: deleteField(),
    receiptName: deleteField(),
    receiptPath: deleteField(),
  });
}

export function categoryTotals(expenses) {
  const map = {};
  expenses.forEach((e) => {
    map[e.category] = (map[e.category] || 0) + (Number(e.amount) || 0);
  });
  return map;
}

// Planned-vs-actual variance rows, including categories with spend but no plan.
export function varianceRows(expenses, allocations, baseCategories) {
  const totals = categoryTotals(expenses);
  const names = Array.from(
    new Set([...(baseCategories || []), ...Object.keys(totals), ...Object.keys(allocations || {})])
  );
  return names.map((name) => {
    const planned = Number(allocations?.[name]) || 0;
    const actual = totals[name] || 0;
    const variance = planned - actual;
    const pct = planned > 0 ? (actual / planned) * 100 : actual > 0 ? 100 : 0;
    return { name, planned, actual, variance, pct };
  });
}