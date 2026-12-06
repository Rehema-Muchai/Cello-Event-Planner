import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { addVendorReview } from '../../services/vendorService';
import StarRating from './StarRating';

export default function VendorReviewModal({ isOpen, onClose, vendor, eventName = '' }) {
  const { currentUser } = useAuth();
  const [stars, setStars] = useState(5);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!vendor) return;
    setSaving(true);
    try {
      await addVendorReview(currentUser.uid, vendor.id, {
        stars,
        note: note.trim(),
        eventName,
        date: new Date().toISOString(),
      });
      setNote('');
      setStars(5);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && vendor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md glass rounded-2xl border border-white/10 p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-charcoal dark:text-cream">Rate {vendor.name}</h3>
              <button onClick={onClose} className="text-charcoal/40 hover:text-charcoal dark:text-cream/40 dark:hover:text-cream">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={submit} className="space-y-5">
              <div className="flex flex-col items-center gap-2 rounded-xl border border-gold/20 bg-gold/5 p-5">
                <StarRating value={stars} size={32} interactive onChange={setStars} />
                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal/50 dark:text-cream/50">
                  {stars} star{stars > 1 ? 's' : ''}
                </p>
              </div>

              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="How was their service? (optional note)"
                className="w-full rounded-xl border border-white/10 bg-black/20 p-3 text-sm text-cream placeholder-cream/40 outline-none focus:border-violet/50"
              />

              {eventName && (
                <p className="text-xs text-charcoal/50 dark:text-cream/50">
                  Review will be tagged to: <span className="font-semibold text-violet dark:text-violet-glow">{eventName}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gold py-3 font-bold text-charcoal shadow-glow-gold hover:bg-gold-glow disabled:opacity-50"
              >
                <Send size={16} /> {saving ? 'Saving...' : 'Submit Review'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}