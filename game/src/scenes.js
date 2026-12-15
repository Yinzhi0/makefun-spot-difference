// Double Take at Marigold Quay — the five picture-postcard scenes.
// Every scene is drawn twice from the same code: once plain, once with a set of
// "altered" ids switched on. Each altered id is one findable difference, listed
// in the level's diffs with the spot a player must click. Scatter (flowers,
// cobbles, stars, snow) comes from a seeded rng that is rewound for each panel,
// so the two pictures match everywhere except at the listed differences.

export const SCENE_W = 600;
export const SCENE_H = 520;

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- small drawing helpers -------------------------------------------------
const rr = (c, x, y, w, h, r) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
};
const circ = (c, x, y, r, fill) => {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
};
const ell = (c, x, y, rx, ry, fill, rot = 0) => {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
};
const poly = (c, pts, fill) => {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
};
const line = (c, x1, y1, x2, y2, stroke, w = 2) => {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
};
const rect = (c, x, y, w, h, fill) => { c.fillStyle = fill; c.fillRect(x, y, w, h); };
const grad = (c, y0, y1, stops) => {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
};
function star(c, x, y, r, fill, rot = -Math.PI / 2) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = rot + (i * Math.PI) / 5;
    pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]);
  }
  poly(c, pts, fill);
}
function cloud(c, x, y, s, fill = 'rgba(255,255,255,.92)') {
  ell(c, x, y, 34 * s, 15 * s, fill);
  ell(c, x - 24 * s, y + 5 * s, 24 * s, 12 * s, fill);
  ell(c, x + 26 * s, y + 5 * s, 26 * s, 13 * s, fill);
  ell(c, x + 2 * s, y - 10 * s, 24 * s, 14 * s, fill);
}
function gull(c, x, y, s, stroke = '#33566b') {
  c.beginPath();
  c.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = stroke; c.lineWidth = 2.4 * s; c.lineCap = 'round'; c.stroke();
}
function cat(c, x, y, s, body = '#3b3f4a', belly = '#f2e4c9') {
  ell(c, x, y, 20 * s, 13 * s, body);                       // loaf body
  circ(c, x - 16 * s, y - 10 * s, 11 * s, body);            // head
  poly(c, [[x - 25 * s, y - 16 * s], [x - 23 * s, y - 27 * s], [x - 15 * s, y - 19 * s]], body);
  poly(c, [[x - 13 * s, y - 19 * s], [x - 8 * s, y - 28 * s], [x - 5 * s, y - 16 * s]], body);
  ell(c, x - 17 * s, y - 6 * s, 6 * s, 5 * s, belly);       // muzzle patch
  circ(c, x - 20 * s, y - 12 * s, 1.7 * s, '#ffd166');
  circ(c, x - 12 * s, y - 12 * s, 1.7 * s, '#ffd166');
  c.beginPath();                                            // tail curling round
  c.arc(x + 16 * s, y + 2 * s, 12 * s, -0.4, Math.PI * 0.9);
  c.strokeStyle = body; c.lineWidth = 5 * s; c.lineCap = 'round'; c.stroke();
  line(c, x - 8 * s, y + 11 * s, x + 6 * s, y + 11 * s, belly, 3.4 * s); // tucked paws
}
function tree(c, x, y, s, leaf = '#3e7d4e', leaf2 = '#57a05e', trunk = '#6b4632') {
  rect(c, x - 5 * s, y - 46 * s, 10 * s, 48 * s, trunk);
  circ(c, x, y - 78 * s, 34 * s, leaf);
  circ(c, x - 28 * s, y - 58 * s, 25 * s, leaf2);
  circ(c, x + 28 * s, y - 58 * s, 26 * s, leaf);
  circ(c, x - 10 * s, y - 92 * s, 22 * s, leaf2);
  circ(c, x + 14 * s, y - 88 * s, 20 * s, leaf2);
}
function lamp(c, x, y, s, glow = '#ffd98a', post = '#2e3a45') {
  line(c, x, y, x, y - 74 * s, post, 5 * s);
  line(c, x - 12 * s, y, x + 12 * s, y, post, 5 * s);
  const g = c.createRadialGradient(x, y - 86 * s, 2, x, y - 86 * s, 34 * s);
  g.addColorStop(0, glow); g.addColorStop(1, 'rgba(255,217,138,0)');
  circ(c, x, y - 86 * s, 34 * s, g);
  rr(c, x - 9 * s, y - 98 * s, 18 * s, 24 * s, 4 * s);
  c.fillStyle = glow; c.fill();
  c.strokeStyle = post; c.lineWidth = 2.4 * s; c.stroke();
  poly(c, [[x - 13 * s, y - 98 * s], [x + 13 * s, y - 98 * s], [x, y - 110 * s]], post);
}
function crate(c, x, y, w, h, wood = '#b07a45') {
  rect(c, x, y, w, h, wood);
  c.strokeStyle = 'rgba(90,55,25,.55)'; c.lineWidth = 2;
  c.strokeRect(x + 1, y + 1, w - 2, h - 2);
  line(c, x, y + h / 2, x + w, y + h / 2, 'rgba(90,55,25,.45)', 2);
  line(c, x, y, x + w, y + h, 'rgba(90,55,25,.35)', 2);
  line(c, x + w, y, x, y + h, 'rgba(90,55,25,.35)', 2);
}
function barrel(c, x, y, w, h, wood = '#8a5a35') {
  rr(c, x, y, w, h, w * 0.32); c.fillStyle = wood; c.fill();
  ell(c, x + w / 2, y + 3, w / 2, 6, '#a9713f');
  for (const f of [0.22, 0.55, 0.85]) rect(c, x + 1, y + h * f, w - 2, 4, '#4c4f57');
}
function bunting(c, x1, y1, x2, y2, sag, colors, skip = -1, n = 9) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  c.strokeStyle = 'rgba(60,45,35,.7)'; c.lineWidth = 2; c.stroke();
  for (let i = 0; i < n; i++) {
    if (i === skip) continue;
    const t = (i + 0.5) / n;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
    poly(c, [[x - 11, y], [x + 11, y], [x, y + 24]], colors[i % colors.length]);
  }
}
function win(c, x, y, w, h, lit, frame = '#fff6e3') {
  rect(c, x - 3, y - 3, w + 6, h + 6, frame);
  rect(c, x, y, w, h, lit ? '#ffd166' : '#33566b');
  line(c, x + w / 2, y, x + w / 2, y + h, frame, 3);
  line(c, x, y + h / 2, x + w, y + h / 2, frame, 3);
  if (lit) ell(c, x + w / 2, y + h / 2, w * 0.9, h * 0.9, 'rgba(255,209,102,.18)');
}
function house(c, x, y, w, h, wall, roof) {
  rect(c, x, y, w, h, wall);
  poly(c, [[x - 8, y + 2], [x + w + 8, y + 2], [x + w / 2, y - h * 0.42]], roof);
  rect(c, x + w * 0.68, y - h * 0.34, 12, 26, '#9a6a52'); // chimney
}
function person(c, x, y, s, coat, skin = '#e8b08a', hat = null) {
  poly(c, [[x - 13 * s, y], [x + 13 * s, y], [x + 8 * s, y - 44 * s], [x - 8 * s, y - 44 * s]], coat);
  circ(c, x, y - 56 * s, 11 * s, skin);
  if (hat) { ell(c, x, y - 64 * s, 16 * s, 4.5 * s, hat); rr(c, x - 10 * s, y - 78 * s, 20 * s, 15 * s, 4 * s); c.fillStyle = hat; c.fill(); }
  else { c.beginPath(); c.arc(x, y - 58 * s, 11 * s, Math.PI, Math.PI * 2); c.fillStyle = '#4a3226'; c.fill(); }
  line(c, x - 8 * s, y - 38 * s, x - 18 * s, y - 16 * s, coat, 6 * s);
  line(c, x + 8 * s, y - 38 * s, x + 18 * s, y - 16 * s, coat, 6 * s);
}
function flower(c, x, y, s, petal, center = '#ffd166') {
  line(c, x, y + 16 * s, x, y, '#3e7d4e', 2.4 * s);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ell(c, x + Math.cos(a) * 7 * s, y + Math.sin(a) * 7 * s, 6 * s, 4 * s, petal, a);
  }
  circ(c, x, y, 4.4 * s, center);
}
const pick = (alt, id, a, b) => (alt.has(id) ? b : a);

// ---- Level 1 · Harbor Dawn -------------------------------------------------
function drawHarbor(c, alt, t, rng) {
  rect(c, 0, 0, SCENE_W, 330, grad(c, 0, 330, [[0, '#ffe3b3'], [0.45, '#ffd9a0'], [0.8, '#ffb98a'], [1, '#ffab7e']]));
  // sun (difference: gold with rays / coral and bare)
  const sunCol = pick(alt, 'sun', '#ffcf4d', '#ff7a59');
  if (!alt.has('sun')) {
    c.save(); c.translate(92, 84); c.rotate(t * 0.05);
    for (let i = 0; i < 12; i++) {
      c.rotate(Math.PI / 6);
      poly(c, [[44, -5], [62, 0], [44, 5]], 'rgba(255,190,70,.75)');
    }
    c.restore();
  }
  circ(c, 92, 84, 38, sunCol);
  circ(c, 92, 84, 30, pick(alt, 'sun', '#ffe08a', '#ff9d76'));
  cloud(c, 235, 62, 0.9); cloud(c, 420, 44, 0.7); cloud(c, 540, 96, 0.55, 'rgba(255,240,220,.9)');
  gull(c, 300, 108, 1); gull(c, 345, 132, 0.75); gull(c, 190, 140, 0.65);
  if (alt.has('gull')) gull(c, 392, 88, 1.05, '#274b5e'); // extra gull
  // distant headland + town roofs
  poly(c, [[0, 330], [0, 268], [90, 238], [210, 262], [330, 330]], '#c97e63');
  poly(c, [[330, 330], [470, 252], [600, 286], [600, 330]], '#b96f57');
  house(c, 26, 238, 74, 92, '#f6e3c2', '#b84a3a');
  win(c, 44, 262, 20, 26, !alt.has('window'));           // lit / dark window
  win(c, 72, 262, 16, 22, true);
  rect(c, 52, 296, 22, 34, '#7a4a2e');
  house(c, 112, 256, 62, 74, '#f2c9a0', '#8c5a7a');
  win(c, 126, 276, 16, 20, true); win(c, 148, 276, 14, 18, false);
  house(c, 372, 262, 58, 68, '#f6e3c2', '#3f7d8c');
  win(c, 388, 282, 15, 19, true);
  // sea
  rect(c, 0, 330, SCENE_W, 190, grad(c, 330, 520, [[0, '#f7a56b'], [0.25, '#4f9db0'], [1, '#2b6f8e']]));
  for (let i = 0; i < 46; i++) {                        // sparkle (identical both sides)
    const x = rng() * 600, y = 338 + rng() * 168, w = 8 + rng() * 22;
    line(c, x, y, x + w, y, `rgba(255,235,200,${0.16 + rng() * 0.3})`, 2);
  }
  for (let i = 0; i < 9; i++) ell(c, 60 + rng() * 90, 350 + i * 18, 26 - i, 3, 'rgba(255,190,90,.5)'); // sun path
  // lighthouse on rocks (difference: red / teal bands)
  poly(c, [[452, 352], [600, 352], [600, 392], [486, 386], [458, 368]], '#6e5a52');
  poly(c, [[470, 386], [600, 392], [600, 430], [500, 414]], '#5d4c45');
  const band = pick(alt, 'lighthouse', '#d94f3d', '#1f8a8a');
  for (let i = 0; i < 5; i++) {
    const y = 196 + i * 32, wTop = 21 - i * -1.6, wBot = 24 - i * -1.6;
    poly(c, [[512 - wTop, y], [512 + wTop, y], [512 + wBot, y + 32], [512 - wBot, y + 32]],
      i % 2 ? '#fdf3df' : band);
  }
  rect(c, 488, 178, 48, 20, '#2e3a45');
  circ(c, 512, 188, 9, '#ffd166');
  poly(c, [[484, 178], [540, 178], [512, 152]], '#2e3a45');
  win(c, 504, 262, 15, 19, true);
  rect(c, 501, 322, 22, 34, '#5d3a26');
  // big sailing boat (difference: star / anchor emblem on the sail)
  line(c, 238, 352, 238, 196, '#6b4632', 5);
  poly(c, [[246, 206], [246, 338], [322, 338]], '#fdf3df');
  poly(c, [[230, 222], [230, 338], [172, 338]], '#f6e3c2');
  if (alt.has('sail')) {                                 // anchor emblem
    c.strokeStyle = '#1f6f8a'; c.lineWidth = 5; c.lineCap = 'round';
    line(c, 272, 252, 272, 292, '#1f6f8a', 5);
    circ(c, 272, 246, 7, null); c.strokeStyle = '#1f6f8a'; c.lineWidth = 4;
    c.beginPath(); c.arc(272, 246, 7, 0, Math.PI * 2); c.stroke();
    line(c, 256, 262, 288, 262, '#1f6f8a', 5);
    c.beginPath(); c.arc(272, 282, 17, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
  } else star(c, 272, 270, 21, '#d94f3d');
  poly(c, [[238, 196], [238, 214], [266, 205]], '#d94f3d'); // pennant
  poly(c, [[158, 352], [330, 352], [302, 388], [186, 388]], '#8a4a30');
  rect(c, 158, 344, 172, 10, '#a85f3a');
  for (let i = 0; i < 5; i++) circ(c, 196 + i * 26, 368, 6, '#ffd166');
  ell(c, 244, 398, 86, 7, 'rgba(255,255,255,.28)');
  // little rowboat
  poly(c, [[36, 414], [128, 414], [110, 438], [54, 438]], '#3f7d8c');
  rect(c, 36, 406, 92, 9, '#2b5d6b');
  line(c, 96, 406, 132, 382, '#6b4632', 4);
  crate(c, 52, 384, 30, 24);
  // buoy (difference: red-white / green-yellow)
  const bob = Math.sin(t * 1.6) * 3;
  ell(c, 362, 452 + bob, 26, 6, 'rgba(255,255,255,.35)');
  poly(c, [[344, 450 + bob], [380, 450 + bob], [370, 414 + bob], [354, 414 + bob]],
    pick(alt, 'buoy', '#d94f3d', '#2e9e5b'));
  rect(c, 350, 428 + bob, 24, 9, pick(alt, 'buoy', '#fdf3df', '#ffd166'));
  circ(c, 362, 408 + bob, 6, '#ffd166');
  // dock foreground
  poly(c, [[0, 520], [0, 468], [330, 452], [600, 478], [600, 520]], '#9a6a42');
  for (let i = 0; i < 12; i++) line(c, i * 54, 466 + (i % 3) * 4, i * 54 - 16, 520, 'rgba(90,55,25,.5)', 3);
  line(c, 0, 482, 600, 492, 'rgba(90,55,25,.45)', 3);
  crate(c, 388, 446, 46, 38); crate(c, 396, 412, 34, 34, '#c08a52');
  barrel(c, 442, 440, 34, 46);
  circ(c, 252, 482, 17, null);
  c.strokeStyle = '#d9c39a'; c.lineWidth = 5;
  c.beginPath(); c.arc(252, 482, 15, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.arc(252, 482, 8, 0, Math.PI * 2); c.stroke();
  lamp(c, 556, 492, 0.85);
  if (!alt.has('cat')) cat(c, 300, 486, 1.05, '#3b3f4a'); // dock cat, gone in the twin
  bunting(c, 20, 176, 210, 150, 26, ['#d94f3d', '#ffd166', '#1f8a8a', '#f6e3c2']);
}

// ---- Level 2 · Market Noon -------------------------------------------------
function stall(c, x, y, w, stripeA, stripeB, goods) {
  rect(c, x + 6, y + 66, w - 12, 74, '#8a5a35');           // counter
  rect(c, x, y + 58, w, 12, '#a9713f');
  line(c, x + 10, y + 66, x + 10, y, '#6b4632', 6);
  line(c, x + w - 10, y + 66, x + w - 10, y, '#6b4632', 6);
  for (let i = 0; i < 8; i++) {                            // striped awning
    const sx = x - 8 + (i * (w + 16)) / 8;
    poly(c, [[sx, y + 22], [sx + (w + 16) / 8, y + 22], [sx + (w + 16) / 8 - 4, y - 16], [sx + 4, y - 16]],
      i % 2 ? stripeB : stripeA);
  }
  for (let i = 0; i < 8; i++) ell(c, x - 2 + (i + 0.5) * ((w + 16) / 8), y + 24, (w + 16) / 16, 7, i % 2 ? stripeB : stripeA);
  goods(c, x, y);
}
function pile(c, x, y, r, cols, rng, rows = 3) {
  for (let row = 0; row < rows; row++)
    for (let i = 0; i < rows - row + 2; i++)
      circ(c, x + i * r * 1.7 + row * r * 0.85, y - row * r * 1.45, r, cols[Math.floor(rng() * cols.length)]);
}
function drawMarket(c, alt, t, rng) {
  rect(c, 0, 0, SCENE_W, 520, grad(c, 0, 520, [[0, '#aee3f5'], [0.5, '#d8f2e4'], [1, '#f7e8c3']]));
  circ(c, 548, 52, 26, '#ffd94d'); circ(c, 548, 52, 20, '#ffe89a');
  cloud(c, 110, 52, 0.8); cloud(c, 330, 38, 0.6);
  // backdrop buildings + clock tower (difference: the time)
  house(c, -10, 150, 120, 210, '#f2c9a0', '#b84a3a');
  house(c, 96, 172, 96, 188, '#f6e3c2', '#3f7d8c');
  house(c, 398, 166, 104, 194, '#f2d7b6', '#8c5a7a');
  rect(c, 486, 108, 64, 252, '#e8b98a');
  poly(c, [[478, 110], [558, 110], [518, 58]], '#33566b');
  circ(c, 518, 148, 27, '#fdf3df');
  c.strokeStyle = '#33566b'; c.lineWidth = 4;
  c.beginPath(); c.arc(518, 148, 27, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    line(c, 518 + Math.cos(a) * 21, 148 + Math.sin(a) * 21, 518 + Math.cos(a) * 25, 148 + Math.sin(a) * 25, '#33566b', 2.4);
  }
  const hourA = pick(alt, 'clock', -Math.PI / 2 + 0.5, -Math.PI / 2 + 2.6);
  line(c, 518, 148, 518 + Math.cos(hourA) * 14, 148 + Math.sin(hourA) * 14, '#2e3a45', 4.5);
  line(c, 518, 148, 518 + 6, 148 - 19, '#2e3a45', 3);
  circ(c, 518, 148, 3.4, '#d94f3d');
  win(c, 504, 206, 26, 34, false); win(c, 504, 272, 26, 34, true);
  for (const [x, y] of [[26, 196], [62, 196], [122, 214], [156, 214], [424, 210], [460, 210]])
    win(c, x, y, 20, 26, rng() > 0.5);
  // bunting across the square (difference: one pennant missing)
  bunting(c, 6, 96, 300, 66, 30, ['#d94f3d', '#ffd166', '#1f8a8a', '#e87aa1'],
    alt.has('pennant') ? 4 : -1, 10);
  bunting(c, 300, 66, 594, 100, 30, ['#ffd166', '#1f8a8a', '#d94f3d', '#f6e3c2'], -1, 10);
  // ground cobbles
  rect(c, 0, 392, SCENE_W, 128, '#e3c493');
  for (let i = 0; i < 90; i++) {
    const x = rng() * 600, y = 398 + rng() * 116;
    ell(c, x, y, 13 + rng() * 12, 5 + rng() * 3, rng() > 0.5 ? 'rgba(190,150,95,.5)' : 'rgba(255,240,210,.55)');
  }
  // left stall — bread & sign (difference: fish / apple sign)
  stall(c, 26, 252, 168, '#1f8a8a', '#fdf3df', (cc, x, y) => {
    for (let i = 0; i < 6; i++) ell(cc, x + 30 + (i % 3) * 42, y + 44 - Math.floor(i / 3) * 20, 19, 11, i % 2 ? '#e0a458' : '#c9853e');
    for (let i = 0; i < 4; i++) line(cc, x + 20 + (i % 3) * 42, y + 38 - Math.floor(i / 3) * 20, x + 34 + (i % 3) * 42, y + 44 - Math.floor(i / 3) * 20, '#a9713f', 2.4);
  });
  line(c, 110, 252, 110, 282, '#6b4632', 3);
  rr(c, 78, 282, 64, 48, 8); c.fillStyle = '#fdf3df'; c.fill();
  c.strokeStyle = '#6b4632'; c.lineWidth = 3; c.stroke();
  if (alt.has('sign')) {                                  // apple
    circ(c, 110, 310, 15, '#d94f3d'); circ(c, 100, 304, 11, '#e8604c');
    line(c, 110, 296, 114, 286, '#6b4632', 3.4);
    ell(c, 122, 290, 9, 5, '#57a05e', -0.6);
  } else {                                                // fish
    ell(c, 106, 306, 21, 11, '#3f9db0');
    poly(c, [[124, 306], [140, 294], [140, 318]], '#2b7d8e');
    circ(c, 94, 302, 3, '#fdf3df');
    c.beginPath(); c.arc(104, 306, 8, -1, 1); c.strokeStyle = '#2b7d8e'; c.lineWidth = 2.4; c.stroke();
  }
  // centre stall (difference: awning colours) with produce
  stall(c, 216, 238, 196, pick(alt, 'awning', '#d94f3d', '#1f8a8a'), '#fdf3df', (cc, x, y) => {
    pile(cc, x + 22, y + 50, 10, ['#d94f3d', '#e8604c', '#c93a2a'], rng);
    pile(cc, x + 84, y + 50, 10, ['#f59b3c', '#ffb04d', '#e8892a'], rng);
    pile(cc, x + 146, y + 50, 10, ['#57a05e', '#7ab648', '#3e7d4e'], rng);
  });
  // hanging lantern on centre stall (difference: colour)
  line(c, 238, 262, 238, 288, '#6b4632', 2.6);
  ell(c, 238, 306, 15, 19, pick(alt, 'lantern', '#ffd166', '#e87aa1'));
  for (const dx of [-8, 0, 8]) line(c, 238 + dx, 289, 238 + dx, 323, 'rgba(120,70,20,.4)', 1.8);
  rect(c, 230, 324, 16, 6, '#b84a3a');
  // right stall — jars & flowers (difference: jar colour)
  stall(c, 434, 256, 152, '#e8a13c', '#fdf3df', (cc, x, y) => {
    const jar = pick(alt, 'jars', '#7a5aa0', '#2e9e5b');
    for (let i = 0; i < 4; i++) {
      rr(cc, x + 18 + i * 34, y + 16, 26, 38, 7); cc.fillStyle = jar; cc.fill();
      rect(cc, x + 22 + i * 34, y + 10, 18, 8, '#6b4632');
      ell(cc, x + 27 + i * 34, y + 30, 5, 12, 'rgba(255,255,255,.35)');
    }
  });
  // shoppers
  person(c, 196, 452, 1.05, '#3f7d8c', '#c98a5e', '#ffd166');
  person(c, 428, 446, 0.95, '#b84a6e', '#e8b08a');
  person(c, 330, 470, 0.8, '#57a05e', '#8a5a3a', '#d94f3d');
  ell(c, 216, 424, 13, 16, '#d9a05a');                    // shopping basket
  circ(c, 210, 410, 7, '#d94f3d'); circ(c, 222, 410, 7, '#f59b3c');
  // pumpkins (difference: one more on the pile)
  const pump = (x, y, r) => {
    ell(c, x, y, r, r * 0.82, '#e87e2a');
    ell(c, x, y, r * 0.55, r * 0.8, '#f59b3c');
    rect(c, x - 3, y - r * 0.95, 6, 9, '#3e7d4e');
  };
  pump(66, 470, 26); pump(112, 476, 22); pump(88, 438, 20);
  if (alt.has('pumpkin')) pump(146, 482, 19);
  crate(c, 500, 452, 52, 40); crate(c, 512, 420, 38, 32, '#c08a52');
  barrel(c, 30, 402, 32, 44);
  for (let i = 0; i < 7; i++) flower(c, 452 + i * 20, 500, 0.8, ['#e87aa1', '#ffd166', '#d94f3d'][i % 3]);
  if (!alt.has('cat')) cat(c, 372, 494, 0.95, '#8a5a35', '#fdf3df'); // under the centre stall
}

// ---- Level 3 · Greenhouse Garden -------------------------------------------
function drawGarden(c, alt, t, rng) {
  rect(c, 0, 0, SCENE_W, 520, grad(c, 0, 520, [[0, '#bfe8d8'], [0.55, '#e4f4d0'], [1, '#a8d68a']]));
  // glasshouse arcs
  c.strokeStyle = 'rgba(90,140,130,.45)'; c.lineWidth = 4;
  for (const r of [150, 215, 280]) { c.beginPath(); c.arc(300, 400, r, Math.PI, Math.PI * 2); c.stroke(); }
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + (i * Math.PI) / 6;
    line(c, 300 + Math.cos(a) * 120, 400 + Math.sin(a) * 120, 300 + Math.cos(a) * 290, 400 + Math.sin(a) * 290, 'rgba(90,140,130,.35)', 3);
  }
  cloud(c, 120, 60, 0.65, 'rgba(255,255,255,.75)'); cloud(c, 470, 48, 0.55, 'rgba(255,255,255,.7)');
  tree(c, 52, 330, 1.25); tree(c, 556, 322, 1.15, '#2f6b45', '#4c9455');
  tree(c, 150, 300, 0.8); tree(c, 452, 296, 0.75, '#35704a', '#57a05e');
  // hedge + lawn
  rect(c, 0, 330, SCENE_W, 190, grad(c, 330, 520, [[0, '#7ab648'], [1, '#4c8a3e']]));
  for (let i = 0; i < 26; i++) circ(c, rng() * 600, 336 + rng() * 22, 15 + rng() * 13, rng() > 0.5 ? '#5da34a' : '#6cb254');
  for (let i = 0; i < 120; i++) {                          // grass flecks
    const x = rng() * 600, y = 368 + rng() * 146;
    line(c, x, y, x + 3, y - 7, 'rgba(220,245,180,.5)', 1.8);
  }
  // stone path
  for (let i = 0; i < 6; i++) ell(c, 292 + (i % 2 ? 16 : -12), 392 + i * 23, 34 - i * -2, 11, '#e8dcc0');
  // pond (difference: frog on the lily pad)
  ell(c, 378, 470, 96, 40, '#7fd4d8');
  ell(c, 378, 464, 85, 33, '#a5e6e2');
  for (let i = 0; i < 10; i++) line(c, 322 + rng() * 150, 448 + rng() * 40, 340 + rng() * 150, 448 + rng() * 40, 'rgba(255,255,255,.55)', 2);
  ell(c, 356, 462, 24, 10, '#3e9e5b'); ell(c, 448, 482, 19, 8, '#57b06a');
  flower(c, 448, 476, 0.75, '#f2a7c3', '#ffd166');
  if (!alt.has('frog')) {
    ell(c, 356, 452, 13, 9, '#57b06a');
    circ(c, 348, 443, 5, '#57b06a'); circ(c, 364, 443, 5, '#57b06a');
    circ(c, 348, 442, 2.2, '#20301e'); circ(c, 364, 442, 2.2, '#20301e');
    ell(c, 356, 456, 8, 5, '#d8f2c0');
  }
  // sunflower (difference: petal colour)
  line(c, 92, 330, 92, 176, '#3e7d4e', 6);
  ell(c, 74, 262, 20, 9, '#57a05e', -0.6); ell(c, 112, 292, 20, 9, '#57a05e', 0.6);
  const petal = pick(alt, 'sunflower', '#ffcf4d', '#e87aa1');
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI) / 7;
    ell(c, 92 + Math.cos(a) * 34, 150 + Math.sin(a) * 34, 17, 8, petal, a);
  }
  circ(c, 92, 150, 27, '#7a4a26'); circ(c, 92, 150, 20, '#8f5a30');
  for (let i = 0; i < 14; i++) circ(c, 80 + rng() * 24, 138 + rng() * 24, 2.2, '#5d3a1e');
  // smaller sunflowers + flower beds
  for (const [x, y, s] of [[168, 206, 0.55], [40, 240, 0.45]]) {
    line(c, x, y + 90 * s, x, y, '#3e7d4e', 4);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ell(c, x + Math.cos(a) * 20 * s, y + Math.sin(a) * 20 * s, 11 * s, 5 * s, '#ffcf4d', a);
    }
    circ(c, x, y, 15 * s, '#7a4a26');
  }
  for (let i = 0; i < 16; i++)
    flower(c, 26 + i * 15 + rng() * 6, 420 + (i % 3) * 26 + rng() * 8, 0.85,
      ['#e87aa1', '#ffd166', '#b48ce0', '#f2762e'][i % 4]);
  // tulip row (difference: one tulip changes colour)
  for (let i = 0; i < 7; i++) {
    const x = 196 + i * 26, y = 404 + (i % 2) * 10;
    line(c, x, y + 34, x, y + 6, '#3e7d4e', 3);
    ell(c, x - 7, y + 26, 10, 4.5, '#57a05e', -0.7);
    const col = i === 3 ? pick(alt, 'tulip', '#d94f3d', '#7a5aa0') : ['#e87aa1', '#ffd166', '#f2762e'][i % 3];
    poly(c, [[x - 9, y - 8], [x - 9, y + 8], [x, y + 13], [x + 9, y + 8], [x + 9, y - 8], [x + 4, y - 2], [x, y - 9], [x - 4, y - 2]], col);
  }
  // beehive (difference: door open / shut)
  for (let i = 0; i < 4; i++) {
    rr(c, 36 + i * 3, 300 + i * 22, 74 - i * 6, 24, 10);
    c.fillStyle = i % 2 ? '#f2c14e' : '#e8a93c'; c.fill();
  }
  poly(c, [[30, 302], [116, 302], [73, 272]], '#8a5a35');
  if (alt.has('hive')) ell(c, 73, 372, 13, 8, '#5d3a1e');
  else rect(c, 62, 364, 22, 16, '#c9853e');
  for (let i = 0; i < 6; i++) {
    const x = 130 + rng() * 70, y = 286 + rng() * 60;
    ell(c, x, y, 6, 4.4, '#ffd94d'); line(c, x - 2, y - 4, x - 2, y + 4, '#3b3f4a', 2.4);
    ell(c, x, y - 6, 5, 3, 'rgba(255,255,255,.8)');
  }
  // birdhouse on a pole (difference: round hole / heart)
  line(c, 516, 392, 516, 252, '#6b4632', 7);
  rect(c, 486, 196, 60, 62, '#3f9db0');
  poly(c, [[478, 198], [554, 198], [516, 162]], '#b84a3a');
  if (alt.has('birdhouse')) {
    c.beginPath();
    c.moveTo(516, 240);
    c.bezierCurveTo(494, 218, 500, 198, 516, 210);
    c.bezierCurveTo(532, 198, 538, 218, 516, 240);
    c.fillStyle = '#fdf3df'; c.fill();
  } else { circ(c, 516, 220, 13, '#20303a'); circ(c, 516, 220, 13, null); }
  line(c, 500, 246, 532, 246, '#6b4632', 4);
  gull(c, 420, 120, 0.8, '#4a7a5e'); gull(c, 462, 146, 0.6, '#4a7a5e');
  // butterfly (difference: present / gone)
  if (!alt.has('butterfly')) {
    const bx = 300 + Math.sin(t * 1.3) * 8, by = 138 + Math.cos(t * 1.7) * 6;
    ell(c, bx - 15, by - 8, 16, 10, '#b48ce0', -0.6);
    ell(c, bx + 15, by - 8, 16, 10, '#b48ce0', 0.6);
    ell(c, bx - 12, by + 9, 12, 8, '#e87aa1', 0.5);
    ell(c, bx + 12, by + 9, 12, 8, '#e87aa1', -0.5);
    ell(c, bx, by, 4, 15, '#3b3f4a');
    line(c, bx, by - 14, bx - 9, by - 26, '#3b3f4a', 2);
    line(c, bx, by - 14, bx + 9, by - 26, '#3b3f4a', 2);
  }
  // watering can (difference: colour)
  const can = pick(alt, 'can', '#d94f3d', '#3f7d8c');
  rr(c, 128, 452, 52, 40, 8); c.fillStyle = can; c.fill();
  poly(c, [[128, 466], [96, 440], [104, 432], [130, 452]], can);
  circ(c, 100, 436, 9, can);
  c.beginPath(); c.arc(154, 452, 20, Math.PI, Math.PI * 2);
  c.strokeStyle = can; c.lineWidth = 6; c.stroke();
  line(c, 180, 458, 196, 446, can, 7);
  for (let i = 0; i < 5; i++) circ(c, 88 + rng() * 16, 452 + rng() * 22, 2.4, 'rgba(120,200,230,.85)');
  // gnome (difference: hat colour)
  ell(c, 478, 452, 22, 26, '#3f6fb0');
  circ(c, 478, 420, 16, '#f2c49b');
  ell(c, 478, 442, 15, 20, '#fdf3df');                    // beard
  circ(c, 478, 428, 6, '#e8a07a');
  poly(c, [[456, 414], [500, 414], [484, 356]], pick(alt, 'gnome', '#d94f3d', '#2e9e5b'));
  circ(c, 484, 356, 7, '#fdf3df');
  ell(c, 462, 480, 13, 7, '#3b3f4a'); ell(c, 494, 480, 13, 7, '#3b3f4a');
  // mushrooms (difference: spots)
  const shroom = (x, y, s, spots) => {
    rect(c, x - 7 * s, y, 14 * s, 26 * s, '#fdf3df');
    c.beginPath(); c.arc(x, y + 2 * s, 24 * s, Math.PI, Math.PI * 2);
    c.fillStyle = '#d94f3d'; c.fill();
    if (spots) for (const [dx, dy] of [[-12, -12], [2, -19], [13, -9], [-4, -6]])
      circ(c, x + dx * s, y + dy * s, 4.4 * s, '#fdf3df');
  };
  shroom(552, 478, 1, !alt.has('mushroom'));
  shroom(518, 492, 0.62, true);
  // terracotta pots
  for (const [x, y] of [[222, 478], [262, 490]]) {
    poly(c, [[x - 18, y], [x + 18, y], [x + 13, y + 28], [x - 13, y + 28]], '#c96a45');
    rect(c, x - 20, y - 7, 40, 9, '#b85a38');
    flower(c, x, y - 22, 0.9, '#e87aa1');
  }
  lamp(c, 322, 372, 0.8, '#fff2c0', '#33523e');
}

// ---- Level 4 · Lantern Festival --------------------------------------------
function lantern(c, x, y, rx, ry, col, rib = 'rgba(120,40,20,.35)') {
  const g = c.createRadialGradient(x, y, 2, x, y, rx * 2.1);
  g.addColorStop(0, 'rgba(255,205,110,.55)'); g.addColorStop(1, 'rgba(255,205,110,0)');
  circ(c, x, y, rx * 2.1, g);
  ell(c, x, y, rx, ry, col);
  for (const f of [-0.62, -0.3, 0, 0.3, 0.62]) {
    c.beginPath();
    c.ellipse(x, y, Math.max(2, rx * Math.sqrt(1 - f * f) * 0.98), ry, 0, 0, Math.PI * 2);
    c.strokeStyle = rib; c.lineWidth = 1.6; c.stroke();
  }
  rect(c, x - rx * 0.42, y - ry - 5, rx * 0.84, 7, '#8a5a2a');
  rect(c, x - rx * 0.42, y + ry - 2, rx * 0.84, 7, '#8a5a2a');
  line(c, x, y + ry + 5, x, y + ry + 22, '#d94f3d', 3);
  circ(c, x, y + ry + 26, 4, '#ffd166');
}
function drawFestival(c, alt, t, rng) {
  rect(c, 0, 0, SCENE_W, 520, grad(c, 0, 520, [[0, '#141c3d'], [0.55, '#26305e'], [1, '#3d2c55']]));
  for (let i = 0; i < 90; i++) {
    const x = rng() * 600, y = rng() * 250;
    circ(c, x, y, rng() * 1.7 + 0.5, `rgba(255,246,220,${0.35 + rng() * 0.6})`);
  }
  // moon (difference: crescent / full)
  circ(c, 516, 76, 30, '#f7ead0');
  if (!alt.has('moon')) circ(c, 532, 66, 26, '#1a2347');
  else { circ(c, 506, 66, 5, '#e3d3ae'); circ(c, 526, 88, 4, '#e3d3ae'); circ(c, 514, 92, 3, '#e3d3ae'); }
  // firework (difference: burst colour)
  const fw = pick(alt, 'firework', '#ffd166', '#7fe0d4');
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    line(c, 268 + Math.cos(a) * 14, 82 + Math.sin(a) * 14, 268 + Math.cos(a) * 40, 82 + Math.sin(a) * 40, fw, 3);
    circ(c, 268 + Math.cos(a) * 46, 82 + Math.sin(a) * 46, 3.2, fw);
  }
  circ(c, 268, 82, 5, '#fff6e3');
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 + 0.3;
    line(c, 92 + Math.cos(a) * 8, 58 + Math.sin(a) * 8, 92 + Math.cos(a) * 24, 58 + Math.sin(a) * 24, '#e87aa1', 2.4);
  }
  // rooftops
  poly(c, [[0, 300], [0, 238], [70, 206], [150, 238], [150, 300]], '#232a4d');
  poly(c, [[-8, 242], [158, 242], [75, 196]], '#171e3d');
  poly(c, [[420, 300], [420, 244], [510, 210], [600, 244], [600, 300]], '#232a4d');
  poly(c, [[412, 248], [608, 248], [510, 200]], '#171e3d');
  for (const [x, y] of [[34, 258], [86, 258], [458, 262], [524, 262]]) win(c, x, y, 22, 28, true, '#8a6a3a');
  rect(c, 250, 246, 110, 54, '#1d2447');
  poly(c, [[242, 248], [368, 248], [305, 214]], '#141a38');
  // cat silhouette on the roof (difference: present / gone)
  if (!alt.has('roofcat')) cat(c, 332, 226, 0.9, '#05081c', '#05081c');
  // kite (difference: present / gone)
  if (!alt.has('kite')) {
    poly(c, [[424, 118], [452, 150], [424, 188], [396, 150]], '#e87aa1');
    poly(c, [[424, 118], [452, 150], [424, 150]], '#ffd166');
    line(c, 396, 150, 452, 150, 'rgba(90,40,60,.5)', 2);
    c.beginPath(); c.moveTo(424, 188);
    c.quadraticCurveTo(404, 226, 430, 256);
    c.strokeStyle = 'rgba(255,246,220,.7)'; c.lineWidth = 2; c.stroke();
    for (const [x, y] of [[414, 212], [420, 236]]) poly(c, [[x - 8, y], [x + 8, y], [x, y + 9]], '#7fe0d4');
  }
  // bulb strings (difference: one bulb dark)
  const bulbs = (x1, y1, x2, y2, darkAt) => {
    c.beginPath(); c.moveTo(x1, y1);
    c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 56, x2, y2);
    c.strokeStyle = 'rgba(255,246,220,.45)'; c.lineWidth = 2; c.stroke();
    const cols = ['#ffd166', '#ff8a7a', '#7fe0d4', '#f2a7c3'];
    for (let i = 0; i < 11; i++) {
      const tt = (i + 0.5) / 11;
      const x = (1 - tt) * (1 - tt) * x1 + 2 * (1 - tt) * tt * ((x1 + x2) / 2) + tt * tt * x2;
      const y = (1 - tt) * (1 - tt) * y1 + 2 * (1 - tt) * tt * (Math.max(y1, y2) + 56) + tt * tt * y2;
      if (i === darkAt) circ(c, x, y + 9, 6, '#3a4166');
      else { circ(c, x, y + 9, 11, 'rgba(255,220,150,.28)'); circ(c, x, y + 9, 6, cols[i % 4]); }
    }
  };
  bulbs(4, 150, 300, 128, alt.has('bulb') ? 5 : -1);
  bulbs(300, 128, 596, 156, -1);
  // big lantern (difference: round red / tall gold)
  line(c, 118, 168, 118, 196, 'rgba(255,246,220,.6)', 2.4);
  if (alt.has('biglantern')) lantern(c, 118, 238, 30, 44, '#f2b84b');
  else lantern(c, 118, 232, 42, 36, '#d94f3d');
  lantern(c, 492, 322, 24, 30, '#e87aa1');
  lantern(c, 66, 356, 20, 25, '#7fe0d4');
  // food stall with sign (difference: star / moon sign)
  rect(c, 168, 330, 150, 96, '#4a2c3d');
  poly(c, [[158, 332], [328, 332], [306, 296], [180, 296]], '#b84a3a');
  for (let i = 0; i < 6; i++) ell(c, 172 + i * 29, 334, 15, 8, i % 2 ? '#fdf3df' : '#b84a3a');
  rect(c, 182, 356, 122, 44, '#ffd9a0');
  for (let i = 0; i < 5; i++) {                           // steaming bowls
    const x = 198 + i * 24;
    ell(c, x, 392, 11, 6, '#3f7d8c');
    c.beginPath(); c.moveTo(x - 4, 382);
    c.quadraticCurveTo(x - 8, 370, x - 3, 362);
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.2; c.stroke();
  }
  rr(c, 216, 262, 54, 40, 7); c.fillStyle = '#fdf3df'; c.fill();
  c.strokeStyle = '#8a5a2a'; c.lineWidth = 3; c.stroke();
  if (alt.has('stallsign')) {
    circ(c, 243, 282, 13, '#f2b84b'); circ(c, 250, 276, 11, '#fdf3df');
  } else star(c, 243, 282, 15, '#d94f3d');
  // crowd silhouettes with sparklers
  rect(c, 0, 426, SCENE_W, 94, '#1a2044');
  for (let i = 0; i < 11; i++) {
    const x = 26 + i * 54 + rng() * 14, y = 500 + rng() * 12, s = 0.8 + rng() * 0.35;
    circ(c, x, y - 46 * s, 13 * s, '#10142e');
    ell(c, x, y, 20 * s, 26 * s, '#10142e');
  }
  // drum (difference: pattern)
  ell(c, 452, 448, 44, 15, '#fdf3df');
  rect(c, 408, 448, 88, 46, '#b84a3a');
  ell(c, 452, 494, 44, 13, '#8c3527');
  if (alt.has('drum')) { for (let i = 0; i < 4; i++) star(c, 426 + i * 18, 471, 8, '#ffd166'); }
  else for (let i = 0; i < 4; i++) circ(c, 426 + i * 18, 471, 7, '#ffd166');
  line(c, 420, 448, 398, 410, '#d9a05a', 5); circ(c, 397, 408, 6, '#d94f3d');
  line(c, 484, 448, 508, 412, '#d9a05a', 5); circ(c, 509, 410, 6, '#d94f3d');
  // banner pole (difference: banner colour)
  line(c, 548, 470, 548, 300, '#6b4632', 6);
  poly(c, [[548, 306], [592, 320], [548, 356]], pick(alt, 'banner', '#1f8a8a', '#e87aa1'));
  circ(c, 548, 296, 7, '#ffd166');
  // sparklers in the crowd
  person(c, 356, 500, 0.92, '#7a3a5e', '#e8b08a');
  person(c, 128, 506, 0.85, '#2b5d7a', '#c98a5e');
  for (const [x, y] of [[378, 438], [106, 446]]) {
    line(c, x, y + 18, x, y, '#d9c39a', 2.4);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + t;
      line(c, x, y, x + Math.cos(a) * 13, y + Math.sin(a) * 13, '#ffe89a', 2);
    }
    circ(c, x, y, 3.4, '#fff6e3');
  }
  // river boat with lantern (difference: sail colour)
  ell(c, 96, 486, 74, 12, 'rgba(127,224,212,.16)');
  poly(c, [[40, 472], [152, 472], [132, 492], [60, 492]], '#5d3a26');
  line(c, 96, 472, 96, 420, '#6b4632', 4);
  poly(c, [[100, 426], [100, 466], [136, 466]], pick(alt, 'boatsail', '#fdf3df', '#7fe0d4'));
  lantern(c, 66, 452, 11, 14, '#ffd166');
}

// ---- Level 5 · First Snow Square -------------------------------------------
function drawSnow(c, alt, t, rng) {
  rect(c, 0, 0, SCENE_W, 520, grad(c, 0, 520, [[0, '#8fb8d8'], [0.5, '#c8e2f0'], [1, '#eef6fb']]));
  cloud(c, 110, 56, 0.9, 'rgba(255,255,255,.95)'); cloud(c, 430, 42, 0.75, 'rgba(255,255,255,.9)');
  // clock tower (difference: the time)
  rect(c, 258, 96, 84, 268, '#c98a6a');
  poly(c, [[248, 98], [352, 98], [300, 34]], '#33566b');
  poly(c, [[248, 98], [352, 98], [300, 34]], 'rgba(255,255,255,.25)');
  circ(c, 300, 150, 33, '#fdf3df');
  c.strokeStyle = '#33566b'; c.lineWidth = 5;
  c.beginPath(); c.arc(300, 150, 33, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    line(c, 300 + Math.cos(a) * 26, 150 + Math.sin(a) * 26, 300 + Math.cos(a) * 30, 150 + Math.sin(a) * 30, '#33566b', 2.6);
  }
  const minA = pick(alt, 'clock', -Math.PI / 2, Math.PI / 2 + 0.4);
  line(c, 300, 150, 300 + Math.cos(minA) * 24, 150 + Math.sin(minA) * 24, '#2e3a45', 3.6);
  line(c, 300, 150, 300 + 13, 150 + 10, '#2e3a45', 5);
  circ(c, 300, 150, 4, '#d94f3d');
  win(c, 286, 216, 28, 40, true);
  poly(c, [[282, 364], [318, 364], [318, 316], [300, 300], [282, 316]], '#5d3a26');
  // wreath on the door (difference: bow colour)
  c.beginPath(); c.arc(300, 334, 15, 0, Math.PI * 2);
  c.strokeStyle = '#2f6b45'; c.lineWidth = 9; c.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    circ(c, 300 + Math.cos(a) * 15, 334 + Math.sin(a) * 15, 3, '#d94f3d');
  }
  poly(c, [[300, 352], [284, 342], [286, 360]], pick(alt, 'wreath', '#d94f3d', '#ffd166'));
  poly(c, [[300, 352], [316, 342], [314, 360]], pick(alt, 'wreath', '#d94f3d', '#ffd166'));
  // side buildings (difference: one lit window)
  house(c, 8, 196, 118, 168, '#e8c9a8', '#7a4a5e');
  house(c, 474, 196, 118, 168, '#d8b8d0', '#33566b');
  win(c, 34, 232, 24, 32, !alt.has('window'));
  win(c, 78, 232, 24, 32, true); win(c, 34, 292, 24, 32, false); win(c, 78, 292, 24, 32, true);
  win(c, 500, 232, 24, 32, true); win(c, 544, 232, 24, 32, false);
  win(c, 500, 292, 24, 32, true); win(c, 544, 292, 24, 32, true);
  rect(c, 0, 188, 134, 12, '#ffffff'); rect(c, 466, 188, 134, 12, '#ffffff');
  // chimney smoke (difference: curl shape count)
  const puffs = alt.has('smoke') ? 2 : 4;
  for (let i = 0; i < puffs; i++)
    circ(c, 104 + i * 13, 128 - i * 17, 11 + i * 4, 'rgba(255,255,255,.85)');
  // snow ground
  rect(c, 0, 364, SCENE_W, 156, grad(c, 364, 520, [[0, '#ffffff'], [1, '#d8e8f4']]));
  for (let i = 0; i < 16; i++) ell(c, rng() * 600, 380 + rng() * 130, 30 + rng() * 40, 8, 'rgba(180,205,230,.35)');
  // big decorated pine (difference: star / bauble topper)
  const pine = (x, y, s) => {
    rect(c, x - 8 * s, y - 26 * s, 16 * s, 28 * s, '#6b4632');
    for (let i = 0; i < 4; i++) {
      const w = (96 - i * 19) * s, yy = y - 20 * s - i * 44 * s;
      poly(c, [[x - w, yy], [x + w, yy], [x, yy - 62 * s]], i % 2 ? '#2f6b45' : '#357a4e');
      poly(c, [[x - w, yy], [x + w, yy], [x, yy - 62 * s]], 'rgba(255,255,255,.14)');
    }
  };
  pine(168, 470, 1.15);
  for (let i = 0; i < 22; i++) {
    const yy = 300 + rng() * 150, spread = (yy - 268) * 0.42;
    circ(c, 168 + (rng() * 2 - 1) * spread, yy, 5, ['#d94f3d', '#ffd166', '#7fe0d4', '#e87aa1'][i % 4]);
  }
  if (alt.has('topper')) circ(c, 168, 252, 13, '#d94f3d');
  else star(c, 168, 250, 17, '#ffd166');
  // gift boxes (difference: ribbon colour)
  const gift = (x, y, w, box, rib) => {
    rect(c, x, y, w, w * 0.78, box);
    rect(c, x + w / 2 - 4, y, 8, w * 0.78, rib);
    rect(c, x, y + w * 0.34, w, 7, rib);
    ell(c, x + w / 2 - 8, y - 5, 9, 5, rib, -0.5);
    ell(c, x + w / 2 + 8, y - 5, 9, 5, rib, 0.5);
  };
  gift(96, 462, 44, '#3f7d8c', pick(alt, 'gift', '#ffd166', '#e87aa1'));
  gift(206, 472, 36, '#b84a6e', '#fdf3df');
  // snowman (differences: scarf colour, carrot nose)
  circ(c, 448, 468, 40, '#ffffff'); circ(c, 448, 408, 29, '#ffffff'); circ(c, 448, 362, 21, '#ffffff');
  c.strokeStyle = 'rgba(150,180,210,.6)'; c.lineWidth = 2;
  for (const [y, r] of [[468, 40], [408, 29], [362, 21]]) { c.beginPath(); c.arc(448, y, r, 0, Math.PI * 2); c.stroke(); }
  circ(c, 441, 356, 2.8, '#2e3a45'); circ(c, 455, 356, 2.8, '#2e3a45');
  if (alt.has('nose')) poly(c, [[448, 362], [448, 370], [478, 366]], '#f2762e');
  else poly(c, [[448, 362], [448, 370], [424, 368]], '#f2762e');
  for (let i = 0; i < 3; i++) circ(c, 448, 398 + i * 15, 3.4, '#2e3a45');
  const scarf = pick(alt, 'scarf', '#d94f3d', '#1f8a8a');
  rr(c, 424, 376, 48, 13, 6); c.fillStyle = scarf; c.fill();
  rect(c, 458, 386, 13, 34, scarf);
  line(c, 422, 404, 388, 378, '#6b4632', 4.5);
  line(c, 474, 404, 508, 380, '#6b4632', 4.5);
  // sled (difference: present / gone)
  if (!alt.has('sled')) {
    rect(c, 292, 478, 84, 10, '#b84a3a');
    for (let i = 0; i < 4; i++) rect(c, 300 + i * 20, 462, 8, 18, '#8c3527');
    c.beginPath(); c.moveTo(286, 500); c.lineTo(384, 500);
    c.quadraticCurveTo(398, 500, 398, 486);
    c.strokeStyle = '#6b4632'; c.lineWidth = 5; c.stroke();
    line(c, 376, 484, 414, 468, '#d94f3d', 3);
  }
  // lamps (difference: glow colour of the left one)
  lamp(c, 52, 478, 1, pick(alt, 'lamp', '#ffd98a', '#a5e6e2'), '#33566b');
  lamp(c, 556, 478, 1, '#ffd98a', '#33566b');
  // pigeons (difference: one more)
  const pigeon = (x, y, s) => {
    ell(c, x, y, 13 * s, 9 * s, '#8a97a8');
    circ(c, x - 12 * s, y - 8 * s, 6 * s, '#6b7a8e');
    poly(c, [[x + 11 * s, y - 2 * s], [x + 24 * s, y - 8 * s], [x + 22 * s, y + 3 * s]], '#6b7a8e');
    circ(c, x - 14 * s, y - 9 * s, 1.6 * s, '#2e3a45');
  };
  pigeon(352, 430, 1); pigeon(388, 444, 0.85);
  if (alt.has('pigeon')) pigeon(322, 450, 0.9);
  // cat in a scarf (difference: present / gone)
  if (!alt.has('cat')) {
    cat(c, 516, 500, 0.9, '#d98a4a', '#fdf3df');
    rr(c, 492, 482, 30, 9, 4); c.fillStyle = '#d94f3d'; c.fill();
  }
  // falling snow (same flakes both sides; drift is shared)
  for (let i = 0; i < 110; i++) {
    const x = (rng() * 600 + t * 14) % 600;
    const y = (rng() * 520 + t * 26) % 520;
    circ(c, x, y, 1.4 + rng() * 2.2, 'rgba(255,255,255,.9)');
  }
}

export const LEVELS = [
  {
    id: 'harbor', name: 'Harbor Dawn', sub: 'Marigold Quay at first light',
    time: 180, seed: 1103, draw: drawHarbor,
    diffs: [
      { id: 'sun', x: 92, y: 84, r: 46, label: 'the sun lost its rays and blushed coral' },
      { id: 'gull', x: 392, y: 88, r: 34, label: 'an extra gull joined the flock' },
      { id: 'window', x: 54, y: 275, r: 32, label: 'the cottage window went dark' },
      { id: 'sail', x: 272, y: 270, r: 44, label: 'the sail emblem became an anchor' },
      { id: 'lighthouse', x: 512, y: 268, r: 50, label: 'the lighthouse bands turned teal' },
      { id: 'buoy', x: 362, y: 432, r: 36, label: 'the buoy changed its colours' },
      { id: 'cat', x: 300, y: 482, r: 38, label: 'the dock cat wandered off' },
    ],
  },
  {
    id: 'market', name: 'Market Noon', sub: 'Stalls, shoppers and one smug cat',
    time: 200, seed: 2207, draw: drawMarket,
    diffs: [
      { id: 'pennant', x: 140, y: 106, r: 40, label: 'a pennant vanished from the bunting' },
      { id: 'clock', x: 518, y: 148, r: 38, label: 'the tower clock jumped ahead' },
      { id: 'awning', x: 314, y: 240, r: 52, label: 'the centre awning turned teal' },
      { id: 'sign', x: 110, y: 306, r: 40, label: 'the hanging sign swapped fish for apple' },
      { id: 'lantern', x: 238, y: 306, r: 34, label: 'the stall lantern turned pink' },
      { id: 'jars', x: 510, y: 290, r: 52, label: 'the preserve jars turned green' },
      { id: 'pumpkin', x: 146, y: 482, r: 34, label: 'one more pumpkin joined the pile' },
      { id: 'cat', x: 372, y: 490, r: 38, label: 'the market cat slipped away' },
    ],
  },
  {
    id: 'garden', name: 'Greenhouse Garden', sub: 'Bees, tulips and a patient frog',
    time: 220, seed: 3313, draw: drawGarden,
    diffs: [
      { id: 'butterfly', x: 300, y: 138, r: 42, label: 'the butterfly fluttered off' },
      { id: 'sunflower', x: 92, y: 150, r: 52, label: 'the sunflower turned pink' },
      { id: 'birdhouse', x: 516, y: 220, r: 42, label: 'the birdhouse door became a heart' },
      { id: 'hive', x: 73, y: 372, r: 38, label: 'the beehive door swung open' },
      { id: 'tulip', x: 274, y: 404, r: 34, label: 'one tulip turned violet' },
      { id: 'can', x: 142, y: 462, r: 46, label: 'the watering can changed colour' },
      { id: 'frog', x: 356, y: 452, r: 36, label: 'the frog hopped off its lily pad' },
      { id: 'gnome', x: 478, y: 398, r: 48, label: 'the gnome swapped his hat' },
      { id: 'mushroom', x: 552, y: 466, r: 36, label: 'the toadstool lost its spots' },
    ],
  },
  {
    id: 'festival', name: 'Lantern Festival', sub: 'One night, a hundred lights',
    time: 240, seed: 4421, draw: drawFestival,
    diffs: [
      { id: 'moon', x: 516, y: 76, r: 42, label: 'the crescent moon filled out' },
      { id: 'firework', x: 268, y: 82, r: 50, label: 'the firework burst turned aqua' },
      { id: 'bulb', x: 152, y: 180, r: 34, label: 'one festoon bulb went dark' },
      { id: 'kite', x: 424, y: 150, r: 46, label: 'the kite drifted away' },
      { id: 'biglantern', x: 118, y: 234, r: 54, label: 'the great lantern changed shape' },
      { id: 'roofcat', x: 332, y: 222, r: 38, label: 'the roof cat melted into the night' },
      { id: 'stallsign', x: 243, y: 282, r: 38, label: 'the stall sign swapped star for moon' },
      { id: 'banner', x: 568, y: 330, r: 40, label: 'the banner turned pink' },
      { id: 'drum', x: 452, y: 470, r: 52, label: 'the drum dots became stars' },
      { id: 'boatsail', x: 116, y: 446, r: 40, label: 'the river boat sail turned aqua' },
    ],
  },
  {
    id: 'snow', name: 'First Snow Square', sub: 'The town dressed for winter',
    time: 260, seed: 5531, draw: drawSnow,
    diffs: [
      { id: 'smoke', x: 122, y: 104, r: 46, label: 'the chimney smoke thinned out' },
      { id: 'clock', x: 300, y: 150, r: 44, label: 'the tower clock minute hand moved' },
      { id: 'window', x: 46, y: 248, r: 36, label: 'a cottage window went dark' },
      { id: 'topper', x: 168, y: 250, r: 36, label: 'the pine topper became a bauble' },
      { id: 'wreath', x: 300, y: 346, r: 36, label: 'the wreath bow turned gold' },
      { id: 'scarf', x: 452, y: 392, r: 40, label: 'the snowman changed his scarf' },
      { id: 'nose', x: 452, y: 366, r: 34, label: 'the carrot nose flipped sides' },
      { id: 'lamp', x: 52, y: 392, r: 42, label: 'the left lamp glows aqua now' },
      { id: 'gift', x: 118, y: 482, r: 40, label: 'the gift ribbon turned pink' },
      { id: 'sled', x: 340, y: 480, r: 52, label: 'the sled slid away' },
      { id: 'pigeon', x: 352, y: 440, r: 52, label: 'an extra pigeon landed' },
      { id: 'cat', x: 516, y: 496, r: 38, label: 'the scarfed cat padded off' },
    ],
  },
];
