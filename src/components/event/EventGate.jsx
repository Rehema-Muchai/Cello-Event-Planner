import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { Users, CheckCircle2, XCircle, UserPlus, Sparkles } from 'lucide-react';

export default function EventGate({ event }) {
  const [attendees, setAttendees] = useState([]);

  // Real-time listener for attendees
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'events', event.eventId, 'attendees'),
      (snap) => {
        setAttendees(snap.docs.map((d) => ({ ...d.data(), attendeeId: d.id })));
      }
    );
    return unsubscribe;
  }, [event.eventId]);

  // Toggle check-in status
  async function toggleAttendance(attendeeId, currentStatus) {
    try {
      await updateDoc(doc(db, 'events', event.eventId, 'attendees', attendeeId), {
        has_attended: !currentStatus,
      });
    } catch (err) {
      console.error("Error updating attendance:", err);
    }
  }

  const checkedInCount = attendees.filter((a) => a.has_attended).length;
  const totalCount = attendees.length;
  const percentage = totalCount > 0 ? Math.round((checkedInCount / totalCount) * 100) : 0;

  return (
    <div className="relative max-w-5xl mx-auto space-y-8">
      {/* Header & Live Counter */}
      <div className="flex flex-wrap items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-charcoal dark:text-cream tracking-tight flex items-center gap-3">
            <Users className="text-violet dark:text-violet-glow" /> Gate Dashboard
          </h1>
          <p className="text-charcoal/60 dark:text-cream/60 mt-1">Tap to manually check in guests at the door.</p>
        </div>
        
        {/* Glowing Stats Card */}
        <div className="glass px-6 py-4 rounded-2xl flex items-center gap-6 border border-charcoal/10 dark:border-white/10 min-w-[250px]">
          <div className="text-center">
            <p className="text-4xl font-extrabold text-charcoal dark:text-cream">
              {checkedInCount}<span className="text-xl text-charcoal/40 dark:text-cream/40">/{totalCount}</span>
            </p>
            <p className="text-[10px] uppercase tracking-widest text-charcoal/50 dark:text-cream/50 mt-1">Checked In</p>
          </div>
          <div className="h-12 w-px bg-charcoal/10 dark:bg-white/10" />
          <div className="flex-1">
            <div className="h-2 w-full bg-charcoal/10 dark:bg-white/10 rounded-full overflow-hidden mb-1">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
                className="h-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]"
              />
            </div>
            <p className="text-xs text-right font-bold text-green-500">{percentage}%</p>
          </div>
        </div>
      </div>

      {/* Guest List Grid */}
      {totalCount === 0 ? (
        <div className="glass rounded-3xl p-12 text-center border border-dashed border-charcoal/20 dark:border-white/20">
          <UserPlus className="mx-auto text-charcoal/30 dark:text-cream/30 mb-4" size={48} />
          <h3 className="text-xl font-semibold text-charcoal dark:text-cream">No guests on the list</h3>
          <p className="text-charcoal/60 dark:text-cream/60 mt-2">Go to the "My Events" page and click "Manage Guests" to add your first attendee.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {attendees.map((guest) => (
              <motion.div
                key={guest.attendeeId}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`glass rounded-2xl p-5 border transition-all relative overflow-hidden ${
                  guest.has_attended 
                    ? 'border-green-500/30 bg-green-500/5' 
                    : 'border-charcoal/10 dark:border-white/10 hover:border-violet/30'
                }`}
              >
                {/* Checked In Ribbon */}
                {guest.has_attended && (
                  <div className="absolute top-0 right-0 bg-green-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                    Admitted
                  </div>
                )}

                <div className="flex items-start gap-4 mb-4">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white ${
                    guest.has_attended ? 'bg-gradient-to-br from-green-400 to-green-600 shadow-[0_0_15px_rgba(34,197,94,0.4)]' : 'bg-gradient-to-br from-violet to-gold'
                  }`}>
                    {guest.name?.charAt(0).toUpperCase() || '?'}
                  </div>
                  <div className="min-w-0 flex-1 pt-1">
                    <h3 className="text-lg font-bold text-charcoal dark:text-cream truncate">{guest.name}</h3>
                    <p className="text-xs text-charcoal/60 dark:text-cream/60 truncate">{guest.email}</p>
                  </div>
                </div>

                {/* The Magic Toggle Button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => toggleAttendance(guest.attendeeId, guest.has_attended)}
                  className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                    guest.has_attended
                      ? 'bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/20'
                      : 'bg-violet text-white shadow-glow-violet hover:bg-violet-glow'
                  }`}
                >
                  {guest.has_attended ? (
                    <>
                      <CheckCircle2 size={16} /> Checked In (Tap to Undo)
                    </>
                  ) : (
                    <>
                      <UserPlus size={16} /> Mark Present
                    </>
                  )}
                </motion.button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}