import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../../services/firebase';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import { Plus, Calendar, MapPin, Users, Clock, UserPlus, ChevronDown, Trash2, Pencil } from 'lucide-react';
import { updateEventStatus, deleteEvent } from '../../services/eventService';
import CreateEventModal from '../../components/ui/CreateEventModal';
import GuestListModal from '../../components/ui/GuestListModal';
import { collection, onSnapshot, query, where } from 'firebase/firestore';

const STATUSES = ['Draft', 'Invites Sent', 'Event Live', 'Completed'];

export default function Events() {
  const { currentUser, profile } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [isGuestModalOpen, setIsGuestModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
  if (!currentUser?.uid) return;
  const q = query(collection(db, 'events'), where('hostId', '==', currentUser.uid));
  const unsubscribe = onSnapshot(
    q,
    (snap) => {
      setEvents(snap.docs.map((d) => ({ ...d.data(), eventId: d.id })));
    },
    (err) => console.error('Events listener error:', err)
  );
  return unsubscribe;
}, [currentUser]);

  function openGuestModal(event) {
    setSelectedEvent(event);
    setIsGuestModalOpen(true);
  }

  async function handleStatusChange(eventId, newStatus, e) {
    e.stopPropagation();
    try {
      await updateEventStatus(eventId, newStatus);
    } catch (err) {
      console.error("Failed to update status", err);
    }
  }

  async function handleDeleteEvent(eventId, eventName, e) {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${eventName}"? This cannot be undone.`)) {
      try {
        await deleteEvent(eventId);
      } catch (err) {
        console.error("Failed to delete event", err);
      }
    }
  }

  const isHost = profile?.role === 'lead';

  return (
    <div className="relative">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-charcoal dark:text-cream tracking-tight">My Events</h1>
          <p className="text-charcoal/60 dark:text-cream/60 mt-1">Manage your lifecycle of celebrations.</p>
        </div>
        {isHost && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 bg-violet hover:bg-violet-glow text-white font-semibold py-2.5 px-5 rounded-xl shadow-glow-violet transition-all"
          >
            <Plus size={18} /> Create Event
          </motion.button>
        )}
      </div>

      {events.length === 0 ? (
        <div className="glass rounded-3xl p-12 text-center border border-dashed border-charcoal/20 dark:border-white/20">
          <Calendar className="mx-auto text-charcoal/30 dark:text-cream/30 mb-4" size={48} />
          <h3 className="text-xl font-semibold text-charcoal dark:text-cream">No events yet</h3>
          <p className="text-charcoal/50 dark:text-cream/50 mt-2">Launch your first celebration using the wizard.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event, index) => (
            <motion.div
              key={event.eventId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              onClick={() => navigate(`/events/${event.eventId}`)}
              className={`glass rounded-2xl p-6 border transition-all group relative cursor-pointer ${
                event.status === 'Event Live' 
                  ? 'border-green-500/40 shadow-[0_0_20px_rgba(34,197,94,0.15)]' 
                  : 'border-charcoal/10 dark:border-white/10 hover:border-violet/30'
              }`}
            >
              {/* Edit Button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingEvent(event);
                }}
                className="absolute top-4 right-12 rounded-lg p-1.5 text-charcoal/30 transition-colors hover:bg-violet/10 hover:text-violet dark:text-cream/30 z-10"
                title="Edit Event"
              >
                <Pencil size={16} />
              </motion.button>

              {/* Delete Button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={(e) => handleDeleteEvent(event.eventId, event.name, e)}
                className="absolute top-4 right-4 rounded-lg p-1.5 text-charcoal/30 transition-colors hover:bg-red-500/10 hover:text-red-500 dark:text-cream/30 z-10"
                title="Delete Event"
              >
                <Trash2 size={16} />
              </motion.button>

              {/* Lifecycle Status Controller */}
              <div className="flex justify-between items-start mb-4 pr-8">
                {isHost ? (
                  <div className="relative group/status" onClick={(e) => e.stopPropagation()}>
                    <select
                      value={event.status}
                      onChange={(e) => handleStatusChange(event.eventId, e.target.value, e)}
                      className={`appearance-none cursor-pointer pl-3 pr-8 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider outline-none border transition-all ${
                        event.status === 'Draft' ? 'bg-white/10 border-charcoal/20 dark:border-white/20 text-charcoal/60 dark:text-cream/60' :
                        event.status === 'Invites Sent' ? 'bg-violet/20 border-violet/30 text-violet dark:text-violet-glow' :
                        event.status === 'Event Live' ? 'bg-green-500/20 border-green-500/40 text-green-600 dark:text-green-300 shadow-[0_0_10px_rgba(34,197,94,0.3)]' :
                        'bg-gold/20 border-gold/30 text-gold-700 dark:text-gold-glow'
                      }`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s} className="bg-white dark:bg-charcoal text-charcoal dark:text-cream">
                          {s}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-current opacity-60" />
                  </div>
                ) : (
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    event.status === 'Draft' ? 'bg-white/10 text-charcoal/60 dark:text-cream/60' :
                    event.status === 'Event Live' ? 'bg-green-500/20 text-green-600 dark:text-green-300 shadow-[0_0_10px_rgba(34,197,94,0.3)]' :
                    'bg-violet/20 text-violet dark:text-violet-glow'
                  }`}>
                    {event.status}
                  </span>
                )}
                
                <span className="text-[10px] text-charcoal/40 dark:text-cream/40 uppercase">{event.category}</span>
              </div>
              
              <h3 className="text-xl font-bold text-charcoal dark:text-cream mb-2 group-hover:text-violet dark:group-hover:text-violet-glow transition-colors">
                {event.name}
              </h3>
              <p className="text-sm text-charcoal/60 dark:text-cream/60 line-clamp-2 mb-6">
                {event.description || 'No description provided.'}
              </p>
              
              <div className="space-y-3 text-xs text-charcoal/50 dark:text-cream/50 mb-6">
                <div className="flex items-center gap-2">
                  <Clock size={14} className="text-gold dark:text-gold-glow" />
                  <span>{event.dateTime?.start ? new Date(event.dateTime.start).toLocaleDateString() : 'Date TBD'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={14} className="text-gold dark:text-gold-glow" />
                  <span className="truncate">{event.location?.address || 'Location TBD'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users size={14} className="text-gold dark:text-gold-glow" />
                  <span>{event.rsvpCount || 0} Guests</span>
                </div>
              </div>

              {/* Guest Management Button */}
              {isHost && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    openGuestModal(event);
                  }}
                  className="w-full flex items-center justify-center gap-2 bg-charcoal/5 dark:bg-white/5 hover:bg-violet/10 dark:hover:bg-violet/20 border border-charcoal/10 dark:border-white/10 hover:border-violet/30 text-charcoal dark:text-cream font-medium py-2.5 rounded-xl transition-all"
                >
                  <UserPlus size={16} /> Manage Guests
                </motion.button>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Modals */}
      <CreateEventModal 
        isOpen={isCreateModalOpen || !!editingEvent} 
        onClose={() => { setIsCreateModalOpen(false); setEditingEvent(null); }} 
        userId={currentUser?.uid} 
        eventToEdit={editingEvent} 
      />
      
      {selectedEvent && (
        <GuestListModal 
          isOpen={isGuestModalOpen} 
          onClose={() => setIsGuestModalOpen(false)} 
          event={selectedEvent} 
        />
      )}
    </div>
  );
}