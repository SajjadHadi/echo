'use strict';

/* The treasure map. It is drawn for a wide screen, 1000 by 640, and turned upright for phones. */

const INK = '#4a3222', PAPER = '#ecd5a0', RED = '#b8362c';
const SPOTS = [[130, 505], [250, 440], [170, 335], [235, 215], [360, 140], [480, 215], [420, 345], [520, 455], [660, 500], [775, 415], [700, 295], [840, 195]];
const BEND = 24;                                                      // points on the trail between two levels
const mapSize = tall => tall ? [640, 1000] : [1000, 640];
const place = (x, y, tall) => tall ? [y, 1000 - x] : [x, y];

/** The dotted trail as a list of points. Level i sits at point i * BEND. */
function trail(tall) {
  const p = SPOTS.map(([x, y]) => place(x, y, tall)), out = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    for (let k = 0; k < BEND; k++) {
      const t = k / BEND, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      out.push([f(0), f(1)]);
    }
  }
  return [...out, p[p.length - 1]];
}

/* ---------- Little ink drawings ---------- */

const INKED = {
  tree(c, x, y, s) {
    shape(c, '#9b6b3e', INK, p => p.rect(x - 2.5 * s, y - 8 * s, 5 * s, 12 * s), 1.8);
    for (const [dx, dy, r] of [[-8, -14, 9], [8, -14, 9], [0, -23, 11]]) oval(c, x + dx * s, y + dy * s, r * s, r * .9 * s, '#8fa35b', INK, 1.8);
    c.beginPath(); c.arc(x - 1 * s, y - 24 * s, 5 * s, Math.PI * 1.1, Math.PI * 1.6); c.stroke();
  },
  pond(c, x, y, s) {
    shape(c, '#a9cfcb', INK, p => { p.moveTo(x - 34 * s, y); p.bezierCurveTo(x - 36 * s, y - 20 * s, x - 4 * s, y - 15 * s, x + 8 * s, y - 18 * s); p.bezierCurveTo(x + 36 * s, y - 22 * s, x + 40 * s, y + 10 * s, x + 14 * s, y + 12 * s); p.bezierCurveTo(x - 4 * s, y + 13 * s, x - 32 * s, y + 18 * s, x - 34 * s, y); }, 2);
    waves(c, x - 17 * s, y - 4 * s, 2);
  },
  palm(c, x, y, s) {
    shape(c, '#b98a50', INK, p => { p.moveTo(x - 4 * s, y + 3 * s); p.quadraticCurveTo(x - 3 * s, y - 16 * s, x + 5 * s, y - 30 * s); p.lineTo(x + 10 * s, y - 28 * s); p.quadraticCurveTo(x + 3 * s, y - 14 * s, x + 4 * s, y + 3 * s); p.closePath(); }, 1.8);
    for (const a of [-2.9, -2.3, -1.2, -.5, .15, 2.75]) leaf(c, x + 7 * s, y - 29 * s, 23 * s, a, '#8dab5f', INK);
  },
  peak(c, x, y, s) {
    shape(c, '#cfc3a6', INK, p => { p.moveTo(x - 36 * s, y); p.lineTo(x - 5 * s, y - 52 * s); p.lineTo(x + 8 * s, y - 40 * s); p.lineTo(x + 34 * s, y); p.closePath(); }, 2);
    shape(c, '#fbf6e6', INK, p => { p.moveTo(x - 17 * s, y - 32 * s); p.lineTo(x - 5 * s, y - 52 * s); p.lineTo(x + 8 * s, y - 40 * s); p.lineTo(x + 13 * s, y - 32 * s); p.lineTo(x + 5 * s, y - 34 * s); p.lineTo(x, y - 27 * s); p.lineTo(x - 8 * s, y - 34 * s); p.closePath(); }, 1.6);
    c.lineWidth = 1.4; for (const k of [0, 1, 2]) { c.beginPath(); c.moveTo(x + (9 + k * 6) * s, y - (25 - k * 8) * s); c.lineTo(x + (2 + k * 6) * s, y - 4 * s); c.stroke(); }
  },
  cave(c, x, y, s) {
    shape(c, '#a89a92', INK, p => { p.moveTo(x - 36 * s, y); p.quadraticCurveTo(x - 36 * s, y - 40 * s, x - 8 * s, y - 43 * s); p.quadraticCurveTo(x + 32 * s, y - 45 * s, x + 37 * s, y); p.closePath(); }, 2);
    shape(c, '#2d2230', INK, p => { p.moveTo(x - 15 * s, y); p.quadraticCurveTo(x - 16 * s, y - 27 * s, x, y - 28 * s); p.quadraticCurveTo(x + 17 * s, y - 27 * s, x + 16 * s, y); p.closePath(); }, 1.8);
    oval(c, x - 5 * s, y - 13 * s, 2 * s, 2.8 * s, '#f7dc7a'); oval(c, x + 5 * s, y - 13 * s, 2 * s, 2.8 * s, '#f7dc7a');
  },
  skull(c, x, y, s) {
    shape(c, '#efe4c6', INK, p => { p.arc(x, y - 18 * s, 17 * s, Math.PI * .86, Math.PI * .14); p.lineTo(x + 9 * s, y); p.lineTo(x - 9 * s, y); p.closePath(); }, 2);
    for (const k of [-1, 1]) oval(c, x + k * 7 * s, y - 17 * s, 4.6 * s, 5.4 * s, INK);
    shape(c, INK, null, p => { p.moveTo(x, y - 12 * s); p.lineTo(x - 3 * s, y - 7 * s); p.lineTo(x + 3 * s, y - 7 * s); });
    c.lineWidth = 1.5; for (const k of [-3, 3]) { c.beginPath(); c.moveTo(x + k * s, y - 4 * s); c.lineTo(x + k * s, y); c.stroke(); }
  },
  arch(c, x, y, s) {
    for (const k of [-22, -2, 18]) { shape(c, '#c9bda2', INK, p => p.rect(x + k * s, y - 30 * s, 8 * s, 30 * s), 1.8); shape(c, '#d8cdb2', INK, p => p.rect(x + (k - 2) * s, y - 3 * s, 12 * s, 5 * s), 1.6); }
    shape(c, '#d8cdb2', INK, p => { p.moveTo(x - 27 * s, y - 29 * s); p.lineTo(x - 27 * s, y - 38 * s); p.lineTo(x + 14 * s, y - 38 * s); p.lineTo(x + 19 * s, y - 33 * s); p.lineTo(x + 30 * s, y - 35 * s); p.lineTo(x + 30 * s, y - 29 * s); p.closePath(); }, 1.8);
  },
  ship(c, x, y, s) {
    c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y - 8 * s); c.lineTo(x, y - 58 * s); c.stroke();
    shape(c, '#fbf3dc', INK, p => { p.moveTo(x - 23 * s, y - 50 * s); p.quadraticCurveTo(x + 2 * s, y - 42 * s, x + 23 * s, y - 50 * s); p.quadraticCurveTo(x + 14 * s, y - 32 * s, x + 25 * s, y - 14 * s); p.quadraticCurveTo(x, y - 22 * s, x - 25 * s, y - 14 * s); p.quadraticCurveTo(x - 14 * s, y - 32 * s, x - 23 * s, y - 50 * s); }, 2);
    shape(c, RED, INK, p => { p.moveTo(x, y - 58 * s); p.lineTo(x + 17 * s, y - 63 * s); p.lineTo(x, y - 68 * s); p.closePath(); }, 1.6);
    shape(c, '#a8703f', INK, p => { p.moveTo(x - 33 * s, y - 13 * s); p.quadraticCurveTo(x, y - 4 * s, x + 35 * s, y - 15 * s); p.quadraticCurveTo(x + 27 * s, y + 10 * s, x + 12 * s, y + 10 * s); p.lineTo(x - 16 * s, y + 10 * s); p.quadraticCurveTo(x - 29 * s, y + 6 * s, x - 33 * s, y - 13 * s); }, 2);
    waves(c, x - 38 * s, y + 13 * s, 4);
  },
  serpent(c, x, y, s) {
    for (const [dx, r] of [[34, 9], [12, 13]]) shape(c, '#7fa39a', INK, p => { p.arc(x + dx * s, y, r * s, Math.PI, 0); p.lineTo(x + (dx + r * .45) * s, y); p.arc(x + dx * s, y, r * .45 * s, 0, Math.PI, true); p.closePath(); }, 2);
    shape(c, '#7fa39a', INK, p => { p.moveTo(x - 24 * s, y); p.bezierCurveTo(x - 25 * s, y - 18 * s, x - 14 * s, y - 26 * s, x - 25 * s, y - 33 * s); p.lineTo(x - 42 * s, y - 31 * s); p.bezierCurveTo(x - 47 * s, y - 43 * s, x - 27 * s, y - 50 * s, x - 15 * s, y - 41 * s); p.bezierCurveTo(x - 1 * s, y - 29 * s, x - 14 * s, y - 14 * s, x - 11 * s, y); p.closePath(); }, 2);
    oval(c, x - 27 * s, y - 39 * s, 2 * s, 2.4 * s, INK);
    waves(c, x - 34 * s, y + 5 * s, 5);
  },
  compass(c, x, y, s) {
    oval(c, x, y, 42 * s, 42 * s, '#f5e5bd', INK, 2.4); oval(c, x, y, 35 * s, 35 * s, null, INK, 1.2);
    for (const [turn, long, fill] of [[.785, 24, '#d3b780'], [0, 48, RED]]) for (let i = 0; i < 4; i++) {
      c.save(); c.translate(x, y); c.rotate(turn + i * Math.PI / 2);
      shape(c, fill === RED && i === 0 ? RED : '#f5e5bd', INK, p => { p.moveTo(0, -long * s); p.lineTo(7 * s, -7 * s); p.lineTo(0, 0); p.closePath(); }, 1.5);
      shape(c, fill === RED ? INK : fill, INK, p => { p.moveTo(0, -long * s); p.lineTo(-7 * s, -7 * s); p.lineTo(0, 0); p.closePath(); }, 1.5);
      c.restore();
    }
    c.font = `${17 * s}px 'Bowlby One', sans-serif`; c.textAlign = 'center'; c.fillStyle = INK; c.fillText('N', x, y - 52 * s);
  },
};
function waves(c, x, y, n) { c.strokeStyle = INK; c.lineWidth = 1.7; c.lineCap = 'round'; for (let i = 0; i < n; i++) { c.beginPath(); c.arc(x + 9 + i * 18, y + 4, 8, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); } }

function chest(c, x, y, s, open) {
  if (open) {
    shape(c, 'rgb(255 214 90 / .45)', null, p => p.arc(x, y - 16 * s, 40 * s, 0, TAU));
    shape(c, '#8a5628', INK, p => { p.moveTo(x - 25 * s, y - 20 * s); p.quadraticCurveTo(x - 27 * s, y - 45 * s, x, y - 46 * s); p.quadraticCurveTo(x + 27 * s, y - 45 * s, x + 25 * s, y - 20 * s); p.closePath(); });
    for (const [dx, dy] of [[-15, -21], [-5, -26], [6, -25], [15, -20], [0, -19]]) oval(c, x + dx * s, y + dy * s, 7 * s, 6 * s, '#ffcf57', '#7c4a10', 1.8);
  } else shape(c, '#a86c35', INK, p => { p.moveTo(x - 25 * s, y - 18 * s); p.quadraticCurveTo(x - 25 * s, y - 37 * s, x, y - 37 * s); p.quadraticCurveTo(x + 25 * s, y - 37 * s, x + 25 * s, y - 18 * s); p.closePath(); });
  shape(c, '#a86c35', INK, p => p.roundRect(x - 25 * s, y - 18 * s, 50 * s, 24 * s, 3));
  for (const k of [-17, 12]) shape(c, '#e0a63b', INK, p => p.rect(x + k * s, y - 18 * s, 5 * s, 24 * s), 1.5);
  if (!open) shape(c, '#ffd76a', INK, p => p.roundRect(x - 5 * s, y - 22 * s, 10 * s, 11 * s, 2), 1.8);
}

/** Sheet of paper with torn edges. */
function sheet(w, h) {
  const rnd = seeded(41), pts = [];
  const side = (x0, y0, x1, y1) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 27); for (let i = 0; i < n; i++) { const t = i / n, deep = rnd() < .09 ? 13 : 4.5, ux = y1 - y0, uy = x0 - x1, d = Math.hypot(ux, uy), j = -(rnd() * deep); pts.push([x0 + (x1 - x0) * t + ux / d * j, y0 + (y1 - y0) * t + uy / d * j]); } };
  side(0, 0, w, 0); side(w, 0, w, h); side(w, h, 0, h); side(0, h, 0, 0);
  const p = new Path2D(); pts.forEach(([x, y]) => p.lineTo(x, y)); p.closePath();
  return p;
}

const WASH = { ruins: '190 196 130', shore: '246 214 140', cave: '176 160 156', peak: '226 234 232', hoard: '226 168 88' };
const SCENERY = [
  ['tree', 78, 452, 1], ['tree', 186, 566, .9], ['tree', 226, 552, .8], ['arch', 322, 478, 1], ['tree', 98, 392, 1.05], ['tree', 84, 300, .9], ['tree', 262, 350, 1], ['tree', 318, 388, .9],
  ['palm', 160, 190, 1], ['palm', 296, 112, .95], ['palm', 430, 112, 1], ['palm', 396, 222, .95], ['palm', 556, 178, 1],
  ['pond', 330, 292, 1], ['tree', 286, 268, .8], ['tree', 372, 300, .75], ['cave', 590, 392, 1.05], ['skull', 428, 468, .95], ['skull', 610, 570, .8],
  ['peak', 612, 300, .95], ['peak', 650, 232, 1.1], ['peak', 792, 318, 1], ['peak', 850, 372, .85], ['peak', 748, 208, .8],
];
const AT_SEA = [['compass', 82, 96, 1], ['ship', 902, 572, 1], ['serpent', 655, 92, 1]];
const NAMES = { ruins: [232, 590], shore: [330, 60], cave: [520, 585], peak: [890, 455], hoard: [880, 105] };
const NAMES_TALL = { ruins: [564, 714], shore: [90, 498], cave: [386, 437], peak: [432, 74], hoard: [104, 112] };

/** Everything that never moves: table, paper, sea, island and scenery. c is scaled to map units; the table fills x0..x1, y0..y1. */
function paintMap(c, tall, x0, y0, x1, y1, unit) {
  const [w, h] = mapSize(tall), rnd = seeded(9), path = trail(tall), P = (x, y) => place(x, y, tall);
  c.fillStyle = '#4a3124'; c.fillRect(x0, y0, x1 - x0, y1 - y0);                                       // wooden table
  for (let y = y0, i = 0; y < y1; y += 92, i++) {
    c.fillStyle = ['#50362a', '#452d21', '#4c3326'][i % 3]; c.fillRect(x0, y, x1 - x0, 92); c.fillStyle = '#2e1d14'; c.fillRect(x0, y, x1 - x0, 3);
    c.strokeStyle = 'rgb(30 17 10 / .35)'; c.lineWidth = 2;
    for (let k = 0; k < 4; k++) { const yy = y + 14 + rnd() * 66, xx = x0 + rnd() * (x1 - x0), l = 120 + rnd() * 320; c.beginPath(); c.moveTo(xx, yy); c.bezierCurveTo(xx + l * .3, yy - 7, xx + l * .6, yy + 7, xx + l, yy); c.stroke(); }
  }
  const paper = sheet(w, h);
  c.save(); c.translate(7, 12); c.fillStyle = 'rgb(15 8 4 / .5)'; c.fill(paper); c.restore();
  c.fillStyle = PAPER; c.fill(paper);
  c.save(); c.clip(paper);
  for (let i = 0; i < 9; i++) oval(c, rnd() * w, rnd() * h, 50 + rnd() * 100, 40 + rnd() * 70, 'rgb(190 140 70 / .09)');

  const coast = (extra, colour, wobble = 0) => {                                                        // the island is a fat, bumpy line along the trail
    const r = seeded(23); c.fillStyle = c.strokeStyle = colour; c.lineCap = c.lineJoin = 'round';
    c.lineWidth = 2 * (70 + extra); c.beginPath(); path.forEach(([x, y]) => c.lineTo(x, y)); c.stroke();
    c.beginPath();
    for (let i = 0; i < path.length; i += 5) { const a = r() * TAU, [x, y] = path[i], q = 26 + r() * 16 + extra + wobble; const cx = x + Math.cos(a) * 56, cy = y + Math.sin(a) * 56; c.moveTo(cx + q, cy); c.arc(cx, cy, q, 0, TAU); }
    for (const [x, y, q] of [[330, 290, 110], [600, 350, 118], [560, 300, 90], [300, 480, 60]]) { const [px, py] = P(x, y); c.moveTo(px + q + extra, py); c.arc(px, py, q + extra, 0, TAU); }
    c.fill();
  };
  coast(58, '#d9cda0'); coast(56, '#dfd2a4'); coast(38, '#cfc69d'); coast(36, '#d6cca1'); coast(20, '#b9b78f'); coast(18, '#cbc69c');   // ripples
  coast(3, INK); coast(0, '#e9d8a4');

  c.save(); c.beginPath(); c.lineWidth = 130; c.lineCap = c.lineJoin = 'round';                            // a watercolour tint for each land
  for (const land of Object.keys(LANDS)) {
    const own = SPOTS.map(([x, y], i) => LEVELS[i].land === land && P(x, y)).filter(Boolean);
    for (const [wide, al] of [[1, .42], [.72, .3]]) {
      const r = seeded(land.length * 7); c.fillStyle = `rgb(${WASH[land]} / ${al})`; c.beginPath();
      own.forEach(([x, y], n) => { const [nx, ny] = own[n + 1] || [x, y]; for (let k = 0; k < 7; k++) { const t = k / 7, q = (30 + r() * 24) * wide, cx = x + (nx - x) * t + (r() - .5) * 46 * wide, cy = y + (ny - y) * t + (r() - .5) * 46 * wide; c.moveTo(cx + q, cy); c.arc(cx, cy, q, 0, TAU); } });
      c.fill();
    }
  }
  c.restore();
  for (let i = 0; i < 70; i++) {                                                                        // waves on open water
    const x = rnd() * w, y = rnd() * h;
    if (path.some(([a, b]) => Math.hypot(a - x, b - y) < 172) || AT_SEA.some(([, a, b]) => { const [px, py] = P(a, b); return Math.hypot(px - x, py - y) < 84; })) continue;
    c.globalAlpha = .45; waves(c, x, y, 2); c.globalAlpha = 1;
  }
  const things = [...SCENERY, ...AT_SEA].map(([k, x, y, s]) => [k, ...P(x, y), s]).sort((a, b) => a[2] - b[2]);
  for (const [k, x, y, s] of things) INKED[k](c, x, y, s);
  c.font = "600 21px 'Grandstander', sans-serif"; c.textAlign = 'center'; c.lineJoin = 'round';
  for (const [k, [x, y]] of Object.entries(tall ? NAMES_TALL : NAMES)) { c.strokeStyle = 'rgb(236 213 160 / .85)'; c.lineWidth = 6; c.strokeText(LANDS[k].name, x, y); c.fillStyle = '#6b4526'; c.fillText(LANDS[k].name, x, y); }

  c.lineWidth = 2; for (const t of [1 / 3, 2 / 3]) {                                                     // fold marks
    const [a, b, d, e] = [w * t, 0, w * t + 4, h]; c.strokeStyle = 'rgb(110 70 30 / .2)'; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); c.strokeStyle = 'rgb(255 248 225 / .4)'; c.beginPath(); c.moveTo(a + 2.5, b); c.lineTo(d + 2.5, e); c.stroke();
  }
  c.strokeStyle = 'rgb(110 70 30 / .2)'; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2 + 3); c.stroke(); c.strokeStyle = 'rgb(255 248 225 / .4)'; c.beginPath(); c.moveTo(0, h / 2 + 2.5); c.lineTo(w, h / 2 + 5.5); c.stroke();
  for (const [lw, al] of [[80, .07], [50, .1], [26, .16], [11, .3]]) { c.strokeStyle = `rgb(122 70 24 / ${al})`; c.lineWidth = lw; c.stroke(paper); }   // browned edges
  c.restore();
  c.strokeStyle = '#7a5228'; c.lineWidth = 2; c.stroke(paper);
}

/** The trail up to a point (walked) and the rest (still to find), the X, and the chest. */
function drawTrail(c, tall, walked, found) {
  const path = trail(tall), end = Math.round(walked * BEND), [ex, ey] = path[path.length - 1];
  const dots = (a, b, colour, width) => { if (b - a < 1) return; c.strokeStyle = colour; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash([11, 13]); c.beginPath(); for (let i = a; i <= b; i++) c.lineTo(...path[i]); c.stroke(); c.setLineDash([]); };
  dots(end, path.length - 1, 'rgb(74 50 34 / .34)', 3.5);
  dots(0, end, '#fbe3c0', 10); dots(0, end, '#d8503f', 6);
  c.strokeStyle = RED; c.lineCap = 'round';
  for (const [a, b, w] of [[-1, -1, 13], [1, -1, 12]]) { c.lineWidth = w; c.beginPath(); c.moveTo(ex + a * 29, ey + b * 27); c.quadraticCurveTo(ex + a * 3, ey + 4, ex - a * 28, ey - b * 29); c.stroke(); }
  const [cx, cy] = tall ? [ex + 84, ey + 26] : [ex + 66, ey + 46];
  chest(c, cx, cy, 1.05, found);
}
