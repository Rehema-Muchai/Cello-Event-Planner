import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UserPlus, Mail, Trash2, Sparkles, Users } from 'lucide-react';
import { addAttendee, fetchAttendees, removeAttendee } from '../../services/attendeeService';

export default function GuestListModal({ isOpen, onClose, event }) {
  const [attendees, setAttendees] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  // Fetch guests when modal opens
  useEffect(() => {
    if (isOpen && event?.eventId) {
      loadAttendees();
    }
  }, [isOpen, event]);

  async function loadAttendees() {
    const list = await fetchAttendees(event.eventId);
    setAttendees(list);
  }

  async function handleAdd(e) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    
    setLoading(true);
    try {
      await addAttendee(event.eventId, name, email);
      setName('');
      setEmail('');
      await loadAttendees(); // Refresh list
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleRemove(attendeeId) {
    try {
      await removeAttendee(event.eventId, attendeeId);
      await loadAttendees();
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-2xl glass rounded-3xl p-8 shadow-2xl border border-white/10 max-h-[85vh] flex flex-col"
          >
            <button onClick={onClose} className="absolute top-4 right-4 text-cream/40 hover:text-cream transition-colors">
              <X size={24} />
            </button>

            <div className="mb-6 flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gold/20">
                <Users className="text-gold-glow" size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-cream">Guest List</h2>
                <p className="text-cream/60 text-sm">{event?.name} • {attendees.length} Guests</p>
              </div>
            </div>

            {/* Add Guest Form */}
            <form onSubmit={handleAdd} className="flex gap-3 mb-6">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Guest Name"
                className="flex-1 bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-cream placeholder-cream/30 outline-none focus:border-violet/50 transition-all"
              />
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Guest Email"
                className="flex-1 bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-cream placeholder-cream/30 outline-none focus:border-violet/50 transition-all"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="submit"
                disabled={loading}
                className="bg-violet hover:bg-violet-glow text-white font-semibold py-3 px-5 rounded-xl shadow-glow-violet transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <UserPlus size={18} /> Add
              </motion.button>
            </form>

            {/* Guest List */}
            <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 pr-2">
              {attendees.length === 0 ? (
                <div className="text-center py-10 text-cream/40">
                  <Mail className="mx-auto mb-3 opacity-50" size={32} />
                  <p>No guests added yet. Invite your first celebration attendee above.</p>
                </div>
              ) : (
                <AnimatePresence>
                  {attendees.map((guest) => (
                    <motion.div
                      key={guest.attendeeId}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 hover:border-violet/30 transition-all group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet to-gold flex items-center justify-center text-charcoal font-bold">
                          {guest.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-cream">{guest.name}</p>
                          <p className="text-xs text-cream/50">{guest.email}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemove(guest.attendeeId)}
                        className="text-cream/30 hover:text-red-400 transition-colors p-2"
                        title="Remove Guest"
                      >
                        <Trash2 size={18} />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}