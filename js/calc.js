// Kalkulatory: BMI, zapotrzebowanie kaloryczne, makro, 1RM, tkanka tłuszczowa + FFMI, woda, talerze.

const num = v => {
  const n = parseFloat(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : NaN;
};
const f1 = v => (Math.round(v * 10) / 10).toLocaleString('pl-PL');
const f0 = v => Math.round(v).toLocaleString('pl-PL');

const field = (name, label, val = '', extra = '') =>
  `<label class="field">${label}<input class="input" name="${name}" inputmode="decimal" autocomplete="off" value="${val ?? ''}" ${extra}></label>`;
const sexSel = sex => `<label class="field">Płeć<select class="input" name="sex">
  <option value="m"${sex === 'm' ? ' selected' : ''}>Mężczyzna</option>
  <option value="f"${sex === 'f' ? ' selected' : ''}>Kobieta</option></select></label>`;

const section = (id, icon, title, sub, body) => `
  <details class="calc" data-calc="${id}">
    <summary><span class="ic">${icon}</span><span class="grow"><b>${title}</b><br><span class="tiny">${sub}</span></span>
      <svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg></summary>
    <div class="body"><form class="stack" onsubmit="return false">${body}</form><div class="out"></div></div>
  </details>`;

export function toolsHTML(p) {
  const w = p.weight ?? '', h = p.height ?? '', a = p.age ?? '';
  return `<div class="view">
    <h2>Kalkulatory</h2>
    ${section('bmi', '⚖️', 'BMI', 'Wskaźnik masy ciała i zdrowy zakres wagi',
      `<div class="grid2">${field('w', 'Waga (kg)', w)}${field('h', 'Wzrost (cm)', h)}</div>`)}
    ${section('tdee', '🔥', 'Zapotrzebowanie kaloryczne', 'BMR i TDEE (Mifflin-St Jeor)',
      `<div class="grid2">${sexSel(p.sex)}${field('a', 'Wiek', a)}${field('w', 'Waga (kg)', w)}${field('h', 'Wzrost (cm)', h)}</div>
       <label class="field">Aktywność<select class="input" name="act">
         <option value="1.2">Siedząca, brak treningów</option>
         <option value="1.375">Lekka (1–3 treningi/tydz.)</option>
         <option value="1.55" selected>Umiarkowana (3–5 treningów/tydz.)</option>
         <option value="1.725">Duża (6–7 treningów/tydz.)</option>
         <option value="1.9">Bardzo duża (praca fizyczna + treningi)</option>
       </select></label>`)}
    ${section('macro', '🥩', 'Makroskładniki', 'Białko, tłuszcze, węglowodany',
      `<div class="grid2">${field('kcal', 'Kalorie (kcal)', p.kcal ?? '')}${field('w', 'Waga (kg)', w)}</div>
       <label class="field">Cel<select class="input" name="goal">
         <option value="cut">Redukcja</option><option value="keep" selected>Utrzymanie</option><option value="bulk">Masa</option>
       </select></label>`)}
    ${section('orm', '🏋️', 'Maksymalny ciężar (1RM)', 'Szacunek z serii + tabela procentowa',
      `<div class="grid2">${field('w', 'Ciężar (kg)', '')}${field('r', 'Powtórzenia', '')}</div>`)}
    ${section('bf', '📏', 'Tkanka tłuszczowa + FFMI', 'Metoda obwodów (US Navy)',
      `<div class="grid2">${sexSel(p.sex)}${field('h', 'Wzrost (cm)', h)}${field('neck', 'Obwód szyi (cm)', '')}${field('waist', 'Obwód pasa (cm)', p.waist ?? '')}
       ${field('hip', 'Obwód bioder (cm) – kobiety', '')}${field('w', 'Waga (kg) – do FFMI', w)}</div>`)}
    ${section('water', '💧', 'Nawodnienie', 'Ile wody dziennie',
      `<div class="grid2">${field('w', 'Waga (kg)', w)}${field('min', 'Trening (min/dzień)', '60')}</div>`)}
    ${section('plates', '🔩', 'Talerze na sztangę', 'Co założyć na każdą stronę',
      `<div class="grid2">${field('t', 'Docelowy ciężar (kg)', '100')}
       <label class="field">Gryf<select class="input" name="bar"><option value="20">20 kg (olimpijski)</option><option value="15">15 kg (damski)</option><option value="10">10 kg</option><option value="7">7 kg (łamany)</option></select></label></div>`)}
    <p class="tiny">Wyniki kalkulatorów są orientacyjne i nie zastępują porady lekarza ani dietetyka.</p>
  </div>`;
}

const CALCS = {
  bmi(v) {
    const w = num(v.w), h = num(v.h) / 100;
    if (!(w > 0 && h > 0)) return '';
    const bmi = w / (h * h);
    const cat = bmi < 18.5 ? ['Niedowaga', '#4ea8ff'] : bmi < 25 ? ['Waga prawidłowa', '#3ecf8e'] : bmi < 30 ? ['Nadwaga', '#ffb547'] :
      bmi < 35 ? ['Otyłość I stopnia', '#ff7a45'] : bmi < 40 ? ['Otyłość II stopnia', '#ff4d5e'] : ['Otyłość III stopnia', '#ff4d5e'];
    const pos = Math.max(0, Math.min(100, ((bmi - 15) / 25) * 100));
    return `<div class="result">
      <div class="row"><div class="big">${f1(bmi)}</div><span class="badge" style="color:${cat[1]}">● ${cat[0]}</span></div>
      <div class="scale"><i style="left:${pos}%"></i></div>
      <div class="scale-l">${[[15,0],[18.5,14],[25,40],[30,60],[35,80],[40,100]].map(([n,l]) => `<span style="left:${l}%">${String(n).replace(".", ",")}</span>`).join("")}</div>
      <div class="small muted">Zdrowy zakres wagi dla Twojego wzrostu: <b>${f1(18.5 * h * h)} – ${f1(24.9 * h * h)} kg</b></div>
      <div class="tiny">BMI nie odróżnia mięśni od tłuszczu – u osób trenujących siłowo bywa zawyżone. Sprawdź też kalkulator tkanki tłuszczowej.</div>
    </div>`;
  },
  tdee(v) {
    const w = num(v.w), h = num(v.h), a = num(v.a), act = num(v.act);
    if (!(w > 0 && h > 0 && a > 0)) return '';
    const bmr = 10 * w + 6.25 * h - 5 * a + (v.sex === 'f' ? -161 : 5);
    const tdee = bmr * act;
    return `<div class="result">
      <div class="small muted">Całkowite zapotrzebowanie (TDEE)</div>
      <div class="big">${f0(tdee)} kcal</div>
      <div class="small muted">Podstawowa przemiana materii (BMR): <b>${f0(bmr)} kcal</b></div>
      <table class="t"><tr><th>Cel</th><th>Kalorie / dzień</th></tr>
        <tr><td>Redukcja (~0,5 kg/tydz.)</td><td><b>${f0(tdee - 500)}</b> kcal</td></tr>
        <tr><td>Utrzymanie</td><td><b>${f0(tdee)}</b> kcal</td></tr>
        <tr><td>Masa (czysta)</td><td><b>${f0(tdee + 300)}</b> kcal</td></tr></table>
      <button class="btn sm" data-action="tdee-to-macro" data-kcal="${Math.round(tdee)}">Przelicz makro dla ${f0(tdee)} kcal →</button>
    </div>`;
  },
  macro(v) {
    const kcal = num(v.kcal), w = num(v.w);
    if (!(kcal > 0 && w > 0)) return '';
    const pPerKg = v.goal === 'cut' ? 2.2 : v.goal === 'bulk' ? 1.8 : 2.0;
    const p = pPerKg * w;
    const f = (kcal * (v.goal === 'cut' ? 0.25 : 0.27)) / 9;
    const c = Math.max(0, (kcal - p * 4 - f * 9) / 4);
    const row = (n, g, k, col) => `<tr><td><span style="color:${col}">●</span> ${n}</td><td><b>${f0(g)} g</b></td><td>${f0(k)} kcal</td><td>${f0((k / kcal) * 100)}%</td></tr>`;
    return `<div class="result">
      <table class="t"><tr><th>Składnik</th><th>Ilość</th><th>Energia</th><th>%</th></tr>
        ${row('Białko', p, p * 4, '#ff5a36')}${row('Tłuszcze', f, f * 9, '#ffb547')}${row('Węglowodany', c, c * 4, '#4ea8ff')}</table>
      <div class="tiny">Białko: ${f1(pPerKg)} g/kg masy ciała, tłuszcze ok. ${v.goal === 'cut' ? 25 : 27}% energii, reszta z węglowodanów.</div>
    </div>`;
  },
  orm(v) {
    const w = num(v.w), r = num(v.r);
    if (!(w > 0 && r > 0)) return '';
    if (r > 15) return `<div class="result small muted">Szacunek 1RM jest wiarygodny dla serii do ok. 12–15 powtórzeń.</div>`;
    const orm = r === 1 ? w : (w * (1 + r / 30) + (w * 36) / (37 - r)) / 2;
    const pct = [[100, 1], [95, 2], [90, 4], [85, 6], [80, 8], [75, 10], [70, 12], [65, 15], [60, 18], [50, 25]];
    return `<div class="result">
      <div class="small muted">Szacowany maksymalny ciężar na 1 powtórzenie</div>
      <div class="big">${f1(orm)} kg</div>
      <table class="t"><tr><th>% 1RM</th><th>Ciężar</th><th>≈ powtórzeń</th></tr>
        ${pct.map(([p, n]) => `<tr><td>${p}%</td><td><b>${f1(Math.round((orm * p) / 100 / 1.25) * 1.25)} kg</b></td><td>${n}</td></tr>`).join('')}</table>
      <div class="tiny">Średnia wzorów Epleya i Brzyckiego, ciężary zaokrąglone do 1,25 kg.</div>
    </div>`;
  },
  bf(v) {
    const h = num(v.h), neck = num(v.neck), waist = num(v.waist), hip = num(v.hip), w = num(v.w);
    if (!(h > 0 && neck > 0 && waist > 0)) return '';
    let bf;
    if (v.sex === 'f') {
      if (!(hip > 0)) return `<div class="result small muted">Dla kobiet podaj też obwód bioder.</div>`;
      bf = 495 / (1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.221 * Math.log10(h)) - 450;
    } else {
      if (waist <= neck) return '';
      bf = 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(h)) - 450;
    }
    if (!Number.isFinite(bf) || bf <= 0) return '';
    const ranges = v.sex === 'f' ? [[14, 'Bardzo niska (zawodnicza)'], [21, 'Wysportowana'], [25, 'Dobra forma'], [32, 'Przeciętna'], [99, 'Podwyższona']]
      : [[6, 'Bardzo niska (zawodnicza)'], [14, 'Wysportowana'], [18, 'Dobra forma'], [25, 'Przeciętna'], [99, 'Podwyższona']];
    const cat = ranges.find(([m]) => bf < m)[1];
    let ffmi = '';
    if (w > 0) {
      const lean = w * (1 - bf / 100), hm = h / 100;
      const raw = lean / (hm * hm), norm = raw + 6.1 * (1.8 - hm);
      ffmi = `<div class="kv"><div><div class="v">${f1(lean)} kg</div><div class="l">Beztłuszczowa masa ciała</div></div>
        <div><div class="v">${f1(norm)}</div><div class="l">FFMI (znormalizowany)</div></div></div>
        <div class="tiny">FFMI ~18–20 to przeciętny poziom, 22+ bardzo dobrze rozwinięta muskulatura.</div>`;
    }
    return `<div class="result">
      <div class="row"><div class="big">${f1(bf)}%</div><span class="badge">${cat}</span></div>
      ${w > 0 ? `<div class="small muted">Masa tłuszczu: <b>${f1((w * bf) / 100)} kg</b></div>` : ''}
      ${ffmi}
      <div class="tiny">Mierz rano, na czczo. Szyja – pod krtanią, pas – na wysokości pępka${v.sex === 'f' ? ' (u kobiet w najwęższym miejscu), biodra – w najszerszym miejscu' : ''}.</div>
    </div>`;
  },
  water(v) {
    const w = num(v.w), min = num(v.min) || 0;
    if (!(w > 0)) return '';
    const l = w * 0.035 + (min / 60) * 0.6;
    return `<div class="result">
      <div class="big">${f1(l)} l / dzień</div>
      <div class="small muted">≈ ${Math.ceil(l / 0.25)} szklanek (250 ml). Na trening: ok. ${f1((min / 60) * 0.6)} l dodatkowo.</div>
      <div class="tiny">35 ml na kg masy ciała + ok. 0,6 l na godzinę wysiłku. W upały pij więcej.</div>
    </div>`;
  },
  plates(v) {
    const t = num(v.t), bar = num(v.bar);
    if (!(t > 0)) return '';
    if (t < bar) return `<div class="result small muted">Ciężar mniejszy niż sam gryf (${bar} kg).</div>`;
    const PL = [[25, '#e5484d', 86], [20, '#3e7bfa', 86], [15, '#f5c542', 78], [10, '#3ecf8e', 66], [5, '#eef0f4', 52], [2.5, '#6b7280', 42], [1.25, '#c0c6d2', 36]];
    let side = (t - bar) / 2;
    const used = [];
    for (const [kg, col, ht] of PL) while (side >= kg - 1e-9) { used.push([kg, col, ht]); side -= kg; }
    const rest = side * 2;
    const vis = `<div class="plates"><div class="bar"></div>${used.map(([kg, col, ht]) => `<div class="pl" style="height:${ht}px;background:${col}">${String(kg).replace('.', ',')}</div>`).join('')}<div class="sleeve"></div></div>`;
    return `<div class="result">
      ${vis}
      <div class="small">Na każdą stronę: <b>${used.length ? used.map(u => String(u[0]).replace('.', ',')).join(' + ') + ' kg' : 'nic – sam gryf'}</b></div>
      ${rest > 0.01 ? `<div class="tiny">Nie da się złożyć dokładnie – brakuje ${f1(rest)} kg (najmniejszy talerz 1,25 kg).</div>` : ''}
    </div>`;
  },
};

export function bindTools(root) {
  const run = det => {
    const form = det.querySelector('form');
    const v = Object.fromEntries(new FormData(form));
    det.querySelector('.out').innerHTML = CALCS[det.dataset.calc](v) || '';
  };
  root.querySelectorAll('details.calc').forEach(det => {
    det.addEventListener('input', () => run(det));
    det.addEventListener('change', () => run(det));
    run(det);
  });
}
