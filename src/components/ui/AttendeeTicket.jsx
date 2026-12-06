import QRCode from 'react-qr-code';
import { motion } from 'framer-motion';
import { CheckCircle, User, Mail } from 'lucide-react';

export default function AttendeeTicket({ attendee }) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`relative overflow-hidden rounded-2xl border p-5 transition-all ${
        attendee.has_attended 
          ? 'bg-green-500/5 border-green-500/30 shadow-[0_0_15px_rgba(34,197,94,0.1)]' 
          : 'glass border-white/10 hover:border-violet/30'
      }`}
    >
      {/* Checked In Ribbon */}
      {attendee.has_attended && (
        <div className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-green-500/20 px-3 py-1 text-xs font-bold text-green-300 shadow-[0_0_10px_rgba(34,197,94,0.3)]">
          <CheckCircle size={12} /> Checked In
        </div>
      )}

      <div className="flex items-center gap-5">
        {/* QR Code */}
        <div className="shrink-0 rounded-xl bg-cream p-2 shadow-lg">
          <QRCode 
            value={attendee.attendeeId} 
            size={90} 
            level="H" // High error correction for reliable scanning
            fgColor="#121212" // Charcoal color for contrast
            bgColor="#FFFDD0" // Cream background
          />
        </div>

        {/* Guest Info */}
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-cream truncate">{attendee.name}</h3>
          <div className="mt-2 flex items-center gap-2 text-xs text-cream/60">
            <Mail size={14} className="text-violet-glow" />
            <span className="truncate">{attendee.email}</span>
          </div>
          
          <div className="mt-4 flex items-center gap-2">
            <div className={`h-2 w-2 rounded-full ${attendee.has_attended ? 'bg-green-400 shadow-[0_0_8px_rgba(34,197,94,0.8)]' : 'bg-gold shadow-glow-gold'}`} />
            <span className={`text-xs font-semibold uppercase tracking-wider ${attendee.has_attended ? 'text-green-300' : 'text-gold-glow'}`}>
              {attendee.has_attended ? 'Admitted' : 'Pending Entry'}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}