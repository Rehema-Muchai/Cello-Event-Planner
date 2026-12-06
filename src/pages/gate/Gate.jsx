import { useEffect, useState } from 'react';
import { collection, doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { useEvents } from '../../hooks/useEvents';
import QRScanner from '../../components/ui/QRScanner';
import AttendeeTicket from '../../components/ui/AttendeeTicket';
import { motion } from 'framer-motion';
import { ScanLine, Users, Sparkles } from 'lucide-react';

export default function Gate() {
  const { events } = useEvents();
  const [selectedEventId, setSelectedEventId] = useState('');
  const [attendees, setAttendees] = useState([]);
  const [scanMessage, setScanMessage] = useState('');

  const eventId = selectedEventId || events[0]?.eventId || '';

  // Real-time listener for attendees of the selected event
  useEffect(() => {
    if (!eventId) return;
    const unsubscribe = onSnapshot(
      collection(db, 'events', eventId, 'attendees'),
      (snap) => {
        setAttendees(snap.docs.map((d) => ({ ...d.data(), attendeeId: d.id })));
      }
    );
    return unsubscribe;
  }, [eventId]);

  // Handle successful scan
  async function handleScan(decodedText) {
    const attendee = attendees.find((a) => a.attendeeId === decodedText);

    if (!attendee) {
      setScanMessage(`❌ Unknown ticket: ${decodedText}`);
      return;
    }

    if (attendee.has_attended) {
      setScanMessage(`⚠️ ${attendee.name} is already checked in!`);
      return;
    }

    // Mark as attended in Firestore (The "Burn-on-Scan" logic)
    try {
      await updateDoc(doc(db, 'events', eventId, 'attendees', attendee.attendeeId), {
        has_attended: true,
      });
      setScanMessage(`✅ Success! Admitted: ${attendee.name}`);
    } catch (err) {
      setScanMessage('❌ Error updating attendance.');
    }

    // Clear message after 3 seconds
    setTimeout(() => setScanMessage(''), 3000);
  }

  const checkedInCount = attendees.filter((a) => a.has_attended).length;

  return (
    <div className="relative">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-cream tracking-tight flex items-center gap-3">
            <ScanLine className="text-violet-glow" /> Gate Entry
          </h1>
          <p className="text-cream/60 mt-1">Scan attendee QR codes to manage real-time check-ins.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="glass px-5 py-3 rounded-xl flex items-center gap-3 border border-white/10">
            <Users className="text-gold-glow" size={20} />
            <div className="text-sm">
              <p className="font-bold text-cream text-lg">{checkedInCount} <span className="text-cream/40 font-normal">/ {attendees.length}</span></p>
              <p className="text-[10px] uppercase tracking-wider text-cream/50">Checked In</p>
            </div>
          </div>
          
          <select
            value={eventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="glass px-4 py-3 rounded-xl text-sm text-cream outline-none focus:border-violet/50 border border-white/10 bg-black/20"
          >
            {events.length === 0 && <option value="">No events</option>}
            {events.map((ev) => (
              <option key={ev.eventId} value={ev.eventId} className="bg-charcoal">{ev.name || ev.title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Scan Feedback Message */}
      {scanMessage && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className={`mb-6 rounded-xl p-4 text-center font-semibold border ${
            scanMessage.includes('Success') 
              ? 'bg-green-500/10 border-green-500/30 text-green-300 shadow-[0_0_15px_rgba(34,197,94,0.2)]' 
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}
        >
          {scanMessage}
        </motion.div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Scanner (Takes up 4 columns on large screens) */}
        <div className="lg:col-span-4">
          <QRScanner onScan={handleScan} />
          
          <div className="mt-6 glass rounded-2xl p-5 border border-white/10">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="text-gold-glow" size={18} />
              <h3 className="font-bold text-cream">How it works</h3>
            </div>
            <ul className="text-sm text-cream/60 space-y-2 list-disc list-inside">
              <li>Click <strong>Start Camera</strong> to activate the scanner.</li>
              <li>Hold a guest's QR code up to the webcam.</li>
              <li>The system instantly verifies and marks them as "Admitted".</li>
              <li>Scanned tokens are permanently burned to prevent reuse.</li>
            </ul>
          </div>
        </div>

        {/* Right: Ticket List (Takes up 8 columns on large screens) */}
        <div className="lg:col-span-8">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-cream">
            Active Guest Tickets
          </h2>
          
          {attendees.length === 0 ? (
            <div className="glass rounded-2xl p-10 text-center border border-dashed border-white/20">
              <p className="text-cream/50">No guests have been added to this event yet.</p>
              <p className="text-sm text-cream/30 mt-2">Go to the Events page and use "Manage Guests".</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[600px] overflow-y-auto no-scrollbar pr-2">
              {attendees.map((att) => (
                <AttendeeTicket key={att.attendeeId} attendee={att} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}