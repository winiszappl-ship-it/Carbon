import { MUSCLES, MUSCLE_ALIASES, CATEGORIES, EXERCISES, DEFAULT_TEMPLATES, QUOTES } from './data.js';
import { bodyMap } from './body.js';
import { lineChart, barChart } from './charts.js';
import { toolsHTML, bindTools } from './calc.js';
import { SPORTS, SPORT_EV, SPORT_LV, SPORT_RAMP, WINDS, CLASSES, ilcaLevels } from './sports.js';
import { computeLevels, LEVELS, levelInfo, levelScore, TEST_EXERCISE, GOALS, goalTargets, goalProgress, valueForLevel, RANKS, rankChecks, computeRank } from './level.js';

/* =========================================================================
   Stan aplikacji (localStorage)
   ========================================================================= */
const KEY = 'carbon.v1';
const defaults = () => ({
  workouts: [],      // zakończone treningi
  active: null,      // trwający trening
  body: [],          // pomiary masy ciała {id, date, weight, waist}
  templates: [],     // szablony użytkownika
  custom: [],        // własne ćwiczenia
  settings: {
    restSec: 90,
    weeklyGoal: 3,
    profile: { sex: 'm', age: '', height: '' },
    reminders: { enabled: false, days: [1, 3, 5], time: '18:00', inactivity: 3 },
    lastNotified: null,
    keepAwake: true,
    goal: 'athletic',
    customGoal: null,
  },
});

let memoryStore = null;
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return merge(defaults(), JSON.parse(raw));
  } catch { /* brak dostępu do localStorage */ }
  return memoryStore ? merge(defaults(), memoryStore) : defaults();
}
function merge(base, data) {
  const out = { ...base, ...data };
  out.settings = { ...base.settings, ...(data.settings || {}) };
  out.settings.profile = { ...base.settings.profile, ...(data.settings?.profile || {}) };
  out.settings.reminders = { ...base.settings.reminders, ...(data.settings?.reminders || {}) };
  return out;
}
let saveT = null;
function writeNow() {
  clearTimeout(saveT); saveT = null;
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { memoryStore = JSON.parse(JSON.stringify(S)); }
  syncSWConfig();
}
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(writeNow, 150);
}
/** Zapisuje od razu, jeśli czeka zapis (np. gdy aplikacja jest chowana lub zamykana). */
const flushSave = () => { if (saveT) writeNow(); };
let S = load();

/* =========================================================================
   Pomocnicze
   ========================================================================= */
const $ = (s, el = document) => el.querySelector(s);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : NaN; };
const fmt = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString('pl-PL');
const dayKey = (d = new Date()) => { d = new Date(d); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const fmtDate = (ts, o = { day: 'numeric', month: 'long' }) => new Date(ts).toLocaleDateString('pl-PL', o);
const fmtDur = ms => { const m = Math.round(ms / 60000); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`; };
const clock = ms => { const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
const plural = (n, one, few, many) => {
  const a = Math.abs(n) % 100, b = a % 10;
  return n === 1 ? one : (b >= 2 && b <= 4 && (a < 12 || a > 14)) ? few : many;
};
const weekStart = d => { d = new Date(d); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };
const DAY = 86400000;

const allExercises = () => [...EXERCISES, ...S.custom];
const exById = id => allExercises().find(e => e.id === id) || { id, name: 'Usunięte ćwiczenie', cat: '', eq: '', p: [], s: [], tips: [], type: 'w' };
const e1rm = (kg, reps) => (kg > 0 && reps > 0 ? (reps === 1 ? kg : kg * (1 + reps / 30)) : 0);
const quoteHTML = q => `<blockquote>${esc(q.t)}</blockquote>${q.a ? `<div class="who">— ${esc(q.a)}</div>` : ''}`;
const randomQuote = () => QUOTES[Math.floor(Math.random() * QUOTES.length)];
const dailyQuote = () => { const k = dayKey(); let h = 0; for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0; return QUOTES[h % QUOTES.length]; };

const ICON = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5L20 7"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  chev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg>',
  plus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
};

/* ---------- statystyki z historii ---------- */
const doneSets = ex => ex.sets.filter(s => s.done !== false);
function workoutVolume(w) {
  return w.exercises.reduce((a, ex) => a + doneSets(ex).reduce((b, s) => b + (num(s.kg) || 0) * (num(s.reps) || 0), 0), 0);
}
const workoutSets = w => w.exercises.reduce((a, ex) => a + doneSets(ex).length, 0);
const sorted = () => [...S.workouts].sort((a, b) => a.start - b.start);
function lastPerformance(exId, beforeTs = Infinity) {
  const list = sorted().filter(w => w.start < beforeTs);
  for (let i = list.length - 1; i >= 0; i--) {
    const ex = list[i].exercises.find(e => e.exId === exId);
    if (ex && ex.sets.length) return { date: list[i].start, sets: ex.sets };
  }
  return null;
}
function exerciseHistory(exId) {
  return sorted().map(w => {
    const ex = w.exercises.find(e => e.exId === exId);
    if (!ex) return null;
    const sets = doneSets(ex).map(s => ({ kg: num(s.kg) || 0, reps: num(s.reps) || 0 }));
    if (!sets.length) return null;
    return {
      date: w.start, sets,
      orm: Math.max(...sets.map(s => e1rm(s.kg, s.reps))),
      max: Math.max(...sets.map(s => s.kg)),
      vol: sets.reduce((a, s) => a + s.kg * s.reps, 0),
      reps: Math.max(...sets.map(s => s.reps)),
    };
  }).filter(Boolean);
}
function records(exId) {
  const h = exerciseHistory(exId);
  if (!h.length) return null;
  let bestSet = null;
  h.forEach(x => x.sets.forEach(s => { if (!bestSet || e1rm(s.kg, s.reps) > e1rm(bestSet.kg, bestSet.reps)) bestSet = s; }));
  return {
    orm: Math.max(...h.map(x => x.orm)), max: Math.max(...h.map(x => x.max)),
    vol: Math.max(...h.map(x => x.vol)), reps: Math.max(...h.map(x => x.reps)),
    count: h.length, last: h[h.length - 1].date, bestSet,
  };
}
const trainedOn = key => S.workouts.some(w => dayKey(w.start) === key);
function daysSinceLast() {
  if (!S.workouts.length) return null;
  const last = Math.max(...S.workouts.map(w => w.start));
  return Math.floor((new Date(dayKey()).getTime() - new Date(dayKey(last)).getTime()) / DAY);
}
function weekCount(offset = 0) {
  const ws = weekStart(new Date()).getTime() + offset * 7 * DAY;
  return S.workouts.filter(w => w.start >= ws && w.start < ws + 7 * DAY).length;
}
function weekStreak() {
  const weeks = new Set(S.workouts.map(w => weekStart(w.start).getTime()));
  let w = weekStart(new Date()).getTime();
  if (!weeks.has(w)) w -= 7 * DAY;
  let n = 0;
  while (weeks.has(w)) { n++; w = weekStart(w - 3 * DAY).getTime(); }
  return n;
}

/* =========================================================================
   UI: nawigacja, toast, arkusze
   ========================================================================= */
let tab = 'start';
const ui = { libMode: 'ex', sp: { a: 'ilca', v: 0, c: 1, w: 2, sel: null }, libCat: 'Wszystkie', libMuscle: null, libQuery: '', progEx: null, progMetric: null, quote: null };
const TITLES = { start: 'Carbon', workout: 'Trening', body: 'Twoja forma', progress: 'Postęp', library: 'Ćwiczenia', tools: 'Kalkulatory', settings: 'Ustawienia' };

const tabStack = [];          // poprzednie zakładki (do przycisku wstecz)
const scrollMem = {};         // pozycja przewinięcia każdej zakładki
const ROOT = 'start';
const TABS = ['start', 'workout', 'progress', 'body', 'library', 'tools', 'settings'];

/** Przejście do zakładki. back=true – powrót przyciskiem wstecz (bez dokładania do stosu). */
function go(t, { back = false } = {}) {
  if (!TABS.includes(t)) t = ROOT;
  if (t === tab && !back) { render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  scrollMem[tab] = window.scrollY;
  if (!back) {
    if (t === ROOT) tabStack.length = 0;
    else { const i = tabStack.indexOf(t); if (i !== -1) tabStack.splice(i); tabStack.push(tab); }
  }
  tab = t;
  try { sessionStorage.setItem('carbon.tab', t); } catch { /* prywatny tryb */ }
  render();
  window.scrollTo({ top: back ? scrollMem[t] || 0 : 0 });
}

function render() {
  const app = $('#app');
  document.querySelectorAll('.tabbar button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  $('#title').textContent = TITLES[tab];
  $('#activeDot').className = S.active ? 'dot' : '';
  const views = { start: viewStart, workout: viewWorkout, body: viewBody, progress: viewProgress, library: viewLibrary, tools: viewTools, settings: viewSettings };
  app.innerHTML = views[tab]();
  after[tab]?.();
  tick();
  syncWakeLock();
}
const after = {};

let toastT;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), 2600);
}

function openSheet(html, onMount) {
  closeSheet(true);
  const scrim = document.createElement('div');
  scrim.className = 'scrim';
  scrim.dataset.action = 'close-sheet';
  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.setAttribute('role', 'dialog');
  sheet.innerHTML = `<div class="grab"></div>${html}`;
  document.body.append(scrim, sheet);
  requestAnimationFrame(() => { scrim.classList.add('on'); sheet.classList.add('on'); });
  enableSwipeClose(sheet, scrim);
  onMount?.(sheet);
  return sheet;
}
const sheetOpen = () => !!document.querySelector('.sheet.on, .sheet:not(.closing)');

/** Zamykanie arkusza przeciągnięciem w dół (za uchwyt lub nagłówek, albo z góry przewiniętej treści). */
function enableSwipeClose(sheet, scrim) {
  let y0 = null, t0 = 0, dy = 0, dragging = false;
  sheet.addEventListener('touchstart', e => {
    const fromHead = e.target.closest('.grab, .sheet-h');
    if (!fromHead && sheet.scrollTop > 0) return;
    if (e.target.closest('input, textarea, select, [type="range"]')) return;
    y0 = e.touches[0].clientY; t0 = Date.now(); dy = 0; dragging = false;
  }, { passive: true });
  sheet.addEventListener('touchmove', e => {
    if (y0 === null) return;
    dy = e.touches[0].clientY - y0;
    if (!dragging && dy > 8 && sheet.scrollTop <= 0) dragging = true;
    if (!dragging) { if (dy < 0) y0 = null; return; }
    e.preventDefault();
    sheet.style.transition = 'none';
    sheet.style.transform = `translateY(${Math.max(0, dy)}px)`;
    scrim.style.opacity = String(Math.max(0, 1 - dy / 400));
  }, { passive: false });
  sheet.addEventListener('touchend', () => {
    if (y0 === null) return;
    y0 = null;
    if (!dragging) return;
    const v = dy / Math.max(1, Date.now() - t0);
    sheet.style.transition = ''; scrim.style.opacity = '';
    if (dy > 110 || v > 0.6) { sheet.style.transform = ''; closeSheet(); }
    else sheet.style.transform = '';
  });
}
function closeSheet(instant) {
  document.querySelectorAll('.scrim, .sheet').forEach(el => {
    if (instant) return el.remove();
    el.classList.remove('on');
    el.classList.add('closing');
    setTimeout(() => el.remove(), 300);
  });
}
const sheetHead = title => `<div class="sheet-h"><h2>${title}</h2><button class="btn icon ghost" data-action="close-sheet" aria-label="Zamknij">${ICON.x}</button></div>`;

function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

/* =========================================================================
   START
   ========================================================================= */
function viewStart() {
  const h = new Date().getHours();
  const hello = h < 5 ? 'Nocna zmiana? 🌙' : h < 12 ? 'Dzień dobry! ☀️' : h < 18 ? 'Cześć! 👋' : 'Dobry wieczór! 🌆';
  const q = ui.quote || dailyQuote();
  const goal = S.settings.weeklyGoal;
  const wc = weekCount();
  const ws = weekStart(new Date());
  const todayK = dayKey();
  const dots = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'].map((d, i) => {
    const k = dayKey(ws.getTime() + i * DAY + 3600000);
    return `<div class="d"><div class="c${trainedOn(k) ? ' on' : ''}${k === todayK ? ' today' : ''}">${new Date(ws.getTime() + i * DAY + 3600000).getDate()}</div>${d}</div>`;
  }).join('');
  const since = daysSinceLast();
  const nudge = since !== null && since >= S.settings.reminders.inactivity && !S.active
    ? `<div class="card nudge"><div class="row"><div style="font-size:28px">⏰</div><div class="grow"><b>Minęło ${since} ${plural(since, 'dzień', 'dni', 'dni')} od ostatniego treningu.</b><div class="small muted">${esc(randomQuote().t)}</div></div></div></div>` : '';
  const last = sorted().at(-1);
  return `<div class="view">
    <div class="hero"><span class="muted small">${fmtDate(Date.now(), { weekday: 'long', day: 'numeric', month: 'long' })}</span><h2>${hello}</h2></div>
    <div class="card quote"><div class="mark">”</div>${quoteHTML(q)}
      <div class="row" style="margin-top:12px"><button class="btn sm ghost" data-action="next-quote">↻ Inny cytat</button></div></div>
    ${S.active
      ? (S.active.past
        ? `<button class="btn primary big block" data-action="tab" data-tab="workout">📅 Wróć do ${S.active.editId ? 'edycji' : 'dodawania'} treningu</button>`
        : `<button class="btn primary big block" data-action="tab" data-tab="workout">▶ Wróć do treningu · <span class="timer" style="color:#fff" data-elapsed></span></button>`)
      : `<button class="btn primary big block" data-action="tab" data-tab="workout">💪 Zacznij trening</button>`}
    ${nudge}
    <div class="card">
      <div class="card-h"><h3>Ten tydzień</h3><span class="muted small num">${wc} / ${goal} ${plural(goal, 'trening', 'treningi', 'treningów')}</span></div>
      <div class="goal-bar" style="margin-bottom:14px"><i style="width:${Math.min(100, (wc / goal) * 100)}%"></i></div>
      <div class="week">${dots}</div>
      ${wc >= goal ? '<div class="small" style="margin-top:12px;color:var(--good)">🎯 Cel tygodniowy osiągnięty. Świetna robota!</div>' : ''}
      <button class="btn sm ghost block" style="margin-top:10px" data-action="past-new">📅 Dodaj wcześniejszy trening</button>
    </div>
    ${weekMuscleCard()}
    <div class="stats">
      <div class="stat"><div class="v">${S.workouts.length}</div><div class="l">wszystkich treningów</div></div>
      <div class="stat"><div class="v">${weekStreak()} 🔥</div><div class="l">${plural(weekStreak(), 'tydzień', 'tygodnie', 'tygodni')} z rzędu</div></div>
    </div>
    ${last ? `<div class="card flat"><div class="list"><button class="item" data-action="workout-detail" data-id="${last.id}">
      <div class="grow"><div class="tiny">Ostatni trening · ${fmtDate(last.start, { weekday: 'short', day: 'numeric', month: 'short' })}</div>
      <div class="t">${last.sport ? sportIcon(last.sport) + ' ' : ''}${esc(last.name)}</div><div class="small muted">${workoutMeta(last)}</div></div>
      <span class="chev">${ICON.chev}</span></button></div></div>` : ''}
    ${!S.settings.reminders.enabled ? `<button class="card row" style="text-align:left;width:100%;color:inherit" data-action="tab" data-tab="settings"><div style="font-size:26px">🔔</div><div class="grow"><b>Włącz przypomnienia</b><div class="small muted">Wybierz dni i godzinę – przypomnimy Ci o treningu.</div></div><span class="chev">${ICON.chev}</span></button>` : ''}
  </div>`;
}

/* ---------- mięśnie trenowane w tym tygodniu ---------- */
// Seria ćwiczenia liczy się w całości dla mięśni głównych i w połowie dla pomocniczych.
const WEEK_ZONES = [
  { max: 4, name: 'Lekko', color: '#7a3b2c', range: '< 4 serie' },
  { max: 10, name: 'Umiarkowanie', color: '#b8482f', range: '4–9 serii' },
  { max: 20.5, name: 'Optymalnie', color: '#f0562f', range: '10–20 serii' },
  { max: Infinity, name: 'Bardzo dużo', color: '#ff9a6e', range: '> 20 serii' },
];
const UNTRAINED = '#3d4453';
const weekZone = sets => (sets > 0 ? WEEK_ZONES.find(z => sets < z.max) : null);

function weeklyMuscleSets(now = Date.now()) {
  const from = weekStart(now).getTime();
  const out = Object.fromEntries(Object.keys(MUSCLES).map(m => [m, { sets: 0, ex: {} }]));
  S.workouts.filter(w => w.start >= from && w.start <= now + DAY).forEach(w => w.exercises.forEach(ex => {
    const n = doneSets(ex).length;
    if (!n) return;
    const e = exById(ex.exId);
    const add = (m, k) => {
      if (!out[m]) return;
      out[m].sets += n * k;
      const x = out[m].ex[e.id] || (out[m].ex[e.id] = { name: e.name, sets: 0, role: k === 1 ? 'główne' : 'pomocnicze' });
      x.sets += n;
    };
    (e.p || []).forEach(m => add(m, 1));
    (e.s || []).filter(m => !(e.p || []).includes(m)).forEach(m => add(m, 0.5));
  }));
  // sporty: 20 min pracy „najmocniej” ≈ 1 seria, „mocno” ≈ ½, „lekko” ≈ ¼
  S.workouts.filter(w => w.sport && w.start >= from && w.start <= now + DAY).forEach(w => {
    const lv = sportCurrent(w.sport).m, min = Math.round((w.end - w.start) / 60000);
    for (const [m, l] of Object.entries(lv)) {
      if (!out[m] || !l) continue;
      const eq = (min / 20) * [0, 0.25, 0.5, 1][l];
      out[m].sets += eq;
      const key = 'sport:' + sportLabel(w.sport);
      const x = out[m].ex[key] || (out[m].ex[key] = { name: `${sportIcon(w.sport)} ${sportLabel(w.sport)}`, sets: 0, min: 0, sport: true, role: SPORT_LV[l].toLowerCase() });
      x.sets += eq; x.min += min;
    }
  });
  return out;
}

function weekMuscleCard() {
  const W = weeklyMuscleSets();
  const colors = Object.fromEntries(Object.keys(MUSCLES).map(m => [m, weekZone(W[m].sets)?.color || UNTRAINED]));
  const trained = MUSCLE_ORDER.filter(m => W[m].sets > 0);
  const missing = MUSCLE_ORDER.filter(m => !(W[m].sets > 0));
  const summary = !trained.length
    ? '<div class="small muted" style="margin-top:10px;text-align:center">W tym tygodniu nie ma jeszcze zapisanych serii. Zrób trening i zapisz go, a mięśnie się podświetlą.</div>'
    : `<div class="small muted" style="margin-top:10px">${missing.length
      ? `Jeszcze nie ćwiczone: ${missing.slice(0, 6).map(m => esc(MUSCLES[m])).join(', ')}${missing.length > 6 ? ` i ${missing.length - 6} ${plural(missing.length - 6, 'inna', 'inne', 'innych')}` : ''}.`
      : '💯 Wszystkie partie przećwiczone w tym tygodniu!'}</div>`;
  return `<div class="card">
    <div class="card-h"><h3>Mięśnie w tym tygodniu</h3><span class="muted small num">${trained.length} / ${MUSCLE_ORDER.length} partii</span></div>
    <div data-weekmap>${bodyMap([], [], { colors })}</div>
    <div class="lvl-legend"><span><i style="background:${UNTRAINED}"></i>Nie ćwiczone</span>${WEEK_ZONES.map(z => `<span><i style="background:${z.color}"></i>${z.name}</span>`).join('')}</div>
    ${summary}
    <div class="tiny" style="margin-top:6px;text-align:center">Dotknij partii, żeby zobaczyć serie i ćwiczenia. Treningi sportowe liczą się jako ekwiwalent serii.</div>
  </div>`;
}

function weekMuscleDetail(m) {
  const r = weeklyMuscleSets()[m];
  const z = weekZone(r.sets);
  const list = Object.values(r.ex).sort((a, b) => b.sets - a.sets);
  const t = exById(TEST_EXERCISE[m]);
  const advice = !z ? `Ta partia nie była jeszcze ćwiczona w tym tygodniu. Spróbuj np. <b>${esc(t.name)}</b>.`
    : r.sets < 10 ? `Do zalecanego minimum (10 serii) brakuje ok. <b>${fmt(10 - r.sets)}</b> ${plural(Math.ceil(10 - r.sets), 'serii', 'serii', 'serii')}.`
    : r.sets <= 20 ? 'Optymalna objętość dla wzrostu mięśni. Tak trzymaj! 💪'
    : 'Bardzo duża objętość. Zadbaj o regenerację, żeby mięsień nadążał rosnąć.';
  openSheet(`${sheetHead(MUSCLES[m])}
    <div class="stack">
      <div class="card">${bodyMap([], [], { colors: { [m]: z?.color || '#f0562f' } }).replace(/fill:url\(#nodata-hatch\)/g, `fill:${UNTRAINED}`)}</div>
      <div class="row" style="align-items:flex-end"><div class="score-big">${fmt(r.sets)}<span class="muted" style="font-size:18px"> ${plural(Math.round(r.sets), 'seria', 'serie', 'serii')}</span></div>
        <div class="grow" style="text-align:right">${z ? `<span class="badge" style="color:${z.color}">● ${z.name}</span>` : '<span class="badge">Nie ćwiczone</span>'}</div></div>
      <div class="mbar" style="height:8px"><i style="width:${Math.min(100, r.sets / 25 * 100)}%;background:${z?.color || UNTRAINED}"></i><b class="tgt" style="left:40%"></b><b class="tgt" style="left:80%"></b></div>
      <div class="tiny">Zalecane: 10–20 serii tygodniowo na partię (znaczniki na pasku). Seria ćwiczenia pomocniczego liczy się jako ½. Sport liczy się jako ekwiwalent: 20 min pracy „najmocniej” ≈ 1 seria, „mocno” ≈ ½, „lekko” ≈ ¼.</div>
      <div class="small">${advice}</div>
      ${list.length ? `<div class="card flat"><div class="list">${list.map(x => x.sport
        ? `<div class="item"><div class="grow"><div class="t">${esc(x.name)}</div><div class="small muted">sport · pracuje: ${esc(x.role)} · ${x.min} min</div></div><b class="num">≈ ${fmt(x.sets)} ${plural(Math.round(x.sets), 'seria', 'serie', 'serii')}</b></div>`
        : `<div class="item"><div class="grow"><div class="t">${esc(x.name)}</div><div class="small muted">mięśnie ${x.role}</div></div><b class="num">${x.sets} ${plural(x.sets, 'seria', 'serie', 'serii')}</b></div>`).join('')}</div></div>` : ''}
      ${S.active ? `<button class="btn primary block" data-action="add-to-active" data-id="${t.id}">${ICON.plus} Dodaj ${esc(t.name)} do treningu</button>`
        : `<button class="btn primary block" data-action="start-with" data-id="${t.id}">Zacznij trening: ${esc(t.name)}</button>`}
    </div>`);
}

/* ---------- wcześniejszy trening (wpisywany po fakcie) ---------- */
const hhmm = ts => { const d = new Date(ts); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const parseLocal = (date, time) => { const t = new Date(`${date}T${time || '12:00'}`).getTime(); return Number.isFinite(t) ? t : NaN; };

function pastWorkoutForm(presetDate) {
  if (S.active) { toast('Najpierw zakończ albo anuluj trwający trening'); return go('workout'); }
  const tpls = [...S.templates, ...DEFAULT_TEMPLATES];
  const recent = sorted().filter(w => !w.sport).reverse().slice(0, 5);
  const yesterday = dayKey(Date.now() - DAY);
  openSheet(`${sheetHead('Wcześniejszy trening')}
    <form class="stack" data-past-form>
      <div class="small muted">Dodaj trening, który nie został zapisany na bieżąco. Serie wpiszesz tak samo jak w zwykłym treningu.</div>
      <div class="grid2">
        <label class="field"><span>Data</span><input class="input" type="date" name="date" required max="${dayKey()}" value="${presetDate || yesterday}"></label>
        <label class="field"><span>Godzina</span><input class="input" type="time" name="time" required value="18:00"></label>
      </div>
      <label class="field"><span>Czas trwania (min)</span><input class="input" type="number" inputmode="numeric" name="dur" min="1" max="600" value="60" required></label>
      <label class="field"><span>Nazwa (opcjonalnie)</span><input class="input" name="name" placeholder="np. Push, FBW A…" autocomplete="off"></label>
      <label class="field"><span>Ćwiczenia</span><select class="input" name="tpl">
        <option value="">Wybiorę sam</option>
        <optgroup label="Szablony">${tpls.map(t => `<option value="t:${t.id}">${esc(t.name)}</option>`).join('')}</optgroup>
        ${recent.length ? `<optgroup label="Jak w treningu">${recent.map(w => `<option value="w:${w.id}">${esc(w.name)} (${fmtDate(w.start, { day: 'numeric', month: 'short' })})</option>`).join('')}</optgroup>` : ''}
      </select></label>
      <button class="btn primary block" type="submit">Dalej – wpisz serie</button>
    </form>`, sh => {
    sh.querySelector('form').addEventListener('submit', e => {
      e.preventDefault();
      const f = new FormData(e.target);
      const start = parseLocal(f.get('date'), f.get('time'));
      if (!Number.isFinite(start)) return toast('Podaj poprawną datę');
      if (start > Date.now()) return toast('Data treningu nie może być w przyszłości');
      const dur = Math.min(600, Math.max(1, Math.round(num(f.get('dur')) || 60)));
      const sel = String(f.get('tpl') || '');
      let name = String(f.get('name') || '').trim(), ids = [];
      if (sel.startsWith('t:')) { const t = tpls.find(x => x.id === sel.slice(2)); if (t) { ids = t.exercises; name ||= t.name; } }
      if (sel.startsWith('w:')) { const w = S.workouts.find(x => x.id === sel.slice(2)); if (w) { ids = w.exercises.map(x => x.exId); name ||= w.name; } }
      closeSheet(true);
      startWorkout(name || `Trening ${fmtDate(start, { day: 'numeric', month: 'short' })}`, ids, { past: true, start, durationMin: dur });
    });
  });
}

function editWorkout(id) {
  const w = S.workouts.find(x => x.id === id);
  if (!w) return;
  if (w.sport) { closeSheet(true); return sportWorkoutForm({ editId: id }); }
  if (S.active) { closeSheet(); toast('Najpierw zakończ albo anuluj trwający trening'); return go('workout'); }
  S.active = {
    id: w.id, editId: w.id, past: true, name: w.name, start: w.start,
    durationMin: Math.max(1, Math.round((w.end - w.start) / 60000)), restEnd: null, restTotal: 0,
    exercises: w.exercises.map(ex => ({ exId: ex.exId, sets: ex.sets.map(s => ({ kg: num(s.kg) ? String(s.kg) : '', reps: String(s.reps ?? ''), done: true })) })),
  };
  save(); flushSave();
  closeSheet(true);
  go('workout');
}

/* =========================================================================
   TRENING
   ========================================================================= */
function viewWorkout() {
  return S.active ? viewActive() : viewWorkoutHome();
}

function viewWorkoutHome() {
  const tpls = [...S.templates, ...DEFAULT_TEMPLATES];
  const recent = sorted().filter(w => !w.sport).reverse().slice(0, 3);
  return `<div class="view">
    <button class="btn primary big block" data-action="start-empty">${ICON.plus} Pusty trening</button>
    <div class="grid2"><button class="btn" data-action="past-new">📅 Wcześniejszy trening</button><button class="btn" data-action="sport-new">🏄 Trening sportowy</button></div>
    <div class="card flat">
      <div class="card-h" style="padding:16px 16px 0"><h3>Szablony</h3><span class="tiny">Zapisz własny po skończonym treningu</span></div>
      <div class="list">${tpls.map(t => `
        <div class="item">
          <div class="grow"><div class="t">${esc(t.name)}${t.builtin ? '' : ' <span class="badge">mój</span>'}</div>
          <div class="small muted">${t.exercises.map(id => esc(exById(id).name)).join(' · ')}</div></div>
          ${t.builtin ? '' : `<button class="btn icon ghost" data-action="tpl-delete" data-id="${t.id}" aria-label="Usuń szablon">${ICON.x}</button>`}
          <button class="btn sm primary" data-action="start-template" data-id="${t.id}">Start</button>
        </div>`).join('')}</div>
    </div>
    ${recent.length ? `<div class="card flat"><div class="card-h" style="padding:16px 16px 0"><h3>Powtórz ostatni</h3></div><div class="list">${recent.map(w => `
      <div class="item"><div class="grow"><div class="t">${esc(w.name)}</div><div class="small muted">${fmtDate(w.start, { weekday: 'short', day: 'numeric', month: 'short' })} · ${w.exercises.length} ${plural(w.exercises.length, 'ćwiczenie', 'ćwiczenia', 'ćwiczeń')}</div></div>
      <button class="btn sm" data-action="repeat-workout" data-id="${w.id}">Powtórz</button></div>`).join('')}</div></div>` : ''}
  </div>`;
}

function newEntry(exId, beforeTs = S.active?.past ? S.active.start : Infinity) {
  const prev = lastPerformance(exId, beforeTs);
  const n = prev ? Math.max(1, prev.sets.length) : 3;
  return { exId, sets: Array.from({ length: n }, () => ({ kg: '', reps: '', done: false })) };
}
function startWorkout(name, exIds = [], opts = {}) {
  if (S.active) return toast('Masz już trwający trening');
  S.active = { id: uid(), name, start: Date.now(), exercises: [], restEnd: null, restTotal: 0, ...opts };
  S.active.exercises = exIds.map(id => newEntry(id));
  save(); flushSave();
  go('workout');
}

function viewActive() {
  const A = S.active;
  const cards = A.exercises.map((ex, i) => {
    const e = exById(ex.exId);
    const prev = lastPerformance(ex.exId, A.past ? A.start : Infinity);
    const t = e.type || 'w';
    const kgH = t === 'w' ? 'kg' : t === 'bw' ? '+kg' : '';
    const repH = t === 't' ? 'sek.' : 'powt.';
    const rows = ex.sets.map((s, j) => {
      const p = prev?.sets[j];
      const prevTxt = p ? (t === 't' ? `${p.reps} s` : (num(p.kg) ? `${fmt(num(p.kg))}×${p.reps}` : `${p.reps}`)) : '—';
      return `<div class="set${s.done ? ' done' : ''}">
        <button class="n btn ghost sm" style="padding:0;min-height:32px" data-action="set-remove" data-i="${i}" data-j="${j}" aria-label="Usuń serię ${j + 1}">${j + 1}</button>
        <div class="prev">${prevTxt}</div>
        ${t === 't' ? '<div></div>' : `<input class="input" inputmode="decimal" data-i="${i}" data-j="${j}" data-f="kg" value="${esc(String(s.kg).replace('.', ','))}" placeholder="${p && num(p.kg) ? fmt(num(p.kg)) : (t === 'bw' ? '0' : 'kg')}" aria-label="Ciężar">`}
        <input class="input" inputmode="numeric" data-i="${i}" data-j="${j}" data-f="reps" value="${esc(s.reps)}" placeholder="${p ? esc(p.reps) : '0'}" aria-label="Powtórzenia">
        <button class="check" data-action="set-done" data-i="${i}" data-j="${j}" aria-label="Seria zrobiona">${ICON.check}</button>
      </div>`;
    }).join('');
    return `<div class="card ex-card">
      <div class="card-h">
        <div class="mini-map">${bodyMap(e.p, e.s)}</div>
        <div class="grow"><button class="name" data-action="ex-info" data-id="${e.id}">${esc(e.name)}</button>
        <div class="tiny">${prev ? 'Poprzednio: ' + fmtDate(prev.date, { day: 'numeric', month: 'short' }) : 'Pierwszy raz – powodzenia!'}</div></div>
        <button class="btn icon ghost" data-action="ex-remove" data-i="${i}" aria-label="Usuń ćwiczenie">${ICON.x}</button>
      </div>
      <div class="sets">
        <div class="set hdr"><div style="text-align:center">#</div><div>Poprzednio</div><div style="text-align:center">${kgH}</div><div style="text-align:center">${repH}</div><div></div></div>
        ${rows}
      </div>
      <button class="btn sm ghost block" style="margin-top:8px" data-action="set-add" data-i="${i}">${ICON.plus} Dodaj serię</button>
    </div>`;
  }).join('');
  return `<div class="view">
    <div class="wk-head"><input class="input grow" data-bind="wk-name" value="${esc(A.name)}" aria-label="Nazwa treningu">${A.past ? '' : '<span class="timer" data-elapsed></span>'}</div>
    ${A.past ? `<div class="card past-bar">
      <div class="tiny">${A.editId ? '✏️ Edycja zapisanego treningu' : '📅 Trening z przeszłości'}</div>
      <div class="past-row">
        <input class="input" type="date" data-bind="past-date" max="${dayKey()}" value="${dayKey(A.start)}" aria-label="Data treningu">
        <input class="input" type="time" data-bind="past-time" value="${hhmm(A.start)}" aria-label="Godzina rozpoczęcia">
        <label class="past-dur"><input class="input" type="number" inputmode="numeric" min="1" max="600" data-bind="past-dur" value="${A.durationMin || 60}" aria-label="Czas trwania w minutach"><span>min</span></label>
      </div>
      <div class="tiny">Zapisują się serie z wpisanymi powtórzeniami (nie trzeba ich odhaczać). Serię usuniesz, dotykając jej numeru.</div>
    </div>` : ''}
    ${cards || `<div class="card empty"><div class="big">🏋️</div>Dodaj pierwsze ćwiczenie, żeby zacząć zapisywać serie.</div>`}
    <button class="btn block" data-action="pick-exercise">${ICON.plus} Dodaj ćwiczenie</button>
    <button class="btn primary big block" data-action="finish">${A.editId ? 'Zapisz zmiany' : A.past ? 'Zapisz trening' : 'Zakończ trening'}</button>
    <div class="row"><button class="btn ghost sm grow" data-action="save-template-active">Zapisz jako szablon</button>
    <button class="btn ghost sm danger grow" data-action="cancel-workout">${A.editId ? 'Odrzuć zmiany' : 'Anuluj trening'}</button></div>
  </div>`;
}

function finishWorkout() {
  const A = S.active;
  const exercises = A.exercises
    .map(ex => ({ exId: ex.exId, sets: ex.sets.filter(s => (s.done || A.past) && num(s.reps) > 0).map(s => ({ kg: num(s.kg) || 0, reps: num(s.reps) })) }))
    .filter(ex => ex.sets.length);
  if (A.past) return finishPast(A, exercises);
  if (!exercises.length) {
    if (!confirm('Nie odhaczono żadnej serii. Zakończyć trening bez zapisywania?')) return;
    S.active = null; stopRest(); save(); render();
    return;
  }
  const w = { id: A.id, name: A.name.trim() || 'Trening', start: A.start, end: Date.now(), exercises };
  doneSheet(w, prsFor(exercises));
}

/** Rekordy z tych ćwiczeń w porównaniu z wcześniejszą historią. */
function prsFor(exercises) {
  // rekordy (w porównaniu z wcześniejszą historią)
  const prs = [];
  exercises.forEach(ex => {
    const before = records(ex.exId);
    if (!before) return;
    const e = exById(ex.exId);
    const orm = Math.max(...ex.sets.map(s => e1rm(s.kg, s.reps)));
    const max = Math.max(...ex.sets.map(s => s.kg));
    const reps = Math.max(...ex.sets.map(s => s.reps));
    if (e.type === 'w' || !e.type) {
      if (max > before.max) prs.push(`${e.name}: maks. ciężar ${fmt(max)} kg`);
      else if (orm > before.orm + 0.05) prs.push(`${e.name}: szac. 1RM ${fmt(orm)} kg`);
    } else if (reps > before.reps && !(max > 0)) prs.push(`${e.name}: ${reps} ${e.type === 't' ? 's' : 'powt.'}`);
    else if (max > before.max) prs.push(`${e.name}: +${fmt(max)} kg`);
  });
  return prs;
}

function finishPast(A, exercises) {
  if (!Number.isFinite(A.start)) return toast('Podaj poprawną datę treningu');
  if (A.start > Date.now()) return toast('Data treningu nie może być w przyszłości');
  if (!exercises.length) return toast('Wpisz powtórzenia w co najmniej jednej serii');
  const end = Math.max(A.start + 60000, Math.min(Date.now(), A.start + (A.durationMin || 60) * 60000));
  const w = { id: A.editId || A.id, name: A.name.trim() || 'Trening', start: A.start, end, exercises };
  if (A.editId) S.workouts = S.workouts.filter(x => x.id !== A.editId);
  // rekordy tylko wtedy, gdy to najnowszy trening z tymi ćwiczeniami (porównanie z wcześniejszą historią)
  const later = S.workouts.some(x => x.start > w.start);
  doneSheet(w, later ? [] : prsFor(exercises), A.editId ? 'Zmiany zapisane ✔' : `Dodano trening z ${fmtDate(w.start, { day: 'numeric', month: 'long' })} ✔`);
}

function doneSheet(w, prs, title = 'Trening zapisany! 🎉') {
  const exercises = w.exercises;
  S.workouts.push(w);
  S.active = null;
  stopRest();
  save();
  flushSave();
  askPersistentStorage();
  go('start');
  const q = randomQuote();
  openSheet(`${sheetHead(title)}
    <div class="stack">
      <div class="kv">
        <div><div class="v">${fmtDur(w.end - w.start)}</div><div class="l">czas</div></div>
        <div><div class="v">${fmt(workoutVolume(w) / 1000, 2)} t</div><div class="l">objętość</div></div>
        <div><div class="v">${exercises.length}</div><div class="l">${plural(exercises.length, 'ćwiczenie', 'ćwiczenia', 'ćwiczeń')}</div></div>
        <div><div class="v">${workoutSets(w)}</div><div class="l">${plural(workoutSets(w), 'seria', 'serie', 'serii')}</div></div>
      </div>
      ${prs.length ? `<div class="card"><h3 style="margin-bottom:8px">🏆 Nowe rekordy</h3><div class="pr-list">${prs.map(p => `<div><span class="badge pr">PR</span><span class="small">${esc(p)}</span></div>`).join('')}</div></div>` : ''}
      <div class="card quote">${quoteHTML(q)}</div>
      <button class="btn block" data-action="save-template-from" data-id="${w.id}">Zapisz jako szablon</button>
      <button class="btn primary block" data-action="close-sheet">Super!</button>
    </div>`);
}

function saveTemplate(name, exIds) {
  if (!exIds.length) return toast('Brak ćwiczeń do zapisania');
  const n = prompt('Nazwa szablonu:', name);
  if (!n) return;
  S.templates.unshift({ id: 'tpl_' + uid(), name: n.trim(), exercises: [...new Set(exIds)] });
  save();
  toast('Szablon zapisany ✔');
}

/* ---------- timer przerwy ---------- */
function startRest(sec = S.settings.restSec) {
  if (!S.active || S.active.past || !sec) return;
  S.active.restEnd = Date.now() + sec * 1000;
  S.active.restTotal = sec;
  save();
  tick();
}
function stopRest() {
  if (S.active) { S.active.restEnd = null; save(); }
  $('#rest').classList.add('hide');
}
let audioCtx;
function beep() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.22].forEach(t => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(audioCtx.destination);
      g.gain.setValueAtTime(0.0001, audioCtx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.3, audioCtx.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + t + 0.18);
      o.start(audioCtx.currentTime + t); o.stop(audioCtx.currentTime + t + 0.2);
    });
  } catch { /* brak audio */ }
  navigator.vibrate?.([200, 100, 200]);
}

function tick() {
  const A = S.active;
  const live = A && !A.past;
  document.querySelectorAll('[data-elapsed]').forEach(el => { el.textContent = live ? clock(Date.now() - A.start) : ''; });
  $('#topTimer').textContent = A && tab !== 'workout' ? (live ? clock(Date.now() - A.start) : '📅') : '';
  const rest = $('#rest');
  if (A?.restEnd) {
    const left = A.restEnd - Date.now();
    if (left <= 0) {
      A.restEnd = null; save();
      rest.classList.add('hide');
      beep();
      if (document.hidden) notify('Koniec przerwy ⏱️', 'Czas na kolejną serię!', 'carbon-rest');
      else toast('Koniec przerwy – następna seria! 💪');
    } else {
      rest.classList.remove('hide');
      $('#restTime').textContent = clock(left + 999);
      $('#restBar').style.width = `${(left / (A.restTotal * 1000)) * 100}%`;
    }
  } else rest.classList.add('hide');
}
setInterval(tick, 250);

/* ---------- wyszukiwarka ćwiczeń (nazwa, partia mięśniowa, sprzęt) ---------- */
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l');
const tokens = q => norm(q).split(/[\s,]+/).filter(Boolean);
const muscleText = m => norm(MUSCLES[m] + ' ' + (MUSCLE_ALIASES[m] || ''));

/** Partie mięśniowe pasujące do wpisanego tekstu (np. „bic” → biceps). */
function musclesForQuery(q) {
  const t = tokens(q);
  if (!t.length || t.join('').length < 3) return [];
  return Object.keys(MUSCLES).filter(m => t.every(x => muscleText(m).includes(x)));
}

/** Filtruje i sortuje ćwiczenia: trafienia w nazwie > mięśnie główne > pomocnicze > sprzęt/kategoria. */
function searchExercises({ q = '', cat = 'Wszystkie', muscle = null } = {}) {
  const t = tokens(q);
  return allExercises()
    .filter(e => cat === 'Wszystkie' || e.cat === cat || (cat === 'Własne' && e.custom))
    .filter(e => !muscle || e.p.includes(muscle) || e.s.includes(muscle))
    .map(e => {
      const name = norm(e.name), words = name.split(/\s+/);
      const pTxt = e.p.map(muscleText).join(' '), sTxt = e.s.map(muscleText).join(' ');
      const other = norm(`${e.eq} ${e.cat}`);
      let score = 0;
      for (const x of t) {
        if (words.some(w => w.startsWith(x))) score += 5;
        else if (name.includes(x)) score += 4;
        else if (pTxt.includes(x)) score += 3;
        else if (sTxt.includes(x)) score += 1;
        else if (other.includes(x)) score += 1;
        else return null;
        if (other.includes(x)) score += 1; // premia za zgodną kategorię/sprzęt
      }
      if (muscle && e.p.includes(muscle)) score += 2;
      return { e, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || a.e.name.localeCompare(b.e.name, 'pl'))
    .map(r => r.e);
}

/** Podświetla w nazwie fragmenty pasujące do zapytania (bez względu na polskie znaki). */
function highlight(text, q) {
  const t = tokens(q);
  if (!t.length) return esc(text);
  const n = norm(text);
  const marks = new Array(text.length).fill(false);
  t.forEach(x => { let i = n.indexOf(x); while (i !== -1) { for (let k = i; k < i + x.length; k++) marks[k] = true; i = n.indexOf(x, i + 1); } });
  let out = '', open = false;
  [...text].forEach((ch, i) => {
    if (marks[i] && !open) { out += '<mark>'; open = true; }
    if (!marks[i] && open) { out += '</mark>'; open = false; }
    out += esc(ch);
  });
  return out + (open ? '</mark>' : '');
}

/** Wiersz ćwiczenia na liście wyników. */
function exerciseRow(e, q, attrs, trail) {
  const sec = e.s.length ? ` <span class="sec">+ ${e.s.map(m => highlight(MUSCLES[m], q)).join(', ')}</span>` : '';
  return `<button class="item" ${attrs}>
    <div class="mini-map">${bodyMap(e.p, e.s)}</div>
    <div class="grow"><div class="t">${highlight(e.name, q)}${e.custom ? ' <span class="badge">własne</span>' : ''}</div>
    <div class="small muted">${e.p.map(m => highlight(MUSCLES[m], q)).join(', ')}${sec}</div>
    <div class="tiny">${esc(e.eq)}</div></div>
    <span class="chev">${trail}</span></button>`;
}

const muscleChips = (active, attr) => Object.entries(MUSCLES)
  .map(([k, v]) => `<button class="chip${k === active ? ' on' : ''}" ${attr}="${k}">${v}</button>`).join('');

/* ---------- wybór ćwiczenia do treningu ---------- */
function pickExercise(onPick) {
  let cat = 'Wszystkie', q = '', muscle = null;
  const list = () => {
    const items = searchExercises({ q, cat, muscle });
    const create = `<button class="create-row" data-create>${ICON.plus} ${q.trim() ? `Utwórz własne ćwiczenie „${esc(q.trim())}”` : 'Utwórz własne ćwiczenie'}</button>`;
    return (items.map(e => exerciseRow(e, q, `data-pick="${e.id}"`, ICON.plus)).join('')
      || `<div class="empty"><div class="big">🔍</div>Nie znaleziono${q ? ` „${esc(q)}”` : ''}.</div>`) + create;
  };
  const refresh = () => {
    $('[data-list]', sheet).innerHTML = list();
    sheet.querySelectorAll('[data-cat]').forEach(b => b.classList.toggle('on', b.dataset.cat === cat));
    sheet.querySelectorAll('[data-mus]').forEach(b => b.classList.toggle('on', b.dataset.mus === muscle));
  };
  const sheet = openSheet(`${sheetHead('Wybierz ćwiczenie')}
    <div class="stack">
      <input class="input" type="search" placeholder="Nazwa lub mięsień, np. biceps, pośladki…" data-q autocomplete="off">
      <div class="chips">${['Wszystkie', ...CATEGORIES, 'Własne'].map(c => `<button class="chip${c === cat ? ' on' : ''}" data-cat="${c}">${c}</button>`).join('')}</div>
      <div class="chips">${muscleChips(muscle, 'data-mus')}</div>
      <div class="card flat"><div class="list" data-list>${list()}</div></div>
    </div>`);
  sheet.addEventListener('input', e => { if (e.target.matches('[data-q]')) { q = e.target.value; refresh(); } });
  sheet.addEventListener('click', e => {
    const c = e.target.closest('[data-cat]');
    if (c) { cat = c.dataset.cat; refresh(); }
    const m = e.target.closest('[data-mus]');
    if (m) { muscle = muscle === m.dataset.mus ? null : m.dataset.mus; refresh(); }
    const p = e.target.closest('[data-pick]');
    if (p) { closeSheet(); onPick(p.dataset.pick); }
    if (e.target.closest('[data-create]')) customExerciseForm({ name: q.trim(), muscle, onSaved: onPick });
  });
}

/* =========================================================================
   POSTĘP
   ========================================================================= */
function viewProgress() {
  const doneIds = [...new Set(sorted().flatMap(w => w.exercises.map(e => e.exId)))];
  const freq = id => S.workouts.filter(w => w.exercises.some(e => e.exId === id)).length;
  doneIds.sort((a, b) => freq(b) - freq(a));
  if (!ui.progEx || !doneIds.includes(ui.progEx)) ui.progEx = doneIds[0] || null;
  const ex = ui.progEx ? exById(ui.progEx) : null;
  const metrics = ex && ex.type && ex.type !== 'w'
    ? [['reps', ex.type === 't' ? 'Czas' : 'Powtórzenia'], ['max', 'Obciążenie'], ['vol', 'Objętość']]
    : [['orm', 'Szac. 1RM'], ['max', 'Maks. ciężar'], ['vol', 'Objętość']];
  if (!ui.progMetric || !metrics.some(m => m[0] === ui.progMetric)) ui.progMetric = metrics[0][0];
  const rec = ex ? records(ex.id) : null;
  const hist = ex ? exerciseHistory(ex.id) : [];
  const totalVol = S.workouts.reduce((a, w) => a + workoutVolume(w), 0);
  const bodyList = [...S.body].sort((a, b) => b.date - a.date);
  const lastW = bodyList[0];
  const firstW = bodyList.at(-1);
  const diff = lastW && firstW && lastW !== firstW ? lastW.weight - firstW.weight : null;

  return `<div class="view">
    <div class="stats">
      <div class="stat"><div class="v">${S.workouts.length}</div><div class="l">treningów</div></div>
      <div class="stat"><div class="v">${weekCount()}<span class="muted" style="font-size:15px">/${S.settings.weeklyGoal}</span></div><div class="l">w tym tygodniu</div></div>
      <div class="stat"><div class="v">${weekStreak()}</div><div class="l">${plural(weekStreak(), 'tydzień', 'tygodnie', 'tygodni')} z rzędu</div></div>
      <div class="stat"><div class="v">${fmt(totalVol / 1000, 1)} t</div><div class="l">podniesione łącznie</div></div>
    </div>

    <div class="card">
      <div class="card-h"><h3>Treningi w tygodniu</h3><span class="tiny">ostatnie 12 tygodni</span></div>
      ${S.workouts.length ? '<canvas class="chart" id="chWeeks"></canvas>' : '<div class="chart-empty">Tu pojawi się wykres po pierwszym treningu</div>'}
    </div>

    <div class="card">
      <div class="card-h"><h3>Progres w ćwiczeniu</h3></div>
      ${ex ? `
        <div class="stack">
          <select class="input" data-bind="prog-ex">${doneIds.map(id => `<option value="${id}"${id === ex.id ? ' selected' : ''}>${esc(exById(id).name)}</option>`).join('')}</select>
          <div class="seg">${metrics.map(([k, l]) => `<button class="${k === ui.progMetric ? 'on' : ''}" data-action="prog-metric" data-m="${k}">${l}</button>`).join('')}</div>
          <canvas class="chart" id="chEx" aria-label="Wykres postępu"></canvas>
          ${rec ? `<div class="kv">
            ${ex.type === 'w' || !ex.type ? `<div><div class="v">${fmt(rec.orm)} kg</div><div class="l">najlepszy szac. 1RM</div></div>
            <div><div class="v">${fmt(rec.max)} kg</div><div class="l">maks. ciężar</div></div>
            <div><div class="v">${fmt(rec.bestSet.kg)}×${rec.bestSet.reps}</div><div class="l">najlepsza seria</div></div>`
            : `<div><div class="v">${rec.reps}${ex.type === 't' ? ' s' : ''}</div><div class="l">rekord ${ex.type === 't' ? 'czasu' : 'powtórzeń'}</div></div>
            <div><div class="v">${fmt(rec.max)} kg</div><div class="l">maks. obciążenie</div></div>
            <div><div class="v">${fmt(rec.vol, 0)}</div><div class="l">najw. objętość</div></div>`}
            <div><div class="v">${rec.count}</div><div class="l">${plural(rec.count, 'trening', 'treningi', 'treningów')}</div></div>
          </div>` : ''}
          <table class="t"><tr><th>Data</th><th>Serie</th></tr>
            ${hist.slice(-6).reverse().map(h => `<tr><td>${fmtDate(h.date, { day: 'numeric', month: 'short' })}</td><td class="small">${h.sets.map(s => ex.type === 't' ? `${s.reps}s` : s.kg ? `${fmt(s.kg)}×${s.reps}` : s.reps).join(', ')}</td></tr>`).join('')}
          </table>
        </div>` : '<div class="chart-empty">Zakończ pierwszy trening, a zobaczysz tu swój progres</div>'}
    </div>

    <div class="card">
      <div class="card-h"><h3>Masa ciała</h3>${diff !== null ? `<span class="badge" style="color:${diff <= 0 ? 'var(--good)' : 'var(--accent-2)'}">${diff > 0 ? '+' : ''}${fmt(diff)} kg od ${fmtDate(firstW.date, { day: 'numeric', month: 'short' })}</span>` : ''}</div>
      <form class="row" data-form="body" onsubmit="return false">
        <input class="input grow" name="weight" inputmode="decimal" placeholder="Waga (kg)" aria-label="Waga w kg">
        <input class="input grow" name="waist" inputmode="decimal" placeholder="Pas (cm)" aria-label="Obwód pasa w cm">
        <button class="btn primary" data-action="body-add">Dodaj</button>
      </form>
      <div style="margin-top:12px">${S.body.length ? '<canvas class="chart" id="chBody"></canvas>' : '<div class="chart-empty">Dodaj pierwszy pomiar wagi</div>'}</div>
      ${bodyList.length ? `<table class="t" style="margin-top:8px"><tr><th>Data</th><th>Waga</th><th>Pas</th><th></th></tr>
        ${bodyList.slice(0, 5).map(b => `<tr><td>${fmtDate(b.date, { day: 'numeric', month: 'short', year: '2-digit' })}</td><td><b>${fmt(b.weight)} kg</b></td><td>${b.waist ? fmt(b.waist) + ' cm' : '—'}</td>
        <td style="text-align:right"><button class="btn icon ghost" style="min-height:30px;width:30px" data-action="body-del" data-id="${b.id}" aria-label="Usuń pomiar">${ICON.x}</button></td></tr>`).join('')}</table>` : ''}
    </div>

    <div class="card flat">
      <div class="card-h" style="padding:16px 16px 0"><h3>Historia treningów</h3></div>
      <div class="list">${sorted().reverse().map(w => `
        <button class="item" data-action="workout-detail" data-id="${w.id}">
          <div class="grow"><div class="t">${w.sport ? sportIcon(w.sport) + ' ' : ''}${esc(w.name)}</div>
          <div class="small muted">${fmtDate(w.start, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} · ${w.sport ? `${fmtDur(w.end - w.start)}${w.name !== sportLabel(w.sport) ? ' · ' + esc(sportLabel(w.sport)) : ''}` : `${fmtDur(w.end - w.start)} · ${fmt(workoutVolume(w) / 1000, 2)} t`}</div></div>
          <span class="chev">${ICON.chev}</span></button>`).join('') || '<div class="empty">Brak zapisanych treningów</div>'}</div>
    </div>
  </div>`;
}

after.progress = () => {
  const cw = $('#chWeeks');
  if (cw) {
    const ws0 = weekStart(new Date()).getTime();
    const bars = Array.from({ length: 12 }, (_, k) => {
      const s = weekStart(ws0 - (11 - k) * 7 * DAY + 3 * DAY).getTime();
      const ws = S.workouts.filter(w => w.start >= s && w.start < s + 7 * DAY);
      const d = new Date(s);
      return {
        label: `${d.getDate()}.${d.getMonth() + 1}`, value: ws.length,
        tip: [`${ws.length} ${plural(ws.length, 'trening', 'treningi', 'treningów')}`, `tydz. od ${fmtDate(s, { day: 'numeric', month: 'short' })}`],
      };
    });
    barChart(cw, bars);
  }
  const ce = $('#chEx');
  if (ce && ui.progEx) {
    const ex = exById(ui.progEx);
    const m = ui.progMetric;
    const unit = m === 'vol' ? 'kg' : m === 'reps' ? (ex.type === 't' ? 's' : 'powt.') : 'kg';
    const pts = exerciseHistory(ui.progEx).map(h => ({ x: h.date, y: h[m] }));
    lineChart(ce, pts, { unit });
  }
  const cb = $('#chBody');
  if (cb) lineChart(cb, S.body.map(b => ({ x: b.date, y: b.weight })), { unit: 'kg', height: 180 });
};

function workoutDetail(id) {
  const w = S.workouts.find(x => x.id === id);
  if (!w) return;
  if (w.sport) return sportWorkoutDetail(w);
  openSheet(`${sheetHead(esc(w.name))}
    <div class="stack">
      <div class="small muted">${fmtDate(w.start, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, ${new Date(w.start).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })}</div>
      <div class="kv"><div><div class="v">${fmtDur(w.end - w.start)}</div><div class="l">czas</div></div><div><div class="v">${fmt(workoutVolume(w) / 1000, 2)} t</div><div class="l">objętość</div></div></div>
      ${w.exercises.map(ex => {
        const e = exById(ex.exId);
        return `<div class="card"><div class="row" style="margin-bottom:6px"><b class="grow">${esc(e.name)}</b></div>
          <div class="small muted">${ex.sets.map((s, i) => `${i + 1}. ${e.type === 't' ? s.reps + ' s' : (s.kg ? fmt(s.kg) + ' kg × ' : '') + (e.type === 't' ? '' : s.reps + ' powt.')}`).join('<br>')}</div></div>`;
      }).join('')}
      <button class="btn primary block" data-action="repeat-workout" data-id="${w.id}">Powtórz ten trening</button>
      <button class="btn block" data-action="workout-edit" data-id="${w.id}">✏️ Edytuj (serie, datę, czas)</button>
      <button class="btn block" data-action="save-template-from" data-id="${w.id}">Zapisz jako szablon</button>
      <button class="btn ghost danger block" data-action="workout-delete" data-id="${w.id}">Usuń trening</button>
    </div>`);
}

/* =========================================================================
   BIBLIOTEKA ĆWICZEŃ
   ========================================================================= */
const libraryItems = () => searchExercises({ q: ui.libQuery, cat: ui.libCat, muscle: ui.libMuscle });
const countLabel = n => `${n} ${plural(n, 'ćwiczenie', 'ćwiczenia', 'ćwiczeń')}`;

function libraryListHTML() {
  const items = libraryItems();
  const q = ui.libQuery;
  const sugg = musclesForQuery(q).filter(m => m !== ui.libMuscle);
  const suggest = sugg.length ? `<div class="suggest" style="padding:12px 16px 4px">Partie:${sugg.map(m =>
    `<button class="chip" data-action="lib-muscle" data-m="${m}" data-clear="1">${MUSCLES[m]} →</button>`).join('')}</div>` : '';
  if (!items.length) {
    const own = ui.libCat === 'Własne' && !q && !ui.libMuscle;
    return suggest + `<div class="empty"><div class="big">${own ? '✍️' : '🔍'}</div>
      ${own ? 'Nie masz jeszcze własnych ćwiczeń.' : `Nie znaleziono${q ? ` „${esc(q)}”` : ''}.`}
      <div style="margin-top:12px"><button class="btn sm primary" data-action="custom-new" data-name="${esc(q.trim())}">${ICON.plus} ${q.trim() ? `Utwórz „${esc(q.trim())}”` : 'Dodaj własne ćwiczenie'}</button></div></div>`;
  }
  return suggest + items.map(e => exerciseRow(e, q, `data-action="ex-info" data-id="${e.id}"`, ICON.chev)).join('');
}
function refreshLibraryList() {
  $('#libMap').hidden = !!ui.libQuery.trim();
  if ($('#libHint')) $('#libHint').hidden = !!ui.libQuery.trim();
  $('#libList').innerHTML = libraryListHTML();
  $('#libCount').textContent = countLabel(libraryItems().length);
}
const libModeSeg = () => `<div class="seg lib-mode">
  <button class="${ui.libMode === 'ex' ? 'on' : ''}" data-action="lib-mode" data-v="ex">🏋️ Siłownia</button>
  <button class="${ui.libMode === 'sport' ? 'on' : ''}" data-action="lib-mode" data-v="sport">🏄 Sporty</button></div>`;

function viewLibrary() {
  if (ui.libMode === 'sport') return viewSports();
  return `<div class="view">
    ${libModeSeg()}
    <input class="input" type="search" placeholder="Szukaj po nazwie lub mięśniu, np. biceps, pośladki…" data-bind="lib-q" value="${esc(ui.libQuery)}" autocomplete="off" enterkeyhint="search">
    <div class="chips">${['Wszystkie', ...CATEGORIES, 'Własne'].map(c => `<button class="chip${c === ui.libCat ? ' on' : ''}" data-action="lib-cat" data-cat="${c}">${c}${c === 'Własne' && S.custom.length ? ` (${S.custom.length})` : ''}</button>`).join('')}</div>
    <div class="card">
      <div class="card-h"><h3>Partie mięśniowe</h3>${ui.libMuscle ? `<button class="chip on" data-action="lib-muscle" data-m="">${MUSCLES[ui.libMuscle]} ✕</button>` : `<span class="tiny" id="libHint"${ui.libQuery.trim() ? ' hidden' : ''}>Dotknij mięśnia na sylwetce</span>`}</div>
      <div id="libMap"${ui.libQuery.trim() ? ' hidden' : ''}>${bodyMap([], [], { interactive: true, selected: ui.libMuscle })}</div>
      <div class="chips" style="margin-top:10px">${muscleChips(ui.libMuscle, 'data-action="lib-muscle" data-m')}</div>
    </div>
    <div class="row"><h3 class="grow" id="libCount">${countLabel(libraryItems().length)}</h3><button class="btn sm primary" data-action="custom-new">${ICON.plus} Własne ćwiczenie</button></div>
    <div class="card flat"><div class="list" id="libList">${libraryListHTML()}</div></div>
  </div>`;
}

/* ---------- sporty: praca mięśni w różnych aktywnościach ---------- */
const SPORT_ICON = { ilca: '⛵', wingfoil: '🪁', bieganie: '🏃', plywanie: '🏊', wspinaczka: '🧗', kolarstwo: '🚴', wioslarstwo: '🚣', kajak: '🛶', narty: '⛷️' };
/** Krótka nazwa sesji sportowej, np. „ILCA 7 · Mocny wiatr” albo „Bieganie · Sprint”. */
function sportLabel(sp) {
  const A = SPORTS.find(a => a.id === sp.a);
  if (!A) return 'Sport';
  if (sp.a === 'ilca') return `${CLASSES[sp.c]?.name || 'ILCA'} · ${WINDS[sp.w]?.name || ''}`;
  const V = A.v[sp.v] || A.v[0];
  return A.v.length > 1 ? `${A.name} · ${V.short}` : A.name;
}
const sportIcon = sp => SPORT_ICON[sp?.a] || '🏅';
/** Opis treningu na listach: sport albo liczba ćwiczeń. */
const workoutMeta = w => w.sport ? `${w.name !== sportLabel(w.sport) ? esc(sportLabel(w.sport)) + ' · ' : ''}${fmtDur(w.end - w.start)}`
  : `${w.exercises.length} ${plural(w.exercises.length, 'ćwiczenie', 'ćwiczenia', 'ćwiczeń')} · ${fmtDur(w.end - w.start)} · ${fmt(workoutVolume(w) / 1000, 2)} t`;

function sportCurrent(st = ui.sp) {
  if (!SPORTS.some(a => a.id === st.a)) st = { a: 'bieganie', v: 0 };
  if (st.a === 'ilca') {
    const W = WINDS[st.w], C = CLASSES[st.c];
    return { title: `${C.name} · ${W.name}`, sub: `${W.kn} · żagiel ${C.sail} · ${C.kg}`, desc: W.desc, note: C.note, m: ilcaLevels(st.c, st.w), gym: W.gym };
  }
  const V = SPORTS.find(a => a.id === st.a).v[st.v] || SPORTS.find(a => a.id === st.a).v[0];
  return { title: V.name, sub: V.sub, desc: V.desc, m: V.m, gym: V.gym };
}

/* ---------- trening sportowy (zapis sesji) ---------- */
function sportFields(sp) {
  const A = SPORTS.find(a => a.id === sp.a);
  const opt = (arr, cur, lab) => arr.map((x, i) => `<option value="${i}"${i === cur ? ' selected' : ''}>${esc(lab(x))}</option>`).join('');
  if (sp.a === 'ilca') return `<div class="grid2">
    <label class="field"><span>Klasa</span><select class="input" name="c">${opt(CLASSES, sp.c, c => `${c.name} (${c.sail})`)}</select></label>
    <label class="field"><span>Wiatr</span><select class="input" name="w">${opt(WINDS, sp.w, w => `${w.btn} (${w.kn.replace(' węzłów', ' kn').replace('powyżej ', '> ')})`)}</select></label></div>`;
  return A.v.length > 1 ? `<label class="field"><span>Wariant</span><select class="input" name="v">${opt(A.v, sp.v, v => v.name)}</select></label>` : '';
}
function sportPreview(sp) {
  const cur = sportCurrent(sp);
  const top = MUSCLE_ORDER.filter(k => cur.m[k] === 3).map(k => MUSCLES[k]);
  return `<div class="row" style="align-items:center"><div style="width:92px;flex:none">${bodyMap([], [], { colors: Object.fromEntries(MUSCLE_ORDER.map(k => [k, SPORT_RAMP[cur.m[k] || 0]])) })}</div>
    <div class="small muted grow"><b style="color:var(--text)">${esc(cur.title)}</b><br>Najmocniej: ${esc(top.join(', ') || '—')}</div></div>`;
}

/** Formularz zapisu sesji sportowej (nowej albo edytowanej). */
function sportWorkoutForm({ sp = null, editId = null } = {}) {
  const w = editId ? S.workouts.find(x => x.id === editId) : null;
  const st = { a: 'bieganie', v: 0, c: 1, w: 2, ...(w?.sport || sp || {}) };
  const dur0 = w ? Math.max(1, Math.round((w.end - w.start) / 60000)) : 60;
  const start0 = w ? w.start : Date.now() - dur0 * 60000;
  openSheet(`${sheetHead(editId ? 'Edytuj trening sportowy' : 'Trening sportowy')}
    <form class="stack" data-sport-form>
      <label class="field"><span>Sport</span><select class="input" name="a">${SPORTS.map(a => `<option value="${a.id}"${a.id === st.a ? ' selected' : ''}>${SPORT_ICON[a.id] || ''} ${esc(a.name)}</option>`).join('')}</select></label>
      <div data-sport-fields>${sportFields(st)}</div>
      <div class="card" data-sport-preview style="padding:10px">${sportPreview(st)}</div>
      <div class="grid2">
        <label class="field"><span>Data</span><input class="input" type="date" name="date" required max="${dayKey()}" value="${dayKey(start0)}"></label>
        <label class="field"><span>Godzina startu</span><input class="input" type="time" name="time" required value="${hhmm(start0)}"></label>
      </div>
      <label class="field"><span>Czas trwania (min)</span><input class="input" type="number" inputmode="numeric" name="dur" min="1" max="900" value="${dur0}" required></label>
      <label class="field"><span>Nazwa (opcjonalnie)</span><input class="input" name="name" value="${esc(w && w.name !== sportLabel(w.sport) ? w.name : '')}" placeholder="np. Regaty, trening na Zatoce…" autocomplete="off"></label>
      <label class="field"><span>Notatka (opcjonalnie)</span><textarea class="input" name="note" placeholder="np. 3 wyścigi, fala 1 m, mocne szkwały">${esc(w?.note || '')}</textarea></label>
      <div class="tiny">Na mapie „Mięśnie w tym tygodniu” sport liczy się jako ekwiwalent serii: 20 minut pracy „najmocniej” ≈ 1 seria, „mocno” ≈ ½, „lekko” ≈ ¼.</div>
      <button class="btn primary block" type="submit">${editId ? 'Zapisz zmiany' : 'Zapisz trening'}</button>
    </form>`, sh => {
    const form = sh.querySelector('form'), f = form.elements;   // f.name – pole, a nie nazwa formularza
    const read = () => ({ a: f.a.value, v: +(f.v?.value || 0), c: +(f.c?.value ?? 1), w: +(f.w?.value ?? 2) });
    form.addEventListener('change', e => {
      if (e.target.name === 'a') { const cur = read(); sh.querySelector('[data-sport-fields]').innerHTML = sportFields({ ...st, ...cur, v: 0 }); }
      if (['a', 'v', 'c', 'w'].includes(e.target.name)) sh.querySelector('[data-sport-preview]').innerHTML = sportPreview(read());
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const start = parseLocal(f.date.value, f.time.value);
      if (!Number.isFinite(start)) return toast('Podaj poprawną datę');
      if (start > Date.now()) return toast('Start treningu nie może być w przyszłości');
      const dur = Math.min(900, Math.max(1, Math.round(num(f.dur.value) || 60)));
      const sport = read();
      if (sport.a !== 'ilca') { delete sport.c; delete sport.w; }
      const item = { id: editId || uid(), name: f.name.value.trim() || sportLabel(sport), start, end: start + dur * 60000, exercises: [], sport, note: f.note.value.trim() };
      if (editId) S.workouts = S.workouts.filter(x => x.id !== editId);
      S.workouts.push(item);
      save(); flushSave(); askPersistentStorage();
      closeSheet(true);
      go('start');
      toast(editId ? 'Zmiany zapisane ✔' : `${sportIcon(sport)} Trening zapisany ✔`);
    });
  });
}

function sportWorkoutDetail(w) {
  const cur = sportCurrent(w.sport);
  const colors = Object.fromEntries(MUSCLE_ORDER.map(k => [k, SPORT_RAMP[cur.m[k] || 0]]));
  const groups = [3, 2, 1].map(l => {
    const ms = MUSCLE_ORDER.filter(k => (cur.m[k] || 0) === l);
    return ms.length ? `<div class="small"><span class="tiny">${spSq(l)}${SPORT_LV[l]}:</span> ${ms.map(k => esc(MUSCLES[k])).join(', ')}</div>` : '';
  }).join('');
  openSheet(`${sheetHead(`${sportIcon(w.sport)} ${esc(w.name)}`)}
    <div class="stack">
      <div class="small muted">${fmtDate(w.start, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, ${hhmm(w.start)}</div>
      <div class="kv"><div><div class="v">${fmtDur(w.end - w.start)}</div><div class="l">czas</div></div><div><div class="v" style="font-size:15px">${esc(sportLabel(w.sport))}</div><div class="l">sport</div></div></div>
      ${w.note ? `<div class="card small">${esc(w.note)}</div>` : ''}
      <div class="card">${bodyMap([], [], { colors })}<div class="lvl-legend">${[3, 2, 1, 0].map(l => `<span>${spSq(l)}${SPORT_LV[l]}</span>`).join('')}</div></div>
      ${groups}
      <button class="btn primary block" data-action="sport-repeat" data-id="${w.id}">Zapisz podobny trening</button>
      <button class="btn block" data-action="workout-edit" data-id="${w.id}">✏️ Edytuj</button>
      <button class="btn ghost danger block" data-action="workout-delete" data-id="${w.id}">Usuń trening</button>
    </div>`);
}
const spSq = l => `<i class="sp-q" style="background:${SPORT_RAMP[l]}"></i>`;

function viewSports() {
  const st = ui.sp, cur = sportCurrent();
  const btn = (act, i, on, t, s) => `<button class="sp-b${on ? ' on' : ''}" data-action="${act}" data-i="${i}">${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</button>`;
  let ctl = '';
  if (st.a === 'ilca') {
    ctl = `<div><div class="tiny" style="margin-bottom:6px">Klasa</div><div class="sp-seg">${CLASSES.map((c, i) => btn('sp-c', i, i === st.c, c.name, c.sail)).join('')}</div></div>
      <div><div class="tiny" style="margin-bottom:6px">Siła wiatru</div><div class="sp-seg">${WINDS.map((w, i) => btn('sp-w', i, i === st.w, w.btn, w.kn.replace(' węzłów', ' kn').replace('powyżej ', '> '))).join('')}</div></div>`;
  } else {
    const vs = SPORTS.find(a => a.id === st.a).v;
    if (vs.length > 1) ctl = `<div class="sp-seg">${vs.map((v, i) => btn('sp-v', i, i === st.v, v.short)).join('')}</div>`;
  }
  const colors = Object.fromEntries(MUSCLE_ORDER.map(k => [k, SPORT_RAMP[cur.m[k] || 0]]));
  const groups = [3, 2, 1].map(l => {
    const ms = MUSCLE_ORDER.filter(k => (cur.m[k] || 0) === l);
    return ms.length ? `<div><div class="tiny" style="margin-bottom:6px">${spSq(l)}${SPORT_LV[l]}</div><div class="chips wrap">${ms.map(k => `<button class="chip${k === st.sel ? ' on' : ''}" data-action="sp-m" data-m="${k}">${esc(MUSCLES[k])}</button>`).join('')}</div></div>` : '';
  }).join('');
  return `<div class="view">
    ${libModeSeg()}
    <div class="chips">${SPORTS.map(a => `<button class="chip${a.id === st.a ? ' on' : ''}" data-action="sp-a" data-a="${a.id}">${esc(a.name)}</button>`).join('')}</div>
    ${ctl ? `<div class="stack">${ctl}</div>` : ''}
    <div class="card">
      <div data-sportmap>${bodyMap([], [], { colors })}</div>
      <div class="lvl-legend">${[3, 2, 1, 0].map(l => `<span>${spSq(l)}${SPORT_LV[l]}</span>`).join('')}</div>
      <div class="sp-pick small">${st.sel ? `<b>${esc(MUSCLES[st.sel])}</b>: ${SPORT_LV[cur.m[st.sel] || 0].toLowerCase()}` : '<span class="muted">Dotknij mięśnia na sylwetce, żeby zobaczyć jego poziom.</span>'}</div>
    </div>
    <div class="card stack">
      <div><h2 style="margin:0">${esc(cur.title)}</h2><div class="small muted" style="margin-top:4px">${esc(cur.sub)}</div></div>
      <div>${esc(cur.desc)}</div>
      ${cur.note ? `<div class="small muted">${esc(cur.note)}</div>` : ''}
      ${groups}
      <div class="small" style="border-top:1px solid var(--line);padding-top:12px"><b>Na siłowni:</b> <span class="muted">${esc(cur.gym)}</span></div>
      <button class="btn primary block" data-action="sport-log">${ICON.plus} Zapisz jako trening</button>
    </div>
    ${sportTable()}
    ${sportEvidence()}
    <div class="tiny" style="padding:0 4px"><b>Jak czytać poziomy:</b> „najmocniej” – główny napęd ruchu, męczy się pierwszy; „mocno” – wyraźnie pomaga; „lekko” – stabilizuje lub pracuje okazjonalnie; szary – praktycznie nie pracuje. To przybliżone oszacowanie, nie pomiar. Kilku ważnych mięśni nie ma na modelu (np. piszczelowy przedni, zginacze biodra, stożek rotatorów) – są opisane w tekście.</div>
  </div>`;
}

after.library = () => {
  const on = document.querySelector('.view [data-action="sp-a"].on');
  if (on) { const row = on.parentElement; row.scrollLeft = on.offsetLeft - row.offsetLeft - (row.clientWidth - on.offsetWidth) / 2; }
};

function sportTable() {
  const st = ui.sp;
  let cols, curI, title, top = '';
  const sep = i => st.a === 'ilca' && i % 4 === 0 && i ? ' class="sp-sep"' : '';
  if (st.a === 'ilca') {
    cols = CLASSES.flatMap((c, ci) => WINDS.map((w, wi) => ({ h: w.short, m: ilcaLevels(ci, wi) })));
    curI = st.c * 4 + st.w; title = 'Porównanie: ILCA 4, 6 i 7 przy czterech siłach wiatru';
    top = `<tr><th></th>${CLASSES.map((c, i) => `<th colspan="4" class="sp-sep${i === st.c ? ' cur' : ''}">${c.name}</th>`).join('')}</tr>`;
  } else {
    const vs = SPORTS.find(a => a.id === st.a).v;
    if (vs.length < 2) return '';
    cols = vs.map(v => ({ h: esc(v.short), m: v.m })); curI = st.v; title = 'Porównanie wariantów';
  }
  return `<div class="card"><h3 style="margin-bottom:10px">${title}</h3><div class="sp-scroll"><table class="sp-t">
    <thead>${top}<tr><th>Mięsień</th>${cols.map((c, i) => `<th${i === curI ? ' style="color:var(--accent)"' : ''}${sep(i)}>${c.h}</th>`).join('')}</tr></thead>
    <tbody>${MUSCLE_ORDER.map(k => `<tr${k === st.sel ? ' class="cur"' : ''}><td>${esc(MUSCLES[k])}</td>${cols.map((c, i) => `<td${sep(i)} title="${SPORT_LV[c.m[k] || 0]}">${spSq(c.m[k] || 0)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div></div>`;
}

function sportEvidence() {
  const e = SPORT_EV[ui.sp.a];
  const CL = ['', 'niepewne', 'dość pewne', 'pewne'];
  return `<div class="card stack"><h3>Na czym to opieram</h3>
    ${e.t.map(([h, c, t]) => `<div class="small"><span class="sp-conf c${c}">${CL[c]}</span><b>${esc(h)}.</b> <span class="muted">${esc(t)}</span></div>`).join('')}
    ${e.src.length ? `<div class="tiny">Źródła:</div><ul class="sp-src">${e.src.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul>` : ''}</div>`;
}

function exerciseInfo(id) {
  const e = exById(id);
  const rec = records(id);
  const isW = !e.type || e.type === 'w';
  openSheet(`${sheetHead(esc(e.name))}
    <div class="stack">
      <div class="row wrap"><span class="badge">${esc(e.cat)}</span><span class="badge">${esc(e.eq)}</span>${e.custom ? '<span class="badge">własne</span>' : ''}</div>
      <div class="card">${bodyMap(e.p, e.s)}
        <div class="legend" style="margin-top:8px"><span><i style="background:var(--accent)"></i>główne</span><span><i style="background:var(--accent-2)"></i>pomocnicze</span></div></div>
      <div class="row wrap">${e.p.map(m => `<span class="badge p">${MUSCLES[m]}</span>`).join('')}${e.s.map(m => `<span class="badge s">${MUSCLES[m]}</span>`).join('')}</div>
      ${e.tips?.length ? `<div class="card"><h3 style="margin-bottom:6px">${e.custom ? 'Opis i wskazówki' : 'Technika'}</h3><ul style="margin:0;padding-left:18px" class="small">${e.tips.map(t => `<li style="margin:4px 0">${esc(t)}</li>`).join('')}</ul></div>` : ''}
      ${rec ? `<div class="kv">
        ${isW ? `<div><div class="v">${fmt(rec.orm)} kg</div><div class="l">najlepszy szac. 1RM</div></div><div><div class="v">${fmt(rec.max)} kg</div><div class="l">maks. ciężar</div></div>`
          : `<div><div class="v">${rec.reps}${e.type === 't' ? ' s' : ''}</div><div class="l">rekord</div></div><div><div class="v">${rec.count}</div><div class="l">treningów</div></div>`}
        </div>
        <button class="btn block" data-action="show-progress" data-id="${e.id}">📈 Zobacz progres</button>` : ''}
      ${S.active ? `<button class="btn primary block" data-action="add-to-active" data-id="${e.id}">${ICON.plus} Dodaj do treningu</button>`
        : `<button class="btn primary block" data-action="start-with" data-id="${e.id}">Rozpocznij trening z tym ćwiczeniem</button>`}
      ${e.custom
        ? `<div class="row"><button class="btn grow" data-action="custom-edit" data-id="${e.id}">✏️ Edytuj</button>
           <button class="btn ghost danger grow" data-action="custom-delete" data-id="${e.id}">Usuń</button></div>`
        : `<button class="btn ghost block" data-action="custom-copy" data-id="${e.id}">Utwórz własną wersję tego ćwiczenia</button>`}
    </div>`);
}

/**
 * Formularz własnego ćwiczenia: tworzenie, edycja lub kopia ćwiczenia z biblioteki.
 * opts: { edit: exercise, base: exercise, name, muscle, onSaved(id) }
 */
function customExerciseForm(opts = {}) {
  const src = opts.edit || opts.base || {};
  const p = new Set(src.p || (opts.muscle ? [opts.muscle] : [])), s = new Set(src.s || []);
  const name = opts.edit ? src.name : opts.base ? `${src.name} (moje)` : opts.name || '';
  const sel = (v, cur) => (v === cur ? ' selected' : '');
  const sheet = openSheet(`${sheetHead(opts.edit ? 'Edytuj ćwiczenie' : 'Własne ćwiczenie')}
    <form class="stack" onsubmit="return false">
      <label class="field">Nazwa<input class="input" name="name" required maxlength="80" placeholder="np. Wiosłowanie na maszynie" value="${esc(name)}"></label>
      <div class="grid2">
        <label class="field">Kategoria<select class="input" name="cat">${CATEGORIES.map(c => `<option${sel(c, src.cat)}>${c}</option>`).join('')}</select></label>
        <label class="field">Rodzaj<select class="input" name="type">
          <option value="w"${sel('w', src.type)}>Ciężar × powtórzenia</option>
          <option value="bw"${sel('bw', src.type)}>Masa ciała</option>
          <option value="t"${sel('t', src.type)}>Na czas</option></select></label>
      </div>
      <label class="field">Sprzęt<input class="input" name="eq" maxlength="40" placeholder="np. Maszyna, Hantle, Gumy" value="${esc(src.eq || '')}" list="eqList"></label>
      <datalist id="eqList">${[...new Set(allExercises().map(e => e.eq))].map(x => `<option value="${esc(x)}">`).join('')}</datalist>
      <div class="card">
        <div class="card-h"><h3>Pracujące mięśnie</h3><span class="tiny">dotknij: główny → pomocniczy → brak</span></div>
        <div data-preview>${bodyMap([...p], [...s], { pickable: true })}</div>
        <div class="legend" style="margin-top:8px"><span><i style="background:var(--accent)"></i>główne</span><span><i style="background:var(--accent-2)"></i>pomocnicze</span></div>
      </div>
      <div class="field">Mięśnie główne<div class="chips wrap">${Object.entries(MUSCLES).map(([k, v]) => `<button type="button" class="chip${p.has(k) ? ' on' : ''}" data-p="${k}">${v}</button>`).join('')}</div></div>
      <div class="field">Mięśnie pomocnicze<div class="chips wrap">${Object.entries(MUSCLES).map(([k, v]) => `<button type="button" class="chip${s.has(k) ? ' on' : ''}" data-s="${k}">${v}</button>`).join('')}</div></div>
      <label class="field">Opis i wskazówki (każda w nowej linii)<textarea class="input" name="tips" placeholder="np. Łokcie blisko tułowia&#10;Pauza 1 s na dole">${esc((src.tips || []).join('\n'))}</textarea></label>
      <button class="btn primary block" data-save>${opts.edit ? 'Zapisz zmiany' : 'Zapisz ćwiczenie'}</button>
    </form>`);
  const sync = () => {
    $('[data-preview]', sheet).innerHTML = bodyMap([...p], [...s], { pickable: true });
    sheet.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('on', p.has(b.dataset.p)));
    sheet.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('on', s.has(b.dataset.s)));
  };
  sheet.addEventListener('click', ev => {
    const onMap = ev.target.closest('.bodymap.pickable [data-muscle]');
    if (onMap) {
      const k = onMap.dataset.muscle;
      if (p.has(k)) { p.delete(k); s.add(k); } else if (s.has(k)) s.delete(k); else p.add(k);
      return sync();
    }
    const a = ev.target.closest('[data-p],[data-s]');
    if (a) {
      const [set, other, key] = a.dataset.p ? [p, s, a.dataset.p] : [s, p, a.dataset.s];
      set.has(key) ? set.delete(key) : (set.add(key), other.delete(key));
      return sync();
    }
    if (ev.target.closest('[data-save]')) {
      const f = Object.fromEntries(new FormData($('form', sheet)));
      const nm = f.name.trim();
      if (!nm) return toast('Podaj nazwę ćwiczenia');
      if (!p.size) return toast('Zaznacz przynajmniej jeden mięsień główny');
      const dup = allExercises().find(e => norm(e.name) === norm(nm) && e.id !== opts.edit?.id);
      if (dup) return toast('Ćwiczenie o tej nazwie już istnieje');
      const data = {
        name: nm, cat: f.cat, eq: f.eq.trim() || 'Inne', type: f.type, p: [...p], s: [...s],
        tips: f.tips.split('\n').map(x => x.trim()).filter(Boolean), custom: true,
      };
      let id;
      if (opts.edit) { id = opts.edit.id; Object.assign(S.custom.find(c => c.id === id), data); }
      else { id = 'c_' + uid(); S.custom.push({ id, ...data }); }
      save(); closeSheet();
      if (opts.onSaved) { opts.onSaved(id); toast(opts.edit ? 'Zapisano zmiany ✔' : 'Utworzono i dodano ✔'); return; }
      if (!opts.edit) { ui.libCat = 'Własne'; ui.libQuery = ''; ui.libMuscle = null; }
      render(); toast(opts.edit ? 'Zapisano zmiany ✔' : 'Dodano ćwiczenie ✔');
    }
  });
}

/* =========================================================================
   FORMA – poziom wytrenowania partii, sylwetki docelowe i rangi
   ========================================================================= */
const MUSCLE_ORDER = ['chest', 'shoulders', 'rear_delts', 'traps', 'lats', 'lower_back', 'biceps', 'triceps', 'forearms',
  'abs', 'obliques', 'glutes', 'quads', 'hamstrings', 'adductors', 'calves'];
const latestWeight = () => [...S.body].sort((a, b) => b.date - a.date)[0]?.weight || null;
const levelsNow = () => computeLevels({
  workouts: S.workouts, exercises: allExercises(), muscles: MUSCLES, bw: latestWeight(), sex: S.settings.profile.sex,
});
const currentGoal = () => GOALS.find(g => g.id === S.settings.goal) || GOALS.find(g => g.id === 'athletic');
const currentTargets = () => goalTargets(currentGoal().id, S.settings.customGoal);
const levelColors = levels => Object.fromEntries(Object.entries(levels).filter(([, l]) => l != null && l > 0).map(([m, l]) => [m, levelInfo(l).color]));

/** Wartość progowa w czytelnej formie (dla danego rodzaju normy). */
function targetText(r, L, bw) {
  const v = valueForLevel(r.th, L), k = r.std.k;
  return k === 'bw' ? `1RM ${fmt(Math.ceil((v * bw) / 2.5) * 2.5)} kg` : k === 'time' ? `${Math.ceil(v)} s` : `${Math.ceil(v)} powt.`;
}

/** Opis wyniku w ćwiczeniu i ile brakuje do kolejnego poziomu. */
function perfText(r, bw) {
  const k = r.std.k;
  const val = k === 'bw' ? `1RM ≈ ${fmt(r.value * bw)} kg (${fmt(r.value, 2)}× masy ciała)`
    : k === 'time' ? `${Math.round(r.value)} s` : `${Math.round(r.value)} powt.${r.std.load && r.kg > 0 ? ' (przeliczone z obciążenia)' : ''}`;
  const avg = k === 'bw' ? `${fmt(r.th[0] * bw, 0)} kg` : k === 'time' ? `${r.th[0]} s` : `${r.th[0]} powt.`;
  let next = '';
  if (r.level < 5) {
    const i = Math.floor(r.level);
    next = `Do poziomu „${LEVELS[i + 1].short}”: ${targetText(r, i + 1, bw)}`;
  }
  const times = k === 'bw' && r.value >= r.th[0] ? ` · ${fmt(r.value / r.th[0], 1)}× tyle co przeciętna osoba` : '';
  return { val, avg, next, times };
}

function compareText(level) {
  if (level < 1) return 'poniżej przeciętnej osoby';
  if (level < 2) return 'na poziomie przeciętnej osoby';
  if (level < 3) return 'powyżej przeciętnej osoby';
  return 'znacznie powyżej przeciętnej osoby';
}

function rankCard(RK) {
  const { idx, rank, next, stats } = RK;
  const ladder = RANKS.map((r, i) => `<div class="rung${i === idx ? ' on' : i < idx ? ' done' : ''}" title="${r.name}"><span>${r.emoji}</span></div>`).join('');
  let nextHTML = '<div class="small" style="color:var(--good)">Najwyższa ranga – jesteś legendą! 🏆</div>';
  if (next) {
    const checks = rankChecks(next, stats);
    const span = next.min - rank.min;
    const pct = Math.max(0, Math.min(100, ((stats.score - rank.min) / span) * 100));
    nextHTML = `<div class="row small"><span class="grow muted">Następna ranga: <b style="color:var(--text)">${next.emoji} ${next.name}</b></span><span class="muted num">${stats.score}/${next.min}</span></div>
      <div class="goal-bar" style="margin:8px 0 10px"><i style="width:${pct}%"></i></div>
      <div class="checks">${checks.map(c => `<div class="${c.ok ? 'ok' : ''}"><span>${c.ok ? '✓' : '○'}</span>${c.label}<span class="have">${c.have}</span></div>`).join('')}</div>`;
  }
  return `<div class="card rank-card">
    <div class="row"><div class="rank-emoji">${rank.emoji}</div>
      <div class="grow"><div class="tiny">Twoja ranga sylwetki</div><h2>${rank.name}</h2><div class="small muted">${rank.desc}</div></div>
      <div style="text-align:right"><div class="score-big" style="font-size:32px">${stats.score}</div><div class="tiny">/100 pkt</div></div></div>
    <button class="ladder" data-action="rank-info" aria-label="Wszystkie rangi" style="width:100%;background:none;border:0;padding:0">${ladder}</button>
    ${nextHTML}
  </div>`;
}

function viewBody() {
  const R = levelsNow();
  const bw = latestWeight();
  const G = currentGoal(), T = currentTargets();
  const RK = computeRank(R);
  const prog = Math.round(goalProgress(R, T) * 100);
  const mode = ui.formView || 'now';
  const colors = mode === 'goal' ? levelColors(T) : levelColors(Object.fromEntries(MUSCLE_ORDER.map(m => [m, R.muscles[m].level])));
  const known = MUSCLE_ORDER.filter(m => R.muscles[m].level !== null);
  const missing = MUSCLE_ORDER.filter(m => R.muscles[m].level === null);
  const ov = R.overall;
  const legend = LEVELS.map(l => `<span><i style="background:${l.color}"></i>${l.short}</span>`).join('') + (mode === 'now' ? '<span><i class="hatch"></i>Brak danych</span>' : '');
  const testBtn = id => S.active
    ? `<button class="btn sm" data-action="add-to-active" data-id="${id}">${ICON.plus} Dodaj do treningu</button>`
    : `<button class="btn sm" data-action="start-with" data-id="${id}">Zacznij z tym ćwiczeniem</button>`;
  const gap = m => (R.muscles[m].level === null ? T[m] : T[m] - R.muscles[m].level);
  const sortKey = ui.formSort || 'gap';
  const ordered = sortKey === 'gap'
    ? [...MUSCLE_ORDER].sort((a, b) => gap(b) - gap(a))
    : [...known.sort((a, b) => R.muscles[b].level - R.muscles[a].level), ...missing];
  const rows = ordered.map(m => {
    const r = R.muscles[m], tgt = levelScore(T[m]), tInfo = levelInfo(T[m]);
    const tick = `<b class="tgt" style="left:${tgt}%" title="cel"></b>`;
    if (r.level === null) {
      const t = exById(TEST_EXERCISE[m]);
      return `<div class="item" style="display:block">
        <div class="mrow"><span class="sw hatch"></span><div><b>${MUSCLES[m]}</b><div class="small muted">Brak danych · cel ${tgt} pkt</div></div><span class="mscore muted">–</span></div>
        <div class="mbar">${tick}</div>
        <div class="nodata-hint">Wykonaj np. <b>${esc(t.name)}</b> i zapisz trening, żeby ocenić tę partię.</div>
        <div style="margin-top:8px">${testBtn(t.id)}</div></div>`;
    }
    const info = levelInfo(r.level), sc = levelScore(r.level), diff = tgt - sc;
    return `<button class="item" style="display:block" data-action="muscle-detail" data-m="${m}">
      <div class="mrow"><span class="sw" style="background:${info.color}"></span>
        <div class="grow"><b>${MUSCLES[m]}</b> <span class="small muted">· ${info.short}</span>
          <div class="tiny">${diff <= 0 ? '<span style="color:var(--good)">✓ cel osiągnięty</span>' : `cel ${tgt} pkt (${tInfo.short}) · brakuje <b style="color:var(--accent-2)">${diff}</b>`}${r.basis === 'secondary' ? ' · szacunek z ćwiczeń pomocniczych' : ''}${r.stale ? ' · dane sprzed 90+ dni' : ''}</div></div>
        <span class="mscore">${sc}</span></div>
      <div class="mbar"><i style="width:${sc}%;background:${info.color}"></i>${tick}</div></button>`;
  }).join('');
  const gaps = MUSCLE_ORDER.filter(m => gap(m) > 0.05).sort((a, b) => gap(b) - gap(a)).slice(0, 3);

  return `<div class="view">
    ${rankCard(RK)}

    <div class="card">
      <div class="row"><div class="rank-emoji" style="font-size:30px">${G.emoji}</div>
        <div class="grow"><div class="tiny">Sylwetka docelowa</div><h3>${G.name}</h3></div>
        <button class="btn sm" data-action="goal-pick">Zmień</button></div>
      <div class="row small" style="margin-top:12px"><span class="grow muted">Realizacja celu</span><b class="num">${prog}%</b></div>
      <div class="goal-bar" style="margin-top:6px"><i style="width:${prog}%;background:var(--good)"></i></div>
      ${gaps.length ? `<div class="small muted" style="margin-top:10px">Największe braki: ${gaps.map(m => `<b style="color:var(--text)">${MUSCLES[m]}</b>`).join(', ')}.</div>`
        : '<div class="small" style="margin-top:10px;color:var(--good)">🎉 Wszystkie partie osiągnęły cel! Czas na ambitniejszą sylwetkę?</div>'}
      ${G.id === 'custom' ? '<button class="btn sm ghost" style="margin-top:8px" data-action="goal-edit">✏️ Edytuj własny cel</button>' : ''}
    </div>

    ${!bw ? `<div class="card nudge">
      <b>Podaj swoją wagę</b>
      <div class="small muted" style="margin:4px 0 10px">Siłę porównuje się względem masy ciała – bez wagi nie ocenię ćwiczeń z ciężarem${R.needsWeight ? ' (masz już takie w historii)' : ''}.</div>
      <form class="row" onsubmit="return false"><input class="input grow" name="weight" inputmode="decimal" placeholder="Waga (kg)" aria-label="Waga w kg">
      <button class="btn primary" data-action="body-add">Zapisz</button></form></div>` : ''}

    <div class="card">
      <div class="card-h"><h3>Mapa wytrenowania</h3>
        <div class="seg"><button class="${mode === 'now' ? 'on' : ''}" data-action="form-view" data-v="now">Teraz</button><button class="${mode === 'goal' ? 'on' : ''}" data-action="form-view" data-v="goal">Cel</button></div></div>
      ${bodyMap([], [], { colors })}
      <div class="lvl-legend">${legend}</div>
      <div class="tiny" style="text-align:center;margin-top:6px">${mode === 'goal' ? `Docelowe poziomy dla sylwetki „${G.name}”` : ov !== null ? `Ogólnie jesteś ${compareText(ov)} · dotknij partii, by zobaczyć szczegóły` : 'Dotknij partii, by zobaczyć szczegóły'}</div>
    </div>

    <div class="card flat"><div class="card-h" style="padding:16px 16px 0"><h3>Partie mięśniowe</h3>
      <div class="seg"><button class="${sortKey === 'gap' ? 'on' : ''}" data-action="form-sort" data-v="gap">Do celu</button><button class="${sortKey === 'level' ? 'on' : ''}" data-action="form-sort" data-v="level">Poziom</button></div></div>
      <div class="tiny" style="padding:6px 16px 0">Pionowa kreska na pasku = cel dla sylwetki „${G.name}”.</div>
      <div class="list">${rows}</div></div>

    <p class="tiny">Ocena opiera się na Twoich najlepszych wynikach z ostatnich 90 dni (szacowany ciężar maksymalny względem masy ciała, powtórzenia lub czas)
      i typowych normach siłowych dla ${S.settings.profile.sex === 'f' ? 'kobiet' : 'mężczyzn'} – płeć zmienisz w ustawieniach. 20 pkt ≈ przeciętna nietrenująca osoba, 40 – kilka miesięcy treningu,
      60 – 1–2 lata, 80 – zaawansowany, 100 – elita. To przybliżenie, nie badanie. Przy hantlach wpisuj ciężar jednej hantli.</p>
  </div>`;
}

function muscleDetail(m) {
  const R = levelsNow(), r = R.muscles[m], bw = latestWeight();
  const G = currentGoal(), T = currentTargets(), tgtL = T[m], tgt = levelScore(tgtL);
  const goalLine = `<div class="card" style="border-color:#2c4a3a"><div class="row"><span style="font-size:22px">${G.emoji}</span>
    <div class="grow"><div class="tiny">Cel dla sylwetki „${G.name}”</div><b>${tgt} pkt · ${levelInfo(tgtL).name}</b></div>
    ${r.level !== null ? (levelScore(r.level) >= tgt ? '<span class="badge pr">✓ osiągnięty</span>' : `<span class="badge s">brakuje ${tgt - levelScore(r.level)} pkt</span>`) : ''}</div></div>`;
  if (r.level === null) {
    const t = exById(TEST_EXERCISE[m]);
    return openSheet(`${sheetHead(MUSCLES[m])}<div class="stack">
      <div class="card">${bodyMap([m], [])}</div>
      ${goalLine}
      <div class="small">Brak danych dla tej partii. Wykonaj np. <b>${esc(t.name)}</b> i zapisz trening.</div>
      ${S.active ? `<button class="btn primary block" data-action="add-to-active" data-id="${t.id}">${ICON.plus} Dodaj do treningu</button>`
        : `<button class="btn primary block" data-action="start-with" data-id="${t.id}">Zacznij trening z tym ćwiczeniem</button>`}</div>`);
  }
  const info = levelInfo(r.level), sc = levelScore(r.level);
  const list = (r.basis === 'primary' ? r.prim : r.sec);
  const others = r.basis === 'primary' ? r.sec : [];
  const exCard = x => {
    const t = perfText(x, bw), li = levelInfo(x.level);
    const goalT = x.level < tgtL ? `<div class="small" style="margin-top:4px;color:var(--good)">${G.emoji} Na cel „${G.name}”: ${targetText(x, tgtL, bw)}</div>` : '';
    return `<div class="card"><div class="row"><b class="grow">${esc(x.e.name)}</b><span class="badge" style="color:${li.color}">● ${li.short}</span></div>
      <div class="small" style="margin-top:6px">${t.val}${t.times}</div>
      <div class="tiny">Najlepsza seria: ${x.std.k === 'time' ? x.reps + ' s' : (x.kg ? fmt(x.kg) + ' kg × ' : '') + x.reps + ' powt.'} · ${fmtDate(x.date, { day: 'numeric', month: 'short', year: 'numeric' })}${x.stale ? ' (ponad 90 dni temu)' : ''}</div>
      <div class="tiny">Przeciętna osoba: ok. ${t.avg}</div>
      ${t.next ? `<div class="small" style="margin-top:6px;color:var(--accent-2)">${t.next}</div>` : '<div class="small" style="margin-top:6px;color:var(--good)">Poziom elitarny 🏆</div>'}
      ${goalT}</div>`;
  };
  openSheet(`${sheetHead(MUSCLES[m])}
    <div class="stack">
      <div class="card">${bodyMap([], [], { colors: { [m]: info.color } }).replace(/fill:url\(#nodata-hatch\)/g, 'fill:#3d4453')}</div>
      <div class="row" style="align-items:flex-end"><div class="score-big">${sc}<span class="muted" style="font-size:18px">/100</span></div>
        <div class="grow" style="text-align:right"><span class="badge" style="color:${info.color}">● ${info.name}</span></div></div>
      <div class="mbar" style="height:8px"><i style="width:${sc}%;background:${info.color}"></i><b class="tgt" style="left:${tgt}%"></b></div>
      <div class="small muted">Ta partia jest <b style="color:var(--text)">${compareText(r.level)}</b>.
        ${r.basis === 'secondary' ? 'Ocena pochodzi tylko z ćwiczeń, w których ta partia pomaga – wykonaj ćwiczenie dla niej (np. ' + esc(exById(TEST_EXERCISE[m]).name) + '), żeby wynik był dokładniejszy.' : ''}</div>
      ${goalLine}
      <div class="kv"><div><div class="v">${fmt(r.weekSets, 1)}</div><div class="l">serie w ostatnich 7 dniach</div></div>
        <div><div class="v">${list.length + others.length}</div><div class="l">ocenionych ćwiczeń</div></div></div>
      <h3>${r.basis === 'primary' ? 'Ćwiczenia główne' : 'Ćwiczenia pomocnicze'}</h3>
      ${list.map(exCard).join('')}
      ${others.length ? `<h3>Pomagają też</h3>${others.map(exCard).join('')}` : ''}
    </div>`);
}

/** Lista wszystkich rang z wymaganiami. */
function rankInfo() {
  const RK = computeRank(levelsNow());
  openSheet(`${sheetHead('Rangi sylwetki')}
    <div class="stack">
      <div class="small muted">Wyższe rangi wymagają nie tylko wysokiego wyniku, ale też harmonii: żadna partia nie może zostać daleko w tyle.</div>
      ${RANKS.map((r, i) => `<div class="card${i === RK.idx ? ' goal-opt on' : ''}" style="display:block">
        <div class="row"><span style="font-size:28px">${r.emoji}</span><div class="grow"><b>${r.name}</b>${i === RK.idx ? ' <span class="badge pr">Twoja ranga</span>' : i < RK.idx ? ' <span class="badge">✓</span>' : ''}
          <div class="small muted">${r.desc}</div></div></div>
        <div class="checks" style="margin-top:8px">${rankChecks(r, RK.stats).map(c => `<div class="${c.ok ? 'ok' : ''}"><span>${c.ok ? '✓' : '○'}</span>${c.label}<span class="have">${c.have}</span></div>`).join('')}</div>
      </div>`).join('')}
    </div>`);
}

/** Wybór sylwetki docelowej. */
function goalPicker() {
  const R = levelsNow();
  const sheet = openSheet(`${sheetHead('Sylwetka docelowa')}
    <div class="stack">
      <div class="small muted">Wybierz, do jakiej sylwetki dążysz. Każda ma własny docelowy poziom dla każdej partii mięśniowej.</div>
      ${GOALS.map(g => {
        const T = goalTargets(g.id, S.settings.customGoal);
        const prog = Math.round(goalProgress(R, T) * 100);
        const on = currentGoal().id === g.id;
        return `<button class="card goal-opt${on ? ' on' : ''}" data-goal="${g.id}">
          <div class="mini-map" style="width:64px">${bodyMap([], [], { colors: levelColors(T) })}</div>
          <div class="grow"><div class="row"><b class="grow">${g.emoji} ${g.name}</b>${on ? '<span class="badge pr">wybrana</span>' : ''}</div>
            <div class="small muted">${g.desc}</div>
            <div class="tiny" style="margin-top:4px">Średni cel: ${levelScore(Object.values(T).reduce((a, v) => a + v, 0) / 16)} pkt · realizacja: ${prog}%</div></div></button>`;
      }).join('')}
    </div>`);
  sheet.addEventListener('click', e => {
    const b = e.target.closest('[data-goal]');
    if (!b) return;
    if (b.dataset.goal === 'custom') return goalEditor();
    S.settings.goal = b.dataset.goal; save(); closeSheet(); render();
    toast(`Cel: ${currentGoal().emoji} ${currentGoal().name}`);
  });
}

/** Edytor własnego celu: suwak 0–100 pkt dla każdej partii. */
function goalEditor() {
  const start = { ...currentTargets() };
  const vals = Object.fromEntries(MUSCLE_ORDER.map(m => [m, levelScore(start[m])]));
  const sheet = openSheet(`${sheetHead('Własny cel')}
    <div class="stack">
      <div class="small muted">Ustaw docelowy poziom każdej partii (20 = przeciętna osoba, 60 = 1–2 lata treningu, 100 = elita). Startujesz od ustawień obecnej sylwetki.</div>
      <div class="card" data-prev>${bodyMap([], [], { colors: levelColors(Object.fromEntries(MUSCLE_ORDER.map(m => [m, vals[m] / 20]))) })}</div>
      <div class="row wrap">${GOALS.filter(g => g.id !== 'custom').map(g => `<button class="chip" data-preset="${g.id}">${g.emoji} ${g.name}</button>`).join('')}</div>
      ${MUSCLE_ORDER.map(m => `<label class="field"><span class="row"><span class="grow">${MUSCLES[m]}</span><b class="num" data-v="${m}">${vals[m]}</b></span>
        <input type="range" min="0" max="100" step="5" value="${vals[m]}" data-r="${m}" style="width:100%;accent-color:var(--accent)"></label>`).join('')}
      <button class="btn primary block" data-save>Zapisz własny cel</button>
    </div>`);
  const preview = () => { $('[data-prev]', sheet).innerHTML = bodyMap([], [], { colors: levelColors(Object.fromEntries(MUSCLE_ORDER.map(m => [m, vals[m] / 20]))) }); };
  sheet.addEventListener('input', e => {
    const m = e.target.dataset.r;
    if (!m) return;
    vals[m] = +e.target.value;
    $(`[data-v="${m}"]`, sheet).textContent = vals[m];
    preview();
  });
  sheet.addEventListener('click', e => {
    const p = e.target.closest('[data-preset]');
    if (p) {
      const T = goalTargets(p.dataset.preset);
      MUSCLE_ORDER.forEach(m => { vals[m] = levelScore(T[m]); $(`[data-r="${m}"]`, sheet).value = vals[m]; $(`[data-v="${m}"]`, sheet).textContent = vals[m]; });
      preview();
    }
    if (e.target.closest('[data-save]')) {
      S.settings.customGoal = Object.fromEntries(MUSCLE_ORDER.map(m => [m, vals[m] / 20]));
      S.settings.goal = 'custom'; save(); closeSheet(); render(); toast('Zapisano własny cel ✔');
    }
  });
}

/* =========================================================================
   KALKULATORY
   ========================================================================= */
function viewTools() {
  const pr = S.settings.profile;
  const lastBody = [...S.body].sort((a, b) => b.date - a.date)[0];
  const c = v => (v == null || v === '' ? '' : String(v).replace('.', ','));
  return toolsHTML({ sex: pr.sex, age: pr.age, height: pr.height, weight: c(lastBody?.weight), waist: c(lastBody?.waist) });
}
after.tools = () => bindTools($('#app'));

/* =========================================================================
   USTAWIENIA + PRZYPOMNIENIA
   ========================================================================= */
const DAYS = [[1, 'Pn'], [2, 'Wt'], [3, 'Śr'], [4, 'Cz'], [5, 'Pt'], [6, 'So'], [0, 'Nd']];
function permState() {
  if (!('Notification' in window)) return ['Ta przeglądarka nie obsługuje powiadomień', 'bad'];
  return { granted: ['Powiadomienia włączone ✔', 'good'], denied: ['Powiadomienia zablokowane w ustawieniach przeglądarki', 'bad'], default: ['Potrzebna zgoda na powiadomienia', 'warn'] }[Notification.permission];
}
function viewSettings() {
  const st = S.settings, r = st.reminders, pr = st.profile;
  const [pTxt, pCls] = permState();
  return `<div class="view">
    <div class="card">
      <div class="card-h"><h3>🔔 Przypomnienia o treningu</h3><label class="switch"><input type="checkbox" data-set="reminders.enabled" ${r.enabled ? 'checked' : ''} aria-label="Włącz przypomnienia"><span></span></label></div>
      <div class="stack">
        <div class="field">Dni treningowe<div class="chips wrap">${DAYS.map(([d, l]) => `<button class="chip${r.days.includes(d) ? ' on' : ''}" data-action="rem-day" data-d="${d}">${l}</button>`).join('')}</div></div>
        <div class="grid2">
          <label class="field">Godzina<input class="input" type="time" data-set="reminders.time" value="${r.time}"></label>
          <label class="field">Przypomnij po przerwie<select class="input" data-set="reminders.inactivity" data-num>
            ${[2, 3, 4, 5, 7].map(n => `<option value="${n}"${r.inactivity === n ? ' selected' : ''}>${n} dniach</option>`).join('')}</select></label>
        </div>
        <div class="small" style="color:var(--${pCls === 'good' ? 'good' : pCls === 'bad' ? 'bad' : 'accent-2'})">${pTxt}</div>
        <div class="row wrap">
          ${'Notification' in window && Notification.permission === 'default' ? '<button class="btn sm primary" data-action="perm">Zezwól na powiadomienia</button>' : ''}
          <button class="btn sm" data-action="test-notif">Wyślij testowe</button>
          <button class="btn sm" data-action="ics">📅 Dodaj do kalendarza</button>
        </div>
        <div class="tiny">Powiadomienia z przeglądarki przychodzą, gdy aplikacja jest otwarta lub działa w tle (najlepiej po zainstalowaniu jej na ekranie głównym). Najpewniejszy sposób to <b>„Dodaj do kalendarza”</b>: pobierzesz plik z cyklicznym wydarzeniem i alarmem w wybrane dni, który zadziała zawsze, także przy zamkniętej aplikacji.</div>
      </div>
    </div>

    <div class="card">
      <div class="card-h"><h3>🏋️ Trening</h3></div>
      <div class="grid2">
        <label class="field">Domyślna przerwa<select class="input" data-set="restSec" data-num>
          ${[0, 45, 60, 90, 120, 150, 180, 240, 300].map(s => `<option value="${s}"${st.restSec === s ? ' selected' : ''}>${s ? clock(s * 1000) : 'wyłączona'}</option>`).join('')}</select></label>
        <label class="field">Cel tygodniowy<select class="input" data-set="weeklyGoal" data-num>
          ${[1, 2, 3, 4, 5, 6, 7].map(n => `<option value="${n}"${st.weeklyGoal === n ? ' selected' : ''}>${n} ${plural(n, 'trening', 'treningi', 'treningów')}</option>`).join('')}</select></label>
      </div>
      <div class="row" style="margin-top:14px"><div class="grow"><b class="small">Nie wygaszaj ekranu podczas treningu</b><div class="tiny">Telefon nie zablokuje się w trakcie serii i przerw.</div></div>
        <label class="switch"><input type="checkbox" data-set="keepAwake" ${st.keepAwake !== false ? 'checked' : ''} aria-label="Nie wygaszaj ekranu"><span></span></label></div>
    </div>

    <div class="card">
      <div class="card-h"><h3>👤 Profil</h3><span class="tiny">do kalkulatorów</span></div>
      <div class="grid3">
        <label class="field">Płeć<select class="input" data-set="profile.sex"><option value="m"${pr.sex === 'm' ? ' selected' : ''}>M</option><option value="f"${pr.sex === 'f' ? ' selected' : ''}>K</option></select></label>
        <label class="field">Wiek<input class="input" inputmode="numeric" data-set="profile.age" value="${esc(pr.age)}"></label>
        <label class="field">Wzrost (cm)<input class="input" inputmode="numeric" data-set="profile.height" value="${esc(pr.height)}"></label>
      </div>
    </div>

    <div class="card">
      <div class="card-h"><h3>💾 Dane</h3></div>
      <div class="small muted" style="margin-bottom:10px">Wszystko jest zapisane tylko na tym urządzeniu. Rób kopię zapasową, żeby przenieść dane na inny telefon.</div>
      <div class="row wrap">
        <button class="btn sm" data-action="export">Eksportuj kopię</button>
        <label class="btn sm">Importuj kopię<input type="file" accept="application/json,.json" data-import hidden></label>
        <button class="btn sm ghost danger" data-action="reset">Usuń wszystkie dane</button>
      </div>
    </div>
    <p class="tiny" style="text-align:center">Carbon · ${S.workouts.length} treningów · ${EXERCISES.length + S.custom.length} ćwiczeń w bibliotece</p>
  </div>`;
}

async function notify(title, body, tag = 'carbon') {
  if (!('Notification' in window) || Notification.permission !== 'granted') return false;
  const opts = { body, tag, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png' };
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) { await reg.showNotification(title, opts); return true; }
  } catch { /* fallback */ }
  try { new Notification(title, opts); return true; } catch { return false; }
}

const configUrl = () => new URL('__config__', new URL('./', location.href)).href;
async function syncSWConfig() {
  if (!('caches' in window)) return;
  try {
    const c = await caches.open('carbon-config');
    const old = await c.match(configUrl());
    const prev = old ? await old.json() : {};
    const lastNotified = [prev.lastNotified, S.settings.lastNotified].filter(Boolean).sort().at(-1) || null;
    const lastW = S.workouts.length ? dayKey(Math.max(...S.workouts.map(w => w.start))) : null;
    await c.put(configUrl(), new Response(JSON.stringify({
      reminders: S.settings.reminders, lastNotified, lastWorkoutDay: lastW, quotes: QUOTES.map(q => q.t),
    }), { headers: { 'Content-Type': 'application/json' } }));
  } catch { /* cache niedostępny */ }
}
async function swLastNotified() {
  try { const r = await (await caches.open('carbon-config')).match(configUrl()); return r ? (await r.json()).lastNotified : null; } catch { return null; }
}

async function checkReminders() {
  const r = S.settings.reminders;
  if (!r.enabled || !('Notification' in window) || Notification.permission !== 'granted') return;
  const now = new Date(), today = dayKey(now);
  if (S.settings.lastNotified === today || trainedOn(today) || S.active) return;
  if ((await swLastNotified()) === today) { S.settings.lastNotified = today; save(); return; }
  const [h, m] = r.time.split(':').map(Number);
  if (now.getHours() * 60 + now.getMinutes() < h * 60 + m) return;
  const since = daysSinceLast();
  const plannedDay = r.days.includes(now.getDay());
  const tooLong = since !== null && since >= r.inactivity;
  if (!plannedDay && !tooLong) return;
  const q = randomQuote();
  const title = tooLong && !plannedDay ? `${since} ${plural(since, 'dzień', 'dni', 'dni')} bez treningu! ⏰` : 'Czas na trening! 💪';
  if (await notify(title, q.t + (q.a ? ` — ${q.a}` : ''), 'carbon-reminder')) {
    S.settings.lastNotified = today;
    save();
  }
}
setInterval(checkReminders, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { checkReminders(); tick(); } });

async function registerBackground() {
  try {
    const reg = await navigator.serviceWorker?.ready;
    if (!reg?.periodicSync) return;
    const st = await navigator.permissions.query({ name: 'periodic-background-sync' });
    if (st.state === 'granted') await reg.periodicSync.register('carbon-reminder', { minInterval: 60 * 60 * 1000 });
  } catch { /* nieobsługiwane */ }
}

function makeICS() {
  const r = S.settings.reminders;
  if (!r.days.length) { toast('Wybierz przynajmniej jeden dzień'); return; }
  const BY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  const [h, m] = r.time.split(':').map(Number);
  const d = new Date(); d.setHours(h, m, 0, 0);
  while (!r.days.includes(d.getDay())) d.setDate(d.getDate() + 1);
  const p = n => String(n).padStart(2, '0');
  const local = x => `${x.getFullYear()}${p(x.getMonth() + 1)}${p(x.getDate())}T${p(x.getHours())}${p(x.getMinutes())}00`;
  const end = new Date(d.getTime() + 3600000);
  const utc = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const q = randomQuote().t.replace(/[,;]/g, m2 => '\\' + m2);
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Carbon//Trening//PL', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT', `UID:carbon-${uid()}@carbon.app`, `DTSTAMP:${utc}`,
    `DTSTART:${local(d)}`, `DTEND:${local(end)}`,
    `RRULE:FREQ=WEEKLY;BYDAY=${r.days.map(x => BY[x]).join(',')}`,
    'SUMMARY:💪 Trening', `DESCRIPTION:${q}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Czas na trening!', 'TRIGGER:-PT15M', 'END:VALARM',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Czas na trening!', 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  download('trening-przypomnienia.ics', ics, 'text/calendar');
  toast('Otwórz pobrany plik, aby dodać do kalendarza');
}

/* =========================================================================
   Zdarzenia
   ========================================================================= */
const actions = {
  'tab': el => { if (sheetOpen()) closeSheet(); go(el.dataset.tab); },
  'close-sheet': () => closeSheet(),
  'next-quote': () => {
    let q; do q = randomQuote(); while (QUOTES.length > 1 && q === (ui.quote || dailyQuote()));
    ui.quote = q; render();
  },

  // trening
  'start-empty': () => startWorkout(`Trening ${fmtDate(Date.now(), { day: 'numeric', month: 'short' })}`),
  'start-template': el => { const t = [...S.templates, ...DEFAULT_TEMPLATES].find(x => x.id === el.dataset.id); if (t) startWorkout(t.name, t.exercises); },
  'start-with': el => { closeSheet(); startWorkout(`Trening ${fmtDate(Date.now(), { day: 'numeric', month: 'short' })}`, [el.dataset.id]); },
  'repeat-workout': el => { const w = S.workouts.find(x => x.id === el.dataset.id); if (!w) return; closeSheet(); startWorkout(w.name, w.exercises.map(e => e.exId)); },
  'tpl-delete': el => { if (!confirm('Usunąć ten szablon?')) return; S.templates = S.templates.filter(t => t.id !== el.dataset.id); save(); render(); },
  'pick-exercise': () => pickExercise(id => { S.active.exercises.push(newEntry(id)); save(); render(); setTimeout(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }), 50); }),
  'add-to-active': el => { S.active.exercises.push(newEntry(el.dataset.id)); save(); closeSheet(); toast('Dodano do treningu ✔'); if (tab === 'workout') render(); },
  'ex-remove': el => { if (!confirm('Usunąć to ćwiczenie z treningu?')) return; S.active.exercises.splice(+el.dataset.i, 1); save(); render(); },
  'set-add': el => {
    const ex = S.active.exercises[+el.dataset.i];
    const last = ex.sets.at(-1);
    ex.sets.push({ kg: last?.kg ?? '', reps: last?.reps ?? '', done: false });
    save(); render();
  },
  'set-remove': el => {
    const ex = S.active.exercises[+el.dataset.i];
    if (ex.sets.length <= 1) return toast('To ostatnia seria – usuń całe ćwiczenie przyciskiem ✕');
    ex.sets.splice(+el.dataset.j, 1); save(); render();
  },
  'set-done': el => {
    const i = +el.dataset.i, j = +el.dataset.j;
    const s = S.active.exercises[i].sets[j];
    if (!s.done) {
      const row = el.closest('.set');
      const kgI = row.querySelector('[data-f="kg"]'), rI = row.querySelector('[data-f="reps"]');
      if (s.kg === '' && kgI && num(kgI.placeholder)) s.kg = kgI.placeholder.replace(',', '.');
      if (s.reps === '' && num(rI.placeholder) > 0) s.reps = rI.placeholder;
      if (!(num(s.reps) > 0)) { rI.focus(); return toast('Wpisz liczbę powtórzeń'); }
      s.done = true;
      navigator.vibrate?.(30);
      startRest();
    } else s.done = false;
    save(); render();
  },
  'rest-add': el => { if (S.active?.restEnd) { S.active.restEnd += +el.dataset.sec * 1000; S.active.restTotal = Math.max(1, S.active.restTotal + +el.dataset.sec); save(); tick(); } },
  'rest-skip': () => stopRest(),
  'finish': () => finishWorkout(),
  'cancel-workout': () => {
    const msg = S.active?.editId ? 'Odrzucić zmiany? Zapisany trening zostanie bez zmian.' : 'Anulować trening? Niezapisane serie przepadną.';
    if (confirm(msg)) { S.active = null; stopRest(); save(); render(); }
  },
  'past-new': () => pastWorkoutForm(),
  'sport-new': () => sportWorkoutForm(),
  'sport-log': () => sportWorkoutForm({ sp: { ...ui.sp } }),
  'sport-repeat': el => { const w = S.workouts.find(x => x.id === el.dataset.id); if (!w) return; closeSheet(true); sportWorkoutForm({ sp: { ...w.sport } }); },
  'workout-edit': el => editWorkout(el.dataset.id),
  'save-template-active': () => saveTemplate(S.active.name, S.active.exercises.map(e => e.exId)),
  'save-template-from': el => { const w = S.workouts.find(x => x.id === el.dataset.id); if (w) saveTemplate(w.name, w.exercises.map(e => e.exId)); },

  // postęp
  'prog-metric': el => { ui.progMetric = el.dataset.m; render(); },
  'show-progress': el => { ui.progEx = el.dataset.id; ui.progMetric = null; closeSheet(); go('progress'); },
  'workout-detail': el => workoutDetail(el.dataset.id),
  'workout-delete': el => { if (!confirm('Usunąć ten trening z historii?')) return; S.workouts = S.workouts.filter(w => w.id !== el.dataset.id); save(); closeSheet(); render(); },
  'body-add': el => {
    const f = Object.fromEntries(new FormData(el.closest('form')));
    const w = num(f.weight);
    if (!(w > 20 && w < 400)) return toast('Podaj poprawną wagę');
    S.body.push({ id: uid(), date: Date.now(), weight: w, waist: num(f.waist) > 0 ? num(f.waist) : null });
    save(); render(); toast('Zapisano pomiar ✔');
  },
  'body-del': el => { S.body = S.body.filter(b => b.id !== el.dataset.id); save(); render(); },

  // biblioteka
  'ex-info': el => exerciseInfo(el.dataset.id),
  'muscle-detail': el => muscleDetail(el.dataset.m),
  'form-view': el => { ui.formView = el.dataset.v; render(); },
  'form-sort': el => { ui.formSort = el.dataset.v; render(); },
  'goal-pick': () => goalPicker(),
  'rank-info': () => rankInfo(),
  'goal-edit': () => goalEditor(),
  'lib-cat': el => { ui.libCat = el.dataset.cat; render(); },
  'lib-mode': el => { if (ui.libMode !== el.dataset.v) { ui.libMode = el.dataset.v; render(); window.scrollTo({ top: 0 }); } },
  'sp-a': el => { if (ui.sp.a !== el.dataset.a) { ui.sp.a = el.dataset.a; ui.sp.v = 0; render(); } },
  'sp-c': el => { ui.sp.c = +el.dataset.i; render(); },
  'sp-w': el => { ui.sp.w = +el.dataset.i; render(); },
  'sp-v': el => { ui.sp.v = +el.dataset.i; render(); },
  'sp-m': el => { ui.sp.sel = ui.sp.sel === el.dataset.m ? null : el.dataset.m; render(); },
  'lib-muscle': el => { ui.libMuscle = el.dataset.m || null; if (el.dataset.clear) ui.libQuery = ''; render(); },
  'custom-new': el => customExerciseForm({ name: el.dataset.name || '', muscle: ui.libMuscle }),
  'custom-edit': el => customExerciseForm({ edit: exById(el.dataset.id) }),
  'custom-copy': el => customExerciseForm({ base: exById(el.dataset.id) }),
  'custom-delete': el => { if (!confirm('Usunąć to ćwiczenie? Historia treningów zostanie.')) return; S.custom = S.custom.filter(c => c.id !== el.dataset.id); save(); closeSheet(); render(); },

  // kalkulatory
  'tdee-to-macro': el => {
    const det = $('details[data-calc="macro"]');
    det.open = true;
    det.querySelector('[name="kcal"]').value = el.dataset.kcal;
    det.dispatchEvent(new Event('input'));
    det.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },

  // ustawienia
  'rem-day': el => {
    const d = +el.dataset.d, r = S.settings.reminders;
    r.days = r.days.includes(d) ? r.days.filter(x => x !== d) : [...r.days, d];
    save(); el.classList.toggle('on');
  },
  'perm': async () => {
    if (!('Notification' in window)) return toast('Brak obsługi powiadomień');
    const p = await Notification.requestPermission();
    if (p === 'granted') { S.settings.reminders.enabled = true; save(); registerBackground(); toast('Gotowe! Przypomnienia włączone 🔔'); }
    render();
  },
  'test-notif': async () => {
    if ('Notification' in window && Notification.permission === 'default') await Notification.requestPermission();
    const q = randomQuote();
    if (!(await notify('Czas na trening! 💪', q.t))) toast('Nie udało się – sprawdź zgodę na powiadomienia');
    render();
  },
  'ics': () => makeICS(),
  'export': () => download(`carbon-kopia-${dayKey()}.json`, JSON.stringify(S, null, 2), 'application/json'),
  'reset': () => {
    if (!confirm('Na pewno usunąć WSZYSTKIE dane (treningi, pomiary, szablony)?')) return;
    if (!confirm('Tego nie da się cofnąć. Kontynuować?')) return;
    S = defaults(); save(); go('start'); toast('Dane usunięte');
  },
};

document.addEventListener('click', e => {
  const sm = e.target.closest('[data-sportmap] [data-muscle]');
  if (sm) { ui.sp.sel = ui.sp.sel === sm.dataset.muscle ? null : sm.dataset.muscle; render(); return; }
  const wm = e.target.closest('[data-weekmap] [data-muscle]');
  if (wm) { weekMuscleDetail(wm.dataset.muscle); return; }
  const lv = e.target.closest('.view .bodymap.leveled [data-muscle]');
  if (lv) { muscleDetail(lv.dataset.muscle); return; }
  const m = e.target.closest('.bodymap.interactive [data-muscle]');
  if (m) { ui.libMuscle = ui.libMuscle === m.dataset.muscle ? null : m.dataset.muscle; render(); return; }
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const fn = actions[el.dataset.action];
  if (fn) { e.preventDefault(); fn(el, e); }
});

document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.f && S.active) {
    const s = S.active.exercises[+t.dataset.i]?.sets[+t.dataset.j];
    if (s) { s[t.dataset.f] = t.value.replace(',', '.'); save(); }
  } else if (t.dataset.bind === 'wk-name' && S.active) {
    S.active.name = t.value; save();
  } else if (t.dataset.bind === 'past-dur' && S.active) {
    const v = Math.round(num(t.value));
    if (v > 0) { S.active.durationMin = Math.min(600, v); save(); }
  } else if (t.dataset.bind === 'lib-q') {
    ui.libQuery = t.value;
    refreshLibraryList();
  } else if (t.dataset.set && t.type !== 'checkbox' && t.tagName === 'INPUT') {
    setSetting(t);
  }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.bind === 'prog-ex') { ui.progEx = t.value; ui.progMetric = null; render(); }
  else if ((t.dataset.bind === 'past-date' || t.dataset.bind === 'past-time') && S.active?.past) {
    const row = t.closest('.past-row');
    const ts = parseLocal(row.querySelector('[data-bind="past-date"]').value, row.querySelector('[data-bind="past-time"]').value);
    if (!Number.isFinite(ts)) return;
    if (ts > Date.now()) { toast('Data treningu nie może być w przyszłości'); t.value = t.dataset.bind === 'past-date' ? dayKey(S.active.start) : hhmm(S.active.start); return; }
    S.active.start = ts; save(); render();
  }
  else if (t.dataset.set) {
    setSetting(t);
    if (t.dataset.set === 'reminders.enabled' && t.checked && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(() => { registerBackground(); render(); });
    }
  } else if (t.matches('[data-import]')) importFile(t.files[0]);
});
// Enter w polach serii przechodzi do następnego pola
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !e.target.dataset.f) return;
  e.preventDefault();
  const inputs = [...document.querySelectorAll('input[data-f]')];
  inputs[inputs.indexOf(e.target) + 1]?.focus();
});

function setSetting(t) {
  const path = t.dataset.set.split('.');
  let o = S.settings;
  path.slice(0, -1).forEach(k => { o = o[k]; });
  let v = t.type === 'checkbox' ? t.checked : t.value;
  if (t.dataset.num !== undefined) v = Number(v);
  o[path.at(-1)] = v;
  save();
}

function importFile(file) {
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const data = JSON.parse(r.result);
      if (!Array.isArray(data.workouts)) throw new Error('format');
      if (!confirm(`Zaimportować kopię (${data.workouts.length} treningów)? Obecne dane zostaną zastąpione.`)) return;
      S = merge(defaults(), data);
      save(); render(); toast('Kopia zaimportowana ✔');
    } catch { toast('To nie jest prawidłowy plik kopii'); }
  };
  r.readAsText(file);
}

/* =========================================================================
   Start aplikacji
   ========================================================================= */
/* ---------- przycisk „wstecz” (Android, gest cofania, przeglądarka) ----------
   Utrzymujemy jeden dodatkowy wpis historii („pułapkę”). Cofnięcie zdejmuje go,
   a aplikacja sama decyduje, co zrobić: zamknąć okno, wrócić do poprzedniej
   zakładki albo – na ekranie Start – poprosić o drugie naciśnięcie przed wyjściem. */
const TRAP = { carbon: 'trap' };
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; // przewijanie przywraca sama aplikacja
let exitArmed = null;
function armTrap() {
  try { if (history.state?.carbon !== 'trap') history.pushState(TRAP, ''); } catch { /* np. plik otwarty z dysku */ }
}
function handleBack() {
  if (document.querySelector('.sheet:not(.closing)')) { closeSheet(); return true; }
  if (tabStack.length) { go(tabStack.pop(), { back: true }); return true; }
  if (tab !== ROOT) { go(ROOT, { back: true }); return true; }
  return false;
}
window.addEventListener('popstate', () => {
  if (exitArmed) { clearTimeout(exitArmed); exitArmed = null; flushSave(); history.back(); return; } // drugie „wstecz” – wyjście
  if (handleBack()) { armTrap(); return; }
  flushSave();
  toast('Naciśnij wstecz jeszcze raz, aby wyjść');
  exitArmed = setTimeout(() => { exitArmed = null; armTrap(); }, 2000);
});
// Chrome pomija wpisy historii dodane bez interakcji użytkownika – dlatego „pułapka”
// jest zakładana (i odnawiana) przy dotknięciu ekranu lub klawiszu.
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { if (!exitArmed) armTrap(); }, { capture: true, passive: true }));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.querySelector('.sheet:not(.closing)')) { e.preventDefault(); closeSheet(); }
});

/* ---------- zapis przy chowaniu / zamykaniu aplikacji ---------- */
document.addEventListener('visibilitychange', () => { if (document.hidden) flushSave(); else syncWakeLock(); });
window.addEventListener('pagehide', flushSave);
window.addEventListener('beforeunload', flushSave);

/* ---------- ekran nie gaśnie w trakcie treningu ---------- */
let wakeLock = null;
async function syncWakeLock() {
  const want = !!S.active && !S.active.past && S.settings.keepAwake !== false && !document.hidden;
  try {
    if (want && !wakeLock && 'wakeLock' in navigator) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else if (!want && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch { wakeLock = null; }
}

/* ---------- trwałe miejsce na dane (przeglądarka nie usunie ich przy braku miejsca) ---------- */
async function askPersistentStorage() {
  try { if (navigator.storage?.persist && !(await navigator.storage.persisted())) await navigator.storage.persist(); } catch { /* brak obsługi */ }
}

/* ---------- aktualizacje aplikacji ---------- */
function showUpdateBanner() {
  if ($('#updBanner')) return;
  const b = document.createElement('button');
  b.id = 'updBanner'; b.className = 'upd-banner';
  b.innerHTML = '✨ Nowa wersja aplikacji jest gotowa – <b>dotknij, aby odświeżyć</b>';
  b.onclick = () => { flushSave(); location.reload(); };
  document.body.append(b);
}
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(reg => {
    syncSWConfig(); registerBackground();
    setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
  }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) showUpdateBanner(); });
}

/* ---------- pierwsze uruchomienie ---------- */
{
  const params = new URLSearchParams(location.search);
  let start = params.get('tab');
  if (!start) { try { start = sessionStorage.getItem('carbon.tab'); } catch { /* brak */ } }
  if (start && TABS.includes(start) && start !== ROOT) { tab = start; tabStack.push(ROOT); }
  try { history.replaceState({ carbon: 'base' }, '', location.protocol === 'file:' ? location.href.split('?')[0] : location.pathname); } catch { /* brak */ } // czysty adres (bez ?tab=)
}
render();
syncWakeLock();
setTimeout(checkReminders, 1500);
