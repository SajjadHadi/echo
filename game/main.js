'use strict';

/* Screens, saved progress, sound, controls and the frame loop. */

const $ = id => document.getElementById(id);
const canvas = $('c'), ctx = canvas.getContext('2d');

/* ---------- Saved progress ---------- */

const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private window: nothing is kept */ } } };
const save = { best: {}, look: { colour: 'navy', eyes: 'round', scarf: 'none', hat: 'none' }, at: 0, shown: 0, muted: false };
try { const old = JSON.parse(store.get('echo-save')); if (old) Object.assign(save, old, { look: { ...save.look, ...old.look } }); } catch { /* damaged save: start again */ }
if (!save.best['first-steps'] && Number(store.get('echo-best'))) save.best['first-steps'] = { score: Number(store.get('echo-best')), time: 0 };   // record from the first version
const keep = () => store.set('echo-save', JSON.stringify(save));

const WEAR = { colour: COLOURS, hat: HATS, eyes: EYES, scarf: SCARVES };
const bestOf = i => save.best[LEVELS[i].id] || { score: 0, time: 0 };
const starsOf = i => starsFor(LEVELS[i], bestOf(i).score);
const allStars = () => LEVELS.reduce((n, _, i) => n + starsOf(i), 0);
const isOpen = i => i === 0 || starsOf(i - 1) > 0;
const furthest = () => { let i = 0; while (i + 1 < LEVELS.length && isOpen(i + 1)) i++; return i; };
const found = () => starsOf(LEVELS.length - 1) > 0;
for (const k in WEAR) if (!WEAR[k][save.look[k]] || (WEAR[k][save.look[k]].stars || 0) > allStars()) save.look[k] = Object.keys(WEAR[k])[0];
save.at = clamp(save.at | 0, 0, furthest()); save.shown = clamp(+save.shown || 0, 0, furthest());

/* ---------- Screen state ---------- */

const view = { scale: 1, ox: 0, oy: 0, dpr: 1, still: document.createElement('canvas'), night: document.createElement('canvas'), front: document.createElement('canvas'), tall: false, hero: save.at };
let screen = 'map', g = null, mode = 'idle', bits = [], words = [], walk = 0, shake = 0, clock = 0, overAt = 0;

const starRow = n => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
const px = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v + 'px']));
const safeTop = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--t')) || 0;

function layout() {
  const W = innerWidth, H = innerHeight, bar = (H < 480 ? 50 : screen === 'level' ? 72 : 64) + safeTop();
  view.dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = view.still.width = W * view.dpr; canvas.height = view.still.height = H * view.dpr;
  document.body.classList.toggle('side', screen !== 'level' && H < 520 && W > H);
  const c = view.still.getContext('2d');
  c.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  let box;
  if (screen === 'level') {
    const pad = Math.max(10, Math.min(W, H) * .025);
    view.scale = Math.min((W - 2 * pad) / g.w, (H - bar - pad * 2) / g.h);
    view.ox = (W - g.w * view.scale) / 2;
    view.oy = bar + pad / 2 + (H - bar - pad * 1.5 - g.h * view.scale) / 2;
    const inset = WALL * view.scale, w = g.w * view.scale, h = g.h * view.scale;
    box = { left: view.ox + 60 * view.scale, top: Math.max(safeTop(), view.oy - bar + safeTop()), width: w - 120 * view.scale, height: bar - safeTop() };
    Object.assign($('panel').style, px({ left: view.ox + inset, top: view.oy + inset, width: w - 2 * inset, height: h - 2 * inset }));
    Object.assign($('hint').style, px({ left: W / 2, top: Math.min(view.oy + h - inset, H - 52) }));
    c.translate(view.ox, view.oy); c.scale(view.scale, view.scale);
    paintArena(c, g, -view.ox / view.scale, -view.oy / view.scale, (W - view.ox) / view.scale, (H - view.oy) / view.scale);
    if (g.level.dark) { view.front.width = canvas.width; view.front.height = canvas.height; const f = view.front.getContext('2d'); f.setTransform(c.getTransform()); paintClumps(f, g); } else paintClumps(c, g);
  } else {
    const side = document.body.classList.contains('side'), card = $('card').getBoundingClientRect();
    const aw = side ? W - 268 - 34 : W - 20, ah = side ? H - bar - 12 : card.top - bar - 14;
    view.tall = ah > aw;
    const [mw, mh] = mapSize(view.tall);
    view.scale = Math.min(aw / (mw + 8), ah / (mh + 14));
    view.ox = 10 + (aw - mw * view.scale) / 2; view.oy = bar + (ah - mh * view.scale) / 2;
    box = { left: Math.max(14, Math.min(view.ox, (W - 880) / 2)), top: safeTop(), width: 0, height: bar - safeTop() }; box.width = W - 2 * box.left;
    const d = clamp(54 * view.scale, 29, 58);
    document.documentElement.style.setProperty('--d', d + 'px');
    SPOTS.forEach(([x, y], i) => { const [a, b] = place(x, y, view.tall); Object.assign($('spots').children[i].style, px({ left: view.ox + a * view.scale, top: view.oy + b * view.scale })); });
    c.translate(view.ox, view.oy); c.scale(view.scale, view.scale);
    paintMap(c, view.tall, -view.ox / view.scale, -view.oy / view.scale, (W - view.ox) / view.scale, (H - view.oy) / view.scale);
  }
  Object.assign(document.querySelector('header').style, px(box));
}

function refresh() {
  const level = screen === 'level', map = screen === 'map', look = screen === 'look';
  const show = (id, on) => { $(id).hidden = !on; };
  show('back', !map); document.querySelector('.mark').hidden = !map && !(look && innerWidth > 480);
  show('score', level); show('streak', level); show('goal', level); show('total', !level); show('dress', map); show('spots', map); show('card', !level); show('wardrobe', look);
  show('hint', level && mode === 'ready'); show('panel', level && (mode === 'paused' || mode === 'over'));
  $('card').style.visibility = look ? 'hidden' : '';
  $('total').innerHTML = `<span class="stars" aria-hidden="true"><i class="on"></i></span><span>${allStars()} of ${LEVELS.length * 3}</span>`;
  $('total').title = 'Stars you have won';
  if (level) showGoal();
}

/* ---------- Map ---------- */

LEVELS.forEach((l, i) => { const b = document.createElement('button'); b.type = 'button'; b.onclick = () => { if (save.at === i && isOpen(i)) enter(i); else choose(i); }; $('spots').append(b); });

function dressSpots() {
  const shown = Math.floor(save.shown + .001);
  LEVELS.forEach((l, i) => {
    const b = $('spots').children[i], open = isOpen(i) && i <= shown, last = i === LEVELS.length - 1, n = starsOf(i);
    b.className = 'spot' + (open ? '' : ' shut') + (last ? ' x' : '');
    b.innerHTML = last ? (n ? starRow(n) : '') : (open ? i + 1 : '?') + (n ? starRow(n) : '');
    b.setAttribute('aria-label', open ? `Level ${i + 1}, ${l.name}, ${n} of 3 stars` : `Level ${i + 1}, locked`);
    b.setAttribute('aria-current', String(i === save.at));
  });
}

function showCard() {
  const i = save.at, l = LEVELS[i], b = bestOf(i), open = isOpen(i), next = l.goals.findIndex(p => b.score < p);
  $('card').innerHTML = open
    ? `<div class="about"><h2>${i + 1}. ${l.name}</h2><p>${l.tip}</p></div>
       <dl><div><dt>Best</dt><dd>${b.score || 'None yet'}</dd></div>${b.time ? `<div><dt>Longest</dt><dd>${Math.round(b.time)} s</dd></div>` : ''}
       <div><dt>${next < 0 ? 'All stars won' : 'Next star'}</dt><dd>${next < 0 ? starRow(3) : l.goals[next]}</dd></div></dl>
       <button class="play" type="button">Play</button>`
    : `<div class="about"><h2>${i + 1}. Unknown place</h2><p>Win a star in ${LEVELS[i - 1].name.replace(/^The /, 'the ')} to open the way.</p></div><span></span><button class="play" type="button" disabled>Locked</button>`;
  const p = $('card').querySelector('.play'); if (open) p.onclick = () => enter(i);
}

function choose(i) { save.at = clamp(i, 0, LEVELS.length - 1); keep(); const h = $('card').offsetHeight; dressSpots(); showCard(); if ($('card').offsetHeight !== h) layout(); }

function showMap() {
  screen = 'map'; mode = 'idle'; g = null; held.clear(); drag = null;
  if (save.shown < furthest()) save.at = furthest();                    // walk to what was just opened
  else if (!isOpen(save.at)) save.at = furthest();
  dressSpots(); showCard(); refresh(); layout(); drawLook($('dress').firstChild, save.look, .8);
}

/* ---------- Wardrobe ---------- */

function drawLook(canvasEl, look, zoom, vx = 0, vy = 0, w = 0) {
  const c = canvasEl.getContext('2d'), n = canvasEl.width, k = n / 88 * zoom;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, n, n); c.setTransform(k, 0, 0, k, n / 2, n * .58); blob(c, 0, 0, vx, vy, w, look);
}

function openWardrobe() {
  const titles = { colour: 'Colour', hat: 'Hat', eyes: 'Eyes', scarf: 'Scarf' }, have = allStars(), box = document.querySelector('.choices');
  box.innerHTML = '';
  for (const part in WEAR) {
    const h = document.createElement('h3'), row = document.createElement('div');
    h.textContent = titles[part]; row.className = 'options'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', titles[part]);
    for (const [key, item] of Object.entries(WEAR[part])) {
      const need = item.stars || 0, shut = need > have, b = document.createElement('button');
      b.type = 'button'; b.className = 'opt' + (shut ? ' shut' : ''); b.dataset.part = part; b.dataset.key = key;
      b.innerHTML = `<canvas width="116" height="116" aria-hidden="true"></canvas>${item.name}${shut ? `<span class="cost"><i></i>${need}</span>` : ''}`;
      b.setAttribute('aria-label', item.name + (shut ? `, needs ${need} stars` : ''));
      b.onclick = () => { if (shut) { $('note').textContent = `Win ${need - have} more ${need - have === 1 ? 'star' : 'stars'} to wear this.`; return; } save.look[part] = key; keep(); sounds.tick(); dressOptions(); $('note').textContent = 'Your ghosts will wear it too.'; };
      row.append(b);
    }
    box.append(h, row);
  }
  $('note').textContent = have ? 'Your ghosts dress like you do.' : 'Win stars on the map to unlock more.';
  if (screen !== 'look') history.pushState({ echo: 'look' }, '');
  screen = 'look'; refresh(); layout(); dressOptions(); box.scrollTop = 0;
}
function dressOptions() {
  for (const b of document.querySelectorAll('.opt')) {
    const { part, key } = b.dataset;
    b.setAttribute('aria-pressed', String(save.look[part] === key));
    drawLook(b.firstChild, { ...save.look, [part]: key }, part === 'scarf' ? 1.12 : 1.22);
  }
}

/* ---------- Playing a level ---------- */

const arena = () => innerHeight > innerWidth ? [540, 864] : [864, 540];

function enter(i, instead) {
  save.at = i; keep();
  if (!instead) history.pushState({ echo: 'level' }, '');
  screen = 'level'; start();
}
function start() {
  g = newGame(Math.random() * 2 ** 31 | 0, ...arena(), LEVELS[save.at]);
  bits = []; words = []; walk = 0; acc = 0; $('score').textContent = '0';
  $('hint').innerHTML = `${g.level.tip}<b class="keys">Move with the arrow keys or WASD, or drag</b><b class="finger">Drag anywhere to move</b>`;
  setMode('ready'); layout();
}
function setMode(m) {
  mode = m;
  if (m === 'paused') { $('panel').innerHTML = '<strong class="word">Paused</strong><p class="again">Move or tap to carry on</p><div class="row"><button class="quiet" type="button">Back to the map</button></div>'; $('panel').querySelector('button').onclick = () => history.back(); }
  if (m !== 'play') $('streak').style.visibility = 'hidden';
  refresh();
}
function showGoal() {
  const n = starsFor(g.level, g.score), next = g.level.goals[n];
  $('goal').innerHTML = starRow(n) + (next ? `<span>${next}</span>` : '');
  $('goal').title = next ? `Next star at ${next} points` : 'All three stars won';
}

function finish() {
  const i = save.at, old = bestOf(i), before = starsOf(i), opened = furthest(), had = found(), seconds = g.step / HZ, best = g.score > old.score, longer = seconds > old.time;
  if (best || longer) { save.best[g.level.id] = { score: Math.max(old.score, g.score), time: Math.max(old.time, seconds) }; keep(); }
  const way = furthest() > opened, treasure = !had && found(), next = i + 1 < LEVELS.length && isOpen(i + 1), got = starsFor(g.level, g.score), need = g.level.goals[0] - g.score;
  if (best && g.score) sounds.best();
  overAt = performance.now();
  const news = treasure ? 'You found the treasure!' : way ? `The way to ${LEVELS[i + 1].name.replace(/^The /, 'the ')} is open` : best && g.score ? 'New best' : longer && old.time ? 'Longest round yet' : '';
  $('panel').innerHTML = `${news ? `<span class="record">${news}</span>` : ''}<strong>${g.score}</strong>${starRow(got)}
    <p>You ran into yourself from ${g.over.ago} seconds ago.${need > 0 && !before ? ` ${need} more for a star.` : ''}${!best && old.score ? ` Best: ${old.score}.` : ''}</p><p class="again">Move or tap to play again</p>
    <div class="row">${next ? '<button class="play" type="button">Next level</button>' : ''}<button class="quiet" type="button">Treasure map</button></div>`;
  $('panel').querySelector('.quiet').onclick = () => history.back();
  if (next) $('panel').querySelector('.play').onclick = () => { if (save.shown < i + 1) save.shown = i + 1; enter(i + 1, true); };
  setMode('over');
}

function react(events) {
  for (const e of events) {
    if (e.type === 'coin') { sounds.coin(e.gain); burst(e.x, e.y, 14, '#ffcf57', '#c9821a', 190); words.push({ x: e.x, y: e.y - 40, text: '+' + e.gain, life: .8 }); $('score').textContent = g.score; }
    if (e.type === 'star') { sounds.star(); burst(g.x, g.y, 18, '#fff2c4', '#d98f14', 240); words.push({ x: g.x, y: g.y - 56, text: ['First star', 'Second star', 'Third star'][e.stars - 1], life: 1.6, big: true }); showGoal(); }
    if (e.type === 'echo') { sounds.echo(); burst(e.x, e.y, 12, CORAL.light, CORAL.line, 130); }
    if (e.type === 'over') { const s = COLOURS[save.look.colour]; sounds.over(); burst(e.x, e.y, 26, s.light, s.line, 260); shake = 1; mode = 'dying'; overAt = performance.now(); }
  }
}
function burst(x, y, n, fill, line, power) {
  for (let i = 0; i < (calm.matches ? n / 3 : n); i++) {
    const a = Math.random() * TAU, v = power * (.4 + Math.random()), life = .35 + Math.random() * .35;
    bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 3 + Math.random() * 4, life, full: life, fill, line });
  }
}

/* ---------- Drawing a frame ---------- */

const mix = (a, b, t) => a + (b - a) * t;

/** The dotted line of where an echo is about to go. Gates make the path jump, so the line is lifted there. */
function ahead(xs, ys, at, alpha) {
  ctx.save(); ctx.strokeStyle = CORAL.body; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.setLineDash([9, 13]);
  for (let part = 0; part < 3; part++) {
    ctx.globalAlpha = alpha * (1 - part * .3); ctx.beginPath();
    let ox = null, oy;
    for (let k = part * 30 + 6; k <= part * 30 + 36; k += 3) { const i = at(k), x = xs[i], y = ys[i]; if (ox === null || Math.hypot(x - ox, y - oy) > 100) ctx.moveTo(x, y); else ctx.lineTo(x, y); ox = x; oy = y; }
    ctx.stroke();
  }
  ctx.restore();
}

function drawLevel(part) {
  const k = view.dpr * view.scale, sh = calm.matches ? 0 : shake * 9;
  ctx.setTransform(k, 0, 0, k, view.dpr * view.ox + (Math.random() - .5) * sh * k, view.dpr * view.oy + (Math.random() - .5) * sh * k);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, g.w, g.h); ctx.clip();      // whoever is inside a gate disappears at the edge
  const x = mix(g.px, g.x, part), y = mix(g.py, g.y, part), n = g.xs.length, left = g.every - n, lit = [[x, y, 205, 115, 1]];

  if (left < 3 * HZ) {                                                  // the next echo shows where it will appear
    const t = 1 - left / (3 * HZ);
    ahead(g.xs, g.ys, i => Math.min(i, n - 1), .5 * t);
    ctx.globalAlpha = .35 + .5 * t; ctx.setLineDash([7, 8]); oval(ctx, g.xs[0], g.ys[0], R + 14 * (1 - t), R + 14 * (1 - t), null, CORAL.line, 3); ctx.setLineDash([]); ctx.globalAlpha = 1;
    lit.push([g.xs[0], g.ys[0], 56, 20, .7 * t]);
  }
  for (const e of g.echoes) ahead(e.xs, e.ys, i => echoIndex(e, g.step + i), Math.min(1, (g.step - e.born) / ARRIVE) * .8);
  for (const c of g.gold) { coin(ctx, c.x + c.vx * part, c.y + c.vy * part, clock); lit.push([c.x, c.y, 66, 22, .95]); }
  for (const e of g.echoes) {
    const i = echoIndex(e, Math.max(e.born, g.step - 1)), j = echoIndex(e, g.step), age = (g.step - e.born) / ARRIVE;
    const dx = e.xs[j] - e.xs[i], dy = e.ys[j] - e.ys[i], leap = Math.hypot(dx, dy) > 100, ex = leap ? e.xs[j] : mix(e.xs[i], e.xs[j], part), ey = leap ? e.ys[j] : mix(e.ys[i], e.ys[j], part);
    ctx.globalAlpha = age < 1 ? .2 + .3 * Math.abs(Math.sin(age * 9)) : .9;
    blob(ctx, ex, ey, leap ? 0 : dx / e.pace, leap ? 0 : dy / e.pace, (g.step - e.born) * 4 * e.pace, save.look, true);
    lit.push([ex, ey, 58, 18, .8]);
  }
  ctx.globalAlpha = 1;

  const v = Math.hypot(g.vx, g.vy), moving = mode === 'play';
  if (moving && v > 2.5) {
    ctx.strokeStyle = LINE; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.globalAlpha = .55;
    const ux = g.vx / v, uy = g.vy / v;
    for (const [side, from, len] of [[-11, 27, 14], [0, 30, 24], [11, 27, 11]]) { ctx.beginPath(); ctx.moveTo(x - ux * from - uy * side, y - uy * from + ux * side); ctx.lineTo(x - ux * (from + len) - uy * side, y - uy * (from + len) + ux * side); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  blob(ctx, x, y, moving ? g.vx : 0, moving ? g.vy : 0, walk, save.look, false, !!g.over);
  if (g.level.dark) {
    if (g.level.gates) for (const s of [0, 1]) lit.push(g.tall ? [g.w / 2, s * g.h, 92, 12, .6] : [s * g.w, g.h / 2, 92, 12, .6]);
    night(lit);
  }
  if (moving) {                                                         // ring: time until this path comes back
    const soon = left < 3 * HZ;
    ctx.beginPath(); ctx.arc(x, y, R + 15, -Math.PI / 2, -Math.PI / 2 + TAU * n / g.every);
    ctx.strokeStyle = soon ? CORAL.line : CORAL.body; ctx.globalAlpha = soon ? 1 : .6; ctx.lineWidth = soon ? 6 : 4; ctx.lineCap = 'round'; ctx.stroke(); ctx.globalAlpha = 1;
  }
  for (const b of bits) { ctx.globalAlpha = Math.max(0, b.life / b.full); oval(ctx, b.x, b.y, b.r, b.r, b.fill, b.line, 1.8); }
  ctx.textAlign = 'center';
  for (const w of words) { ctx.font = `${w.big ? 34 : 26}px 'Bowlby One', 'Arial Black', sans-serif`; const tx = clamp(w.x, 150, g.w - 150), at = w.big ? tx : w.x; ctx.globalAlpha = Math.min(1, w.life * 2.5); ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff6dd'; ctx.strokeText(w.text, at, Math.max(w.y, 80)); ctx.fillStyle = w.big ? '#b8362c' : '#8a5208'; ctx.fillText(w.text, at, Math.max(w.y, 80)); }
  ctx.restore(); ctx.globalAlpha = 1;
  if (g.level.dark) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(view.front, 0, 0); }
}

/** Darkness with holes: [x, y, outer, inner, strength] around everything that gives light. */
function night(lit) {
  const s = view.night, c = s.getContext('2d');
  if (s.width !== g.w / 2) { s.width = g.w / 2; s.height = g.h / 2; }
  c.setTransform(.5, 0, 0, .5, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, g.w, g.h);
  c.fillStyle = 'rgb(15 13 30 / .94)'; c.fillRect(0, 0, g.w, g.h); c.globalCompositeOperation = 'destination-out';
  for (const [x, y, r1, r0, a] of lit) { const f = c.createRadialGradient(x, y, r0, x, y, r1); f.addColorStop(0, `rgb(0 0 0 / ${a})`); f.addColorStop(1, 'rgb(0 0 0 / 0)'); c.fillStyle = f; c.beginPath(); c.arc(x, y, r1, 0, TAU); c.fill(); }
  ctx.drawImage(s, 0, 0, g.w, g.h);
}

function drawMap(dt) {
  const k = view.dpr * view.scale, path = trail(view.tall), target = furthest();
  ctx.setTransform(k, 0, 0, k, view.dpr * view.ox, view.dpr * view.oy);
  if (screen === 'map' && save.shown < target) {                        // a new stretch of the trail appears, then the place itself
    save.shown = calm.matches ? target : Math.min(target, save.shown + dt * .8);
    if (save.shown === target) { keep(); dressSpots(); sounds.open(); }
  }
  const goal = Math.min(save.at, Math.max(save.shown, 0)), gap = goal - view.hero, stepBy = dt * Math.max(1.5, Math.abs(gap) * 2.5);
  const before = view.hero; view.hero = calm.matches || Math.abs(gap) <= stepBy ? goal : view.hero + Math.sign(gap) * stepBy;
  drawTrail(ctx, view.tall, save.shown, found());
  const f = view.hero * BEND, i = Math.min(path.length - 2, Math.floor(f)), [ax, ay] = path[i], [bx, by] = path[i + 1], t = f - i, x = mix(ax, bx, t), y = mix(ay, by, t), moved = view.hero - before;
  const d = Math.hypot(bx - ax, by - ay) || 1, way = Math.sign(moved) * SPEED, size = Math.max(1, .62 / view.scale);
  walk += Math.abs(moved) * 340;
  ctx.save(); ctx.translate(x, y - parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--d')) / view.scale * .5 - 17 * size); ctx.scale(size, size);
  blob(ctx, 0, 0, moved ? (bx - ax) / d * way : 0, moved ? (by - ay) / d * way : 0, walk, save.look);
  ctx.restore();
  if (screen === 'look') { const a = calm.matches ? 0 : clock * .8; drawLook($('mirror'), save.look, .82, Math.cos(a) * 3.4, Math.sin(a) * 1.6, calm.matches ? 0 : clock * 190); }
}

/* ---------- Sound, made in code ---------- */

let audio, out;
function wake() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!audio) { audio = new AC(); out = audio.createGain(); out.gain.value = save.muted ? 0 : .3; out.connect(audio.destination); }
  if (audio.state === 'suspended') audio.resume();
}
function note(f, at, len, type = 'triangle', vol = .5, to = f) {
  if (!audio) return;
  const t = audio.currentTime + at, o = audio.createOscillator(), v = audio.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + .008); v.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(v).connect(out); o.start(t); o.stop(t + len + .02);
}
const sounds = {
  coin: k => { const f = 523 * 2 ** ([0, 2, 4, 7, 9][k - 1] / 12); note(f, 0, .09, 'triangle', .5); note(f * 1.5, .06, .18, 'triangle', .5); },
  tick: () => note(330, 0, .06, 'square', .12),
  echo: () => { note(220, 0, .5, 'sine', .5, 440); note(223, .09, .5, 'sine', .3, 446); note(226, .18, .5, 'sine', .18, 452); },
  star: () => [784, 988, 1175].forEach((f, i) => note(f, i * .07, .3, 'triangle', .45)),
  over: () => { note(300, 0, .45, 'sawtooth', .3, 50); note(90, 0, .3, 'sine', .8, 40); },
  best: () => [523, 659, 784, 1047].forEach((f, i) => note(f, .55 + i * .1, .28, 'triangle', .5)),
  open: () => [392, 523, 659].forEach((f, i) => note(f, i * .11, .35, 'triangle', .45)),
};
function setMuted(m) { save.muted = m; keep(); if (out) out.gain.value = m ? 0 : .3; $('sound').setAttribute('aria-pressed', String(!m)); }

/* ---------- Controls: keys, or drag anywhere ---------- */

const KEYS = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
const held = new Set();
let drag = null;

function wish() {
  let x = 0, y = 0;
  for (const k of held) { x += KEYS[k][0]; y += KEYS[k][1]; }
  x = Math.sign(x); y = Math.sign(y);
  if (!x && !y && drag) { const d = Math.hypot(drag.dx, drag.dy); if (d > 6) { const m = Math.min(1, d / 34) / d; return [drag.dx * m, drag.dy * m]; } }
  const d = Math.hypot(x, y) || 1;
  return [x / d, y / d];
}

/** Any fresh press leaves the pause and result screens. A movement key also starts a round, so a quick tap is never lost. */
function press(moving) {
  if (mode === 'over' && performance.now() - overAt > 350) start();
  if (mode === 'paused' || (moving && mode === 'ready')) setMode('play');
}
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  wake();
  if (e.code === 'KeyM' && !e.repeat) return setMuted(!save.muted);
  if (e.code === 'Escape' && !e.repeat) { if (screen === 'level' && mode === 'play') setMode('paused'); else if (screen !== 'map') history.back(); return; }
  if (e.code === 'KeyP' && !e.repeat && screen === 'level') { if (mode === 'play') setMode('paused'); else if (mode === 'paused') setMode('play'); return; }
  const move = KEYS[e.code], go = e.code === 'Space' || e.code === 'Enter', onButton = e.target.closest && e.target.closest('button');
  if (go && onButton) return;                                           // the button handles it
  if (screen === 'look' || (!move && !go)) return;
  e.preventDefault();
  if (screen === 'map') { if (go) { if (isOpen(save.at)) enter(save.at); } else choose(save.at + (move[0] > 0 || move[1] < 0 ? 1 : -1)); return; }
  if (move) held.add(e.code);
  if (!e.repeat) press(!!move);
});
addEventListener('keyup', e => held.delete(e.code));
canvas.addEventListener('pointerdown', e => { wake(); if (screen !== 'level' || drag) return; canvas.setPointerCapture(e.pointerId); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; press(); });
canvas.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  drag.dx = e.clientX - drag.x; drag.dy = e.clientY - drag.y;
  const d = Math.hypot(drag.dx, drag.dy), most = 52;                    // the centre follows the finger, so turning back is quick
  if (d > most) { drag.x += drag.dx * (1 - most / d); drag.y += drag.dy * (1 - most / d); drag.dx *= most / d; drag.dy *= most / d; }
});
for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, e => { if (drag && e.pointerId === drag.id) drag = null; });
addEventListener('contextmenu', e => e.preventDefault());
const leave = () => { held.clear(); drag = null; if (mode === 'play') setMode('paused'); };
addEventListener('blur', leave);
document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); });
$('sound').onclick = () => { wake(); setMuted(!save.muted); $('sound').blur(); };
$('back').onclick = () => { if (mode === 'play') setMode('paused'); else history.back(); $('back').blur(); };
$('dress').onclick = () => { wake(); openWardrobe(); };
addEventListener('popstate', showMap);                                  // the phone's back button leads to the map, too

/* ---------- Loop ---------- */

let last = 0, acc = 0;
function frame(now) {
  const dt = Math.min(now - last, 100) / 1000; last = now; clock += dt;
  if (screen === 'level') {
    const [ix, iy] = wish();
    if (mode === 'ready' && (ix || iy)) setMode('play');
    if (mode === 'play') {
      acc += dt;
      while (acc >= 1 / HZ && mode === 'play') {
        acc -= 1 / HZ;
        step(g, ix, iy);
        walk += Math.hypot(g.x - g.px, g.y - g.py);
        if ([180, 120, 60].includes(g.every - g.xs.length)) sounds.tick();
        react(g.events);
      }
      $('streak').style.visibility = g.streak > 1 ? 'visible' : 'hidden';
      $('streak').firstChild.textContent = '×' + g.streak; $('streak').lastChild.style.transform = `scaleX(${g.streakLeft / STREAK_TIME})`;
    }
    if (mode === 'dying' && now - overAt > 650) finish();
    shake = Math.max(0, shake - dt * 3);
    for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= .94; b.vy *= .94; b.life -= dt; }
    for (const w of words) { w.y -= (w.big ? 22 : 46) * dt; w.life -= dt; }
    bits = bits.filter(b => b.life > 0); words = words.filter(w => w.life > 0);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(view.still, 0, 0);
  if (screen === 'level') drawLevel(mode === 'play' ? acc * HZ : 1); else drawMap(dt);
  requestAnimationFrame(frame);
}

if (location.hash === '#test') {
  let result; try { result = selfCheck(); } catch (e) { result = e.message; }
  document.title = result; document.body.textContent = result;
} else {
  history.replaceState(null, '');
  setMuted(save.muted); showMap();
  addEventListener('resize', () => { if (screen === 'level' && mode === 'ready' && arena()[0] !== g.w) start(); else layout(); });
  document.fonts.ready.then(layout);                                    // the map has lettering on it
  requestAnimationFrame(t => { last = t; frame(t); });
}
