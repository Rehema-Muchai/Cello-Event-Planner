import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { saveTranscript, deleteTranscript } from '../../services/recordingService';
import { extractTasksFromText, buildSummaryFromText } from '../../services/speechService';
import { addTask } from '../../services/taskService';
import {
  Mic, Square, RotateCcw, Clock, FileText, CheckCircle2, Sparkles,
  ArrowLeft, Download, Plus, ListChecks, File as FileIcon, Brain, Trash2, Languages,
} from 'lucide-react';

const LANGUAGES = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'sw-KE', label: 'Kiswahili' },
  { code: 'fr-FR', label: 'Français' },
  { code: 'es-ES', label: 'Español' },
  { code: 'pt-BR', label: 'Português (BR)' },
  { code: 'de-DE', label: 'Deutsch' },
  { code: 'it-IT', label: 'Italiano' },
  { code: 'hi-IN', label: 'हिन्दी' },
  { code: 'ar-SA', label: 'العربية' },
  { code: 'zh-CN', label: '中文 (普通话)' },
  { code: 'ja-JP', label: '日本語' },
  { code: 'ko-KR', label: '한국어' },
  { code: 'ru-RU', label: 'Русский' },
  { code: 'tr-TR', label: 'Türkçe' },
  { code: 'nl-NL', label: 'Nederlands' },
];

function formatTime(totalSeconds) {
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const s = String(Math.floor(totalSeconds % 60)).padStart(2, '0');
  return `${m}:${s}`;
}

function downloadTxt(t) {
  const content = [
    'CELLO ECHO — MEETING REPORT',
    `Recorded: ${t.date_recorded?.toDate ? t.date_recorded.toDate().toLocaleString() : 'N/A'}`,
    `Duration: ${t.duration}s`,
    `Language: ${t.language || 'en-US'}`,
    '',
    '━━━ RAW TRANSCRIPT ━━━',
    '',
    t.raw_text || '(no transcript)',
    '',
    '━━━ AI SUMMARY ━━━',
    '',
    t.summary || '(no summary)',
    '',
    '━━━ EXTRACTED TO-DO TASKS ━━━',
    '',
    ...(t.extracted_tasks || []).map((x, i) => `${i + 1}. ${x.title} [${x.priority}] — Due: ${x.dueDate || 'TBD'}`),
  ].join('\n');
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `echo-meeting-${new Date().toISOString().split('T')[0]}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

function downloadPdf(t) {
  const w = window.open('', '_blank');
  if (!w) {
    alert('Please allow pop-ups to download PDF.');
    return;
  }
  const tasks = (t.extracted_tasks || [])
    .map(
      (x, i) =>
        `<li style="margin-bottom:8px;"><strong>${i + 1}. ${x.title}</strong><br/><span style="color:#666;">Priority: ${x.priority} • Due: ${x.dueDate || 'TBD'}</span></li>`
    )
    .join('');
  w.document.write(`
    <!DOCTYPE html><html><head><title>Echo Meeting Report</title>
    <style>
      body{font-family:-apple-system,Segoe UI,sans-serif;max-width:800px;margin:40px auto;padding:0 20px;color:#1a1a1a;}
      h1{color:#8b5cf6;border-bottom:2px solid #8b5cf6;padding-bottom:8px;}
      h2{color:#333;margin-top:32px;}
      .meta{color:#666;font-size:14px;margin-bottom:32px;}
      .transcript{background:#f5f5f5;padding:20px;border-radius:8px;white-space:pre-wrap;font-family:monospace;font-size:13px;line-height:1.6;}
      .summary{background:#faf5ff;border-left:4px solid #8b5cf6;padding:16px;border-radius:4px;line-height:1.6;}
      ul{padding-left:20px;}
    </style></head><body>
    <h1>✨ Cello Echo — Meeting Report</h1>
    <p class="meta">Recorded: ${t.date_recorded?.toDate ? t.date_recorded.toDate().toLocaleString() : 'N/A'} &nbsp;•&nbsp; Duration: ${t.duration}s &nbsp;•&nbsp; Language: ${t.language || 'en-US'}</p>
    <h2>📝 Raw Transcript</h2><div class="transcript">${(t.raw_text || '').replace(/</g, '&lt;')}</div>
    <h2>🧠 AI Summary</h2><div class="summary">${(t.summary || '').replace(/</g, '&lt;')}</div>
    <h2>✅ Extracted To-Do Tasks</h2><ul>${tasks || '<li>No tasks extracted.</li>'}</ul>
    <script>window.onload=function(){window.print();}</script>
    </body></html>
  `);
  w.document.close();
}

const SpeechRecognitionImpl =
  typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

export default function EventEcho({ event }) {
  const [transcripts, setTranscripts] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [addedTasks, setAddedTasks] = useState({});

  const [status, setStatus] = useState('idle');
  const [seconds, setSeconds] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [interim, setInterim] = useState('');
  const [rawText, setRawText] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [lang, setLang] = useState(() => localStorage.getItem('cello-echo-lang') || 'en-US');

  const finalRef = useRef('');
  const recognitionRef = useRef(null);
  const statusRef = useRef('idle');

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    localStorage.setItem('cello-echo-lang', lang);
  }, [lang]);

  useEffect(() => {
    let interval;
    if (status === 'recording') {
      interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [status]);

  useEffect(() => {
    const q = query(collection(db, 'events', event.eventId, 'transcripts'), orderBy('date_recorded', 'desc'));
    const unsubscribe = onSnapshot(q, (snap) => {
      setTranscripts(snap.docs.map((d) => ({ ...d.data(), id: d.id })));
    });
    return unsubscribe;
  }, [event.eventId]);

  function startRecording() {
    setMessage('');
    finalRef.current = '';
    setLiveTranscript('');
    setInterim('');
    setSeconds(0);

    if (!SpeechRecognitionImpl) {
      setStatus('review');
      setRawText('');
      setMessage('⚠️ Live speech recognition is not supported in this browser. Type or paste your meeting notes below, then Analyze.');
      return;
    }

    const rec = new SpeechRecognitionImpl();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;

    rec.onresult = (e) => {
      let interimText = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) {
          finalRef.current += res[0].transcript.trim() + ' ';
        } else {
          interimText += res[0].transcript;
        }
      }
      setLiveTranscript(finalRef.current);
      setInterim(interimText);
    };

    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        setMessage('❌ Microphone permission denied. Please allow mic access and try again.');
        setStatus('idle');
      } else if (e.error === 'language-not-supported') {
        setMessage(`⚠️ ${lang} is not supported by this browser's speech engine. Switch language or type your notes below.`);
        setStatus('review');
        setRawText(finalRef.current.trim());
      } else if (e.error === 'no-speech') {
        // silence; keep listening
      }
    };

    rec.onend = () => {
      if (statusRef.current === 'recording') {
        try {
          rec.start();
        } catch (err) {
          // ignore restart race
        }
      }
    };

    recognitionRef.current = rec;
    try {
      rec.start();
      setStatus('recording');
    } catch (err) {
      setMessage('❌ Could not start the microphone.');
    }
  }

  function stopRecording() {
    if (recognitionRef.current) {
      statusRef.current = 'stopped';
      try {
        recognitionRef.current.stop();
      } catch (err) {
        // ignore
      }
    }
    const captured = (finalRef.current + ' ' + interim).trim();
    setRawText(captured);
    setInterim('');
    setStatus('review');
  }

  function discard() {
    setStatus('idle');
    setRawText('');
    setLiveTranscript('');
    setSeconds(0);
    setMessage('');
  }

  async function handleAnalyze() {
    if (!rawText.trim()) {
      setMessage('⚠️ There is no transcript to analyze. Record something or type notes first.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const tasks = extractTasksFromText(rawText);
      const summary = buildSummaryFromText(rawText);
      await saveTranscript(event.eventId, {
        duration: seconds,
        raw_text: rawText,
        summary,
        extracted_tasks: tasks,
        language: lang,
      });
      setMessage(`✨ Saved! ${tasks.length} task(s) extracted from your ${lang} transcript.`);
      setStatus('idle');
      setRawText('');
      setSeconds(0);
    } catch (err) {
      setMessage('❌ Failed to save: ' + err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleAddToKanban(transcriptId, task, index) {
    try {
      await addTask(event.eventId, task);
      setAddedTasks((prev) => ({
        ...prev,
        [transcriptId]: new Set([...(prev[transcriptId] || []), index]),
      }));
    } catch (err) {
      console.error(err);
    }
  }

  async function handleDeleteTranscript(id) {
    if (!window.confirm('Delete this recording and its report? This cannot be undone.')) return;
    try {
      await deleteTranscript(event.eventId, id);
      if (selectedId === id) setSelectedId(null);
    } catch (err) {
      console.error(err);
    }
  }

  const selected = transcripts.find((t) => t.id === selectedId);
  const langLabel = LANGUAGES.find((l) => l.code === lang)?.label || lang;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-charcoal dark:text-cream">
            <Mic className="text-violet dark:text-violet-glow" /> Cello Echo
          </h2>
          <p className="text-sm text-charcoal/60 dark:text-cream/60">
            Multilingual live transcription — speak in any supported language.
          </p>
        </div>

        {/* Language selector */}
        <label className="glass flex items-center gap-2 rounded-xl border border-charcoal/10 px-3 py-2 dark:border-white/10">
          <Languages size={16} className="text-violet dark:text-violet-glow" />
          <select
            value={lang}
            disabled={status === 'recording'}
            onChange={(e) => setLang(e.target.value)}
            className="cursor-pointer appearance-none bg-transparent text-sm font-semibold text-charcoal outline-none disabled:opacity-50 dark:text-cream"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code} className="bg-charcoal text-cream">
                {l.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <AnimatePresence mode="wait">
        {!selected ? (
          <motion.div key="main" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-8">
            <div className="glass relative overflow-hidden rounded-3xl border border-charcoal/10 p-8 text-center dark:border-white/10">
              {status === 'recording' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1.5 }}
                  transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' }}
                  className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet/30 blur-[80px]"
                />
              )}

              <div className="relative z-10">
                <div className="mb-4">
                  <p className="font-mono text-5xl font-bold tracking-wider text-charcoal dark:text-cream">
                    {formatTime(seconds)}
                  </p>
                  <p className="mt-2 text-sm uppercase tracking-widest text-charcoal/50 dark:text-cream/50">
                    {status === 'recording' ? `Listening (${langLabel})...` : status === 'review' ? 'Review transcript' : 'Ready to Capture'}
                  </p>
                </div>

                {status === 'recording' && (
                  <div className="mx-auto mb-6 max-h-40 min-h-[60px] max-w-xl overflow-y-auto rounded-xl bg-black/20 p-4 text-left dark:bg-black/30">
                    <p className="text-sm leading-relaxed text-charcoal dark:text-cream">
                      {liveTranscript}
                      <span className="text-charcoal/50 dark:text-cream/50">{interim}</span>
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center gap-4">
                  {status === 'idle' && (
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={startRecording}
                      className="flex h-24 w-24 items-center justify-center rounded-full bg-violet text-white shadow-glow-violet transition-all hover:bg-violet-glow"
                    >
                      <Mic size={36} />
                    </motion.button>
                  )}

                  {status === 'recording' && (
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={stopRecording}
                      className="flex h-24 w-24 items-center justify-center rounded-full bg-red-500 text-white shadow-[0_0_30px_rgba(239,68,68,0.5)] transition-all hover:bg-red-600"
                    >
                      <Square size={36} fill="currentColor" />
                    </motion.button>
                  )}

                  {status === 'review' && (
                    <div className="w-full max-w-xl space-y-4">
                      <textarea
                        value={rawText}
                        onChange={(e) => setRawText(e.target.value)}
                        rows={6}
                        placeholder="Your transcript appears here. You can edit it before analyzing."
                        className="w-full rounded-xl border border-white/10 bg-black/20 p-4 text-left text-sm text-cream placeholder-cream/40 outline-none focus:border-violet/50"
                      />
                      <div className="flex flex-wrap justify-center gap-3">
                        <button onClick={discard} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-cream hover:bg-white/10">
                          <RotateCcw size={18} /> Discard
                        </button>
                        <button
                          onClick={handleAnalyze}
                          disabled={saving}
                          className="flex items-center gap-2 rounded-xl bg-gold px-5 py-3 font-bold text-charcoal shadow-glow-gold hover:bg-gold-glow disabled:opacity-50"
                        >
                          <Sparkles size={18} /> {saving ? 'Analyzing...' : 'Analyze with AI'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {message && (
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`mt-5 text-sm font-medium ${message.startsWith('❌') ? 'text-red-500' : message.startsWith('⚠️') ? 'text-gold dark:text-gold-glow' : 'text-green-500'}`}
                  >
                    {message}
                  </motion.p>
                )}
              </div>
            </div>

            <div>
              <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-charcoal dark:text-cream">
                <FileText className="text-gold dark:text-gold-glow" /> Echo History
              </h3>
              {transcripts.length === 0 ? (
                <div className="glass rounded-2xl border border-dashed border-charcoal/20 p-8 text-center dark:border-white/20">
                  <p className="text-charcoal/60 dark:text-cream/60">No echoes captured yet for this event.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {transcripts.map((t, index) => (
                    <motion.div
                      key={t.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ scale: 1.01 }}
                      onClick={() => setSelectedId(t.id)}
                      className="glass relative block w-full cursor-pointer rounded-2xl border border-charcoal/10 p-6 text-left transition-all hover:border-violet/30 dark:border-white/10 dark:hover:border-violet/30"
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteTranscript(t.id);
                        }}
                        className="absolute right-4 top-4 rounded-lg p-1.5 text-charcoal/30 transition-colors hover:bg-red-500/10 hover:text-red-500 dark:text-cream/30"
                        title="Delete recording"
                      >
                        <Trash2 size={16} />
                      </button>

                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 pr-8">
                        <div className="flex items-center gap-2 text-xs text-charcoal/50 dark:text-cream/50">
                          <Clock size={14} />
                          {t.date_recorded?.toDate ? t.date_recorded.toDate().toLocaleString() : 'Just now'}
                          <span>•</span>
                          <span>{t.duration}s</span>
                          {t.language && (
                            <>
                              <span>•</span>
                              <span className="font-semibold text-violet dark:text-violet-glow">{t.language}</span>
                            </>
                          )}
                        </div>
                        <span className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-gold dark:text-gold-glow">
                          <Sparkles size={14} /> AI Analyzed
                        </span>
                      </div>
                      <p className="line-clamp-2 text-sm italic text-charcoal/70 dark:text-cream/70">
                        "{(t.raw_text || '').slice(0, 140)}..."
                      </p>
                      <div className="mt-4 flex items-center justify-between">
                        <span className="flex items-center gap-2 text-sm font-semibold text-green-500">
                          <CheckCircle2 size={16} /> {(t.extracted_tasks || []).length} tasks extracted
                        </span>
                        <span className="text-xs font-bold text-violet hover:underline dark:text-violet-glow">View report →</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div key="detail" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="space-y-6">
            <button onClick={() => setSelectedId(null)} className="flex items-center gap-2 text-sm font-medium text-charcoal/60 hover:text-violet dark:text-cream/60 dark:hover:text-violet-glow">
              <ArrowLeft size={16} /> Back to Echo History
            </button>

            <div className="glass rounded-2xl border border-charcoal/10 p-6 dark:border-white/10">
              <div className="mb-3 flex items-center gap-2 text-xs text-charcoal/50 dark:text-cream/50">
                <Clock size={14} />
                {selected.date_recorded?.toDate ? selected.date_recorded.toDate().toLocaleString() : 'Just now'}
                <span>•</span>
                <span>Duration: {selected.duration}s</span>
                {selected.language && (
                  <>
                    <span>•</span>
                    <span className="font-semibold text-violet dark:text-violet-glow">{selected.language}</span>
                  </>
                )}
              </div>
              <h2 className="flex items-center gap-2 text-2xl font-bold text-charcoal dark:text-cream">
                <FileIcon className="text-gold dark:text-gold-glow" /> Meeting Report
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => downloadTxt(selected)} className="flex items-center gap-2 rounded-xl border border-violet/30 bg-violet/10 px-4 py-2 text-sm font-semibold text-violet hover:bg-violet/20 dark:text-violet-glow">
                  <Download size={16} /> Download TXT
                </button>
                <button onClick={() => downloadPdf(selected)} className="flex items-center gap-2 rounded-xl border border-gold/30 bg-gold/10 px-4 py-2 text-sm font-semibold text-gold-700 hover:bg-gold/20 dark:text-gold-glow">
                  <Download size={16} /> Download PDF
                </button>
                <button
                  onClick={() => handleDeleteTranscript(selected.id)}
                  className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-500 transition-all hover:bg-red-500/20"
                >
                  <Trash2 size={16} /> Delete
                </button>
              </div>
            </div>

            <div className="glass rounded-2xl border border-charcoal/10 p-6 dark:border-white/10">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-charcoal/60 dark:text-cream/60">
                <FileText size={16} className="text-violet dark:text-violet-glow" /> Raw Transcript
              </h3>
              <div className="max-h-80 overflow-y-auto rounded-xl bg-charcoal/5 p-4 font-mono text-xs leading-relaxed text-charcoal/80 dark:bg-black/30 dark:text-cream/80">
                {selected.raw_text || '(no transcript)'}
              </div>
            </div>

            <div className="glass rounded-2xl border border-violet/30 bg-violet/5 p-6 dark:bg-violet/10">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-violet dark:text-violet-glow">
                <Brain size={16} /> AI Executive Summary
              </h3>
              <p className="leading-relaxed text-charcoal dark:text-cream">{selected.summary || '(no summary)'}</p>
            </div>

            <div className="glass rounded-2xl border border-charcoal/10 p-6 dark:border-white/10">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-charcoal/60 dark:text-cream/60">
                <ListChecks size={16} className="text-gold dark:text-gold-glow" /> Extracted To-Do Tasks ({(selected.extracted_tasks || []).length})
              </h3>
              {(selected.extracted_tasks || []).length === 0 ? (
                <p className="text-sm text-charcoal/50 dark:text-cream/50">No tasks were extracted from this meeting.</p>
              ) : (
                <div className="space-y-3">
                  {(selected.extracted_tasks || []).map((task, index) => {
                    const isAdded = addedTasks[selected.id]?.has(index);
                    return (
                      <div key={index} className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${isAdded ? 'border-green-500/30 bg-green-500/5' : 'border-charcoal/10 bg-white/40 dark:border-white/10 dark:bg-white/5'}`}>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-charcoal dark:text-cream">{task.title}</p>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-charcoal/60 dark:text-cream/60">
                            <span className={`rounded px-1.5 py-0.5 font-semibold ${task.priority === 'High' ? 'bg-red-500/10 text-red-500' : task.priority === 'Medium' ? 'bg-gold/10 text-gold-700 dark:text-gold-glow' : 'bg-charcoal/10 text-charcoal/60 dark:bg-white/10 dark:text-cream/60'}`}>
                              {task.priority}
                            </span>
                            <span>Due: {task.dueDate || 'TBD'}</span>
                          </div>
                        </div>
                        <motion.button
                          whileHover={{ scale: isAdded ? 1 : 1.05 }}
                          whileTap={{ scale: isAdded ? 1 : 0.95 }}
                          onClick={() => !isAdded && handleAddToKanban(selected.id, task, index)}
                          disabled={isAdded}
                          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${isAdded ? 'cursor-default bg-green-500/20 text-green-500' : 'bg-violet text-white shadow-glow-violet hover:bg-violet-glow'}`}
                        >
                          {isAdded ? <><CheckCircle2 size={16} /> Added to Kanban</> : <><Plus size={16} /> Add to Kanban</>}
                        </motion.button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}