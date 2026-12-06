import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { X, Calendar, MapPin, Sparkles, ArrowRight, ArrowLeft, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { db } from '../../services/firebase';
import { createEvent, updateEvent } from '../../services/eventService';
import { findEventConflicts } from '../../services/calendarService';
import { sendEventConfirmation } from '../../services/emailService';
import { useAuth } from '../../context/AuthContext';

export default function CreateEventModal({ isOpen, onClose, userId, eventToEdit = null }) {
  const { currentUser, profile } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [existingEvents, setExistingEvents] = useState([]);
  const [conflicts, setConflicts] = useState([]);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Social',
    accessLogic: 'Strict',
    address: '',
    start: '',
    end: '',
    budgetLimit: '',
  });

  useEffect(() => {
    if (isOpen) {
      if (eventToEdit) {
        setFormData({
          name: eventToEdit.name || '',
          description: eventToEdit.description || '',
          category: eventToEdit.category || 'Social',
          accessLogic: eventToEdit.accessLogic || 'Strict',
          address: eventToEdit.location?.address || '',
          start: eventToEdit.dateTime?.start ? eventToEdit.dateTime.start.substring(0, 16) : '',
          end: eventToEdit.dateTime?.end ? eventToEdit.dateTime.end.substring(0, 16) : '',
          budgetLimit: eventToEdit.budgetLimit || '',
        });
      } else {
        setFormData({
          name: '', description: '', category: 'Social', accessLogic: 'Strict',
          address: '', start: '', end: '', budgetLimit: '',
        });
      }
      setStep(1);
      setConflicts([]);
    }
  }, [eventToEdit, isOpen]);

  useEffect(() => {
    if (!isOpen || !userId) return;
    async function loadEvents() {
      try {
        const q = query(collection(db, 'events'), where('hostId', '==', userId));
        const snap = await getDocs(q);
        setExistingEvents(snap.docs.map((d) => ({ ...d.data(), eventId: d.id })));
      } catch (err) {
        console.error('Could not load events for conflict check:', err);
      }
    }
    loadEvents();
  }, [isOpen, userId]);

  useEffect(() => {
    if (!formData.start) {
      setConflicts([]);
      return;
    }
    setConflicts(findEventConflicts(existingEvents, formData.start, eventToEdit?.eventId || null));
  }, [formData.start, existingEvents, eventToEdit]);

  function handleChange(field) {
    return (e) => setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      if (eventToEdit) {
        await updateEvent(eventToEdit.eventId, formData);
      } else {
        await createEvent({ ...formData, hostId: userId });
        
        // Send confirmation email (only for new events)
        try {
          await sendEventConfirmation({
            to_email: currentUser?.email,
            to_name: profile?.name || 'Organizer',
            event_name: formData.name,
            event_date: formData.start,
            event_location: formData.address,
            event_budget: formData.budgetLimit || '0',
          });
        } catch (mailErr) {
          console.error('Confirmation email failed:', mailErr);
          // Don't block event creation if email fails
        }
      }
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const isEditing = !!eventToEdit;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto no-scrollbar glass rounded-3xl p-8 shadow-2xl border border-white/10"
          >
            <button onClick={onClose} className="absolute top-4 right-4 text-cream/40 hover:text-cream transition-colors"><X size={24} /></button>

            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="text-violet-glow" size={20} />
                <h2 className="text-2xl font-bold text-cream">{isEditing ? 'Edit Event' : 'Event Wizard'}</h2>
              </div>
              <p className="text-cream/60 text-sm">Step {step} of 2</p>
              <div className="mt-3 h-1 w-full bg-white/10 rounded-full overflow-hidden">
                <motion.div className="h-full bg-violet shadow-glow-violet" animate={{ width: step === 1 ? '50%' : '100%' }} />
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              {step === 1 ? (
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-cream/60 mb-2">Event Name</label>
                    <input name="name" required value={formData.name} onChange={handleChange('name')} placeholder="e.g., Annual Tech Fest 2026" className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-cream placeholder-cream/30 outline-none focus:border-violet/50 focus:ring-1 focus:ring-violet/50 transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-cream/60 mb-2">Description</label>
                    <textarea name="description" rows="3" value={formData.description} onChange={handleChange('description')} placeholder="What is this celebration about?" className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-cream placeholder-cream/30 outline-none focus:border-violet/50 focus:ring-1 focus:ring-violet/50 transition-all resize-none" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-cream/60 mb-2">Category</label>
                      <select name="category" value={formData.category} onChange={handleChange('category')} className="w-full bg-charcoal border border-white/20 rounded-xl py-3 px-4 text-cream outline-none focus:border-violet/50 appearance-none cursor-pointer">
                        <option value="Social" className="bg-charcoal text-cream">Social</option>
                        <option value="Educational" className="bg-charcoal text-cream">Educational</option>
                        <option value="Corporate" className="bg-charcoal text-cream">Corporate</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-cream/60 mb-2">Access Logic</label>
                      <select name="accessLogic" value={formData.accessLogic} onChange={handleChange('accessLogic')} className="w-full bg-charcoal border border-white/20 rounded-xl py-3 px-4 text-cream outline-none focus:border-violet/50 appearance-none cursor-pointer">
                        <option value="Strict" className="bg-charcoal text-cream">Strict (Whitelist)</option>
                        <option value="Social" className="bg-charcoal text-cream">Social (Open Link)</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-cream/60 mb-2">Total Budget Limit ($)</label>
                    <input type="number" name="budgetLimit" value={formData.budgetLimit} onChange={handleChange('budgetLimit')} placeholder="e.g., 5000" className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-cream placeholder-cream/30 outline-none focus:border-violet/50 focus:ring-1 focus:ring-violet/50 transition-all" />
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-cream/60 mb-2">Location Address</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-cream/40" size={18} />
                      <input name="address" required value={formData.address} onChange={handleChange('address')} placeholder="123 Celebration Ave" className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-cream placeholder-cream/30 outline-none focus:border-violet/50 focus:ring-1 focus:ring-violet/50 transition-all" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-cream/60 mb-2">Start Date & Time</label>
                      <div className="relative">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-cream/40" size={18} />
                        <input name="start" type="datetime-local" required value={formData.start} onChange={handleChange('start')} className="w-full bg-charcoal border border-white/20 rounded-xl py-3 pl-12 pr-4 text-cream outline-none focus:border-violet/50 [color-scheme:dark]" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-cream/60 mb-2">End Date & Time</label>
                      <div className="relative">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-cream/40" size={18} />
                        <input name="end" type="datetime-local" required value={formData.end} onChange={handleChange('end')} className="w-full bg-charcoal border border-white/20 rounded-xl py-3 pl-12 pr-4 text-cream outline-none focus:border-violet/50 [color-scheme:dark]" />
                      </div>
                    </div>
                  </div>

                  {conflicts.length > 0 && (
                    <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-gold/40 bg-gold/10 p-4">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="mt-0.5 shrink-0 text-gold dark:text-gold-glow" size={18} />
                        <div>
                          <p className="text-sm font-bold text-gold-700 dark:text-gold-glow">Double-Booking Warning</p>
                          <p className="mt-1 text-xs text-cream/70">Your calendar shows you are already booked on this day:</p>
                          <ul className="mt-2 space-y-1">
                            {conflicts.map((c) => (
                              <li key={c.eventId} className="text-xs font-semibold text-cream">
                                • {c.name} — {c.dateTime?.start ? new Date(c.dateTime.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'time TBD'}
                              </li>
                            ))}
                          </ul>
                          <p className="mt-2 text-[11px] text-cream/60">
                            Cello checks by DAY, not time. Proceeding will mark this as a deliberate double-booking.
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {formData.start && conflicts.length === 0 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 rounded-xl border border-green-500/30 bg-green-500/10 p-3 text-xs font-semibold text-green-400">
                      <CheckCircle2 size={14} /> This day is free on your calendar. No conflicts detected.
                    </motion.div>
                  )}
                </div>
              )}

              <div className="flex justify-between mt-8 pt-6 border-t border-white/10">
                {step === 1 ? (
                  <button type="button" onClick={onClose} className="text-cream/60 hover:text-cream transition-colors">Cancel</button>
                ) : (
                  <button type="button" onClick={() => setStep(1)} className="flex items-center gap-2 text-cream/60 hover:text-cream transition-colors"><ArrowLeft size={18} /> Back</button>
                )}

                {step === 1 ? (
                  <button type="button" onClick={() => setStep(2)} className="flex items-center gap-2 bg-violet hover:bg-violet-glow text-white font-semibold py-2 px-6 rounded-xl shadow-glow-violet transition-all">Next <ArrowRight size={18} /></button>
                ) : (
                  <button
                    type="submit"
                    disabled={loading}
                    className={`flex items-center gap-2 rounded-xl py-2 px-6 font-bold text-charcoal shadow-glow-gold transition-all disabled:opacity-50 ${
                      conflicts.length > 0 ? 'bg-gold ring-2 ring-gold/50 hover:bg-gold-glow' : 'bg-gold hover:bg-gold-glow'
                    }`}
                  >
                    {loading
                      ? 'Saving...'
                      : conflicts.length > 0
                      ? isEditing ? 'Update Anyway (Conflict)' : 'Book Anyway (Conflict)'
                      : isEditing ? 'Update Event' : 'Launch Event'}
                    <Sparkles size={18} />
                  </button>
                )}
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}