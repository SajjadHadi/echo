'use strict';

/* Rules. No drawing and no clock: the same level, seed and moves always give the same game. */

const HZ = 60;                    // steps per second, whatever the screen does
const ARRIVE = HZ;                // a new echo is harmless while it fades in
const R = 20, COIN_R = 17, WALL = 42;
const SPEED = 4.5;                // pixels per step
const TOUCH = 2 * R - 9;          // centres this close count as a hit; a little forgiving
const STREAK_TIME = 2.4 * HZ, STREAK_MAX = 5;
const GATE = 52;                  // half the width of a gate

/* A level is a place, its blocks and its twist. Blocks are a number (placed at random every round) or [x, y, w, h] on an
   864 by 540 arena, turned on its side for upright phones.
   every: seconds until a path comes back (10)     pace: how fast echoes walk, 1 is your speed
   grip: how quickly you change direction (0.35)   drift: coins roll, pixels per step
   gates: the two short walls are connected        dark: you only see what is near       gold: coins at once (1)
   goals: points for one, two and three stars. One star opens the next level. */
const LEVELS = [
  { id: 'first-steps', name: 'First steps', land: 'ruins', tip: 'Every 10 seconds, the path you just took comes back as a ghost.', blocks: 5, goals: [10, 40, 90] },
  { id: 'four-pillars', name: 'Four pillars', land: 'ruins', tip: 'Big stones make good hiding places, for you and for your ghosts.', blocks: [[186, 136, 88, 88], [590, 136, 88, 88], [186, 316, 88, 88], [590, 316, 88, 88]], goals: [15, 45, 95] },
  { id: 'short-memory', name: 'Short memory', land: 'ruins', tip: 'Ghosts arrive every 7 seconds here.', blocks: 4, every: 7, goals: [15, 35, 80] },
  { id: 'rolling-gold', name: 'Rolling gold', land: 'shore', tip: 'The coins roll. Cut them off instead of chasing.', blocks: 4, drift: 1.7, goals: [15, 45, 95] },
  { id: 'sea-gates', name: 'Sea gates', land: 'shore', tip: 'Walk out through one gate and you come in through the other. So do your ghosts.', gates: true, blocks: [[400, 104, 64, 92], [400, 344, 64, 92], [206, 225, 60, 90], [598, 225, 60, 90]], goals: [15, 40, 90] },
  { id: 'the-old-pier', name: 'The old pier', land: 'shore', tip: 'Long walls and narrow lanes. Mind where you leave a ghost.', blocks: [[146, 146, 232, 48], [486, 146, 232, 48], [146, 346, 232, 48], [486, 346, 232, 48]], goals: [15, 30, 60] },
  { id: 'lights-out', name: 'Lights out', land: 'cave', tip: 'You only see what is close. Coins and ghosts glow a little.', dark: true, blocks: 5, goals: [15, 35, 75] },
  { id: 'restless', name: 'Restless', land: 'cave', tip: 'The ghosts down here are faster than you are.', pace: 1.35, blocks: [[248, 118, 56, 118], [248, 304, 56, 118], [560, 118, 56, 118], [560, 304, 56, 118]], goals: [10, 25, 55] },
  { id: 'deep-gates', name: 'Deep gates', land: 'cave', tip: 'Dark, and the two gates are connected. Remember where they are.', dark: true, gates: true, blocks: [[180, 120, 140, 56], [544, 120, 140, 56], [180, 364, 140, 56], [544, 364, 140, 56]], goals: [15, 40, 80] },
  { id: 'thin-ice', name: 'Thin ice', land: 'peak', tip: 'You slide. Start turning before you need to.', grip: .055, blocks: [[196, 238, 64, 64], [604, 238, 64, 64]], goals: [15, 40, 90] },
  { id: 'avalanche', name: 'Avalanche', land: 'peak', tip: 'Ice, rolling coins, and a new ghost every 8 seconds.', grip: .075, drift: 1.4, every: 8, blocks: 3, goals: [10, 30, 80] },
  { id: 'the-hoard', name: 'The hoard', land: 'hoard', tip: 'Three coins at a time and a ghost every 6 seconds. How greedy are you?', gold: 3, every: 6, blocks: [[292, 146, 60, 60], [512, 146, 60, 60], [292, 334, 60, 60], [512, 334, 60, 60]], goals: [30, 75, 160] },
];

const starsFor = (level, score) => level.goals.filter(p => score >= p).length;

function seeded(s) {
  return () => {
    s = s + 0x6D2B79F5 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Nearest point of a block, and how far away it is. */
function nearest(b, x, y) {
  const nx = clamp(x, b.x, b.x + b.w), ny = clamp(y, b.y, b.y + b.h);
  return { nx, ny, d: Math.hypot(x - nx, y - ny) };
}

function newGame(seed, w, h, level) {
  const tall = h > w, g = { seed, w, h, tall, level, rnd: seeded(seed), every: (level.every || 10) * HZ, step: 0,
    x: w / 2, y: h / 2, px: w / 2, py: h / 2, vx: 0, vy: 0, blocks: [], gold: [], echoes: [], xs: [], ys: [],
    score: 0, taken: 0, streak: 0, streakLeft: 0, over: null, events: [] };
  if (Array.isArray(level.blocks)) g.blocks = level.blocks.map(([x, y, bw, bh]) => tall ? { x: y, y: x, w: bh, h: bw } : { x, y, w: bw, h: bh });
  else for (let tries = 0; g.blocks.length < level.blocks && tries < 3000; tries++) {
    const s = 58 + g.rnd() * 18, gap = WALL + 2 * R + 26;                       // always room to walk around a block
    const b = { x: gap + g.rnd() * (w - 2 * gap - s), y: gap + g.rnd() * (h - 2 * gap - s), w: s, h: s };
    const far = (x, y, d) => Math.hypot(b.x + s / 2 - x, b.y + s / 2 - y) > d;
    if (far(w / 2, h / 2, 125) && g.blocks.every(o => far(o.x + o.w / 2, o.y + o.h / 2, 155))) g.blocks.push(b);
  }
  for (let i = 0; i < (level.gold || 1); i++) g.gold.push(newCoin(g));
  return g;
}

/** Where an echo is: forwards along the recorded path, then backwards, forever. */
function echoIndex(e, step) {
  const n = e.xs.length, k = Math.floor((step - e.born) * e.pace) % (2 * (n - 1));
  return k < n ? k : 2 * (n - 1) - k;
}

function newCoin(g) {
  const m = WALL + COIN_R + 10, drift = g.level.drift || 0;
  let best = null, bestRoom = -Infinity;
  for (let i = 0; i < 60; i++) {
    const x = m + g.rnd() * (g.w - 2 * m), y = m + g.rnd() * (g.h - 2 * m);
    if (g.blocks.some(b => nearest(b, x, y).d < COIN_R + 8)) continue;
    const room = Math.min(Math.hypot(x - g.x, y - g.y) - 200, ...g.gold.map(c => Math.hypot(x - c.x, y - c.y) - 110),
      ...g.echoes.map(e => { const j = echoIndex(e, g.step); return Math.hypot(x - e.xs[j], y - e.ys[j]) - 90; }));
    if (room > bestRoom) { best = { x, y }; bestRoom = room; }
    if (room >= 0) break;
  }
  const a = drift ? g.rnd() * Math.PI * 2 : 0;
  return { ...best, vx: Math.cos(a) * drift, vy: Math.sin(a) * drift };
}

function roll(g, c) {
  const m = WALL + COIN_R + 3;
  c.x += c.vx; c.y += c.vy;
  if (c.x < m || c.x > g.w - m) { c.x = clamp(c.x, m, g.w - m); c.vx = -c.vx; }
  if (c.y < m || c.y > g.h - m) { c.y = clamp(c.y, m, g.h - m); c.vy = -c.vy; }
  for (const b of g.blocks) {
    const { nx, ny, d } = nearest(b, c.x, c.y);
    if (d === 0 || d >= COIN_R + 3) continue;
    const ux = (c.x - nx) / d, uy = (c.y - ny) / d, into = c.vx * ux + c.vy * uy;
    c.x = nx + ux * (COIN_R + 3); c.y = ny + uy * (COIN_R + 3);
    if (into < 0) { c.vx -= 2 * into * ux; c.vy -= 2 * into * uy; }
  }
}

/** Keep the hero on the floor. With gates, the middle of the two short walls is open and leads to the other side. */
function walls(g) {
  const edge = WALL + R, [a, b] = g.tall ? ['y', 'x'] : ['x', 'y'], A = g.tall ? g.h : g.w, B = g.tall ? g.w : g.h;
  const stop = (k, lo, hi) => { const v = clamp(g[k], lo, hi); if (v !== g[k]) { g[k] = v; g['v' + k] = 0; } };
  stop(b, edge, B - edge);
  if (g.level.gates) {
    const was = g['p' + a], lane = GATE - R;
    if (was < edge || was > A - edge) stop(b, B / 2 - lane, B / 2 + lane);      // already inside a gate
    if (Math.abs(g[b] - B / 2) <= lane) {
      const jump = g[a] < -R ? A + 2 * R : g[a] > A + R ? -A - 2 * R : 0;
      if (jump) { g[a] += jump; g['p' + a] = g[a]; }
      return;
    }
  }
  stop(a, edge, A - edge);
}

/** Advance one step. ix and iy are the wanted direction, length 0 to 1. */
function step(g, ix, iy) {
  g.events = [];
  if (g.over) return;
  const grip = g.level.grip || .35;
  g.px = g.x; g.py = g.y;
  g.vx += (ix * SPEED - g.vx) * grip;
  g.vy += (iy * SPEED - g.vy) * grip;
  g.x += g.vx; g.y += g.vy;
  for (const b of g.blocks) {
    const { nx, ny, d } = nearest(b, g.x, g.y);
    if (d === 0 || d >= R) continue;
    const ux = (g.x - nx) / d, uy = (g.y - ny) / d, into = g.vx * ux + g.vy * uy;
    g.x = nx + ux * R; g.y = ny + uy * R;
    if (into < 0) { g.vx -= into * ux; g.vy -= into * uy; }
  }
  walls(g);
  g.xs.push(g.x); g.ys.push(g.y);
  g.step++;

  if (g.xs.length === g.every) {
    g.echoes.push({ xs: g.xs, ys: g.ys, from: g.step - g.every, born: g.step, pace: g.level.pace || 1 });
    g.events.push({ type: 'echo', x: g.xs[0], y: g.ys[0] });
    g.xs = []; g.ys = [];
  }
  if (g.streakLeft > 0 && --g.streakLeft === 0) g.streak = 0;
  g.gold.forEach((c, i) => {
    if (c.vx || c.vy) roll(g, c);
    if (Math.hypot(g.x - c.x, g.y - c.y) >= R + COIN_R) return;
    const before = starsFor(g.level, g.score);
    g.streak = Math.min(STREAK_MAX, g.streak + 1);
    g.streakLeft = STREAK_TIME;
    g.score += g.streak; g.taken++;
    g.events.push({ type: 'coin', x: c.x, y: c.y, gain: g.streak });
    if (starsFor(g.level, g.score) > before) g.events.push({ type: 'star', stars: before + 1 });
    g.gold.splice(i, 1, newCoin({ ...g, gold: g.gold.filter(o => o !== c) }));
  });
  for (const e of g.echoes) {
    const i = echoIndex(e, g.step);
    if (g.step - e.born >= ARRIVE && Math.hypot(g.x - e.xs[i], g.y - e.ys[i]) < TOUCH) {
      g.over = { ago: Math.round((g.step - e.from - i) / HZ) };
      g.events.push({ type: 'over', x: g.x, y: g.y });
      return;
    }
  }
}

/** Open index.html#test to run this. */
function selfCheck() {
  const ok = (v, what) => { if (!v) throw new Error('Check failed: ' + what); };
  const inside = (b, x, y, r) => nearest(b, x, y).d < r - .01;
  const play = (level, seed, tall, seconds) => {
    const [w, h] = tall ? [540, 864] : [864, 540], g = newGame(seed, w, h, level), r = seeded(seed + 1), seen = [], at = level.name + ': ';
    let a = 0, crossed = 0;
    for (let s = 0; s < seconds * HZ; s++) {
      if (s % 40 === 0) a = r() < .5 ? (tall ? Math.PI / 2 : 0) + (r() < .5 ? Math.PI : 0) : r() * 7;       // often straight at the short walls
      g.over = null;                                            // keep going after a hit, to test long games
      const ox = g.x, oy = g.y;
      step(g, Math.cos(a), Math.sin(a));
      const leap = Math.hypot(g.x - ox, g.y - oy) > 100;
      crossed += leap;
      seen.push([g.x, g.y]);
      const [p, q, P, Q] = tall ? [g.y, g.x, h, w] : [g.x, g.y, w, h], lo = WALL + R - .01;
      ok(q >= lo && q <= Q - lo, at + 'hero stays inside the long walls');
      ok((p >= lo && p <= P - lo) || (level.gates && Math.abs(q - Q / 2) <= GATE - R + .01), at + 'hero only leaves through a gate');
      ok(!g.blocks.some(b => inside(b, g.x, g.y, R)), at + 'hero stays out of the blocks');
      ok(g.gold.length === (level.gold || 1) && g.gold.every(c => !g.blocks.some(b => inside(b, c.x, c.y, COIN_R))), at + 'coins never touch a block');
      ok(g.gold.every(c => c.x > WALL + COIN_R && c.x < w - WALL - COIN_R && c.y > WALL + COIN_R && c.y < h - WALL - COIN_R), at + 'coins stay on the floor');
    }
    return { g, seen, crossed };
  };
  for (const level of LEVELS) {
    let crossed = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const tall = seed % 2 === 0, run = play(level, seed, tall, 32), { g, seen } = run, at = level.name + ': ';
      crossed += run.crossed;
      ok(g.blocks.length === (Array.isArray(level.blocks) ? level.blocks.length : level.blocks), at + 'every block fits');
      ok(g.blocks.every(b => !inside(b, g.w / 2, g.h / 2, R + 20)), at + 'the start is clear');
      ok(g.echoes.length === Math.floor(32 / (level.every || 10)), at + 'echoes arrive on time');
      for (const e of g.echoes) for (let i = 0; i < e.xs.length; i++) ok(e.xs[i] === seen[e.from + i][0] && e.ys[i] === seen[e.from + i][1], at + 'an echo repeats the exact path');
      for (const e of g.echoes) if (e.pace === 1) for (let k = 0; k < e.xs.length; k++) ok(echoIndex(e, e.born + k) === k && echoIndex(e, e.born + 2 * (e.xs.length - 1) - k) === k, at + 'forwards, then backwards');
      const again = play(level, seed, tall, 32).g;
      ok(again.score === g.score && again.x === g.x && again.y === g.y, at + 'same seed and moves give the same game');
    }
    ok(level.gates ? crossed > 0 : crossed === 0, level.name + ': gates work, and only where there are gates');
    ok(level.goals[0] < level.goals[1] && level.goals[1] < level.goals[2], level.name + ': goals go up');
  }
  ok(new Set(LEVELS.map(l => l.id)).size === LEVELS.length, 'every level has its own record');
  const still = newGame(5, 864, 540, LEVELS[0]);                // standing still: your own echo arrives on top of you
  still.gold = [{ x: 70, y: 70, vx: 0, vy: 0 }];
  while (!still.over && still.step < 20 * HZ) step(still, 0, 0);
  ok(still.over && still.step === still.every + ARRIVE, 'a new echo is harmless for one second, then it counts');
  return 'All checks passed';
}

if (typeof module !== 'undefined') module.exports = { LEVELS, HZ, newGame, step, echoIndex, nearest, selfCheck };
