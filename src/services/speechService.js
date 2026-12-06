// Multilingual action-item extraction + extractive summarization.
// Trigger vocabularies cover EN / SW / FR / ES / PT / DE / IT so spoken tasks
// are detected regardless of the recognition language chosen in Cello Echo.

const TRIGGERS = [
  // English
  'need to', 'needs to', 'should', 'must', 'have to', 'has to',
  'remember to', "don't forget", 'do not forget', 'make sure',
  'will', 'going to', 'plan to', 'want to',
  'contact', 'call', 'email', 'send', 'book', 'order', 'buy',
  'pay', 'prepare', 'print', 'design', 'finalize', 'confirm',
  'schedule', 'arrange', 'organize', 'follow up', 'follow-up',
  // Kiswahili
  'lazima', 'tunahitaji', 'nahitaji', 'kumbuka', 'usisahau',
  'piga simu', 'tuma', 'lipa', 'andaa', 'nunua', 'thibitisha',
  'panga', 'andika', 'chapa', 'wasiliana',
  // Français
  'il faut', 'devez', 'doit', 'rappeler', 'ne pas oublier',
  'envoyer', 'payer', 'préparer', 'acheter', 'confirmer',
  'réserver', 'appeler', 'organiser', 'imprimer',
  // Español
  'hay que', 'debemos', 'debe', 'recordar', 'no olvidar',
  'enviar', 'pagar', 'preparar', 'comprar', 'confirmar',
  'reservar', 'llamar', 'organizar', 'imprimir',
  // Português
  'precisamos', 'deve', 'lembrar', 'não esquecer',
  'enviar', 'pagar', 'preparar', 'comprar', 'confirmar',
  'reservar', 'ligar', 'organizar', 'imprimir',
  // Deutsch
  'müssen', 'sollte', 'nicht vergessen', 'denken daran',
  'senden', 'bezahlen', 'vorbereiten', 'kaufen', 'bestätigen',
  'buchen', 'anrufen', 'organisieren', 'drucken',
  // Italiano
  'dobbiamo', 'deve', 'ricordare', 'non dimenticare',
  'inviare', 'pagare', 'preparare', 'comprare', 'confermare',
  'prenotare', 'chiamare', 'organizzare', 'stampare',
];

const URGENT = /(urgent|asap|immediately|critical|today|right now|haraka|sasa|urgentemente|inmediatamente|immédiatement|sofort|subito)/;
const LOW = /(maybe|someday|eventually|if possible|low priority|labda|peut-être|quizás|talvez|vielleicht|forse)/;

const DAY_WORDS = {
  sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6,
  jumapili: 0, jumatatu: 1, jumanne: 2, jumatano: 3, alhamisi: 4, ijumaa: 5, jumamosi: 6,
  dimanche: 0, lundi: 1, mardi: 2, mercredi: 3, jeudi: 4, vendredi: 5, samedi: 6,
  domingo: 0, lunes: 1, martes: 2, miercoles: 3, miércoles: 3, jueves: 4, viernes: 5, sabado: 6, sábado: 6,
};

function toISO(d) {
  return d.toISOString().split('T')[0];
}

function guessPriority(lower) {
  if (URGENT.test(lower)) return 'High';
  if (LOW.test(lower)) return 'Low';
  return 'Medium';
}

function guessDueDate(lower) {
  const today = new Date();
  if (/\b(today|leo|aujourd'hui|hoy|hoje|heute|oggi)\b/.test(lower)) return toISO(today);
  if (/\b(tomorrow|kesho|demain|mañana|amanhã|morgen|domani)\b/.test(lower)) {
    const d = new Date(today);
    d.setDate(d.getDate() + 1);
    return toISO(d);
  }
  const dayMatch = lower.match(/\b(sunday|monday|tuesday|wednesday|thursday|friday|saturday|jumapili|jumatatu|jumanne|jumatano|alhamisi|ijumaa|jumamosi|dimanche|lundi|mardi|mercredi|jeudi|vendredi|samedi|domingo|lunes|martes|miercoles|miércoles|jueves|viernes|sabado|sábado)\b/);
  if (dayMatch) {
    const target = DAY_WORDS[dayMatch[1]];
    const d = new Date(today);
    const diff = (target - today.getDay() + 7) % 7 || 7;
    d.setDate(d.getDate() + diff);
    return toISO(d);
  }
  if (/\b(next week|wiki ijayo|semaine prochaine|próxima semana|próxima semana|nächste woche|settimana prossima)\b/.test(lower)) {
    const d = new Date(today);
    d.setDate(d.getDate() + 7);
    return toISO(d);
  }
  return null;
}

export function extractTasksFromText(text) {
  const sentences = String(text)
    .split(/[.!?]+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const tasks = [];
  const seen = new Set();

  sentences.forEach((sentence) => {
    const lower = sentence.toLowerCase();
    const isTask = TRIGGERS.some((t) => lower.includes(t));
    if (isTask && !seen.has(lower)) {
      seen.add(lower);
      tasks.push({
        title: sentence,
        assignee: 'Unassigned',
        priority: guessPriority(lower),
        dueDate: guessDueDate(lower),
        status: 'To-Do',
      });
    }
  });

  return tasks;
}

export function buildSummaryFromText(text) {
  const sentences = String(text)
    .split(/[.!?]+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const wordCount = String(text).trim().split(/\s+/).filter(Boolean).length;
  const opening = sentences.slice(0, 2).join(' ');
  const tasks = extractTasksFromText(text);

  let summary = `Meeting captured ${wordCount} words across ${sentences.length} statements. `;
  if (opening) summary += `Context: ${opening}. `;
  summary += `The discussion produced ${tasks.length} actionable item(s). `;
  if (tasks.length) {
    summary += 'Key actions: ' + tasks.slice(0, 3).map((t) => t.title).join('; ') + '.';
  } else {
    summary += 'No explicit action items were detected.';
  }
  return summary;
}