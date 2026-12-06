import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { useEvents } from '../../hooks/useEvents';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import { uploadRecording } from '../../services/recordingService';
import { motion } from 'framer-motion';
import { Mic, Square, RotateCcw, UploadCloud, Calendar, Sparkles, Clock, FileText, CheckCircle2 } from 'lucide-react';

function formatTime(totalSeconds) {
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const s = String(Math.floor(totalSeconds % 60)).padStart(2, '0');
  return `${m}:${s}`;
}

export default function Meetings() {
  const { events } = useEvents();
  const [selectedEventId, setSelectedEventId] = useState('');
  const [transcripts, setTranscripts] = useState([]);
  const [uploadState, setUploadState] = useState(''); // '' | 'uploading' | 'done'
  const [uploadMessage, setUploadMessage] = useState('');

  const eventId = selectedEventId || events[0]?.eventId || '';
  const { status, seconds, audioBlob, audioUrl, start, stop, reset } = useAudioRecorder();

  // Real-time listener for transcripts of the selected event
  useEffect(() => {
    if (!eventId) return;
    const q = query(collection(db, 'events', eventId, 'transcripts'), orderBy('date_recorded', 'desc'));
    const unsubscribe = onSnapshot(q, (snap) => {
      setTranscripts(snap.docs.map((d) => ({ ...d.data(), id: d.id })));
    });
    return unsubscribe;
  }, [eventId]);

  async function handleUpload() {
    if (!eventId || !audioBlob) return;
    setUploadState('uploading');
    setUploadMessage('');
    try {
      await uploadRecording(eventId, audioBlob, seconds);
      setUploadState('done');
      setUploadMessage('✨ Echo captured! AI is analyzing and extracting tasks to your Kanban board...');
      reset(); // Reset recorder after successful upload
    } catch (err) {
      setUploadState('');
      setUploadMessage('❌ Upload failed: ' + err.message);
    }
  }

  return (
    <div className="relative max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-cream tracking-tight flex items-center gap-3">
            <Sparkles className="text-violet-glow" /> Cello Echo
          </h1>
          <p className="text-cream/60 mt-1">Ambient voice capture that transforms spoken strategy into live action items.</p>
        </div>
        <div className="flex items-center gap-3">
          <Calendar className="text-gold-glow" size={20} />
          <select
            value={eventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="glass px-4 py-2.5 rounded-xl text-sm text-cream outline-none focus:border-violet/50 border border-white/10 bg-black/20 min-w-[200px]"
          >
            {events.length === 0 && <option value="">No events</option>}
            {events.map((ev) => (
              <option key={ev.eventId} value={ev.eventId} className="bg-charcoal">
                {ev.name || ev.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!eventId ? (
        <div className="glass rounded-3xl p-12 text-center border border-dashed border-white/20">
          <Sparkles className="mx-auto text-cream/30 mb-4" size={48} />
          <h3 className="text-xl font-semibold text-cream">Select an Event</h3>
          <p className="text-cream/50 mt-2">Cello Echo is event-aware. Choose an event from the dropdown to begin capturing.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Immersive Recorder Canvas */}
          <motion.div 
            layout
            className="glass rounded-3xl p-10 text-center border border-white/10 relative overflow-hidden"
          >
            {/* Ambient Glow when recording */}
            {status === 'recording' && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1.5 }}
                transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-violet/30 rounded-full blur-[80px] pointer-events-none"
              />
            )}

            <div className="relative z-10">
              <div className="mb-6">
                <p className="font-mono text-6xl font-bold text-cream tracking-wider">
                  {formatTime(seconds)}
                </p>
                <p className="text-sm uppercase tracking-widest text-cream/50 mt-2">
                  {status === 'recording' ? 'Listening...' : 'Ready to Capture'}
                </p>
              </div>

              <div className="flex items-center justify-center gap-6">
                {status === 'idle' || status === 'error' ? (
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={start}
                    className="w-24 h-24 rounded-full bg-violet hover:bg-violet-glow flex items-center justify-center text-white shadow-glow-violet transition-all"
                  >
                    <Mic size={36} />
                  </motion.button>
                ) : status === 'recording' ? (
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={stop}
                    className="w-24 h-24 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center text-white shadow-[0_0_30px_rgba(239,68,68,0.5)] transition-all"
                  >
                    <Square size={36} fill="currentColor" />
                  </motion.button>
                ) : (
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={reset}
                      className="flex items-center gap-2 px-6 py-3 rounded-xl border border-white/10 bg-white/5 text-cream hover:bg-white/10 transition-all"
                    >
                      <RotateCcw size={18} /> Discard
                    </motion.button>
                    
                    <audio src={audioUrl} controls className="h-10 rounded-lg w-full sm:w-auto" />
                    
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleUpload}
                      disabled={uploadState === 'uploading'}
                      className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gold hover:bg-gold-glow text-charcoal font-bold shadow-glow-gold transition-all disabled:opacity-50"
                    >
                      <UploadCloud size={18} />
                      {uploadState === 'uploading' ? 'Processing...' : 'Analyze with AI'}
                    </motion.button>
                  </div>
                )}
              </div>

              {uploadMessage && (
                <motion.p 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`mt-6 text-sm font-medium ${
                    uploadState === 'done' ? 'text-green-300' : 'text-red-300'
                  }`}
                >
                  {uploadMessage}
                </motion.p>
              )}
            </div>
          </motion.div>

          {/* Echo History */}
          <div>
            <h2 className="text-xl font-bold text-cream mb-4 flex items-center gap-2">
              <FileText className="text-gold-glow" size={20} /> Echo History
            </h2>
            
            {transcripts.length === 0 ? (
              <div className="glass rounded-2xl p-8 text-center border border-dashed border-white/10">
                <p className="text-cream/50">No echoes captured yet for this event.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {transcripts.map((t, index) => (
                  <motion.div
                    key={t.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="glass rounded-2xl p-6 border border-white/10 hover:border-violet/30 transition-all"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2 text-xs text-cream/50">
                        <Clock size={14} />
                        {t.date_recorded?.toDate ? t.date_recorded.toDate().toLocaleString() : 'Just now'}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gold-glow font-semibold uppercase tracking-wider">
                        <Sparkles size={14} /> AI Analyzed
                      </div>
                    </div>
                    
                    <div className="bg-black/20 rounded-xl p-4 mb-4 border border-white/5">
                      <p className="text-sm text-cream/80 italic leading-relaxed">
                        "{t.raw_text}"
                      </p>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-green-300 font-medium">
                      <CheckCircle2 size={16} />
                      <span>Tasks extracted and added to your Kanban board automatically.</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}