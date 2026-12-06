import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { useEvents } from '../../hooks/useEvents';
import { uploadPhoto } from '../../services/photoService';
import { Lock, Unlock, Upload, Image as ImageIcon, Sparkles, X } from 'lucide-react';

export default function PhotoVault() {
  const { events } = useEvents();
  const [selectedEventId, setSelectedEventId] = useState('');
  const [photos, setPhotos] = useState([]);
  const [isLocked, setIsLocked] = useState(true); // Simulates the "has_attended" check
  const [uploading, setUploading] = useState(false);
  const [previewImg, setPreviewImg] = useState(null);

  const eventId = selectedEventId || events[0]?.eventId || '';

  // Fetch photos in real-time
  useEffect(() => {
    if (!eventId) return;
    const q = query(collection(db, 'events', eventId, 'photos'), orderBy('uploadedAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snap) => {
      setPhotos(snap.docs.map((d) => ({ ...d.data(), id: d.id })));
    });
    return unsubscribe;
  }, [eventId]);

  async function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file || !eventId) return;

    setUploading(true);
    try {
      await uploadPhoto(eventId, file);
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setUploading(false);
      e.target.value = ''; // Reset input
    }
  }

  return (
    <div className="relative max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-charcoal dark:text-cream tracking-tight flex items-center gap-3">
            <Sparkles className="text-violet dark:text-violet-glow" /> AfterGlow Vault
          </h1>
          <p className="text-charcoal/60 dark:text-cream/60 mt-1">Shared memories unlocked after check-in.</p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Demo Toggle for Defense */}
          <button
            onClick={() => setIsLocked(!isLocked)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
              isLocked 
                ? 'bg-red-500/10 border-red-500/30 text-red-500' 
                : 'bg-green-500/10 border-green-500/30 text-green-500'
            }`}
          >
            {isLocked ? <Lock size={16} /> : <Unlock size={16} />}
            {isLocked ? 'Simulate: Locked' : 'Simulate: Unlocked'}
          </button>

          <select
            value={eventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="glass px-4 py-2.5 rounded-xl text-sm text-charcoal dark:text-cream outline-none border border-charcoal/10 dark:border-white/10 bg-white/50 dark:bg-black/20"
          >
            {events.length === 0 && <option value="">No events</option>}
            {events.map((ev) => (
              <option key={ev.eventId} value={ev.eventId} className="bg-white dark:bg-charcoal">
                {ev.name || ev.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!eventId ? (
        <div className="glass rounded-3xl p-12 text-center border border-dashed border-charcoal/20 dark:border-white/20">
          <ImageIcon className="mx-auto text-charcoal/30 dark:text-cream/30 mb-4" size={48} />
          <p className="text-charcoal/60 dark:text-cream/60">Select an event to view its vault.</p>
        </div>
      ) : (
        <div className="relative min-h-[500px]">
          {/* The Frosted Lock Overlay */}
          <AnimatePresence>
            {isLocked && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-20 flex flex-col items-center justify-center glass-dark rounded-3xl backdrop-blur-xl"
              >
                <motion.div 
                  initial={{ scale: 0.8, rotate: -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", duration: 0.6 }}
                  className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(239,68,68,0.3)]"
                >
                  <Lock className="text-red-400" size={40} />
                </motion.div>
                <h2 className="text-2xl font-bold text-charcoal dark:text-cream mb-2">Vault Locked</h2>
                <p className="text-charcoal/60 dark:text-cream/60 text-center max-w-md">
                  This gallery is exclusive. Check in at the gate with your QR ticket to unlock the AfterGlow memories.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Upload Area (Only visible to Host/Unlocked) */}
          {!isLocked && (
            <div className="mb-8 flex justify-center">
              <label className="flex items-center gap-3 px-6 py-3 rounded-xl bg-violet hover:bg-violet-glow text-white font-semibold cursor-pointer shadow-glow-violet transition-all">
                <Upload size={18} />
                {uploading ? 'Uploading...' : 'Upload Memory'}
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileChange} 
                  className="hidden" 
                  disabled={uploading}
                />
              </label>
            </div>
          )}

          {/* Photo Grid */}
          {photos.length === 0 ? (
            <div className="glass rounded-3xl p-12 text-center border border-dashed border-charcoal/20 dark:border-white/20">
              <ImageIcon className="mx-auto text-charcoal/30 dark:text-cream/30 mb-4" size={48} />
              <p className="text-charcoal/60 dark:text-cream/60">No memories captured yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {photos.map((photo, index) => (
                <motion.div
                  key={photo.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.03, zIndex: 10 }}
                  className="aspect-square rounded-2xl overflow-hidden cursor-pointer group relative"
                  onClick={() => setPreviewImg(photo.url)}
                >
                  <img 
                    src={photo.url} 
                    alt="Memory" 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Lightbox Preview */}
      {previewImg && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
          onClick={() => setPreviewImg(null)}
        >
          <button className="absolute top-6 right-6 text-white/70 hover:text-white">
            <X size={32} />
          </button>
          <motion.img 
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            src={previewImg} 
            className="max-w-full max-h-[90vh] rounded-xl shadow-2xl" 
          />
        </motion.div>
      )}
    </div>
  );
}