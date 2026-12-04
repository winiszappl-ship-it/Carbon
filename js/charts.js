// Lekkie wykresy na <canvas>: liniowy (postęp w czasie) i słupkowy (treningi / tydzień).
// Jedna seria, cienkie linie, recesywna siatka, kursor + dymek przy najechaniu/dotknięciu.

const C = {
  accent: '#ff5a36',
  surface: '#171a21',
  grid: 'rgba(255,255,255,.07)',
  axis: '#737c8f',
  text: '#eef0f4',
  tipBg: '#2a2f3a',
};
const FONT = '12px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

function setup(canvas, height) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || canvas.parentElement.clientWidth;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h: height };
}

function niceTicks(min, max, count = 4) {
  if (min === max) { min -= 1; max += 1; }
  const span = max - min;
  const step0 = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const norm = step0 / mag;
  const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(+v.toFixed(6));
  return ticks;
}

const fmtNum = v => (Math.abs(v) >= 1000 ? (v / 1000).toFixed(v >= 10000 ? 0 : 1) + 'k' : (+v.toFixed(1)).toString().replace('.', ','));
const fmtDay = ts => new Date(ts).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' });

function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h);
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function tooltip(ctx, x, y, lines, w, h) {
  ctx.font = '600 12px system-ui, sans-serif';
  const tw = Math.max(...lines.map(l => ctx.measureText(l).width)) + 20;
  const th = lines.length * 17 + 12;
  let tx = x + 12;
  if (tx + tw > w - 4) tx = x - tw - 12;
  let ty = Math.max(4, Math.min(y - th / 2, h - th - 4));
  ctx.fillStyle = C.tipBg;
  ctx.strokeStyle = 'rgba(255,255,255,.08)';
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(tx, ty, tw, th, 8) : ctx.rect(tx, ty, tw, th);
  ctx.fill(); ctx.stroke();
  lines.forEach((l, i) => {
    ctx.fillStyle = i === 0 ? C.text : C.axis;
    ctx.font = (i === 0 ? '700 ' : '500 ') + '12px system-ui, sans-serif';
    ctx.fillText(l, tx + 10, ty + 19 + i * 17);
  });
}

function bindHover(canvas, draw) {
  const pos = e => {
    const r = canvas.getBoundingClientRect();
    return (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
  };
  canvas.onpointermove = e => draw(pos(e));
  canvas.onpointerdown = e => draw(pos(e));
  canvas.onpointerleave = () => draw(null);
  draw(null);
}

/**
 * Wykres liniowy. points: [{x: timestamp, y: number, label?: string}]
 * opts: { unit: 'kg', height }
 */
export function lineChart(canvas, points, opts = {}) {
  const unit = opts.unit || '';
  const H = opts.height || 220;
  const pts = [...points].sort((a, b) => a.x - b.x);
  const draw = hoverX => {
    const { ctx, w, h } = setup(canvas, H);
    ctx.clearRect(0, 0, w, h);
    ctx.font = FONT;
    const ys = pts.map(p => p.y);
    const ticks = niceTicks(Math.min(...ys), Math.max(...ys));
    const yMin = ticks[0], yMax = ticks[ticks.length - 1];
    const padL = Math.max(...ticks.map(t => ctx.measureText(fmtNum(t)).width)) + 12;
    const padR = 16, padT = 14, padB = 26;
    const pw = w - padL - padR, ph = h - padT - padB;
    const xMin = pts[0].x, xMax = pts[pts.length - 1].x;
    const X = x => pts.length === 1 ? padL + pw / 2 : padL + ((x - xMin) / (xMax - xMin || 1)) * pw;
    const Y = y => padT + ph - ((y - yMin) / (yMax - yMin || 1)) * ph;

    // siatka + oś Y
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ticks.forEach(t => {
      const y = Math.round(Y(t)) + .5;
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
      ctx.fillStyle = C.axis; ctx.fillText(fmtNum(t), padL - 8, y);
    });
    // etykiety osi X: pierwsza, środkowa, ostatnia
    ctx.textBaseline = 'alphabetic';
    const xl = pts.length === 1 ? [pts[0]] : pts.length === 2 ? [pts[0], pts[1]] : [pts[0], pts[Math.floor(pts.length / 2)], pts[pts.length - 1]];
    xl.forEach((p, i) => {
      ctx.textAlign = pts.length === 1 ? 'center' : i === 0 ? 'left' : i === xl.length - 1 ? 'right' : 'center';
      ctx.fillStyle = C.axis;
      ctx.fillText(fmtDay(p.x), pts.length === 1 ? X(p.x) : i === 0 ? padL : i === xl.length - 1 ? w - padR : X(p.x), h - 6);
    });

    // linia
    ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(X(p.x), Y(p.y)) : ctx.moveTo(X(p.x), Y(p.y))));
    ctx.stroke();
    // delikatne wypełnienie pod linią
    if (pts.length > 1) {
      const g = ctx.createLinearGradient(0, padT, 0, padT + ph);
      g.addColorStop(0, 'rgba(255,90,54,.18)'); g.addColorStop(1, 'rgba(255,90,54,0)');
      ctx.lineTo(X(pts[pts.length - 1].x), padT + ph); ctx.lineTo(X(pts[0].x), padT + ph); ctx.closePath();
      ctx.fillStyle = g; ctx.fill();
    }
    // znaczniki (tylko przy niewielkiej liczbie punktów) + ostatni zawsze
    const dot = (p, r = 4) => {
      ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), r + 2, 0, Math.PI * 2); ctx.fillStyle = C.surface; ctx.fill();
      ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), r, 0, Math.PI * 2); ctx.fillStyle = C.accent; ctx.fill();
    };
    if (pts.length <= 30) pts.forEach(p => dot(p)); else dot(pts[pts.length - 1]);

    // etykieta ostatniej wartości (selektywna)
    const last = pts[pts.length - 1];
    ctx.font = '700 12px system-ui, sans-serif'; ctx.fillStyle = C.text; ctx.textAlign = 'right';
    const ly = Y(last.y) - 12 < padT + 4 ? Y(last.y) + 20 : Y(last.y) - 12;
    if (hoverX == null) ctx.fillText(fmtNum(last.y) + (unit ? ' ' + unit : ''), Math.min(X(last.x) + 4, w - 2), ly);

    // kursor + dymek
    if (hoverX != null) {
      let best = 0;
      pts.forEach((p, i) => { if (Math.abs(X(p.x) - hoverX) < Math.abs(X(pts[best].x) - hoverX)) best = i; });
      const p = pts[best];
      const x = Math.round(X(p.x)) + .5;
      ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + ph); ctx.stroke();
      dot(p, 5);
      tooltip(ctx, X(p.x), Y(p.y), [fmtNum(p.y) + (unit ? ' ' + unit : ''), fmtDay(p.x) + (p.label ? ' · ' + p.label : '')], w, h);
    }
  };
  canvas._redraw = () => draw(null);
  bindHover(canvas, draw);
}

/**
 * Wykres słupkowy. bars: [{label, value, tip}]
 */
export function barChart(canvas, bars, opts = {}) {
  const H = opts.height || 170;
  const draw = hoverX => {
    const { ctx, w, h } = setup(canvas, H);
    ctx.clearRect(0, 0, w, h);
    ctx.font = FONT;
    const max = Math.max(1, ...bars.map(b => b.value));
    const ticks = niceTicks(0, max, Math.min(4, Math.max(1, max)));
    const yMax = ticks[ticks.length - 1];
    const padL = 24, padR = 4, padT = 10, padB = 24;
    const pw = w - padL - padR, ph = h - padT - padB;
    const Y = v => padT + ph - (v / yMax) * ph;
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ticks.forEach(t => {
      const y = Math.round(Y(t)) + .5;
      ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
      ctx.fillStyle = C.axis; ctx.fillText(fmtNum(t), padL - 6, y);
    });
    const slot = pw / bars.length;
    const bw = Math.max(4, Math.min(28, slot - 2));
    let hi = null;
    if (hoverX != null) hi = Math.max(0, Math.min(bars.length - 1, Math.floor((hoverX - padL) / slot)));
    bars.forEach((b, i) => {
      const x = padL + i * slot + (slot - bw) / 2;
      if (b.value > 0) {
        roundRect(ctx, x, Y(b.value), bw, padT + ph - Y(b.value), 4);
        ctx.fillStyle = hi === null || hi === i ? C.accent : 'rgba(255,90,54,.45)';
        ctx.fill();
      }
      if ((bars.length - 1 - i) % Math.ceil(bars.length / 5) === 0) {
        ctx.fillStyle = C.axis; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        ctx.fillText(b.label, x + bw / 2, h - 6);
      }
    });
    if (hi !== null) {
      const b = bars[hi];
      const x = padL + hi * slot + slot / 2;
      tooltip(ctx, x, Y(b.value) - 10, b.tip || [String(b.value)], w, h);
    }
  };
  canvas._redraw = () => draw(null);
  bindHover(canvas, draw);
}

window.addEventListener('resize', () => {
  document.querySelectorAll('canvas.chart').forEach(c => c._redraw && c._redraw());
});
