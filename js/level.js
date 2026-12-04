// Ocena poziomu wytrenowania partii mięśniowych w porównaniu z przeciętnym człowiekiem.
//
// Każde ćwiczenie z normą ma 5 progów (dla mężczyzn):
//   [0] przeciętna nietrenująca osoba, [1] kilka miesięcy treningu, [2] 1–2 lata,
//   [3] zaawansowany, [4] elita.
// Rodzaje norm:
//   'bw'   – szacowany 1RM jako wielokrotność masy ciała (hantle: ciężar jednej hantli),
//   'reps' – maks. liczba powtórzeń z masą ciała,
//   'time' – czas w sekundach.
// Normy dla kobiet są przeliczane współczynnikami (lub podane osobno w polu f).
// To przybliżenia oparte na typowych tabelach norm siłowych, a nie dane medyczne.

export const STANDARDS = {
  // klatka
  bench:         { k: 'bw', m: [0.5, 0.75, 1.0, 1.5, 2.0] },
  incline_bench: { k: 'bw', m: [0.4, 0.65, 0.85, 1.25, 1.65] },
  db_bench:      { k: 'bw', m: [0.2, 0.3, 0.42, 0.6, 0.8] },
  incline_db:    { k: 'bw', m: [0.17, 0.27, 0.37, 0.55, 0.72] },
  db_fly:        { k: 'bw', m: [0.08, 0.15, 0.22, 0.32, 0.42] },
  cable_cross:   { k: 'bw', m: [0.1, 0.18, 0.28, 0.4, 0.55] },
  pec_deck:      { k: 'bw', m: [0.3, 0.55, 0.8, 1.1, 1.4] },
  pushup:        { k: 'reps', m: [5, 15, 30, 45, 65], f: [1, 5, 15, 25, 40] },
  dips:          { k: 'reps', m: [1, 5, 12, 20, 30], f: [1, 2, 6, 11, 18], load: true },
  cgbp:          { k: 'bw', m: [0.4, 0.65, 0.9, 1.3, 1.7] },
  // plecy
  deadlift:      { k: 'bw', m: [1.0, 1.5, 2.0, 2.5, 3.0], lower: true },
  pullup:        { k: 'reps', m: [1, 5, 10, 17, 25], f: [1, 2, 5, 10, 15], load: true },
  chinup:        { k: 'reps', m: [1, 6, 11, 18, 26], f: [1, 3, 6, 11, 17], load: true },
  barbell_row:   { k: 'bw', m: [0.5, 0.75, 1.0, 1.35, 1.75] },
  db_row:        { k: 'bw', m: [0.2, 0.35, 0.5, 0.7, 0.9] },
  lat_pulldown:  { k: 'bw', m: [0.5, 0.75, 1.0, 1.3, 1.6] },
  seated_row:    { k: 'bw', m: [0.5, 0.75, 1.0, 1.3, 1.65] },
  shrugs:        { k: 'bw', m: [0.3, 0.5, 0.7, 0.95, 1.2] },
  hyperext:      { k: 'reps', m: [5, 15, 25, 40, 60] },
  face_pull:     { k: 'bw', m: [0.15, 0.25, 0.4, 0.55, 0.75] },
  // nogi
  squat:         { k: 'bw', m: [0.75, 1.25, 1.5, 2.0, 2.5], lower: true },
  front_squat:   { k: 'bw', m: [0.6, 1.0, 1.25, 1.65, 2.1], lower: true },
  goblet:        { k: 'bw', m: [0.2, 0.35, 0.5, 0.7, 0.9], lower: true },
  leg_press:     { k: 'bw', m: [1.0, 1.75, 2.5, 3.5, 4.5], lower: true },
  rdl:           { k: 'bw', m: [0.75, 1.1, 1.5, 2.0, 2.5], lower: true },
  lunges:        { k: 'bw', m: [0.1, 0.2, 0.3, 0.45, 0.6], lower: true },
  bulgarian:     { k: 'bw', m: [0.1, 0.2, 0.3, 0.45, 0.6], lower: true },
  leg_ext:       { k: 'bw', m: [0.4, 0.65, 0.9, 1.25, 1.6], lower: true },
  leg_curl:      { k: 'bw', m: [0.3, 0.5, 0.7, 0.95, 1.2], lower: true },
  adductor:      { k: 'bw', m: [0.4, 0.7, 1.0, 1.4, 1.8], lower: true },
  hip_thrust:    { k: 'bw', m: [0.75, 1.25, 1.75, 2.5, 3.25], lower: true },
  calf_raise:    { k: 'bw', m: [0.6, 1.0, 1.5, 2.1, 2.8], lower: true },
  seated_calf:   { k: 'bw', m: [0.35, 0.6, 0.9, 1.3, 1.7], lower: true },
  // barki
  ohp:           { k: 'bw', m: [0.35, 0.55, 0.75, 1.0, 1.3] },
  db_press:      { k: 'bw', m: [0.15, 0.25, 0.35, 0.5, 0.65] },
  arnold:        { k: 'bw', m: [0.12, 0.2, 0.3, 0.42, 0.55] },
  lateral_raise: { k: 'bw', m: [0.05, 0.1, 0.15, 0.25, 0.35] },
  front_raise:   { k: 'bw', m: [0.05, 0.1, 0.15, 0.22, 0.3] },
  rear_fly:      { k: 'bw', m: [0.04, 0.08, 0.12, 0.2, 0.28] },
  upright_row:   { k: 'bw', m: [0.25, 0.4, 0.6, 0.8, 1.0] },
  // ramiona
  bb_curl:       { k: 'bw', m: [0.2, 0.4, 0.6, 0.85, 1.1] },
  db_curl:       { k: 'bw', m: [0.1, 0.2, 0.3, 0.45, 0.6] },
  hammer:        { k: 'bw', m: [0.1, 0.2, 0.3, 0.45, 0.6] },
  preacher:      { k: 'bw', m: [0.15, 0.3, 0.45, 0.65, 0.85] },
  pushdown:      { k: 'bw', m: [0.2, 0.35, 0.55, 0.8, 1.05] },
  skullcrusher:  { k: 'bw', m: [0.15, 0.3, 0.45, 0.65, 0.85] },
  overhead_ext:  { k: 'bw', m: [0.12, 0.2, 0.3, 0.45, 0.6] },
  wrist_curl:    { k: 'bw', m: [0.2, 0.35, 0.5, 0.7, 0.9] },
  // brzuch
  plank:         { k: 'time', m: [30, 60, 90, 150, 240] },
  side_plank:    { k: 'time', m: [15, 30, 60, 90, 150] },
  crunch:        { k: 'reps', m: [10, 25, 40, 60, 90] },
  hanging_leg:   { k: 'reps', m: [1, 5, 10, 15, 25] },
  cable_crunch:  { k: 'bw', m: [0.3, 0.5, 0.75, 1.0, 1.3] },
  ab_wheel:      { k: 'reps', m: [1, 5, 10, 20, 30] },
};

// Ćwiczenie proponowane do „zbadania” partii, gdy brak danych.
export const TEST_EXERCISE = {
  chest: 'bench', shoulders: 'ohp', rear_delts: 'face_pull', traps: 'shrugs', biceps: 'bb_curl',
  triceps: 'pushdown', forearms: 'hammer', abs: 'plank', obliques: 'side_plank', lats: 'pullup',
  lower_back: 'deadlift', glutes: 'hip_thrust', quads: 'squat', hamstrings: 'rdl',
  adductors: 'adductor', calves: 'calf_raise',
};

export const LEVELS = [
  { name: 'Poniżej przeciętnej', short: 'Poniżej przeciętnej', color: '#6a3fa0' },
  { name: 'Przeciętny poziom', short: 'Przeciętny', color: '#3d6fd6' },
  { name: 'Powyżej przeciętnej', short: 'Powyżej przeciętnej', color: '#1e9fb0' },
  { name: 'Wytrenowany', short: 'Wytrenowany', color: '#2fbb7c' },
  { name: 'Zaawansowany', short: 'Zaawansowany', color: '#a3d94a' },
  { name: 'Elita', short: 'Elita', color: '#ffe55c' },
];
export const NO_DATA_COLOR = '#4a505c';
export const levelInfo = lvl => LEVELS[Math.max(0, Math.min(5, Math.floor(lvl)))];
export const levelScore = lvl => Math.round(Math.min(5, lvl) * 20); // 0–100

const DAY = 86400000;
const RECENT_DAYS = 90;

/** Progi dla danej płci. */
export function thresholds(std, sex) {
  if (sex !== 'f') return std.m;
  if (std.f) return std.f;
  const factor = std.k === 'time' ? 0.85 : std.k === 'reps' ? 0.6 : std.lower ? 0.72 : 0.58;
  return std.m.map(v => +(v * factor).toFixed(3));
}

/** Ciągły poziom 0–5 dla wartości względem progów. */
export function levelFrom(value, th) {
  if (!(value > 0)) return 0;
  if (value < th[0]) return value / th[0];
  for (let i = 0; i < 4; i++) if (value < th[i + 1]) return i + 1 + (value - th[i]) / (th[i + 1] - th[i]);
  return 5;
}

const e1rm = (kg, reps) => (kg > 0 && reps > 0 ? (reps === 1 ? kg : kg * (1 + reps / 30)) : 0);

/**
 * Najlepszy wynik w ćwiczeniu przeliczony na miarę normy.
 * Zwraca { value, unit, date, stale } lub null.
 */
function bestPerformance(exId, std, workouts, bw, now) {
  let best = null, bestRecent = null;
  for (const w of workouts) {
    const ex = w.exercises.find(e => e.exId === exId);
    if (!ex) continue;
    for (const s of ex.sets) {
      if (s.done === false) continue;
      const kg = +s.kg || 0, reps = +s.reps || 0;
      let v;
      if (std.k === 'bw') { if (!bw) return { needsWeight: true }; v = e1rm(kg, reps) / bw; }
      else if (std.k === 'reps' && std.load && kg > 0 && bw) v = 30 * (((bw + kg) / bw) * (1 + reps / 30) - 1); // powtórzenia „z masą ciała” równoważne serii z obciążeniem
      else v = reps;
      if (!(v > 0)) continue;
      const rec = { value: v, date: w.start, kg, reps };
      if (!best || v > best.value) best = rec;
      if (now - w.start <= RECENT_DAYS * DAY && (!bestRecent || v > bestRecent.value)) bestRecent = rec;
    }
  }
  if (!best) return null;
  return bestRecent ? { ...bestRecent, stale: false } : { ...best, stale: true };
}

/**
 * Oblicza poziom każdej partii mięśniowej.
 * @returns {{ muscles: Object<string, MuscleResult>, overall: number|null, needsWeight: boolean }}
 */
export function computeLevels({ workouts, exercises, muscles, bw, sex, now = Date.now() }) {
  const byId = Object.fromEntries(exercises.map(e => [e.id, e]));
  const done = new Set(workouts.flatMap(w => w.exercises.map(e => e.exId)));
  let needsWeight = false;

  // wyniki per ćwiczenie
  const perEx = {};
  for (const id of done) {
    const std = STANDARDS[id], e = byId[id];
    if (!std || !e) continue;
    const perf = bestPerformance(id, std, workouts, bw, now);
    if (!perf) continue;
    if (perf.needsWeight) { needsWeight = true; continue; }
    const th = thresholds(std, sex);
    perEx[id] = { id, e, std, th, ...perf, level: levelFrom(perf.value, th) };
  }

  // tygodniowe serie na partię (ostatnie 7 dni)
  const weekSets = {};
  for (const w of workouts) {
    if (now - w.start > 7 * DAY) continue;
    for (const ex of w.exercises) {
      const e = byId[ex.exId];
      if (!e) continue;
      const n = ex.sets.filter(s => s.done !== false).length;
      e.p.forEach(m => { weekSets[m] = (weekSets[m] || 0) + n; });
      e.s.forEach(m => { weekSets[m] = (weekSets[m] || 0) + n * 0.5; });
    }
  }

  const out = {};
  for (const m of Object.keys(muscles)) {
    const prim = Object.values(perEx).filter(r => r.e.p.includes(m)).sort((a, b) => b.level - a.level);
    const sec = Object.values(perEx).filter(r => r.e.s.includes(m)).sort((a, b) => b.level - a.level);
    let level = null, basis = 'none';
    if (prim.length) {
      // średnia z dwóch najlepszych ćwiczeń głównych – jedno słabsze ćwiczenie izolowane nie zaniża wyniku
      const top = prim.slice(0, 2);
      level = top.reduce((a, r) => a + r.level, 0) / top.length;
      basis = 'primary';
    } else if (sec.length) {
      const top = sec.slice(0, 3);
      level = (top.reduce((a, r) => a + r.level, 0) / top.length) * 0.9;
      basis = 'secondary';
    }
    out[m] = {
      level, basis, prim, sec,
      stale: basis !== 'none' && (basis === 'primary' ? prim : sec).every(r => r.stale),
      weekSets: Math.round((weekSets[m] || 0) * 10) / 10,
    };
  }
  const known = Object.values(out).filter(r => r.level !== null);
  const overall = known.length ? known.reduce((a, r) => a + r.level, 0) / known.length : null;
  return { muscles: out, overall, needsWeight };
}

/* ---------------------------------------------------------------------------
   Sylwetki docelowe: docelowy poziom (0–5) każdej partii.
   --------------------------------------------------------------------------- */
const ALL = ['chest', 'shoulders', 'rear_delts', 'traps', 'lats', 'lower_back', 'biceps', 'triceps', 'forearms',
  'abs', 'obliques', 'glutes', 'quads', 'hamstrings', 'adductors', 'calves'];
const goal = (base, over = {}) => Object.fromEntries(ALL.map(m => [m, over[m] ?? base]));

export const GOALS = [
  { id: 'fit', emoji: '🙂', name: 'Zdrowy i sprawny', desc: 'Dobra forma na co dzień: całe ciało silniejsze niż u przeciętnej osoby, bez przesady.', t: goal(2) },
  { id: 'beach', emoji: '🏖️', name: 'Plażowe ciało', desc: 'Klatka, barki, ramiona i brzuch na pierwszym planie.',
    t: goal(2.5, { chest: 3.5, shoulders: 3.5, biceps: 3.5, triceps: 3.5, abs: 3.5, obliques: 3, quads: 2, hamstrings: 2, adductors: 2, calves: 2 }) },
  { id: 'hourglass', emoji: '⏳', name: 'Klepsydra', desc: 'Mocne pośladki i nogi, wąska talia, smukła i zgrabna góra.',
    t: goal(2.5, { glutes: 4, hamstrings: 3.5, quads: 3, adductors: 3, abs: 3, obliques: 2.5, chest: 2, biceps: 2, traps: 2 }) },
  { id: 'athletic', emoji: '🏃', name: 'Atletyczny', desc: 'Proporcjonalny, silny i sprawny jak sportowiec.', t: goal(3, { abs: 3.5 }) },
  { id: 'greek', emoji: '🏛️', name: 'Grecki bóg', desc: 'Klasyczna estetyka: szerokie barki, plecy w kształcie litery V, płaski brzuch i harmonijne proporcje.',
    t: goal(3.5, { shoulders: 4.2, lats: 4.2, chest: 4, rear_delts: 3.8, abs: 4, traps: 3, adductors: 3, forearms: 3.2 }) },
  { id: 'spartan', emoji: '🛡️', name: 'Spartanin', desc: 'Funkcjonalna siła wojownika: żelazny korpus, mocny chwyt i nogi.',
    t: goal(3.5, { abs: 4, obliques: 4, lower_back: 4, forearms: 4, traps: 4, glutes: 4, quads: 4, hamstrings: 4 }) },
  { id: 'powerlifter', emoji: '🏋️', name: 'Trójboista', desc: 'Maksymalna siła w przysiadzie, wyciskaniu i martwym ciągu.',
    t: goal(3, { quads: 4.5, glutes: 4.5, hamstrings: 4, lower_back: 4.5, chest: 4.3, triceps: 4.2, lats: 3.8, traps: 4, shoulders: 3.8, forearms: 3.8, abs: 3.5, calves: 2.5 }) },
  { id: 'bodybuilder', emoji: '🏆', name: 'Kulturysta', desc: 'Wszystkie mięśnie rozwinięte do granic możliwości i w równowadze.', t: goal(4.5, { obliques: 4 }) },
  { id: 'custom', emoji: '✏️', name: 'Własny cel', desc: 'Sam ustawiasz docelowy poziom każdej partii.', t: null },
];

export function goalTargets(id, custom) {
  if (id === 'custom') return goal(3, custom || {});
  return (GOALS.find(g => g.id === id) || GOALS.find(g => g.id === 'athletic')).t;
}

/** Ile procent celu zrealizowano (brak danych = 0). */
export function goalProgress(R, targets) {
  const ms = Object.keys(targets).filter(m => targets[m] > 0);
  if (!ms.length) return 1;
  return ms.reduce((a, m) => a + (R.muscles[m]?.level == null ? 0 : Math.min(1, R.muscles[m].level / targets[m])), 0) / ms.length;
}

/** Odwrotność levelFrom: wartość potrzebna do osiągnięcia danego poziomu. */
export function valueForLevel(th, L) {
  if (L <= 0) return 0;
  if (L < 1) return L * th[0];
  if (L >= 5) return th[4];
  const k = Math.floor(L);
  return th[k - 1] + (L - k) * (th[k] - th[k - 1]);
}

/* ---------------------------------------------------------------------------
   Rangi sylwetki. Wyższe rangi wymagają też harmonii (najsłabsza partia)
   i oceny odpowiedniej liczby partii.
   --------------------------------------------------------------------------- */
export const RANKS = [
  { emoji: '🛋️', name: 'Kanapowiec', min: 0, desc: 'Ciało czeka na pierwszy ruch.' },
  { emoji: '🚶', name: 'Przeciętny człowiek', min: 20, desc: 'Siła na poziomie przeciętnej nietrenującej osoby.' },
  { emoji: '🏃', name: 'Sprawny', min: 35, desc: 'Silniejszy niż większość ludzi wokół.' },
  { emoji: '💪', name: 'Atleta', min: 50, weakest: 25, coverage: 10, desc: 'Widać, że trenujesz – mocne, sprawne ciało.' },
  { emoji: '🛡️', name: 'Spartanin', min: 65, weakest: 40, coverage: 13, desc: 'Siła i wytrzymałość wojownika, bez słabych ogniw.' },
  { emoji: '🏛️', name: 'Grecki bóg', min: 80, weakest: 55, coverage: 16, desc: 'Harmonijna, posągowa sylwetka – każda partia dopracowana.' },
  { emoji: '⚡', name: 'Tytan z Olimpu', min: 95, weakest: 75, coverage: 16, desc: 'Poziom, o którym inni tylko czytają.' },
];

/** Wymagania danej rangi z informacją, czy są spełnione. */
export function rankChecks(rank, stats) {
  const c = [{ ok: stats.score >= rank.min, label: `Wynik ogólny ≥ ${rank.min} pkt`, have: `${stats.score} pkt` }];
  if (rank.coverage) c.push({ ok: stats.known >= rank.coverage, label: `Ocenione partie ≥ ${rank.coverage}/16`, have: `${stats.known}/16` });
  if (rank.weakest) c.push({ ok: stats.known > 0 && stats.weakest >= rank.weakest, label: `Najsłabsza partia ≥ ${rank.weakest} pkt`, have: stats.known ? `${stats.weakest} pkt` : '–' });
  return c;
}

export function computeRank(R) {
  const known = Object.values(R.muscles).filter(r => r.level !== null);
  const stats = {
    score: R.overall === null ? 0 : levelScore(R.overall),
    known: known.length,
    weakest: known.length ? Math.min(...known.map(r => levelScore(r.level))) : 0,
  };
  let idx = 0;
  RANKS.forEach((r, i) => { if (rankChecks(r, stats).every(c => c.ok)) idx = i; });
  return { idx, rank: RANKS[idx], next: RANKS[idx + 1] || null, stats };
}
