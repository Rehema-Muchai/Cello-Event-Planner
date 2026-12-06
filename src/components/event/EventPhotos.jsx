import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { uploadPhoto } from '../../services/photoService';
import { Upload, Image as ImageIcon, Sparkles, X } from 'lucide-react';

export default function EventPhotos({ event }) {
  const [photos, setPhotos] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [previewImg, setPreviewImg] = useState(null);

  useEffect(() => {
    const q = query(collection(db, 'events', event.eventId, 'photos'), orderBy('uploadedAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snap) => {
      setPhotos(snap.docs.map((d) => ({ ...d.data(), id: d.id })));
    });
    return unsubscribe;
  }, [event.eventId]);

  async function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      await uploadPhoto(event.eventId, file);
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <div className="relative max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-charcoal dark:text-cream tracking-tight flex items-center gap-3">
          <Sparkles className="text-violet dark:text-violet-glow" /> AfterGlow Vault
        </h1>
        <p className="text-charcoal/60 dark:text-cream/60 mt-1">Upload and manage official event memories.</p>
      </div>

      <div className="mb-8 flex justify-center">
        <label className="flex items-center gap-3 px-6 py-3 rounded-xl bg-violet hover:bg-violet-glow text-white font-semibold cursor-pointer shadow-glow-violet transition-all">
          <Upload size={18} />
          {uploading ? 'Uploading...' : 'Upload Memory'}
          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" disabled={uploading} />
        </label>
      </div>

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
              <img src={photo.url} alt="Memory" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
            </motion.div>
          ))}
        </div>
      )}

      {previewImg && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm" onClick={() => setPreviewImg(null)}>
          <button className="absolute top-6 right-6 text-white/70 hover:text-white"><X size={32} /></button>
          <motion.img initial={{ scale: 0.9 }} animate={{ scale: 1 }} src={previewImg} className="max-w-full max-h-[90vh] rounded-xl shadow-2xl" />
        </motion.div>
      )}
    </div>
  );
}