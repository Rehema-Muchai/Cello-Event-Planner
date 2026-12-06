import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Phone, Mail, Plus, CheckCircle2, Trash2, Star, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getEventVendors, addEventVendor, getGlobalVendors, deleteEventVendor, averageRating, getVendorDayConflicts } from '../../services/vendorService';
import { createNotification } from '../../services/notificationService';
import StarRating from '../../components/ui/StarRating';
import VendorReviewModal from '../../components/ui/VendorReviewModal';

export default function EventVendors({ event }) {
  const { currentUser } = useAuth();
  const [eventVendors, setEventVendors] = useState([]);
  const [globalVendors, setGlobalVendors] = useState([]);
  const [showImportModal, setShowImportModal] = useState(false);
  const [ratingVendor, setRatingVendor] = useState(null);
  const [dayConflicts, setDayConflicts] = useState({}); // name -> [other event names]

  useEffect(() => {
    loadData();
  }, [event.eventId]);

  useEffect(() => {
    loadDayConflicts();
  }, [event.eventId, event.dateTime?.start, currentUser]);

  async function loadData() {
    const evData = await getEventVendors(event.eventId);
    setEventVendors(evData);
    const gvData = await getGlobalVendors(currentUser.uid);
    setGlobalVendors(gvData);
  }

  async function loadDayConflicts() {
    if (!currentUser?.uid || !event.dateTime?.start) {
      setDayConflicts({});
      return;
    }
    const map = await getVendorDayConflicts(currentUser.uid, event.dateTime.start, event.eventId);
    setDayConflicts(map);
  }

  function conflictsFor(name) {
    return dayConflicts[(name || '').toLowerCase()] || [];
  }

  function globalMatch(name) {
    return globalVendors.find((g) => g.name?.toLowerCase() === name?.toLowerCase());
  }

  async function handleImport(vendor) {
    const conflicts = conflictsFor(vendor.name);

    // If this vendor is already booked elsewhere on the same day, warn + notify
    if (conflicts.length > 0) {
      const proceed = window.confirm(
        `⚠️ DOUBLE-BOOKING ALERT\n\n"${vendor.name}" is already booked on this day for:\n• ${conflicts.join('\n• ')}\n\nImport anyway? (Consider choosing another vendor.)`
      );
      if (!proceed) return;

      await createNotification(currentUser.uid, {
        type: 'vendor',
        title: 'Vendor double-booked',
        message: `"${vendor.name}" is now booked for "${event.name}" AND ${conflicts.join(', ')} on the same day. Consider an alternative.`,
        link: `/events/${event.eventId}`,
      });
    }

    try {
      await addEventVendor(event.eventId, { name: vendor.name, role: vendor.role, phone: vendor.phone, email: vendor.email });
      setShowImportModal(false);
      await loadData();
      await loadDayConflicts();
    } catch (err) {
      console.error('Failed to import vendor', err);
    }
  }

  async function handleDelete(vendorId) {
    if (window.confirm('Remove this vendor from the event?')) {
      try {
        await deleteEventVendor(event.eventId, vendorId);
        await loadData();
        await loadDayConflicts();
      } catch (err) {
        console.error('Failed to delete vendor', err);
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-charcoal dark:text-cream">Event Vendors</h2>
          <p className="text-sm text-charcoal/60 dark:text-cream/60">Suppliers for this event — cross-checked against your whole calendar.</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowImportModal(true)}
          className="flex items-center gap-2 rounded-xl bg-violet px-4 py-2.5 text-sm font-semibold text-white shadow-glow-violet transition-all hover:bg-violet-glow"
        >
          <Plus size={16} /> Import from Rolodex
        </motion.button>
      </div>

      {eventVendors.length === 0 ? (
        <div className="glass rounded-2xl border border-dashed border-charcoal/20 p-8 text-center dark:border-white/20">
          <Briefcase className="mx-auto mb-3 text-charcoal/30 dark:text-cream/30" size={32} />
          <p className="text-charcoal/60 dark:text-cream/60">No vendors assigned yet. Import from your Rolodex above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {eventVendors.map((vendor, index) => {
            const match = globalMatch(vendor.name);
            const rating = match ? averageRating(match) : 0;
            const conflicts = conflictsFor(vendor.name);
            return (
              <motion.div
                key={vendor.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`glass relative flex items-center justify-between rounded-xl border p-4 ${conflicts.length > 0 ? 'border-red-500/40' : 'border-charcoal/10 dark:border-white/10'}`}
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold/10 text-gold dark:text-gold-glow">
                    <Briefcase size={20} />
                  </div>
                  <div>
                    <p className="font-semibold text-charcoal dark:text-cream">{vendor.name}</p>
                    <p className="text-xs text-charcoal/60 dark:text-cream/60">{vendor.role}</p>
                    <div className="mt-1 flex items-center gap-1.5">
                      <StarRating value={rating} size={12} />
                      <span className="text-[10px] font-semibold text-charcoal/50 dark:text-cream/50">
                        {match && (match.reviews || []).length > 0 ? rating.toFixed(1) : 'No ratings'}
                      </span>
                    </div>
                    {conflicts.length > 0 && (
                      <p className="mt-1 flex items-center gap-1 text-[10px] font-bold text-red-500">
                        <AlertTriangle size={11} /> Also booked: {conflicts.join(', ')}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <div className="flex gap-1">
                    <button
                      onClick={() => match && setRatingVendor(match)}
                      disabled={!match}
                      title={match ? 'Rate this vendor' : 'Import into Rolodex to rate'}
                      className="rounded-lg p-1.5 text-gold transition-colors hover:bg-gold/10 disabled:opacity-30"
                    >
                      <Star size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(vendor.id)}
                      className="rounded-lg p-1.5 text-charcoal/30 transition-colors hover:bg-red-500/10 hover:text-red-500 dark:text-cream/30"
                      title="Remove Vendor"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="text-right text-xs text-charcoal/60 dark:text-cream/60">
                    {vendor.phone && <div className="flex items-center justify-end gap-1"><Phone size={12} /> {vendor.phone}</div>}
                    {vendor.email && <div className="flex items-center justify-end gap-1"><Mail size={12} /> {vendor.email}</div>}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Import Modal — shows same-day conflicts */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-lg glass rounded-2xl border border-white/10 p-6">
            <h3 className="mb-1 text-xl font-bold text-charcoal dark:text-cream">Import from Rolodex</h3>
            <p className="mb-4 text-xs text-charcoal/50 dark:text-cream/50">
              Vendors already booked on this event's day are flagged in red.
            </p>
            {globalVendors.length === 0 ? (
              <p className="text-charcoal/60 dark:text-cream/60">Your global rolodex is empty. Add vendors from the sidebar first.</p>
            ) : (
              <div className="max-h-[400px] space-y-3 overflow-y-auto pr-2">
                {[...globalVendors]
                  .sort((a, b) => averageRating(b) - averageRating(a))
                  .map((vendor) => {
                    const conflicts = conflictsFor(vendor.name);
                    return (
                      <button
                        key={vendor.id}
                        onClick={() => handleImport(vendor)}
                        className={`flex w-full items-center justify-between rounded-xl border bg-black/20 p-4 text-left transition-all ${conflicts.length > 0 ? 'border-red-500/40 hover:border-red-500' : 'border-charcoal/10 hover:border-violet/50 dark:border-white/10'}`}
                      >
                        <div>
                          <p className="font-semibold text-cream">{vendor.name}</p>
                          <div className="mt-1 flex items-center gap-2">
                            <StarRating value={averageRating(vendor)} size={12} />
                            <span className="text-xs text-cream/60">{vendor.role}</span>
                          </div>
                          {conflicts.length > 0 && (
                            <p className="mt-1 flex items-center gap-1 text-[10px] font-bold text-red-400">
                              <AlertTriangle size={11} /> Booked same day: {conflicts.join(', ')}
                            </p>
                          )}
                        </div>
                        <CheckCircle2 className={conflicts.length > 0 ? 'text-red-400' : 'text-violet-glow'} size={20} />
                      </button>
                    );
                  })}
              </div>
            )}
            <button onClick={() => setShowImportModal(false)} className="mt-4 w-full rounded-xl border border-white/10 py-3 text-cream hover:bg-white/5">
              Close
            </button>
          </motion.div>
        </div>
      )}

      <VendorReviewModal isOpen={!!ratingVendor} onClose={() => { setRatingVendor(null); loadData(); }} vendor={ratingVendor} eventName={event.name} />
    </div>
  );
}