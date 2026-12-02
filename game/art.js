'use strict';

/* Art for the levels and the character. Everything is drawn here; there are no image files. */

const LINE = '#3a2b26', TAU = Math.PI * 2;
const CORAL = { body: '#ec7f78', light: '#f9b3ac', line: '#a83f39' };
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- What the character can wear. stars: how many you need to unlock it. ---------- */

const COLOURS = {
  navy: { name: 'Navy', body: '#2b3a5e', light: '#52658f', line: '#151d33' },
  teal: { name: 'Teal', body: '#1d7a7c', light: '#4fa9a8', line: '#0c4143' },
  moss: { name: 'Moss', body: '#557a34', light: '#86a85f', line: '#2c4418' },
  plum: { name: 'Plum', body: '#673f7c', light: '#9772ab', line: '#361d43' },
  bark: { name: 'Bark', body: '#8a5a34', light: '#b98a60', line: '#4a2c14' },
  sky: { name: 'Sky', body: '#3d86c0', light: '#7db5e0', line: '#1c4568' },
  coal: { name: 'Coal', body: '#3b3b44', light: '#6d6d79', line: '#17171d' },
  cloud: { name: 'Cloud', body: '#f3ecdc', light: '#ffffff', line: '#5d5346', eye: '#2b3a5e' },
};
const EYES = {
  round: { name: 'Round' }, sleepy: { name: 'Sleepy' }, fierce: { name: 'Fierce' },
  patch: { name: 'Eyepatch', stars: 4 }, starry: { name: 'Starry', stars: 10 },
};
const SCARVES = {
  none: { name: 'No scarf' }, amber: { name: 'Amber', fill: '#f0a53a' }, sea: { name: 'Sea', fill: '#3fb0a8' },
  snow: { name: 'Snow', fill: '#f5efe0', stars: 7 }, royal: { name: 'Royal', fill: '#8b56b5', stars: 16 },
};
const HATS = {
  none: { name: 'No hat' },
  sprout: { name: 'Sprout', ink: ['#8fb552', '#6d9440'], draw(c, [a, b], line) {
    c.strokeStyle = line; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(1, -25, 0, -29); c.stroke();
    leaf(c, 0, -28, 19, -.45, a, line); leaf(c, 0, -28, 16, Math.PI + .5, b, line);
  } },
  explorer: { name: 'Explorer', ink: ['#c99a55', '#7d5426'], draw(c, [a, b], line) {
    shape(c, a, line, p => { p.moveTo(-14, -14); p.bezierCurveTo(-15, -37, 15, -37, 14, -14); p.closePath(); });
    shape(c, b, null, p => { p.moveTo(-14, -20); p.quadraticCurveTo(0, -16, 14, -20); p.lineTo(14, -14); p.lineTo(-14, -14); });
    oval(c, 0, -13, 25, 6, a, line);
  } },
  bandana: { name: 'Bandana', ink: ['#2f9a8f', '#f7efda'], draw(c, [a, b], line) {
    shape(c, a, line, p => { p.moveTo(-18, -7); p.lineTo(-31, -3); p.lineTo(-27, -11); p.lineTo(-33, -16); p.closePath(); });
    shape(c, a, line, p => { p.arc(0, 0, R + 1, Math.PI * 1.1, Math.PI * 1.9); p.quadraticCurveTo(0, -13, -20, -6.5); p.closePath(); });
    for (const [x, y] of [[-9, -14], [0, -17], [9, -14]]) oval(c, x, y, 1.9, 1.9, b);
  } },
  pirate: { name: 'Captain', stars: 6, ink: ['#33313c', '#f7efda'], draw(c, [a, b], line) {
    shape(c, a, line, p => { p.moveTo(-28, -10); p.quadraticCurveTo(-18, -34, 0, -33); p.quadraticCurveTo(18, -34, 28, -10); p.quadraticCurveTo(0, -20, -28, -10); });
    c.strokeStyle = b; c.lineWidth = 2; c.beginPath(); c.moveTo(-24, -12.5); c.quadraticCurveTo(0, -21.5, 24, -12.5); c.stroke();
    oval(c, 0, -25.5, 4.2, 3.8, b); oval(c, -1.6, -25.5, 1, 1.2, a); oval(c, 1.6, -25.5, 1, 1.2, a);
  } },
  lamp: { name: 'Head lamp', stars: 13, ink: ['#6a4a2e', '#ffdf6b'], draw(c, [a, b], line) {
    c.strokeStyle = line; c.lineWidth = 8; c.lineCap = 'butt'; c.beginPath(); c.arc(0, 2, R - 1, Math.PI * 1.17, Math.PI * 1.83); c.stroke();
    c.strokeStyle = a; c.lineWidth = 4.5; c.stroke();
    oval(c, 0, -18, 8, 8, '#d9cdb5', line); oval(c, 0, -18, 4.8, 4.8, b);
  } },
  horns: { name: 'Horns', stars: 20, ink: ['#f0e2c0', '#8c8f99'], draw(c, [a, b], line) {
    for (const s of [-1, 1]) shape(c, a, line, p => { p.moveTo(s * 13, -11); p.quadraticCurveTo(s * 29, -13, s * 27, -34); p.quadraticCurveTo(s * 20, -22, s * 8, -18); p.closePath(); });
    shape(c, b, line, p => { p.arc(0, 0, R + 1, Math.PI * 1.16, Math.PI * 1.84); p.quadraticCurveTo(0, -16, -18, -9); p.closePath(); });
  } },
  crown: { name: 'Crown', stars: 30, ink: ['#f5b52e', '#d8455a'], draw(c, [a, b], line) {
    shape(c, a, line, p => { p.moveTo(-15, -12); p.lineTo(-18, -32); p.lineTo(-8, -23); p.lineTo(0, -36); p.lineTo(8, -23); p.lineTo(18, -32); p.lineTo(15, -12); p.quadraticCurveTo(0, -17, -15, -12); });
    oval(c, 0, -21, 3, 3.4, b, line, 1.4);
  } },
};

/* ---------- The five lands ---------- */

const LANDS = {
  ruins: { name: 'Mossy ruins', out: '#435a39', litter: ['#3b5132', '#4a633f', '#506b43'], scrap: 'leaf', floor: '#eed8a8', patch: '#f6e6c0', seam: '160 115 60', shade: '110 72 34', stones: ['#aaa198', '#b5aca2', '#9f968d'], side: '#7b7169', plant: 'leaf', tones: [['#4c6638', '#567340'], ['#6f8f45', '#7b9c4c'], ['#9ab85c', '#8aac52']] },
  shore: { name: 'Golden shore', out: '#267883', litter: ['#3b929c', '#1f6973', '#57a9b0'], scrap: 'wave', floor: '#f2d89c', patch: '#fbecc4', seam: '190 135 60', shade: '130 85 35', stones: ['#d6b587', '#cba878', '#dfc297'], side: '#a27f52', plant: 'leaf', tones: [['#237048', '#2d8054'], ['#459c62', '#52aa6e'], ['#8ccf87', '#79c27a']] },
  cave: { name: 'Lightless caves', out: '#22263d', litter: ['#1b1f33', '#2b3150', '#333a5e'], scrap: 'pebble', floor: '#908ba6', patch: '#a6a1ba', seam: '50 42 82', shade: '35 28 62', stones: ['#69657f', '#75708c', '#5f5b76'], side: '#433f59', plant: 'shard', tones: [['#1f7f8c', '#2a93a0'], ['#3fb7bf', '#57c8cc'], ['#a6efe9', '#8be4e0']] },
  peak: { name: 'Frozen peak', out: '#3c6a89', litter: ['#34607d', '#4a7b9b', '#5c8fae'], scrap: 'pebble', floor: '#d5e6ef', patch: '#eff8fc', seam: '90 140 172', shade: '60 100 130', stones: ['#b3cbd9', '#c3d8e4', '#a6c0d0'], side: '#7796aa', plant: 'shard', tones: [['#659cbc', '#76accb'], ['#a0cfe4', '#b3dcee'], ['#f0fbff', '#def4fc']] },
  hoard: { name: 'The hoard', out: '#582a30', litter: ['#4b2328', '#69363d', '#7a454c'], scrap: 'pebble', floor: '#ecc06c', patch: '#f7d994', seam: '165 100 25', shade: '120 65 15', stones: ['#cf9a41', '#dcaa52', '#c08b35'], side: '#8a5a1f', plant: 'shard', tones: [['#8f2f3c', '#a03a47'], ['#c8505c', '#d8606c'], ['#f9b9b0', '#f49f98']] },
};

/* ---------- Small shapes ---------- */

function shape(c, fill, line, draw, width = 2.4) {
  c.beginPath(); draw(c);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (line) { c.strokeStyle = line; c.lineWidth = width; c.lineJoin = 'round'; c.stroke(); }
}
const oval = (c, x, y, rx, ry, fill, line, width = 2.5) => shape(c, fill, line, p => p.ellipse(x, y, rx, ry, 0, 0, TAU), width);

function star(c, x, y, r, fill, line, width = 2) {
  shape(c, fill, line, p => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, q = i % 2 ? r * .46 : r; p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } p.closePath(); }, width);
}

function leaf(c, x, y, len, angle, fill, line = '#33442a') {
  c.save(); c.translate(x, y); c.rotate(angle);
  shape(c, fill, line, p => { p.moveTo(0, 0); p.quadraticCurveTo(len * .45, -len * .36, len, 0); p.quadraticCurveTo(len * .45, len * .36, 0, 0); }, 1.6);
  c.beginPath(); c.moveTo(len * .12, 0); c.lineTo(len * .8, 0); c.lineWidth = 1; c.stroke();
  c.restore();
}

/** A clump at the edge of the arena: leaves, or crystals in the cave, on the peak and in the hoard. */
function clump(c, x, y, size, rnd, land) {
  for (const [ring, [n, reach]] of [[11, 1], [8, .72], [5, .42]].entries()) {
    const turn = rnd() * TAU;
    for (let i = 0; i < n; i++) {
      const a = turn + i / n * TAU + rnd() * .3, len = size * reach * (.8 + rnd() * .3), fill = land.tones[ring][i % 2];
      if (land.plant === 'leaf') { leaf(c, x, y, len, a, fill); continue; }
      c.save(); c.translate(x, y); c.rotate(a); const w = len * .15;
      shape(c, fill, LINE, p => { p.moveTo(0, -w * .6); p.lineTo(len * .74, -w); p.lineTo(len, 0); p.lineTo(len * .74, w); p.lineTo(0, w * .6); p.closePath(); }, 1.6);
      c.strokeStyle = 'rgb(255 255 255 / .45)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(len * .2, 0); c.lineTo(len * .72, -w * .25); c.stroke();
      c.restore();
    }
  }
}

function stone(c, x, y, w, h, rnd, land, shadow) {
  if (shadow) { c.fillStyle = `rgb(${land.shade} / .28)`; c.beginPath(); c.roundRect(x + 5, y + 9, w + 3, h, 12); c.fill(); }
  const face = 11;
  shape(c, land.side, null, p => p.roundRect(x, y, w, h, 9));
  shape(c, land.stones[Math.floor(rnd() * 3)], null, p => p.roundRect(x, y, w, h - face, 9));
  shape(c, null, 'rgb(255 250 235 / .35)', p => p.roundRect(x + 4, y + 4, w - 8, h - face - 8, 6));
  c.strokeStyle = 'rgb(58 43 38 / .45)'; c.lineWidth = 1.8;
  for (let i = 0; i < 2 + w / 130; i++) {
    let a = x + w * (.12 + rnd() * .76), b = y + (i % 2 ? h - face : 0);
    c.beginPath(); c.moveTo(a, b);
    for (let k = 0; k < 3; k++) { a += (rnd() - .5) * 13; b += (i % 2 ? -1 : 1) * (3 + rnd() * Math.min(h, 90) * .09); c.lineTo(a, b); }
    c.stroke();
  }
  shape(c, null, LINE, p => p.roundRect(x, y, w, h, 9), 2.6);
}

function coin(c, x, y, t) {
  const pulse = calm.matches ? 0 : Math.sin(t * 4) * 2;
  c.save(); c.translate(x, y);
  c.strokeStyle = '#e39a1c'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU, r0 = COIN_R + 7 + pulse, r1 = r0 + (i % 2 ? 4 : 8);
    c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); c.stroke();
  }
  oval(c, 2, COIN_R + 3, COIN_R * .9, 4, 'rgb(60 35 20 / .25)');
  c.scale(calm.matches ? 1 : .82 + .18 * Math.cos(t * 3), 1);
  oval(c, 0, 0, COIN_R, COIN_R, '#f5b52e', '#7c4a10'); oval(c, 0, 0, COIN_R - 5, COIN_R - 5, '#ffcf57', '#c9821a', 2);
  star(c, 0, 0, 7.4, '#fff2c4');
  c.restore();
}

/* ---------- The character. Every echo is the same drawing in coral, wearing the same things. ---------- */

function eyes(c, kind, ex, ey, white, body, line) {
  for (const s of [-1, 1]) {
    const x = ex + s * 5;
    if (kind === 'starry') { star(c, x, ey, 6, white === '#fffdf5' ? '#ffe9a0' : white); continue; }
    if (kind === 'patch' && s < 0) {
      c.strokeStyle = line; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 9, ey - 6); c.lineTo(x + 14, ey - 9); c.stroke();
      oval(c, x, ey + .5, 5, 5.6, line); continue;
    }
    oval(c, x, ey, 2.9, 4.9, white);
    if (kind === 'sleepy') { c.fillStyle = body; c.fillRect(x - 4, ey - 6, 8, 5.4); c.strokeStyle = line; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x - 3.6, ey - .6); c.lineTo(x + 3.6, ey - .6); c.stroke(); }
    if (kind === 'fierce') { c.strokeStyle = line; c.lineWidth = 2.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - s * 4, ey - 4.4); c.lineTo(x + s * 4.5, ey - 8); c.stroke(); }
  }
}

/** walk: distance covered, for the feet and the scarf. */
function blob(c, x, y, vx, vy, walk, look, ghost, dead) {
  const skin = ghost ? CORAL : COLOURS[look.colour], line = skin.line;
  const v = Math.hypot(vx, vy), go = Math.min(1, v / SPEED), ux = v > .05 ? vx / v : 0, uy = v > .05 ? vy / v : 0;
  c.save(); c.translate(x, y);
  oval(c, 2, R + 1, R * .95, 6, 'rgb(60 35 25 / .25)');
  const scarf = SCARVES[look.scarf].fill && (ghost ? CORAL.light : SCARVES[look.scarf].fill);
  if (scarf) {                                                        // the loose end streams out behind
    const bx = go > .1 ? -ux : -.9, by = go > .1 ? -uy * .8 : .45, len = 24 + 14 * go;
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [w, col] of [[11, line], [6.5, scarf]]) {
      c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(bx * 9, 8 + by * 6);
      for (let k = 1; k <= 5; k++) { const f = k / 5, wave = Math.sin(walk / 14 - k * 1.1) * 4.5 * f * (go + .25); c.lineTo(bx * (9 + len * f) - by * wave, 8 + by * (6 + len * f) + bx * wave + f * 3 * (1 - go)); }
      c.stroke();
    }
  }
  const swing = Math.sin(walk / 9) * 6 * go;
  oval(c, -7 + swing, R - 2, 6.5, 4.5, skin.body, line); oval(c, 7 - swing, R - 2, 6.5, 4.5, skin.body, line);
  c.save(); c.rotate(Math.atan2(uy, ux)); c.scale(1 + .09 * go, 1 - .07 * go); oval(c, 0, 0, R, R, skin.body, line, 2.8); c.restore();
  c.beginPath(); c.arc(0, 0, R - 5.5, Math.PI * 1.08, Math.PI * 1.45); c.strokeStyle = skin.light; c.lineWidth = 4; c.lineCap = 'round'; c.stroke();
  const white = (!ghost && skin.eye) || '#fffdf5', ex = ux * 6, ey = uy * 5 - 2;
  if (dead) {
    c.strokeStyle = white; c.lineWidth = 2.8;
    for (const s of [-6, 6]) { c.beginPath(); c.moveTo(s - 3, -5); c.lineTo(s + 3, 1); c.moveTo(s + 3, -5); c.lineTo(s - 3, 1); c.stroke(); }
  } else eyes(c, look.eyes, ex, ey, white, skin.body, line);
  if (scarf) {                                                        // wrapped right around, from edge to edge
    c.save(); c.beginPath(); c.arc(0, 0, R + .5, 0, TAU); c.clip();
    shape(c, scarf, line, p => { p.moveTo(-R - 3, 6); p.quadraticCurveTo(0, 10, R + 3, 6); p.lineTo(R + 3, 14); p.quadraticCurveTo(0, 18.5, -R - 3, 14); p.closePath(); }, 2.4);
    c.restore(); oval(c, 0, 0, R, R, null, line, 2.8);
  }
  oval(c, ux * 13 - (ux ? 0 : 14), 7 + uy * 3, 4.2, 4.2, skin.body, line, 2.2);
  const hat = HATS[look.hat];
  if (hat.draw) { c.save(); c.translate(ux * 2, uy); hat.draw(c, ghost ? [CORAL.light, '#fdded9'] : hat.ink, ghost ? line : LINE); c.restore(); }
  c.restore();
}

/* ---------- The arena ---------- */

/** Surroundings, floor, walls and blocks never move, so they are painted once per round. c is already scaled to the arena;
    x0, y0, x1, y1 is the part of the screen to fill, in arena units. */
function paintArena(c, g, x0, y0, x1, y1) {
  const land = LANDS[g.level.land], rnd = seeded(g.seed ^ 77), { w, h } = g;
  c.fillStyle = land.out; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let i = 0; i < (x1 - x0) * (y1 - y0) / 5200; i++) {
    const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0), fill = land.litter[i % 3], s = 24 + rnd() * 30;
    if (land.scrap === 'leaf') leaf(c, x, y, s, rnd() * TAU, fill);
    else if (land.scrap === 'wave') { c.strokeStyle = fill; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, s * .32, Math.PI * 1.1, Math.PI * 1.9); c.arc(x + s * .6, y, s * .32, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    else { c.save(); c.translate(x, y); c.rotate(rnd() * TAU); shape(c, fill, null, p => { p.moveTo(-s * .4, 0); p.lineTo(-s * .1, -s * .28); p.lineTo(s * .4, -s * .1); p.lineTo(s * .25, s * .25); p.lineTo(-s * .2, s * .28); p.closePath(); }); c.restore(); }
  }
  c.fillStyle = land.floor; c.fillRect(WALL / 2, WALL / 2, w - WALL, h - WALL);
  shape(c, land.patch, null, p => { for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, k = .84 + rnd() * .12; p.lineTo(w / 2 + Math.cos(a) * (w / 2 - WALL) * k, h / 2 + Math.sin(a) * (h / 2 - WALL) * k); } });
  c.strokeStyle = `rgb(${land.seam} / .24)`; c.lineWidth = 2; c.lineCap = 'round';
  for (let x = WALL; x < w - WALL; x += 62) for (let y = WALL; y < h - WALL; y += 62) {
    if (rnd() < .55) { c.beginPath(); c.moveTo(x + 4, y + rnd() * 4); c.lineTo(x + 56, y + rnd() * 4); c.stroke(); }
    if (rnd() < .55) { c.beginPath(); c.moveTo(x + rnd() * 4, y + 4); c.lineTo(x + rnd() * 4, y + 56); c.stroke(); }
    if (rnd() < .3) oval(c, x + rnd() * 60, y + rnd() * 60, 2 + rnd() * 2, 1.5, `rgb(${land.seam} / .34)`);
  }
  c.fillStyle = `rgb(${land.shade} / .22)`; c.fillRect(WALL, WALL, w - 2 * WALL, 10); c.fillRect(WALL, WALL, 7, h - 2 * WALL);
  const row = (len, put) => { for (let at = 0; at < len;) { let n = 50 + rnd() * 44; if (len - at - n < 46) n = len - at; put(at, n); at += n; } };
  row(h, (y, n) => stone(c, -2, y, WALL + 2, n, rnd, land)); row(h, (y, n) => stone(c, w - WALL, y, WALL + 2, n, rnd, land));
  row(w, (x, n) => stone(c, x, -2, n, WALL + 2, rnd, land)); row(w, (x, n) => stone(c, x, h - WALL, n, WALL + 2, rnd, land));
  if (g.level.gates) for (const side of [0, 1]) gate(c, g, side, rnd, land);
  for (const b of g.blocks) stone(c, b.x, b.y, b.w, b.h, rnd, land, true);
}

/** Plants or crystals on the walls. On dark levels they are drawn over the darkness. */
function paintClumps(c, g) {
  const land = LANDS[g.level.land], rnd = seeded(g.seed ^ 91), { w, h } = g;
  const mid = g.level.gates ? [] : g.tall ? [[w * .46, 0, 44], [w * .55, h, 42]] : [[0, h * .46, 46], [w, h * .55, 44]];
  const long = g.tall ? [[0, h * .33, 46], [w, h * .68, 48]] : [[w * .33, 2, 46], [w * .68, h, 48]];
  for (const [x, y, z] of [[8, 12, 74], [w - 8, 10, 70], [6, h - 8, 72], [w - 10, h - 10, 76], ...long, ...mid]) clump(c, x, y, z * (.9 + rnd() * .2), rnd, land);
}

/** An opening in a short wall, with a post on each side and marks that point the way out. */
function gate(c, g, side, rnd, land) {
  c.save();
  if (g.tall) { c.translate(g.w / 2, side ? g.h : 0); c.rotate(side ? -Math.PI / 2 : Math.PI / 2); } else { c.translate(side ? g.w : 0, g.h / 2); if (side) c.scale(-1, 1); }
  c.fillStyle = '#2a2030'; c.fillRect(-4, -GATE, WALL + 4, 2 * GATE);
  c.fillStyle = `rgb(${land.seam} / .35)`; c.fillRect(WALL - 13, -GATE, 13, 2 * GATE);
  c.strokeStyle = '#57c8cc'; c.lineWidth = 4; c.lineCap = 'round'; c.lineJoin = 'round';
  for (const y of [-24, 0, 24]) { c.beginPath(); c.moveTo(21, y - 7); c.lineTo(12, y); c.lineTo(21, y + 7); c.stroke(); }
  for (const s of [-1, 1]) stone(c, -6, s * (GATE + 13) - 17, WALL + 14, 34, rnd, land);
  c.restore();
}
