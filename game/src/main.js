// Double Take at Marigold Quay — a spot-the-difference postcard hunt.
// Two near-identical pictures sit side by side; click either one where they
// disagree. Five scenes, 7 to 12 differences each, a clock, a mistake
// penalty, three quadrant hints per scene, keyboard magnifier, synthesized
// sound, and no assets or network at all.
import { LEVELS, SCENE_W, SCENE_H, mulberry } from './scenes.js';
import { Sound } from './audio.js';

const W = 1280;
const H = 700;
const PANELS = [
  { x: 28, y: 96, label: 'ORIGINAL' },
  { x: 652, y: 96, label: 'THE TWIN' },
];
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const SHOT_PREFOUND = {
  harbor: ['sun', 'sail', 'lighthouse'],
  market: ['awning', 'sign', 'cat'],
  garden: ['sunflower', 'tulip', 'frog', 'gnome'],
  festival: ['moon', 'biglantern', 'drum'],
  snow: ['topper', 'scarf', 'gift'],
};

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const sound = new Sound();

const game = {
  screen: 'title',
  levelIdx: 0,
  found: new Set(),
  mistakes: 0,
  streak: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  score: 0,
  levelScore: 0,
  timeLeft: LEVELS[0].time,
  message: '',
  messageUntil: 0,
  wrong: [],          // {side, x, y, until}
  particles: [],      // {side, x, y, vx, vy, born, col}
  hint: null,         // {diff, until}
  cursor: { side: 0, x: 300, y: 260, visible: false },
  hover: null,        // {side, x, y}
  buttons: [],
  lastTickSecond: -1,
  solved: new Set(),
};

function level() { return LEVELS[game.levelIdx]; }
function remaining() { return level().diffs.length - game.found.size; }
function now() { return performance.now() / 1000; }
function say(text) {
  game.message = text;
  game.messageUntil = now() + 4.5;
  statusEl.textContent = text;
}

function startLevel(idx, keepScore = true) {
  game.levelIdx = idx;
  game.found = new Set();
  game.mistakes = 0;
  game.streak = 0;
  game.hintsLeft = 3;
  game.hintsUsed = 0;
  game.levelScore = 0;
  if (!keepScore) game.score = 0;
  game.timeLeft = level().time;
  game.wrong = [];
  game.particles = [];
  game.hint = null;
  game.lastTickSecond = -1;
  game.screen = 'play';
  say(`${level().name}: find ${level().diffs.length} differences. Click either picture.`);
}

if (shot && SHOT_PREFOUND[shot]) {
  // Deterministic screenshot scenes: a genuine mid-game state, frozen clock.
  const idx = LEVELS.findIndex((l) => l.id === shot);
  startLevel(idx, false);
  game.found = new Set(SHOT_PREFOUND[shot]);
  game.mistakes = 1;
  game.hintsLeft = 2;
  game.levelScore = game.found.size * 100 - 25;
  game.score = game.levelScore;
  game.timeLeft = level().time - 47;
  game.message = `${game.found.size} found — ${remaining()} still hiding. Click either picture!`;
  game.messageUntil = Infinity;
}

// ---- actions ---------------------------------------------------------------
function burst(side, x, y) {
  const cols = ['#ffd166', '#ff8a7a', '#7fe0d4', '#fdf3df'];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    game.particles.push({
      side, x, y,
      vx: Math.cos(a) * (46 + (i % 5) * 17),
      vy: Math.sin(a) * (46 + (i % 5) * 17) - 26,
      born: now(), col: cols[i % cols.length],
    });
  }
}

function mark(side, x, y) {
  if (game.screen !== 'play') return;
  sound.wake();
  const nearest = (wantFound) => level().diffs
    .filter((d) => game.found.has(d.id) === wantFound)
    .map((d) => ({ d, dist: Math.hypot(d.x - x, d.y - y) }))
    .filter(({ d, dist }) => dist <= d.r + 10)
    .sort((a, b) => a.dist - b.dist)[0]?.d;
  const hit = nearest(false);
  const already = nearest(true);
  if (hit) {
    game.found.add(hit.id);
    game.streak += 1;
    game.levelScore += 100;
    game.score += 100;
    sound.found(game.streak);
    burst(0, hit.x, hit.y);
    burst(1, hit.x, hit.y);
    if (remaining() === 0) {
      const bonus = Math.round(game.timeLeft) * 2;
      game.levelScore += bonus;
      game.score += bonus;
      game.solved.add(level().id);
      game.screen = game.levelIdx === LEVELS.length - 1 ? 'complete' : 'levelwin';
      sound.fanfare();
      say(`${level().name} solved! Time bonus +${bonus}.`);
    } else {
      say(`Found it — ${hit.label}. ${remaining()} remaining.`);
    }
  } else if (already) {
    say('That one is already ringed. Keep hunting!');
    sound.click();
  } else {
    game.mistakes += 1;
    game.streak = 0;
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.levelScore = Math.max(0, game.levelScore - 25);
    game.score = Math.max(0, game.score - 25);
    game.wrong.push({ side, x, y, until: now() + 0.9 });
    sound.wrong();
    say(`No difference there — minus 5 seconds. ${remaining()} remaining.`);
  }
}

function useHint() {
  if (game.screen !== 'play') return;
  if (game.hintsLeft <= 0) { say('No hints left in this scene. Trust your eyes!'); return; }
  const left = level().diffs.filter((d) => !game.found.has(d.id));
  if (!left.length) return;
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.levelScore = Math.max(0, game.levelScore - 30);
  game.score = Math.max(0, game.score - 30);
  game.hint = { diff: left[Math.floor(Math.random() * left.length)], until: now() + 3 };
  sound.hint();
  say(`Hint: one difference glows in a quadrant of each picture. ${game.hintsLeft} hints left.`);
}

function stars() {
  if (game.mistakes === 0 && game.hintsUsed === 0) return 3;
  if (game.mistakes <= 3 && game.hintsUsed <= 1) return 2;
  return 1;
}

// ---- drawing ---------------------------------------------------------------
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(str, x, y, { size = 18, col = '#2e2a3a', weight = 600, align = 'left', font = 'Georgia, serif' } = {}) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = col;
  ctx.fillText(str, x, y);
}
function pill(x, y, w, h, fill) {
  rr(x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
}
function button(x, y, w, h, label, action, { fill = '#2e4a5e', col = '#fdf3df', size = 17 } = {}) {
  rr(x, y, w, h, 12);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(253,243,223,.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, { size, col, align: 'center', font: 'system-ui, sans-serif', weight: 700 });
  game.buttons.push({ x, y, w, h, action });
}

function drawPanel(side, t) {
  const p = PANELS[side];
  // postcard frame with a soft shadow
  ctx.save();
  ctx.shadowColor = 'rgba(30,20,40,.35)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  rr(p.x - 8, p.y - 8, SCENE_W + 16, SCENE_H + 16, 14);
  ctx.fillStyle = '#fdf6e3';
  ctx.fill();
  ctx.restore();
  ctx.save();
  rr(p.x, p.y, SCENE_W, SCENE_H, 8);
  ctx.clip();
  ctx.translate(p.x, p.y);
  const alt = side === 1 ? new Set(level().diffs.map((d) => d.id)) : new Set();
  level().draw(ctx, alt, t, mulberry(level().seed));
  // hint quadrant glow
  if (game.hint && now() < game.hint.until) {
    const d = game.hint.diff;
    const qx = d.x < SCENE_W / 2 ? 0 : SCENE_W / 2;
    const qy = d.y < SCENE_H / 2 ? 0 : SCENE_H / 2;
    const pulse = 0.16 + 0.1 * Math.sin(now() * 7);
    ctx.fillStyle = `rgba(255,209,102,${pulse})`;
    ctx.fillRect(qx, qy, SCENE_W / 2, SCENE_H / 2);
    ctx.strokeStyle = 'rgba(255,209,102,.9)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.strokeRect(qx + 4, qy + 4, SCENE_W / 2 - 8, SCENE_H / 2 - 8);
    ctx.setLineDash([]);
  }
  // found rings on both pictures
  for (const d of level().diffs) {
    if (!game.found.has(d.id)) continue;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.strokeStyle = '#e63950'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x + d.r * 0.72, d.y - d.r * 0.72, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#2e9e5b'; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(d.x + d.r * 0.72 - 5, d.y - d.r * 0.72);
    ctx.lineTo(d.x + d.r * 0.72 - 1.5, d.y - d.r * 0.72 + 4);
    ctx.lineTo(d.x + d.r * 0.72 + 5.5, d.y - d.r * 0.72 - 4.5);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke();
  }
  // timeout reveal: remaining differences pulse
  if (game.screen === 'timeout') {
    for (const d of level().diffs) {
      if (game.found.has(d.id)) continue;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 4 + Math.sin(now() * 5) * 3, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
      ctx.setLineDash([8, 7]); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  // wrong marks
  for (const w of game.wrong) {
    if (w.side !== side || now() > w.until) continue;
    const a = Math.min(1, (w.until - now()) / 0.5);
    ctx.strokeStyle = `rgba(230,57,80,${a})`;
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w.x - 13, w.y - 13); ctx.lineTo(w.x + 13, w.y + 13);
    ctx.moveTo(w.x + 13, w.y - 13); ctx.lineTo(w.x - 13, w.y + 13);
    ctx.stroke();
  }
  // particles
  for (const pt of game.particles) {
    if (pt.side !== side) continue;
    const age = now() - pt.born;
    if (age > 0.85) continue;
    ctx.globalAlpha = 1 - age / 0.85;
    ctx.beginPath();
    ctx.arc(pt.x + pt.vx * age, pt.y + pt.vy * age + 130 * age * age, 4 - age * 2.4, 0, Math.PI * 2);
    ctx.fillStyle = pt.col; ctx.fill();
    ctx.globalAlpha = 1;
  }
  // keyboard magnifier / hover ring
  const ring = game.cursor.visible && game.cursor.side === side
    ? game.cursor
    : game.hover && game.hover.side === side ? game.hover : null;
  if (ring && game.screen === 'play' && !shot) {
    ctx.beginPath(); ctx.arc(ring.x, ring.y, 26, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(ring.x, ring.y, 26, 0, Math.PI * 2);
    ctx.strokeStyle = '#2e4a5e'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(ring.x - 9, ring.y); ctx.lineTo(ring.x + 9, ring.y);
    ctx.moveTo(ring.x, ring.y - 9); ctx.lineTo(ring.x, ring.y + 9);
    ctx.strokeStyle = '#e63950'; ctx.lineWidth = 2.4; ctx.stroke();
  }
  ctx.restore();
  // tab label
  pill(p.x + 14, p.y - 20, 132, 30, side === 0 ? '#2e4a5e' : '#b84a3a');
  text(p.label, p.x + 80, p.y - 4, {
    size: 15, col: '#fdf3df', align: 'center', font: 'system-ui, sans-serif', weight: 800,
  });
}

function fmtTime(s) {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
}

function drawHeader() {
  text('Double Take', 28, 30, { size: 31, col: '#fdf3df', weight: 800 });
  text('at Marigold Quay', 28, 60, { size: 17, col: '#ffd9a0', weight: 600 });
  text(`${game.levelIdx + 1} · ${level().name}`, 330, 30, { size: 24, col: '#fdf3df', weight: 700 });
  text(level().sub, 330, 59, { size: 15.5, col: '#c8d4e2', weight: 500, font: 'system-ui, sans-serif' });
  // found / remaining counter — the heart of the HUD
  pill(640, 14, 252, 58, '#fdf3df');
  text(`Found ${game.found.size}/${level().diffs.length}`, 664, 36, {
    size: 19, col: '#2e4a5e', font: 'system-ui, sans-serif', weight: 800,
  });
  text(`${remaining()} remaining`, 664, 59, {
    size: 17, col: '#b84a3a', font: 'system-ui, sans-serif', weight: 800,
  });
  // timer
  const frac = Math.max(0, game.timeLeft / level().time);
  pill(912, 14, 150, 58, game.timeLeft < 20 && game.screen === 'play' ? '#e63950' : '#22384a');
  text(fmtTime(Math.max(0, game.timeLeft)), 987, 36, {
    size: 24, col: '#fdf3df', align: 'center', font: 'system-ui, sans-serif', weight: 800,
  });
  rr(928, 56, 118, 7, 3.5); ctx.fillStyle = 'rgba(253,243,223,.25)'; ctx.fill();
  rr(928, 56, 118 * frac, 7, 3.5); ctx.fillStyle = frac < 0.15 ? '#ffd166' : '#7fe0d4'; ctx.fill();
  text(`Score ${game.score}`, 1080, 30, { size: 19, col: '#ffd166', font: 'system-ui, sans-serif', weight: 800 });
  text(`Mistakes ${game.mistakes}`, 1080, 58, { size: 15.5, col: '#c8d4e2', font: 'system-ui, sans-serif', weight: 600 });
}

function drawFooter() {
  // progress pips
  const total = level().diffs.length;
  const pipW = 34;
  const startX = 790 - (total * pipW) / 2;
  level().diffs.forEach((d, i) => {
    const x = startX + i * pipW + pipW / 2;
    ctx.beginPath(); ctx.arc(x, 646, 12, 0, Math.PI * 2);
    ctx.fillStyle = game.found.has(d.id) ? '#ffd166' : 'rgba(253,243,223,.16)';
    ctx.fill();
    ctx.strokeStyle = game.found.has(d.id) ? '#b84a3a' : 'rgba(253,243,223,.4)';
    ctx.lineWidth = 2; ctx.stroke();
    if (game.found.has(d.id)) {
      ctx.beginPath();
      ctx.moveTo(x - 5, 646); ctx.lineTo(x - 1.5, 650); ctx.lineTo(x + 6, 641);
      ctx.strokeStyle = '#b84a3a'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke();
    }
  });
  if (game.message && now() < game.messageUntil) {
    text(game.message, W / 2, 676, {
      size: 17.5, col: '#fdf3df', align: 'center', font: 'system-ui, sans-serif', weight: 600,
    });
  }
  button(28, 628, 168, 46, `Hint · ${game.hintsLeft} left`, useHint, { fill: '#b8862e' });
  button(208, 628, 132, 46, 'Restart', () => startLevel(game.levelIdx), { fill: '#33566b' });
  button(1084, 628, 168, 46, sound.muted ? 'Sound: off' : 'Sound: on', () => {
    sound.muted = !sound.muted;
    if (!sound.muted) sound.click();
  }, { fill: '#33566b' });
  // level dots
  LEVELS.forEach((l, i) => {
    const x = 384 + i * 44;
    ctx.beginPath(); ctx.arc(x, 651, 17, 0, Math.PI * 2);
    ctx.fillStyle = i === game.levelIdx ? '#ffd166' : game.solved.has(l.id) ? '#2e9e5b' : 'rgba(253,243,223,.16)';
    ctx.fill();
    text(String(i + 1), x, 652, {
      size: 16, col: i === game.levelIdx ? '#2e2a3a' : '#fdf3df', align: 'center',
      font: 'system-ui, sans-serif', weight: 800,
    });
    game.buttons.push({ x: x - 19, y: 632, w: 38, h: 38, action: () => startLevel(i) });
  });
  text('Arrows + Enter · H hint · M mute · 1–5 scenes', 28, 688, {
    size: 12.5, col: '#93a7ba', font: 'system-ui, sans-serif', weight: 500,
  });
}

function overlayCard(w, h) {
  ctx.fillStyle = 'rgba(18,16,34,.55)';
  ctx.fillRect(0, 0, W, H);
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 10;
  rr(x, y, w, h, 20);
  ctx.fillStyle = '#fdf6e3';
  ctx.fill();
  ctx.restore();
  rr(x, y, w, h, 20);
  ctx.strokeStyle = '#d9a05a'; ctx.lineWidth = 3; ctx.stroke();
  return { x, y };
}

function drawTitle(t) {
  drawPanel(0, t);
  drawPanel(1, t);
  const { x, y } = overlayCard(640, 430);
  text('Double Take', W / 2, y + 66, { size: 54, col: '#2e2a3a', align: 'center', weight: 800 });
  text('at Marigold Quay', W / 2, y + 112, { size: 27, col: '#b84a3a', align: 'center', weight: 700 });
  const lines = [
    'Five picture postcards, each printed twice —',
    'but the twin is never quite the same.',
    '',
    'Click either picture where the two disagree.',
    '7 to 12 differences per scene, against the clock.',
    'A wrong click costs 5 seconds. Three quadrant',
    'hints per scene, if your eyes give up first.',
  ];
  lines.forEach((ln, i) =>
    text(ln, W / 2, y + 158 + i * 27, {
      size: 18.5, col: '#4a4458', align: 'center', font: 'system-ui, sans-serif', weight: 500,
    }));
  button(W / 2 - 130, y + 344, 260, 54, 'Start hunting', () => startLevel(0, false),
    { fill: '#b84a3a', size: 21 });
  text('or press Enter · keys 1–5 jump to a scene', W / 2, y + 414, {
    size: 14, col: '#8a7f68', align: 'center', font: 'system-ui, sans-serif', weight: 500,
  });
  void x;
}

function drawEndCard() {
  drawPanel(0, frozenT());
  drawPanel(1, frozenT());
  if (game.screen === 'timeout') {
    const { y } = overlayCard(560, 300);
    text('Time’s up!', W / 2, y + 62, { size: 42, col: '#b84a3a', align: 'center', weight: 800 });
    text(`${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden —`, W / 2, y + 112, {
      size: 19, col: '#4a4458', align: 'center', font: 'system-ui, sans-serif', weight: 500,
    });
    text('they are pulsing gold on both pictures.', W / 2, y + 140, {
      size: 19, col: '#4a4458', align: 'center', font: 'system-ui, sans-serif', weight: 500,
    });
    button(W / 2 - 230, y + 196, 210, 52, 'Try again', () => startLevel(game.levelIdx), { fill: '#b84a3a', size: 19 });
    button(W / 2 + 20, y + 196, 210, 52, 'Next scene', () =>
      startLevel((game.levelIdx + 1) % LEVELS.length), { fill: '#2e4a5e', size: 19 });
    return;
  }
  const complete = game.screen === 'complete';
  const { y } = overlayCard(660, complete ? 400 : 440);
  text(complete ? 'Every postcard solved!' : `${level().name} solved!`, W / 2, y + 54, {
    size: 38, col: '#2e2a3a', align: 'center', weight: 800,
  });
  const n = stars();
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.translate(W / 2 + (i - 1) * 58, y + 108);
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const rad = k % 2 ? 13 : 29;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      if (k) ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fillStyle = i < n ? '#ffd166' : 'rgba(120,110,90,.25)';
    ctx.fill();
    ctx.strokeStyle = '#b8862e'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }
  text(`Scene score ${game.levelScore} · Mistakes ${game.mistakes} · Hints used ${game.hintsUsed}`,
    W / 2, y + 152, { size: 17.5, col: '#4a4458', align: 'center', font: 'system-ui, sans-serif', weight: 600 });
  if (complete) {
    text(`Final score ${game.score}`, W / 2, y + 204, { size: 30, col: '#b84a3a', align: 'center', weight: 800 });
    text('The quay, the market, the greenhouse, the festival', W / 2, y + 248, {
      size: 17, col: '#4a4458', align: 'center', font: 'system-ui, sans-serif', weight: 500,
    });
    text('and the snow — every twin caught. Sharp eyes!', W / 2, y + 274, {
      size: 17, col: '#4a4458', align: 'center', font: 'system-ui, sans-serif', weight: 500,
    });
    button(W / 2 - 140, y + 308, 280, 54, 'Play again', () => startLevel(0, false), { fill: '#b84a3a', size: 20 });
  } else {
    text('What was different:', W / 2, y + 186, {
      size: 16, col: '#8a7f68', align: 'center', font: 'system-ui, sans-serif', weight: 700,
    });
    level().diffs.slice(0, 6).forEach((d, i) =>
      text(`· ${d.label}`, W / 2, y + 214 + i * 24, {
        size: 16.5, col: '#4a4458', align: 'center', font: 'system-ui, sans-serif', weight: 500,
      }));
    if (level().diffs.length > 6)
      text(`…and ${level().diffs.length - 6} more you already spotted`, W / 2, y + 214 + 6 * 24, {
        size: 15, col: '#8a7f68', align: 'center', font: 'system-ui, sans-serif', weight: 500,
      });
    button(W / 2 - 150, y + 368, 300, 54, `Next: ${LEVELS[game.levelIdx + 1].name}`,
      () => startLevel(game.levelIdx + 1), { fill: '#b84a3a', size: 20 });
  }
}

function frozenT() { return shot ? 2.4 : now(); }

function draw() {
  game.buttons = [];
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#22384a');
  bg.addColorStop(0.55, '#2e4a5e');
  bg.addColorStop(1, '#1d2f3f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  // faint paper grain dots
  ctx.fillStyle = 'rgba(253,243,223,.05)';
  for (let i = 0; i < 60; i++) {
    const x = (i * 173) % W;
    const y = (i * 97) % H;
    ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill();
  }
  if (game.screen === 'title') {
    drawTitle(frozenT());
    return;
  }
  drawHeader();
  drawPanel(0, frozenT());
  drawPanel(1, frozenT());
  drawFooter();
  if (game.screen !== 'play') { game.buttons = []; drawEndCard(); }
}

// ---- loop ------------------------------------------------------------------
let last = performance.now();
function frame(ts) {
  const dt = Math.min(0.1, (ts - last) / 1000);
  last = ts;
  if (game.screen === 'play' && !shot) {
    game.timeLeft -= dt;
    const sec = Math.ceil(game.timeLeft);
    if (sec <= 10 && sec > 0 && sec !== game.lastTickSecond) {
      game.lastTickSecond = sec;
      sound.tick();
    }
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      game.screen = 'timeout';
      sound.timeout();
      say(`Time's up — ${remaining()} differences stayed hidden.`);
    }
  }
  game.wrong = game.wrong.filter((w) => now() < w.until + 0.2);
  game.particles = game.particles.filter((p) => now() - p.born < 0.9);
  draw();
  requestAnimationFrame(frame);
}

// ---- input -----------------------------------------------------------------
function toLogical(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * W,
    y: ((ev.clientY - rect.top) / rect.height) * H,
  };
}
function panelAt(x, y) {
  for (let side = 0; side < 2; side++) {
    const p = PANELS[side];
    if (x >= p.x && x < p.x + SCENE_W && y >= p.y && y < p.y + SCENE_H)
      return { side, x: x - p.x, y: y - p.y };
  }
  return null;
}

canvas.addEventListener('pointerdown', (ev) => {
  const { x, y } = toLogical(ev);
  sound.wake();
  for (let i = game.buttons.length - 1; i >= 0; i--) {
    const b = game.buttons[i];
    if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) {
      sound.click();
      b.action();
      return;
    }
  }
  const hit = panelAt(x, y);
  if (hit) {
    game.cursor = { side: hit.side, x: hit.x, y: hit.y, visible: false };
    mark(hit.side, hit.x, hit.y);
  }
});
canvas.addEventListener('pointermove', (ev) => {
  const { x, y } = toLogical(ev);
  game.hover = panelAt(x, y);
  canvas.style.cursor = game.hover && game.screen === 'play' ? 'crosshair' : 'pointer';
});

window.addEventListener('keydown', (ev) => {
  const key = ev.key;
  const step = ev.shiftKey ? 42 : 16;
  const move = (dx, dy) => {
    game.cursor.visible = true;
    game.cursor.x = Math.max(8, Math.min(SCENE_W - 8, game.cursor.x + dx));
    game.cursor.y = Math.max(8, Math.min(SCENE_H - 8, game.cursor.y + dy));
    ev.preventDefault();
  };
  if (key === 'ArrowLeft' || key === 'a') move(-step, 0);
  else if (key === 'ArrowRight' || key === 'd') move(step, 0);
  else if (key === 'ArrowUp' || key === 'w') move(0, -step);
  else if (key === 'ArrowDown' || key === 's') move(0, step);
  else if (key === 'Tab') {
    game.cursor.side = 1 - game.cursor.side;
    game.cursor.visible = true;
    ev.preventDefault();
  } else if (key === 'Enter' || key === ' ') {
    sound.wake();
    if (game.screen === 'title') startLevel(0, false);
    else if (game.screen === 'levelwin') startLevel(game.levelIdx + 1);
    else if (game.screen === 'complete') startLevel(0, false);
    else if (game.screen === 'timeout') startLevel(game.levelIdx);
    else if (game.cursor.visible) mark(game.cursor.side, game.cursor.x, game.cursor.y);
    ev.preventDefault();
  } else if (key === 'h' || key === 'H') useHint();
  else if (key === 'm' || key === 'M') { sound.muted = !sound.muted; }
  else if (key === 'r' || key === 'R') { if (game.screen !== 'title') startLevel(game.levelIdx); }
  else if (key === 'Escape') { game.screen = 'title'; }
  else if (/^[1-5]$/.test(key)) startLevel(Number(key) - 1);
});

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
  canvas.width = Math.round(W * scale * dpr);
  canvas.height = Math.round(H * scale * dpr);
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
}
window.addEventListener('resize', resize);
resize();
requestAnimationFrame(frame);
