// Stylizowana mapa mięśni (SVG). Kształty są rysowane dla lewej połowy sylwetki
// i odbijane lustrzanie, więc obie strony ciała są zawsze symetryczne.

const SILHOUETTE =
  'M100,44 L93,44 L92,52 Q84,57 72,59 Q56,61 51,74 Q48,84 48,96 Q44,112 43,128 Q40,148 39,166 ' +
  'Q37,178 40,186 Q44,192 48,188 Q50,182 49,172 Q52,150 57,132 Q61,116 63,104 L66,98 Q68,120 72,140 ' +
  'Q74,154 74,166 Q66,196 67,232 Q68,256 71,272 Q66,296 69,324 Q70,340 70,350 Q63,362 70,367 ' +
  'L84,367 Q87,358 84,348 Q88,320 89,296 Q91,280 89,270 Q94,240 96,206 L100,198 Z';

const FRONT = {
  traps: ['M93,51 Q85,56 75,60 Q86,62 94,60 Z'],
  shoulders: ['M72,60 Q56,61 52,74 Q49,84 50,96 Q56,92 60,84 Q64,72 75,66 Q77,62 72,60 Z'],
  chest: ['M98,64 L79,64 Q68,66 65,76 Q63,88 70,96 Q80,102 92,100 Q98,98 98,92 Z'],
  biceps: ['M52,99 Q47,110 48,124 Q52,130 58,128 Q63,118 63,106 Q62,98 58,95 Q54,95 52,99 Z'],
  forearms: ['M48,131 Q43,146 41,166 Q42,172 46,172 Q52,160 56,146 Q59,138 59,131 Q54,134 48,131 Z'],
  abs: [
    'M89,104 L98,104 L98,116 L89,117 Z',
    'M89,119 L98,118 L98,130 L89,131 Z',
    'M89,133 L98,132 L98,145 L89,146 Z',
    'M89,148 L98,147 L98,168 Q93,170 89,162 Z',
  ],
  obliques: ['M86,103 Q76,103 70,108 Q72,124 74,140 Q76,154 79,163 L87,165 L87,104 Z'],
  quads: ['M77,173 Q68,196 69,228 Q71,252 78,265 Q86,267 92,259 Q95,236 94,206 Q92,186 88,178 Q83,173 77,173 Z'],
  adductors: ['M91,180 Q98,189 99,200 L98,222 Q96,231 95,236 Q96,210 91,180 Z'],
  calves: ['M72,282 Q67,300 70,322 Q73,334 78,337 Q81,318 80,300 Q78,286 72,282 Z'],
};

const BACK = {
  lats: ['M74,71 Q66,84 68,104 Q72,128 80,146 Q86,152 92,150 L92,128 Q88,104 84,86 Q80,76 74,71 Z'],
  traps: ['M100,44 L93,44 L92,52 Q84,57 73,60 Q82,66 88,78 Q94,96 100,114 Z'],
  rear_delts: ['M72,60 Q56,61 52,74 Q49,84 50,96 Q58,88 63,78 Q68,68 76,64 Z'],
  triceps: ['M52,99 Q47,110 48,124 Q52,130 58,128 Q63,118 63,106 Q62,98 58,95 Q54,95 52,99 Z'],
  forearms: ['M48,131 Q43,146 41,166 Q42,172 46,172 Q52,160 56,146 Q59,138 59,131 Q54,134 48,131 Z'],
  lower_back: ['M93,120 L99,121 L99,170 L88,170 Q86,158 90,150 Q92,134 93,120 Z'],
  glutes: ['M76,170 Q70,184 74,200 Q82,212 96,210 L99,206 L99,174 Q88,168 76,170 Z'],
  hamstrings: [
    'M74,207 Q68,226 71,252 Q74,264 80,266 Q86,256 88,240 Q90,224 93,213 Q84,214 74,207 Z',
    'M95,213 Q97,236 92,260 Q88,265 84,263 Q90,240 95,213 Z',
  ],
  calves: ['M72,278 Q66,296 70,318 Q76,331 84,327 Q90,310 89,292 Q86,280 80,276 Q76,276 72,278 Z'],
};

function figure(shapes, primary, secondary, label, colors) {
  const parts = Object.entries(shapes).map(([m, paths]) => {
    const cls = primary.includes(m) ? 'm p' : secondary.includes(m) ? 'm s' : 'm';
    let style = '';
    if (colors) style = colors[m] ? ` style="fill:${colors[m]}"` : ' style="fill:url(#nodata-hatch)"';
    return paths.map(d => `<path class="${cls}" data-muscle="${m}" d="${d}"${style}/>`).join('');
  }).join('');
  const half = `<path class="sil" d="${SILHOUETTE}"/>${parts}`;
  return `<figure class="bodyfig">
    <svg viewBox="30 0 140 372" role="img" aria-label="${label}">
      ${colors ? `<defs><pattern id="nodata-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="5" height="5" fill="#4a505c"/><line x1="0" y1="0" x2="0" y2="5" stroke="#5f6675" stroke-width="2"/></pattern></defs>` : ''}
      <ellipse class="sil" cx="100" cy="25" rx="15" ry="19"/>
      <g>${half}</g>
      <g transform="translate(200,0) scale(-1,1)">${half}</g>
    </svg>
    <figcaption>${label}</figcaption>
  </figure>`;
}

/** Zwraca HTML z dwiema sylwetkami (przód i tył) z podświetlonymi mięśniami. */
export function bodyMap(primary = [], secondary = [], { interactive = false, selected = null, pickable = false, colors = null } = {}) {
  const sel = selected ? [selected] : [];
  const p = interactive ? sel : primary;
  const s = interactive ? [] : secondary;
  return `<div class="bodymap${interactive ? ' interactive' : ''}${pickable ? ' pickable' : ''}${colors ? ' leveled' : ''}">
    ${figure(FRONT, p, s, 'Przód', colors)}
    ${figure(BACK, p, s, 'Tył', colors)}
  </div>`;
}
