import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Trash2, AlertTriangle, Calculator, Download, Calendar as CalendarIcon, Store,
  Wallet, Clock, X, Paperclip, ExternalLink, Save, TrendingDown, TrendingUp,
} from 'lucide-react';
import { addExpense, getExpenses, deleteExpense, updateExpense } from '../../services/eventService';
import { getEventVendors } from '../../services/vendorService';
import { createNotification } from '../../services/notificationService';
import { dayKey } from '../../services/calendarService';
import { saveAllocations, attachReceipt, removeReceipt, varianceRows } from '../../services/budgetService';

const CATEGORY_COLORS = ['#8b5cf6', '#eab308', '#22c55e', '#3b82f6', '#ef4444', '#ec4899', '#14b8a6', '#f97316'];
const STATUSES = ['Paid', 'Pending', 'Scheduled'];
const BURN_THRESHOLDS = [75, 90];

function DonutChart({ data }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const R = 40;
  const C = 2 * Math.PI * R;
  let offset = 0;

  if (total === 0) {
    return (
      <div className="flex h-40 items-center justify-center text-sm text-charcoal/40 dark:text-cream/40">
        No spending recorded yet
      </div>
    );
  }

  return (
    <svg viewBox="0 0 100 100" className="h-40 w-40">
      <circle cx="50" cy="50" r={R} fill="none" strokeWidth="12" className="stroke-charcoal/10 dark:stroke-white/10" />
      {data.map((d) => {
        const dash = (d.value / total) * C;
        const el = (
          <circle
            key={d.label}
            cx="50" cy="50" r={R} fill="none"
            stroke={d.color} strokeWidth="12"
            strokeDasharray={`${dash} ${C - dash}`}
            strokeDashoffset={-offset}
            transform="rotate(-90 50 50)"
          />
        );
        offset += dash;
        return el;
      })}
      <text x="50" y="48" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-charcoal dark:fill-cream">
        ${total.toLocaleString()}
      </text>
      <text x="50" y="60" textAnchor="middle" fontSize="6" className="fill-charcoal/50 dark:fill-cream/50">
        committed
      </text>
    </svg>
  );
}

export default function EventBudget({ event }) {
  const [expenses, setExpenses] = useState([]);
  const [eventVendors, setEventVendors] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState('All');
  const [showCalc, setShowCalc] = useState(false);
  const [allocations, setAllocations] = useState({});
  const [savingAlloc, setSavingAlloc] = useState(false);
  const [attachingId, setAttachingId] = useState(null);
  const [pendingReceiptFor, setPendingReceiptFor] = useState(null);
  const fileRef = useRef(null);

  const [calcDisplay, setCalcDisplay] = useState('0');
  const [calcAcc, setCalcAcc] = useState(null);
  const [calcOp, setCalcOp] = useState(null);
  const [calcFresh, setCalcFresh] = useState(true);

  const [savedCategories, setSavedCategories] = useState(['Venue', 'Catering', 'Marketing', 'Equipment', 'Other']);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customCategory, setCustomCategory] = useState('');

  const [newExpense, setNewExpense] = useState({ title: '', amount: '', category: 'Venue', status: 'Pending', dueDate: '', vendorName: '' });

  useEffect(() => {
    async function load() {
      const data = await getExpenses(event.eventId);
      setExpenses(data);
      const vendors = await getEventVendors(event.eventId);
      setEventVendors(vendors);
    }
    load();
  }, [event.eventId]);

  useEffect(() => {
    setAllocations(event.allocations || {});
  }, [event.allocations]);

  const budgetLimit = event.budgetLimit || 0;
  const norm = (e) => ({ ...e, status: e.status || 'Pending' });
  const list = expenses.map(norm);
  const paidTotal = list.filter((e) => e.status === 'Paid').reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const outstandingTotal = list.filter((e) => e.status !== 'Paid').reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const committed = paidTotal + outstandingTotal;
  const remaining = budgetLimit - committed;
  const percentage = budgetLimit > 0 ? Math.min((committed / budgetLimit) * 100, 100) : 0;

  const todayKey = dayKey(new Date());
  const weekKey = dayKey(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));
  const upcoming = list
    .filter((e) => e.dueDate && e.status !== 'Paid' && dayKey(e.dueDate) <= weekKey)
    .sort((a, b) => dayKey(a.dueDate).localeCompare(dayKey(b.dueDate)));

  const rows = varianceRows(list, allocations, savedCategories);
  const donutData = rows
    .filter((r) => r.actual > 0)
    .map((r, i) => ({ label: r.name, value: r.actual, color: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }));

  const filtered = filterStatus === 'All' ? list : list.filter((e) => e.status === filterStatus);

  async function refresh() {
    const data = await getExpenses(event.eventId);
    setExpenses(data);
  }

  async function handleAddExpense(e) {
    e.preventDefault();
    if (!newExpense.title || !newExpense.amount) return;
    const amount = Number(newExpense.amount);
    const category = newExpense.category;

    await addExpense(event.eventId, {
      title: newExpense.title,
      amount,
      category,
      status: newExpense.status,
      dueDate: newExpense.dueDate || null,
      vendorName: newExpense.vendorName || null,
    });

    // Overall budget burn alerts (75% / 100%)
    const newTotal = committed + amount;
    if (budgetLimit > 0 && event.hostId) {
      const before = committed / budgetLimit;
      const after = newTotal / budgetLimit;
      if (after >= 1 && before < 1) {
        await createNotification(event.hostId, {
          type: 'budget',
          title: 'Budget exceeded',
          message: `"${event.name}" has exceeded its total budget limit.`,
          link: `/events/${event.eventId}`,
        });
      } else if (after >= 0.75 && before < 0.75) {
        await createNotification(event.hostId, {
          type: 'budget',
          title: 'Budget warning',
          message: `"${event.name}" has used over 75% of its total budget.`,
          link: `/events/${event.eventId}`,
        });
      }
    }

    // Per-category burn-rate alerts (75% / 90% of planned allocation)
    const planned = Number(allocations[category]) || 0;
    if (planned > 0 && event.hostId) {
      const catBefore = rows.find((r) => r.name === category)?.actual || 0;
      const catAfter = catBefore + amount;
      const beforePct = (catBefore / planned) * 100;
      const afterPct = (catAfter / planned) * 100;
      for (const threshold of BURN_THRESHOLDS) {
        if (afterPct >= threshold && beforePct < threshold) {
          await createNotification(event.hostId, {
            type: 'budget',
            title: `Burn-rate alert: ${category}`,
            message: `"${category}" on "${event.name}" has consumed ${Math.round(afterPct)}% of its $${planned.toLocaleString()} allocation (crossed ${threshold}%).`,
            link: `/events/${event.eventId}`,
          });
        }
      }
    }

    setNewExpense({ title: '', amount: '', category: 'Venue', status: 'Pending', dueDate: '', vendorName: '' });
    setIsModalOpen(false);
    setShowCustomInput(false);
    setCustomCategory('');
    await refresh();
  }

  async function handleDelete(id) {
    if (window.confirm('Delete this expense?')) {
      await deleteExpense(event.eventId, id);
      await refresh();
    }
  }

  async function handleStatusChange(id, status) {
    await updateExpense(event.eventId, id, { status });
    await refresh();
  }

  async function handleSaveAllocations() {
    setSavingAlloc(true);
    try {
      const numeric = {};
      Object.entries(allocations).forEach(([k, v]) => {
        const n = Number(v);
        if (!isNaN(n) && n > 0) numeric[k] = n;
      });
      await saveAllocations(event.eventId, numeric);
      setAllocations(numeric);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingAlloc(false);
    }
  }

  function triggerAttach(expenseId) {
    setPendingReceiptFor(expenseId);
    if (fileRef.current) {
      fileRef.current.value = '';
      fileRef.current.click();
    }
  }

  async function handleFileChosen(e) {
    const file = e.target.files?.[0];
    if (!file || !pendingReceiptFor) return;
    setAttachingId(pendingReceiptFor);
    try {
      await attachReceipt(event.eventId, pendingReceiptFor, file);
      await refresh();
    } catch (err) {
      console.error(err);
      alert('Receipt upload failed: ' + err.message);
    } finally {
      setAttachingId(null);
      setPendingReceiptFor(null);
    }
  }

  async function handleRemoveReceipt(expense) {
    if (!window.confirm('Remove the attached receipt for this line?')) return;
    try {
      await removeReceipt(event.eventId, expense);
      await refresh();
    } catch (err) {
      console.error(err);
    }
  }

  function exportCSV() {
    const header = ['Title', 'Category', 'Vendor', 'Amount', 'Status', 'Due Date', 'Planned', 'Variance', 'Receipt'];
    const rowsCsv = list.map((e) => {
      const row = rows.find((r) => r.name === e.category);
      return [
        e.title, e.category, e.vendorName || '', e.amount, e.status, e.dueDate || '',
        row ? row.planned : '', row ? row.variance : '', e.receiptUrl || '',
      ];
    });
    const csv = [header, ...rowsCsv]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${event.name.replace(/\s+/g, '-')}-budget.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function calcInput(d) {
    setCalcDisplay((prev) => (calcFresh || prev === '0' ? d : prev + d));
    setCalcFresh(false);
  }
  function calcSetOp(op) {
    setCalcAcc(parseFloat(calcDisplay));
    setCalcOp(op);
    setCalcFresh(true);
  }
  function calcEquals() {
    if (calcOp === null || calcAcc === null) return;
    const b = parseFloat(calcDisplay);
    let res = 0;
    if (calcOp === '+') res = calcAcc + b;
    if (calcOp === '-') res = calcAcc - b;
    if (calcOp === '×') res = calcAcc * b;
    if (calcOp === '÷') res = b === 0 ? 0 : calcAcc / b;
    setCalcDisplay(String(Math.round(res * 100) / 100));
    setCalcAcc(null);
    setCalcOp(null);
    setCalcFresh(true);
  }
  function calcClear() {
    setCalcDisplay('0');
    setCalcAcc(null);
    setCalcOp(null);
    setCalcFresh(true);
  }

  function handleCategoryChange(e) {
    const val = e.target.value;
    if (val === 'Other') {
      setShowCustomInput(true);
      setNewExpense({ ...newExpense, category: '' });
    } else {
      setShowCustomInput(false);
      setNewExpense({ ...newExpense, category: val });
    }
  }

  function handleCustomCategorySubmit() {
    if (customCategory.trim()) {
      const newCat = customCategory.trim();
      if (!savedCategories.includes(newCat)) setSavedCategories([...savedCategories, newCat]);
      setNewExpense({ ...newExpense, category: newCat });
      setShowCustomInput(false);
      setCustomCategory('');
    }
  }

  const getProgressColor = () => {
    if (percentage >= 100) return 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]';
    if (percentage >= 75) return 'bg-gold shadow-glow-gold';
    return 'bg-violet shadow-glow-violet';
  };

  return (
    <div className="space-y-6">
      <input ref={fileRef} type="file" accept="image/*,.pdf" className="hidden" onChange={handleFileChosen} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-charcoal dark:text-cream">Budget Tracker</h2>
          <p className="text-sm text-charcoal/60 dark:text-cream/60">Variance control, burn-rate alerts & receipt-linked ledger.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setShowCalc((s) => !s)} className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition-all ${showCalc ? 'border-violet/40 bg-violet/10 text-violet dark:text-violet-glow' : 'border-charcoal/10 text-charcoal/60 hover:bg-charcoal/5 dark:border-white/10 dark:text-cream/60 dark:hover:bg-white/5'}`}>
            <Calculator size={16} /> Calculator
          </button>
          <button onClick={exportCSV} className="flex items-center gap-2 rounded-xl border border-charcoal/10 px-3 py-2 text-sm font-semibold text-charcoal/60 transition-all hover:bg-charcoal/5 dark:border-white/10 dark:text-cream/60 dark:hover:bg-white/5">
            <Download size={16} /> Export CSV
          </button>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 rounded-xl bg-violet px-4 py-2 text-sm font-semibold text-white shadow-glow-violet transition-all hover:bg-violet-glow">
            <Plus size={16} /> Add Expense
          </motion.button>
        </div>
      </div>

      <AnimatePresence>
        {showCalc && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="glass rounded-2xl border border-violet/20 p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-bold text-charcoal dark:text-cream">Quick Calculator</p>
                <button onClick={() => setShowCalc(false)} className="text-charcoal/40 hover:text-charcoal dark:text-cream/40 dark:hover:text-cream"><X size={16} /></button>
              </div>
              <div className="mb-3 rounded-xl bg-black/20 p-3 text-right font-mono text-2xl font-bold text-cream dark:bg-black/30">
                {calcDisplay}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '-'].map((k) => (
                  <button key={k} onClick={() => (['÷', '×', '-'].includes(k) ? calcSetOp(k) : calcInput(k))} className="rounded-lg bg-white/50 py-2.5 font-semibold text-charcoal transition-colors hover:bg-white/80 dark:bg-white/5 dark:text-cream dark:hover:bg-white/10">
                    {k}
                  </button>
                ))}
                <button onClick={calcClear} className="rounded-lg bg-red-500/10 py-2.5 font-semibold text-red-500 transition-colors hover:bg-red-500/20">C</button>
                <button onClick={() => calcInput('0')} className="rounded-lg bg-white/50 py-2.5 font-semibold text-charcoal transition-colors hover:bg-white/80 dark:bg-white/5 dark:text-cream dark:hover:bg-white/10">0</button>
                <button onClick={calcEquals} className="rounded-lg bg-violet py-2.5 font-semibold text-white transition-colors hover:bg-violet-glow">=</button>
                <button onClick={() => calcSetOp('+')} className="rounded-lg bg-white/50 py-2.5 font-semibold text-charcoal transition-colors hover:bg-white/80 dark:bg-white/5 dark:text-cream dark:hover:bg-white/10">+</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="glass rounded-2xl p-5 border border-charcoal/10 dark:border-white/10">
          <p className="text-xs font-medium text-charcoal/60 dark:text-cream/60">Total Budget</p>
          <p className="mt-1 text-2xl font-bold text-charcoal dark:text-cream">${budgetLimit.toLocaleString()}</p>
        </div>
        <div className="glass rounded-2xl p-5 border border-charcoal/10 dark:border-white/10">
          <p className="text-xs font-medium text-charcoal/60 dark:text-cream/60">Paid</p>
          <p className="mt-1 text-2xl font-bold text-green-500">${paidTotal.toLocaleString()}</p>
        </div>
        <div className="glass rounded-2xl p-5 border border-charcoal/10 dark:border-white/10">
          <p className="text-xs font-medium text-charcoal/60 dark:text-cream/60">Outstanding</p>
          <p className="mt-1 text-2xl font-bold text-gold dark:text-gold-glow">${outstandingTotal.toLocaleString()}</p>
        </div>
        <div className={`glass rounded-2xl p-5 border ${remaining < 0 ? 'border-red-500/30 bg-red-500/5' : 'border-charcoal/10 dark:border-white/10'}`}>
          <p className="text-xs font-medium text-charcoal/60 dark:text-cream/60">Remaining</p>
          <p className={`mt-1 text-2xl font-bold ${remaining < 0 ? 'text-red-500' : 'text-charcoal dark:text-cream'}`}>${remaining.toLocaleString()}</p>
        </div>
      </div>

      <div className="glass rounded-2xl p-5 border border-charcoal/10 dark:border-white/10">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-semibold text-charcoal dark:text-cream">Budget Utilization (committed)</span>
          <span className={`text-sm font-bold ${percentage >= 100 ? 'text-red-500' : 'text-charcoal dark:text-cream'}`}>{percentage.toFixed(1)}%</span>
        </div>
        <div className="relative h-4 w-full overflow-hidden rounded-full bg-charcoal/10 dark:bg-white/10">
          <motion.div initial={{ width: 0 }} animate={{ width: `${percentage}%` }} transition={{ duration: 1 }} className={`h-full rounded-full ${getProgressColor()}`} />
          <span className="absolute top-0 h-full w-px bg-charcoal/30 dark:bg-white/30" style={{ left: '75%' }} />
          <span className="absolute top-0 h-full w-px bg-charcoal/30 dark:bg-white/30" style={{ left: '90%' }} />
        </div>
        {remaining < 0 && (
          <p className="mt-2 flex items-center gap-2 text-sm font-medium text-red-500">
            <AlertTriangle size={16} /> Over budget by ${Math.abs(remaining).toLocaleString()}
          </p>
        )}
      </div>

      {/* Planned vs Actual variance + allocations editor */}
      <div className="glass rounded-2xl border border-charcoal/10 p-6 dark:border-white/10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-charcoal/60 dark:text-cream/60">
            Planned vs Actual — Category Variance
          </h3>
          <button
            onClick={handleSaveAllocations}
            disabled={savingAlloc}
            className="flex items-center gap-2 rounded-xl bg-violet px-4 py-2 text-xs font-bold text-white shadow-glow-violet hover:bg-violet-glow disabled:opacity-50"
          >
            <Save size={14} /> {savingAlloc ? 'Saving...' : 'Save Allocations'}
          </button>
        </div>

        <div className="space-y-4">
          {rows.map((r) => {
            const over = r.variance < 0;
            const burn = r.pct >= 90 ? 'red' : r.pct >= 75 ? 'gold' : 'violet';
            return (
              <div key={r.name} className="rounded-xl border border-charcoal/10 bg-white/40 p-4 dark:border-white/10 dark:bg-white/5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[rows.indexOf(r) % CATEGORY_COLORS.length] }} />
                    <span className="font-semibold text-charcoal dark:text-cream">{r.name}</span>
                    {r.pct >= 90 && (
                      <span className="flex items-center gap-1 rounded-full bg-red-500/10 px-2 py-0.5 text-[10px] font-bold text-red-500">
                        <AlertTriangle size={10} /> 90% burn
                      </span>
                    )}
                    {r.pct >= 75 && r.pct < 90 && (
                      <span className="flex items-center gap-1 rounded-full bg-gold/10 px-2 py-0.5 text-[10px] font-bold text-gold-700 dark:text-gold-glow">
                        <AlertTriangle size={10} /> 75% burn
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <label className="flex items-center gap-1 text-charcoal/60 dark:text-cream/60">
                      Planned $
                      <input
                        type="number"
                        min="0"
                        value={allocations[r.name] ?? ''}
                        onChange={(e) => setAllocations((prev) => ({ ...prev, [r.name]: e.target.value }))}
                        placeholder="0"
                        className="w-24 rounded-lg border border-charcoal/10 bg-black/10 px-2 py-1 text-right font-semibold text-charcoal outline-none focus:border-violet/50 dark:border-white/10 dark:bg-black/30 dark:text-cream"
                      />
                    </label>
                    <span className="text-charcoal/60 dark:text-cream/60">Actual <strong className="text-charcoal dark:text-cream">${r.actual.toLocaleString()}</strong></span>
                    <span className={`flex items-center gap-1 font-bold ${over ? 'text-red-500' : 'text-green-500'}`}>
                      {over ? <TrendingDown size={12} /> : <TrendingUp size={12} />}
                      {over ? '-' : '+'}${Math.abs(r.variance).toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="relative mt-3 h-2 w-full overflow-hidden rounded-full bg-charcoal/10 dark:bg-white/10">
                  <div
                    className={`h-full rounded-full ${burn === 'red' ? 'bg-red-500' : burn === 'gold' ? 'bg-gold' : 'bg-violet'}`}
                    style={{ width: `${Math.min(r.pct, 100)}%` }}
                  />
                  <span className="absolute top-0 h-full w-px bg-charcoal/30 dark:bg-white/30" style={{ left: '75%' }} />
                  <span className="absolute top-0 h-full w-px bg-charcoal/30 dark:bg-white/30" style={{ left: '90%' }} />
                </div>
                <p className="mt-1 text-right text-[10px] font-semibold text-charcoal/50 dark:text-cream/50">
                  {r.planned > 0 ? `${r.pct.toFixed(0)}% of plan used` : 'No plan set'}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass rounded-2xl p-6 border border-charcoal/10 dark:border-white/10">
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-charcoal/60 dark:text-cream/60">Spending by Category</h3>
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <DonutChart data={donutData} />
            <div className="w-full space-y-2">
              {donutData.length === 0 && <p className="text-sm text-charcoal/40 dark:text-cream/40">Add expenses to see the breakdown.</p>}
              {donutData.map((d) => (
                <div key={d.label} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-charcoal/70 dark:text-cream/70">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                    {d.label}
                  </span>
                  <span className="font-semibold text-charcoal dark:text-cream">${d.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="glass rounded-2xl p-6 border border-charcoal/10 dark:border-white/10">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-charcoal/60 dark:text-cream/60">
            <Clock size={14} className="text-gold dark:text-gold-glow" /> Upcoming & Overdue Payments
          </h3>
          {upcoming.length === 0 ? (
            <p className="rounded-xl border border-dashed border-charcoal/20 p-6 text-center text-sm text-charcoal/50 dark:border-white/20 dark:text-cream/50">
              No payments due in the next 7 days. 🎉
            </p>
          ) : (
            <div className="space-y-2">
              {upcoming.map((e) => {
                const overdue = dayKey(e.dueDate) < todayKey;
                return (
                  <div key={e.id} className={`flex items-center justify-between rounded-xl border p-3 ${overdue ? 'border-red-500/30 bg-red-500/5' : 'border-gold/20 bg-gold/5'}`}>
                    <div>
                      <p className="text-sm font-semibold text-charcoal dark:text-cream">{e.title}</p>
                      <p className={`mt-0.5 flex items-center gap-1 text-xs ${overdue ? 'font-semibold text-red-500' : 'text-charcoal/60 dark:text-cream/60'}`}>
                        {overdue && <AlertTriangle size={12} />}
                        Due {new Date(e.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} • {e.status}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-charcoal dark:text-cream">${Number(e.amount).toLocaleString()}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {['All', ...STATUSES].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition-all ${filterStatus === s ? 'bg-violet text-white shadow-glow-violet' : 'bg-charcoal/10 text-charcoal/60 hover:bg-charcoal/20 dark:bg-white/10 dark:text-cream/60 dark:hover:bg-white/20'}`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="glass rounded-2xl p-8 text-center border border-dashed border-charcoal/20 dark:border-white/20">
              <Wallet className="mx-auto mb-3 text-charcoal/30 dark:text-cream/30" size={32} />
              <p className="text-charcoal/60 dark:text-cream/60">No expenses in this view yet.</p>
            </div>
          ) : (
            filtered.map((exp) => {
              const overdue = exp.dueDate && dayKey(exp.dueDate) < todayKey && exp.status !== 'Paid';
              return (
                <motion.div key={exp.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`glass flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${overdue ? 'border-red-500/30' : 'border-charcoal/10 dark:border-white/10'}`}>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-charcoal dark:text-cream">{exp.title}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-charcoal/60 dark:text-cream/60">
                      <span className="rounded bg-violet/10 px-1.5 py-0.5 font-semibold text-violet dark:text-violet-glow">{exp.category}</span>
                      {exp.vendorName && (
                        <span className="flex items-center gap-1"><Store size={12} /> {exp.vendorName}</span>
                      )}
                      {exp.dueDate && (
                        <span className={`flex items-center gap-1 ${overdue ? 'font-semibold text-red-500' : ''}`}>
                          <CalendarIcon size={12} />
                          {new Date(exp.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </span>
                      )}
                      {exp.receiptUrl && (
                        <a
                          href={exp.receiptUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 rounded bg-green-500/10 px-1.5 py-0.5 font-semibold text-green-600 hover:bg-green-500/20 dark:text-green-400"
                          title={exp.receiptName || 'Receipt'}
                        >
                          <Paperclip size={12} /> Receipt <ExternalLink size={10} />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-charcoal dark:text-cream">${Number(exp.amount).toLocaleString()}</span>
                    <select
                      value={exp.status}
                      onChange={(e) => handleStatusChange(exp.id, e.target.value)}
                      className={`cursor-pointer rounded-lg border px-2 py-1.5 text-xs font-bold outline-none ${
                        exp.status === 'Paid'
                          ? 'border-green-500/30 bg-green-500/10 text-green-500'
                          : exp.status === 'Scheduled'
                          ? 'border-blue-500/30 bg-blue-500/10 text-blue-500'
                          : 'border-gold/30 bg-gold/10 text-gold-700 dark:text-gold-glow'
                      }`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s} className="bg-charcoal text-cream">{s}</option>
                      ))}
                    </select>

                    {exp.receiptUrl ? (
                      <button
                        onClick={() => handleRemoveReceipt(exp)}
                        className="rounded-lg p-2 text-charcoal/40 transition-colors hover:bg-red-500/10 hover:text-red-500 dark:text-cream/40"
                        title="Remove receipt"
                      >
                        <X size={16} />
                      </button>
                    ) : (
                      <button
                        onClick={() => triggerAttach(exp.id)}
                        disabled={attachingId === exp.id}
                        className="rounded-lg p-2 text-charcoal/40 transition-colors hover:bg-violet/10 hover:text-violet disabled:opacity-50 dark:text-cream/40 dark:hover:text-violet-glow"
                        title="Attach invoice / receipt"
                      >
                        <Paperclip size={16} />
                      </button>
                    )}

                    <button onClick={() => handleDelete(exp.id)} className="rounded-lg p-2 text-charcoal/40 transition-colors hover:bg-red-500/10 hover:text-red-500 dark:text-cream/40" title="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="w-full max-w-md glass rounded-2xl p-6 border border-white/10 max-h-[90vh] overflow-y-auto no-scrollbar">
              <h3 className="mb-4 text-xl font-bold text-charcoal dark:text-cream">Add New Expense</h3>
              <form onSubmit={handleAddExpense} className="space-y-4">
                <input type="text" placeholder="Expense Title (e.g., Venue Deposit)" value={newExpense.title} onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })} className="w-full rounded-xl bg-black/20 border border-white/10 p-3 text-cream placeholder-cream/40 outline-none focus:border-violet/50" required />

                <div className="grid grid-cols-2 gap-3">
                  <input type="number" placeholder="Amount ($)" value={newExpense.amount} onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })} className="w-full rounded-xl bg-black/20 border border-white/10 p-3 text-cream placeholder-cream/40 outline-none focus:border-violet/50" required />
                  <div className="relative">
                    <select value={showCustomInput ? 'Other' : newExpense.category} onChange={handleCategoryChange} className="w-full rounded-xl bg-charcoal border border-white/20 p-3 text-cream outline-none focus:border-violet/50 appearance-none cursor-pointer">
                      {savedCategories.map((cat) => (
                        <option key={cat} value={cat} className="bg-charcoal text-cream">{cat}</option>
                      ))}
                    </select>
                    {showCustomInput && (
                      <input
                        type="text"
                        placeholder="Custom category..."
                        value={customCategory}
                        onChange={(e) => setCustomCategory(e.target.value)}
                        onBlur={handleCustomCategorySubmit}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleCustomCategorySubmit(); } }}
                        className="absolute top-full left-0 right-0 mt-1 z-10 rounded-xl bg-charcoal border border-violet/50 p-3 text-cream outline-none shadow-lg"
                        autoFocus
                      />
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <select value={newExpense.status} onChange={(e) => setNewExpense({ ...newExpense, status: e.target.value })} className="w-full rounded-xl bg-charcoal border border-white/20 p-3 text-cream outline-none focus:border-violet/50 appearance-none cursor-pointer">
                    {STATUSES.map((s) => (
                      <option key={s} value={s} className="bg-charcoal text-cream">{s}</option>
                    ))}
                  </select>
                  <input type="date" value={newExpense.dueDate} onChange={(e) => setNewExpense({ ...newExpense, dueDate: e.target.value })} className="w-full rounded-xl bg-charcoal border border-white/20 p-3 text-cream outline-none focus:border-violet/50 [color-scheme:dark]" />
                </div>

                <select value={newExpense.vendorName} onChange={(e) => setNewExpense({ ...newExpense, vendorName: e.target.value })} className="w-full rounded-xl bg-charcoal border border-white/20 p-3 text-cream outline-none focus:border-violet/50 appearance-none cursor-pointer">
                  <option value="" className="bg-charcoal text-cream">No vendor (general expense)</option>
                  {eventVendors.map((v) => (
                    <option key={v.id} value={v.name} className="bg-charcoal text-cream">{v.name}</option>
                  ))}
                </select>

                <p className="text-[11px] text-charcoal/50 dark:text-cream/50">
                  After saving, use the paperclip on the ledger line to attach the vendor invoice or payment receipt.
                </p>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 rounded-xl border border-white/10 py-3 text-cream hover:bg-white/5">Cancel</button>
                  <button type="submit" className="flex-1 rounded-xl bg-violet py-3 font-semibold text-white shadow-glow-violet hover:bg-violet-glow">Save Expense</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}