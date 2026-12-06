import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { 
  ArrowLeft, LayoutDashboard, Wallet, Briefcase, CheckSquare, 
  Mic, ScanLine, Image as ImageIcon, FileText 
} from 'lucide-react';
import Countdown from '../../components/ui/Countdown';

// Import all Event Hub components
import EventOverview from '../../components/event/EventOverview';
import EventBudget from '../../components/event/EventBudget';
import EventVendors from '../../components/event/EventVendors';
import EventTasks from '../../components/event/EventTasks';
import EventEcho from '../../components/event/EventEcho';
import EventGate from '../../components/event/EventGate';
import EventPhotos from '../../components/event/EventPhotos';
import EventReport from '../../components/event/EventReport';

const tabs = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'budget', label: 'Budget', icon: Wallet },
  { id: 'vendors', label: 'Vendors', icon: Briefcase },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'echo', label: 'Cello Echo', icon: Mic },
  { id: 'gate', label: 'Gate & Guests', icon: ScanLine },
  { id: 'photos', label: 'Photos', icon: ImageIcon },
  { id: 'report', label: 'Report', icon: FileText },
];

export default function EventHub() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // Default to overview

  // Fetch real-time event data
  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'events', eventId), (docSnap) => {
      if (docSnap.exists()) {
        setEvent({ ...docSnap.data(), eventId: docSnap.id });
      }
    });
    return unsubscribe;
  }, [eventId]);

  // Loading state
  if (!event) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-violet border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Navigation & Header */}
      <div className="flex flex-col gap-4">
        <button 
          onClick={() => navigate('/events')}
          className="flex w-fit items-center gap-2 text-sm font-medium text-charcoal/60 hover:text-charcoal dark:text-cream/60 dark:hover:text-cream transition-colors"
        >
          <ArrowLeft size={16} /> Back to My Events
        </button>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-charcoal dark:text-cream">{event.name}</h1>
            <p className="mt-1 text-charcoal/60 dark:text-cream/60">
              {event.dateTime?.start ? new Date(event.dateTime.start).toLocaleDateString() : 'Date TBD'} • {event.location?.address || 'Location TBD'}
            </p>
          </div>
          
          {/* Lifecycle Status Badge */}
          <span className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider ${
            event.status === 'Event Live' ? 'bg-green-500/20 text-green-600 dark:text-green-300 shadow-[0_0_10px_rgba(34,197,94,0.3)]' :
            event.status === 'Completed' ? 'bg-gold/20 text-gold-700 dark:text-gold-glow' :
            'bg-charcoal/10 text-charcoal/60 dark:bg-white/10 dark:text-cream/60'
          }`}>
            {event.status}
          </span>
        </div>

        <div className="mt-4">
          <Countdown startISO={event.dateTime?.start} endISO={event.dateTime?.end} />
        </div>

        {/* Tab Navigation */}
        <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-charcoal/10 pb-1 dark:border-white/10">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 whitespace-nowrap rounded-t-xl px-4 py-2.5 text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-violet/10 text-violet dark:text-violet-glow border-b-2 border-violet dark:border-violet-glow'
                  : 'text-charcoal/60 hover:text-charcoal hover:bg-charcoal/5 dark:text-cream/60 dark:hover:text-cream dark:hover:bg-white/5'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content Area */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="min-h-[500px]"
      >
        {activeTab === 'overview' && <EventOverview event={event} />}
        {activeTab === 'budget' && <EventBudget event={event} />}
        {activeTab === 'vendors' && <EventVendors event={event} />}
        {activeTab === 'tasks' && <EventTasks event={event} />}
        {activeTab === 'echo' && <EventEcho event={event} />}
        {activeTab === 'gate' && <EventGate event={event} />}
        {activeTab === 'photos' && <EventPhotos event={event} />}
        {activeTab === 'report' && <EventReport event={event} />}
      </motion.div>
    </div>
  );
}