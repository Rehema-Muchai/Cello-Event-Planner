import { useEffect, useState, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Wallet, UserCheck, CalendarClock, Sparkles, CheckCheck, Store } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { subscribeToNotifications, markAsRead, markAllAsRead } from '../../services/notificationService';

const typeConfig = {
  budget: { icon: Wallet, color: 'bg-gold/10 text-gold dark:text-gold-glow' },
  gate: { icon: UserCheck, color: 'bg-green-500/10 text-green-500' },
  status: { icon: CalendarClock, color: 'bg-violet/10 text-violet dark:text-violet-glow' },
  vendor: { icon: Store, color: 'bg-red-500/10 text-red-500' },
  system: { icon: Sparkles, color: 'bg-charcoal/10 text-charcoal/60 dark:bg-white/10 dark:text-cream/60' },
};

const PANEL_WIDTH = 320;
const PANEL_MAX_HEIGHT = 440;

function timeAgo(date) {
  if (!date) return 'Just now';
  const ms = typeof date.toMillis === 'function' ? date.toMillis() : new Date(date).getTime();
  const seconds = Math.floor((Date.now() - ms) / 1000);
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return new Date(ms).toLocaleDateString();
}

export default function NotificationCenter() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: PANEL_WIDTH });

  const buttonRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!currentUser?.uid) return;
    return subscribeToNotifications(currentUser.uid, setNotifications);
  }, [currentUser]);

  // Compute a viewport-clamped fixed position from the bell's live rect.
  const position = useCallback(() => {
    const btn = buttonRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(PANEL_WIDTH, vw - 16);

    // Align the panel's right edge with the bell, then clamp into the viewport.
    let left = rect.right - width;
    left = Math.max(8, Math.min(left, vw - width - 8));

    // Prefer opening below; flip above when there isn't room.
    let top = rect.bottom + 8;
    if (top + PANEL_MAX_HEIGHT > vh - 8 && rect.top - PANEL_MAX_HEIGHT - 8 > 8) {
      top = rect.top - PANEL_MAX_HEIGHT - 8;
    }
    top = Math.max(8, top);

    setCoords({ top, left, width });
  }, []);

  function toggle() {
    if (!open) position();
    setOpen((o) => !o);
  }

  useEffect(() => {
    if (!open) return;
    function onDown(e) {
      if (buttonRef.current?.contains(e.target)) return;
      if (panelRef.current?.contains(e.target)) return;
      setOpen(false);
    }
    function onKey(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    function onReposition() {
      position();
    }
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onReposition);
    window.addEventListener('scroll', onReposition, true);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onReposition);
      window.removeEventListener('scroll', onReposition, true);
    };
  }, [open, position]);

  const unread = notifications.filter((n) => !n.read).length;

  async function handleItemClick(n) {
    if (!n.read) await markAsRead(currentUser.uid, n.id);
    if (n.link) {
      navigate(n.link);
      setOpen(false);
    }
  }

  return (
    <>
      <motion.button
        ref={buttonRef}
        whileTap={{ scale: 0.9 }}
        onClick={toggle}
        aria-label="Notifications"
        aria-expanded={open}
        className="relative rounded-xl p-2 text-charcoal/60 transition-colors hover:bg-charcoal/5 hover:text-charcoal dark:text-cream/60 dark:hover:bg-white/5 dark:hover:text-cream"
      >
        <Bell size={20} />
        {unread > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-[0_0_8px_rgba(239,68,68,0.6)]"
          >
            {unread}
          </motion.span>
        )}
      </motion.button>

      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              ref={panelRef}
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.16 }}
              style={{
                position: 'fixed',
                top: coords.top,
                left: coords.left,
                width: coords.width,
                maxHeight: `min(${PANEL_MAX_HEIGHT}px, calc(100vh - 24px))`,
              }}
              className="z-[70] flex flex-col overflow-hidden rounded-2xl border border-charcoal/10 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-charcoal-light/95"
            >
              <div className="flex shrink-0 items-center justify-between border-b border-charcoal/10 px-4 py-3 dark:border-white/10">
                <h3 className="text-sm font-bold text-charcoal dark:text-cream">Notifications</h3>
                {unread > 0 && (
                  <button
                    onClick={() => markAllAsRead(currentUser.uid, notifications)}
                    className="flex items-center gap-1 text-xs font-medium text-violet hover:underline dark:text-violet-glow"
                  >
                    <CheckCheck size={14} /> Mark all read
                  </button>
                )}
              </div>

              <div className="no-scrollbar flex-1 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="p-6 text-center text-sm text-charcoal/50 dark:text-cream/50">No notifications yet.</p>
                ) : (
                  notifications.map((n) => {
                    const config = typeConfig[n.type] || typeConfig.system;
                    const Icon = config.icon;
                    return (
                      <button
                        key={n.id}
                        onClick={() => handleItemClick(n)}
                        className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-charcoal/5 dark:hover:bg-white/5 ${!n.read ? 'bg-violet/5 dark:bg-violet/10' : ''}`}
                      >
                        <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${config.color}`}>
                          <Icon size={16} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-sm font-semibold text-charcoal dark:text-cream">{n.title}</p>
                            {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-violet dark:bg-violet-glow" />}
                          </div>
                          <p className="mt-0.5 text-xs text-charcoal/60 dark:text-cream/60">{n.message}</p>
                          <p className="mt-1 text-[10px] uppercase tracking-wider text-charcoal/40 dark:text-cream/40">{timeAgo(n.createdAt)}</p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}