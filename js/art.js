// Drawn textures: animals, trail signs, snowflakes, papers, backdrops.
import { canvas, tex, rng } from './kit.js';
import * as D from './data.js';

export const INK = '#2c2622', PAPER = '#efe4cb', RED = '#a93a2c', TEAL = '#1f4a50';
export const font = (px, f = 'Josefin', w = 700) => `${w} ${px}px ${f}, sans-serif`;
export const text = (c, s, x, y, px, col = INK, f = 'Josefin', al = 'center') => { c.font = font(px, f, f === 'Kalam' ? 400 : 700); c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y); };
const poly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); };
const ell = (c, x, y, a, b, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); };

export function animal(c, name, x, y, s, fg, bg) {
  c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.fillStyle = fg;
  if (name === 'hare') {
    ell(c, -15, -28, 9, 27, -.12); ell(c, 15, -28, 9, 27, .12); ell(c, 0, 17, 25, 27); ell(c, -13, 26, 14, 12); ell(c, 13, 26, 14, 12);
    c.fillStyle = bg; ell(c, -15, -28, 3.6, 17, -.12); ell(c, 15, -28, 3.6, 17, .12); ell(c, -11, 10, 3.6, 5); ell(c, 11, 10, 3.6, 5); poly(c, [[-5, 22], [5, 22], [0, 28]]); c.fill();
  } else if (name === 'bear') {
    ell(c, -27, -26, 14, 14); ell(c, 27, -26, 14, 14); ell(c, 0, 4, 39, 36); c.fillStyle = bg; ell(c, -27, -26, 6, 6); ell(c, 27, -26, 6, 6);
    ell(c, -14, -5, 4, 4.6); ell(c, 14, -5, 4, 4.6); ell(c, 0, 19, 18, 14); c.fillStyle = fg; ell(c, 0, 13, 8, 5.5); c.fillRect(-1.5, 15, 3, 10);
  } else if (name === 'wolf') {
    poly(c, [[-38, -46], [-14, -26], [14, -26], [38, -46], [36, -8], [46, 10], [22, 18], [9, 44], [-9, 44], [-22, 18], [-46, 10], [-36, -8]]); c.fill();
    c.fillStyle = bg; poly(c, [[-31, -33], [-18, -22], [-29, -14]]); c.fill(); poly(c, [[31, -33], [18, -22], [29, -14]]); c.fill();
    poly(c, [[-24, -4], [-8, 4], [-19, 6]]); c.fill(); poly(c, [[24, -4], [8, 4], [19, 6]]); c.fill(); poly(c, [[-7, 30], [7, 30], [0, 38]]); c.fill();
  } else if (name === 'owl') {
    poly(c, [[-34, -46], [-10, -33], [10, -33], [34, -46], [36, 10], [22, 38], [0, 47], [-22, 38], [-36, 10]]); c.fill();
    c.fillStyle = bg; ell(c, -15, -11, 14, 14); ell(c, 15, -11, 14, 14); poly(c, [[-6, 2], [6, 2], [0, 14]]); c.fill();
    c.strokeStyle = bg; c.lineWidth = 3; for (let r = 0; r < 2; r++) for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(i * 14 + (r ? 0 : 0), 20 + r * 11, 6, .2, 2.94); c.stroke(); }
    c.fillStyle = fg; ell(c, -15, -11, 6, 6); ell(c, 15, -11, 6, 6);
  }
  c.restore();
}
export function trail(c, kind, x, y, s, col) {
  c.fillStyle = col; const d = (X, q) => { poly(c, [[X, y - q], [X + q, y], [X, y + q], [X - q, y]]); c.fill(); };
  if (kind === 'circle') ell(c, x, y, s * .4, s * .4);
  if (kind === 'square') c.fillRect(x - s * .36, y - s * .36, s * .72, s * .72);
  if (kind === 'diamond') d(x, s * .48);
  if (kind === 'double') { d(x - s * .27, s * .32); d(x + s * .27, s * .32); }
}
export function flake(c, k, x, y, s, col, lw = .07) {
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = c.fillStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round';
  const ln = (...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  if (k === 1) for (const R of [.44, .2]) { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(Math.sin(i * Math.PI / 3) * R, -Math.cos(i * Math.PI / 3) * R); c.closePath(); c.stroke(); }
  for (let i = 0; i < 6; i++) {
    c.save(); c.rotate(i * Math.PI / 3);
    if (k === 0) ln(0, 0, 0, -.46);
    if (k === 1) ln(0, -.2, 0, -.44);
    if (k === 2) { ln(0, 0, 0, -.46); ln(-.13, -.4, 0, -.27, .13, -.4); ln(-.1, -.25, 0, -.14, .1, -.25); }
    if (k === 3) { ln(0, 0, 0, -.3); c.beginPath(); c.moveTo(0, -.5); c.lineTo(.12, -.28); c.lineTo(-.12, -.28); c.fill(); }
    if (k === 4) { ln(0, 0, 0, -.33); c.beginPath(); c.arc(0, -.41, .085, 0, 7); c.fill(); }
    if (k === 5) { c.beginPath(); c.moveTo(0, -.06); c.lineTo(.1, -.27); c.lineTo(0, -.48); c.lineTo(-.1, -.27); c.closePath(); c.fill(); }
    c.restore();
  }
  c.restore();
}
export function skiPattern(c, s, x, y, w, h) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = s.color; c.fillRect(x, y, w, h); c.fillStyle = c.strokeStyle = s.trim; c.lineWidth = w * .16;
  const st = w * .9;
  for (let Y = y - st; Y < y + h + st; Y += st) {
    if (s.pattern === 'chevron') { c.beginPath(); c.moveTo(x, Y + w * .4); c.lineTo(x + w / 2, Y); c.lineTo(x + w, Y + w * .4); c.stroke(); }
    if (s.pattern === 'dots') ell(c, x + w / 2, Y + w * .5, w * .22, w * .22);
    if (s.pattern === 'stripes') c.fillRect(x, Y, w, w * .24);
    if (s.pattern === 'zigzag') { c.beginPath(); c.moveTo(x + w * .2, Y); c.lineTo(x + w * .8, Y + st / 2); c.lineTo(x + w * .2, Y + st); c.stroke(); }
    if (s.pattern === 'cross') { c.beginPath(); c.moveTo(x + w * .2, Y); c.lineTo(x + w * .8, Y + w * .6); c.moveTo(x + w * .8, Y); c.lineTo(x + w * .2, Y + w * .6); c.stroke(); }
  }
  if (s.pattern === 'bar') c.fillRect(x + w * .38, y, w * .24, h);
  c.restore();
}

export function paper(c, w, h, col = PAPER, seed = 3) {
  c.fillStyle = col; c.fillRect(0, 0, w, h); const r = rng(seed);
  for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(110,80,40,${r() * .05})`; const s = r() * w * .14; ell(c, r() * w, r() * h, s, s * r()); }
  c.strokeStyle = 'rgba(90,60,30,.25)'; c.lineWidth = w * .012; c.strokeRect(0, 0, w, h);
}
function ridge(c, w, y, amp, seed, col, h) {
  const r = rng(seed); c.fillStyle = col; c.beginPath(); c.moveTo(0, h); let v = y;
  const n = 16; const P = []; for (let i = 0; i <= n; i++) P.push([i / n * w, y - (i % 2 ? r() * amp : r() * amp * .35)]);
  P.forEach(p => c.lineTo(...p)); c.lineTo(w, h); c.fill(); return P;
}
export function pines(c, r, n, x0, x1, y0, y1, s, col) {
  const L = []; for (let i = 0; i < n; i++) L.push([x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), s * (.6 + r() * .7)]);
  L.sort((a, b) => a[1] - b[1]);
  for (const [x, y, q] of L) { c.fillStyle = col; for (let k = 0; k < 3; k++) { poly(c, [[x, y - q * (1.6 - k * .35)], [x + q * (.22 + k * .13), y - q * (.75 - k * .35)], [x - q * (.22 + k * .13), y - q * (.75 - k * .35)]]); c.fill(); } }
}

// Trail map: tangled dashed trails from animal signs (top) to grade signs (bottom).
export const trailMap = () => tex(1024, 1200, (c, w, h) => {
  c.fillStyle = '#dfe9ea'; c.fillRect(0, 0, w, h); c.fillStyle = TEAL; c.fillRect(0, 0, w, 150); text(c, 'KEEN MOUNTAIN', w / 2, 66, 82, '#f3ead2'); text(c, 'Winter trails', w / 2, 122, 34, '#f3ead2');
  c.fillStyle = '#c2d3d8'; poly(c, [[0, 700], [180, 480], [330, 600], [520, 200], [700, 520], [820, 420], [1024, 690], [1024, 1200], [0, 1200]]); c.fill();
  c.fillStyle = '#f7fafa'; poly(c, [[60, 1200], [250, 700], [520, 200], [780, 690], [970, 1200]]); c.fill(); c.fillStyle = '#d7e3e6'; poly(c, [[520, 200], [780, 690], [970, 1200], [700, 1200], [610, 700]]); c.fill();
  const r = rng(5); pines(c, r, 26, 10, 180, 640, 980, 62, '#4c7470'); pines(c, r, 26, 850, 1015, 640, 980, 62, '#4c7470');
  const top = { hare: 170, owl: 395, bear: 630, wolf: 855 }, end = { square: 170, circle: 395, diamond: 630, double: 855 }, X = [170, 395, 630, 855], Y = [395, 545, 690, 835, 985];
  // The trails swap lanes like a braid, so every crossing is a clean X.
  const lanes = [['hare', 'owl', 'bear', 'wolf'], ['owl', 'hare', 'wolf', 'bear'], ['owl', 'wolf', 'hare', 'bear'], ['wolf', 'owl', 'bear', 'hare'], ['square', 'circle', 'diamond', 'double'].map(s => Object.keys(D.TRAILS).find(a => D.TRAILS[a] === s))];
  for (const pass of [0, 1]) for (const a in top) {
    
    c.beginPath(); lanes.forEach((row, i) => { const x = X[row.indexOf(a)], y = Y[i]; if (!i) return c.moveTo(x, y); const px = X[lanes[i - 1].indexOf(a)], k = (y - Y[i - 1]) * .36; c.bezierCurveTo(px, Y[i - 1] + k, x, y - k, x, y); });
    c.setLineDash(pass ? [26, 13] : []); c.lineCap = 'butt'; c.lineWidth = pass ? 9 : 19; c.strokeStyle = pass ? '#37474c' : '#f7fafa'; c.stroke(); c.setLineDash([]);
  }
  for (const a in top) { c.fillStyle = INK; ell(c, top[a], 325, 77, 77); c.fillStyle = '#f3ead2'; ell(c, top[a], 325, 69, 69); animal(c, a, top[a], 326, 98, INK, '#f3ead2'); }
  for (const s in end) { c.fillStyle = INK; c.fillRect(end[s] - 73, 985, 146, 146); c.fillStyle = '#f3ead2'; c.fillRect(end[s] - 66, 992, 132, 132); trail(c, s, end[s], 1058, 104, INK); }
});

// View from the lounge window: the practice slope with one skier's track round the gates.
export const slopeView = () => tex(1024, 1100, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h * .4); g.addColorStop(0, '#9fb9c6'); g.addColorStop(1, '#dde8ea'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  ridge(c, w, 330, 210, 8, '#b4c8d1', h); ridge(c, w, 370, 130, 4, '#c9d8dd', h);
  c.fillStyle = '#f4f8f9'; c.beginPath(); c.moveTo(0, 420); c.quadraticCurveTo(w / 2, 230, w, 400); c.lineTo(w, h); c.lineTo(0, h); c.fill();
  const s = c.createLinearGradient(0, 0, w, 0); s.addColorStop(0, 'rgba(120,150,170,.35)'); s.addColorStop(.5, 'rgba(120,150,170,0)'); s.addColorStop(1, 'rgba(120,150,170,.28)'); c.fillStyle = s; c.fillRect(0, 420, w, h);
  const r = rng(2); pines(c, r, 34, 0, 215, 430, 1060, 110, '#3f6460'); pines(c, r, 34, 810, w, 430, 1060, 110, '#3f6460');
  const P = D.GATES.map((s, i) => [512 + (i % 2 ? 26 : -26), 395 + i * 96, s]); // gates down the hill
  for (const off of [-7, 7]) {
    c.strokeStyle = '#7e9dae'; c.lineWidth = 5; c.beginPath(); c.moveTo(512 + off, 305);
    let px = 512, py = 305; for (const [x, y, q] of P) { const X = x + (q ? 92 : -92); c.bezierCurveTo(px + off, py + 48, X + off, y - 48, X + off, y); px = X; py = y; } c.bezierCurveTo(px + off, py + 50, 512 + off, 1030, 512 + off, h); c.stroke();
  }
  P.forEach(([x, y], i) => { const k = .8 + i * .07; c.strokeStyle = 'rgba(100,130,150,.5)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30 * k, y + 8); c.stroke(); c.strokeStyle = i % 2 ? '#2d6da8' : '#c23b2e'; c.lineWidth = 9 * k; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 58 * k); c.stroke(); c.fillStyle = c.strokeStyle; c.fillRect(x, y - 58 * k, 30 * k, 21 * k); });
});
export const nightView = () => tex(1024, 1100, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h * .6); g.addColorStop(0, '#0d1a33'); g.addColorStop(1, '#2d4a63'); c.fillStyle = g; c.fillRect(0, 0, w, h); aurora(c, w, h * .5);
  c.fillStyle = '#7d98ad'; c.beginPath(); c.moveTo(0, 560); c.quadraticCurveTo(w / 2, 350, w, 540); c.lineTo(w, h); c.lineTo(0, h); c.fill(); const r = rng(2); pines(c, r, 34, 0, 260, 560, 1080, 120, '#152a35'); pines(c, r, 34, 780, w, 560, 1080, 120, '#152a35');
});
export function aurora(c, w, h) {
  c.save(); c.globalCompositeOperation = 'lighter'; const r = rng(9);
  for (let b = 0; b < 3; b++) for (let x = 0; x < w; x += 3) {
    const e = Math.min(1, Math.sin(x / w * Math.PI) * 1.7), y = h * (.56 + b * .12) + Math.sin(x / w * 7 + b * 2) * h * .13 + Math.sin(x / w * 17 + b) * h * .04, H = h * (.3 + .12 * Math.sin(x / w * 23 + b * 3)), g = c.createLinearGradient(0, y - H, 0, y);
    const col = ['70,230,170', '60,200,190', '150,110,220'][b]; g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.8, `rgba(${col},${.22 * e * e})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x, y - H, 3, H);
  }
  c.restore();
}
export const frost = clear => tex(512, 560, (c, w, h) => {
  const r = rng(4); c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(214,230,236,.97)'; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 170; i++) { let x = r() * w, y = r() * h, a = r() * 7; c.lineWidth = .7 + r() * 1.5; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 9; k++) { a += r() * .5 - .25; x += Math.cos(a) * 11; y += Math.sin(a) * 11; c.lineTo(x, y); c.lineTo(x + Math.cos(a + 1) * 9, y + Math.sin(a + 1) * 9); c.moveTo(x, y); } c.stroke(); }
  if (clear) { c.globalCompositeOperation = 'destination-out'; c.save(); c.translate(w / 2, h / 2); c.scale(w / h, 1); const g = c.createRadialGradient(0, 0, h * .38, 0, 0, h * .66); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-w, -h, w * 2, h * 2); c.restore(); }
});

export const panorama = () => tex(1400, 640, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d98a5b'); g.addColorStop(.6, '#efcf9c'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#f8e6bd'; ell(c, 1040, 190, 58, 58);
  ridge(c, w, 420, 300, 12, '#a9707a', h); ridge(c, w, 480, 230, 6, '#6f5b78', h);
  c.fillStyle = '#e9e3e4'; poly(c, [[360, 640], [640, 150], [735, 300], [800, 240], [1080, 640]]); c.fill(); c.fillStyle = '#8f86a3'; poly(c, [[640, 150], [735, 300], [690, 420], [760, 640], [360, 640], [560, 420]]); c.fill();
  const r = rng(3); pines(c, r, 90, 0, w, 540, 660, 90, '#263f47'); c.strokeStyle = '#2a2a33'; c.lineWidth = 3; c.beginPath(); c.moveTo(120, 590); c.lineTo(640, 150); c.stroke(); for (let i = 0; i < 7; i++) { const t = .1 + i * .12, x = 120 + 520 * t, y = 590 - 440 * t; c.strokeRect(x - 8, y + 12, 16, 10); }
});
// A goggle-only mark: two animals between tally strokes.
export const mark = i => tex(1024, 420, (c, w, h) => {
  c.clearRect(0, 0, w, h); c.shadowColor = 'rgba(60,30,8,.95)'; c.shadowBlur = 16; const col = '#fff3d0', r = rng(i + 2);
  c.strokeStyle = col; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.ellipse(w / 2, h / 2, w * .47, h * .44, 0, .15, 6.3); c.stroke();
  animal(c, D.SONG[i][0], 420, 210, 215, col, '#40290f'); animal(c, D.SONG[i][1], 730, 210, 215, col, '#40290f');
  for (let k = 0; k <= i; k++) { c.beginPath(); const x = 158 + (k - i / 2) * 34; c.moveTo(x, 145 + r() * 10); c.lineTo(x - 5, 278 + r() * 10); c.stroke(); }
});

export const calendar = () => tex(768, 1060, (c, w, h) => {
  paper(c, w, h, '#f3ecd9', 5); c.fillStyle = RED; c.fillRect(0, 0, w, 190); text(c, 'FEBRUARY', w / 2, 88, 92, '#f6ecd4'); text(c, '1974', w / 2, 155, 44, '#f6ecd4');
  'SMTWTFS'.split('').forEach((d, i) => text(c, d, 84 + i * 100, 238, 40, RED));
  for (let d = 1; d <= 28; d++) { const i = d + 4, x = 84 + (i % 7) * 100, y = 312 + Math.floor(i / 7) * 88; text(c, d, x, y, 48); if (d < D.TODAY) { c.strokeStyle = 'rgba(40,60,120,.85)'; c.lineWidth = 7; c.beginPath(); c.moveTo(x - 30, y - 28); c.lineTo(x + 30, y + 24); c.moveTo(x + 28, y - 26); c.lineTo(x - 30, y + 26); c.stroke(); } }
  c.fillStyle = TEAL; c.fillRect(40, 762, w - 80, 252); c.fillStyle = '#f7c96a'; c.beginPath(); c.arc(190, 900, 62, Math.PI, 0); c.fill(); c.fillRect(100, 906, 180, 7);
  c.strokeStyle = '#f7c96a'; c.lineWidth = 7; for (let i = 0; i < 5; i++) { const a = Math.PI + (i + .5) / 5 * Math.PI; c.beginPath(); c.moveTo(190 + Math.cos(a) * 76, 900 + Math.sin(a) * 76); c.lineTo(190 + Math.cos(a) * 98, 900 + Math.sin(a) * 98); c.stroke(); } text(c, 'SUNSET', 190, 955, 36, '#f3ead2');
  D.SUNSETS.forEach(([a, b], i) => { text(c, a, 350, 806 + i * 56, 42, '#f3ead2', 'Josefin', 'left'); text(c, b, 680, 806 + i * 56, 42, '#f7c96a', 'Josefin', 'right'); });
});
export const chairSign = () => tex(900, 640, (c, w, h) => {
  c.fillStyle = TEAL; c.fillRect(0, 0, w, h); c.strokeStyle = '#f3ead2'; c.lineWidth = 8; c.strokeRect(24, 24, w - 48, h - 48);
  chairIcon(c, w / 2, 150, 150, '#f3ead2'); text(c, 'LAST CHAIR', w / 2, 300, 96, '#f3ead2'); text(c, `${D.LAST_CHAIR_BEFORE} minutes`, w / 2, 420, 88, '#f7c96a'); text(c, 'before sunset', w / 2, 515, 64, '#f3ead2');
});
// Side view of a skier on a chairlift.
export function chairIcon(c, x, y, s, col) {
  const u = s / 100, L = (...p) => { c.beginPath(); c.moveTo(x + p[0] * u, y + p[1] * u); for (let i = 2; i < p.length; i += 2) c.lineTo(x + p[i] * u, y + p[i + 1] * u); c.stroke(); };
  c.strokeStyle = c.fillStyle = col; c.lineCap = c.lineJoin = 'round'; c.lineWidth = 5 * u; L(-52, -34, 52, -62);
  c.beginPath(); c.arc(x - 4 * u, y - 47 * u, 6 * u, 0, 7); c.fill(); L(-4, -47, -26, -32, -26, 24, 16, 24); L(-26, 4, 6, 4);
  c.beginPath(); c.arc(x - 6 * u, y - 20 * u, 9 * u, 0, 7); c.fill(); c.lineWidth = 13 * u; L(-10, 0, -10, 13, 14, 13); c.lineWidth = 9 * u; L(15, 14, 17, 36); c.lineWidth = 5 * u; L(-2, 44, 44, 38, 50, 32);
}
export const waxChart = () => tex(900, 1000, (c, w, h) => {
  paper(c, w, h, '#efe6d0', 9); text(c, 'KEEN WAX', w / 2, 90, 92, RED); text(c, 'Match it to the day. °F', w / 2, 158, 38);
  const L = ['yellow', 'red', 'violet', 'blue', 'green'].map(i => D.WAXES.find(x => x.id === i));
  L.forEach((x, i) => { const y = 215 + i * 148; c.fillStyle = x.color; c.fillRect(70, y, 250, 118); text(c, x.id, 195, y + 62, 44, '#fff'); text(c, x.range, 375, y + 62, 60, INK, 'Josefin', 'left'); });
});
export const forecast = () => tex(1100, 760, (c, w, h) => {
  c.fillStyle = '#26302f'; c.fillRect(0, 0, w, h); const r = rng(1); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${r() * .03})`; ell(c, r() * w, r() * h, 150 * r(), 40 * r()); }
  text(c, 'This week on the hill', w / 2, 100, 74, '#f1efe4', 'Kalam'); c.strokeStyle = 'rgba(241,239,228,.7)'; c.lineWidth = 4; c.beginPath(); c.moveTo(80, 160); c.lineTo(w - 80, 154); c.stroke();
  D.FORECAST.forEach(([d, t], i) => { const x = 140 + i * 205; text(c, d, x, 240, 62, '#f1efe4', 'Kalam'); flake(c, i % 3 ? 0 : 2, x, 390, 120, 'rgba(241,239,228,.75)', .05); text(c, t + '°', x + 8, 560, 92, '#f4d58b', 'Kalam'); });
  text(c, 'wax to suit!', w - 220, 680, 50, '#f1efe4', 'Kalam');
});
export const dogPoster = () => tex(700, 960, (c, w, h) => {
  paper(c, w, h, '#efe3c6', 12); text(c, 'MISSING', w / 2, 100, 116, RED); c.fillStyle = '#cdbb95'; c.fillRect(90, 180, 520, 460); dog(c, 350, 420, 330, '#6d4526', '#f3e8d0');
  text(c, 'BISCUIT', w / 2, 715, 88); text(c, 'Good boy. Follows the last chair.', w / 2, 790, 38, INK, 'Kalam'); text(c, 'Please ask at the front desk.', w / 2, 850, 38, INK, 'Kalam');
});
export function dog(c, x, y, s, fg, bg) { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.fillStyle = fg; ell(c, 0, 0, 34, 36); ell(c, -34, 0, 12, 27, .25); ell(c, 34, 0, 12, 27, -.25); c.fillStyle = bg; ell(c, 0, 16, 19, 17); poly(c, [[-5, -34], [5, -34], [8, 6], [-8, 6]]); c.fill(); c.fillStyle = '#1f1713'; ell(c, -14, -6, 4, 5); ell(c, 14, -6, 4, 5); ell(c, 0, 9, 8, 6); c.strokeStyle = '#1f1713'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 14); c.lineTo(0, 21); c.arc(-5, 21, 5, 0, 2.5); c.moveTo(0, 21); c.arc(5, 21, 5, Math.PI, .6, true); c.stroke(); c.restore(); }
export const guestBook = done => tex(1400, 940, (c, w, h) => {
  paper(c, w, h, '#f4ecd8', 7); const g = c.createLinearGradient(w / 2 - 90, 0, w / 2 + 90, 0); g.addColorStop(0, 'rgba(80,50,20,0)'); g.addColorStop(.5, 'rgba(80,50,20,.4)'); g.addColorStop(1, 'rgba(80,50,20,0)'); c.fillStyle = g; c.fillRect(w / 2 - 90, 0, 180, h);
  text(c, 'Last ones down', 350, 90, 62, RED, 'Kalam');
  [['1931', 'A. Keen'], ['1938', 'Marguerite Voss'], ['1946', 'T. Holloway'], ['1952', 'the Brandt boy'], ['1959', 'Sister Inés'], ['1965', 'R. Okafor'], ['1974', done ? 'you' : '']].forEach(([y, n], i) => { const Y = 185 + i * 100; c.strokeStyle = 'rgba(60,80,120,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(60, Y + 34); c.lineTo(640, Y + 34); c.stroke(); text(c, y, 80, Y, 50, '#2d3f6b', 'Kalam', 'left'); text(c, n, 235, Y, 50, '#2d3f6b', 'Kalam', 'left'); });
  ['Some winters the mountain', 'keeps the last guest a while.', '', 'It means no harm. It only', 'wants to be told goodnight.', '', 'The bells are at the top.', 'Every one of us rang them,', 'and every one came home.'].forEach((s, i) => text(c, s, 770, 185 + i * 74, 47, INK, 'Kalam', 'left'));
});
export const gogglePoster = () => tex(700, 940, (c, w, h) => {
  c.fillStyle = '#d9822f'; c.fillRect(0, 0, w, h); c.fillStyle = '#f0b04e'; for (let i = 0; i < 9; i++) { c.save(); c.translate(w / 2, 430); c.rotate(i * .7); poly(c, [[0, 0], [-60, -900], [60, -900]]); c.fill(); c.restore(); }
  c.fillStyle = '#3a2416'; c.beginPath(); c.roundRect(90, 320, 520, 230, 105); c.fill(); c.fillStyle = '#f7c96a'; c.beginPath(); c.roundRect(120, 348, 460, 174, 80); c.fill(); c.fillStyle = '#7a4a22'; poly(c, [[150, 500], [290, 380], [370, 450], [430, 400], [545, 500]]); c.fill();
  text(c, 'KEEN OPTICS', w / 2, 120, 84, '#3a2416'); text(c, 'See what the', w / 2, 680, 76, '#3a2416'); text(c, 'mountain sees', w / 2, 765, 76, '#3a2416');
});
export const logPage = () => tex(900, 1100, (c, w, h) => {
  paper(c, w, h, '#f1e7cd', 14); text(c, 'Patrol log, last page', 90, 110, 54, RED, 'Kalam', 'left');
  ['We taught the bells a song and', 'hid it in four places:', '', 'where guests rest,', 'where they gear up,', 'where they wait their turn,', 'and where we keep watch.', '', 'Count the strokes for the order.', '', 'You will not find it with', 'your own eyes.'].forEach((s, i) => text(c, s, 90, 220 + i * 70, 48, INK, 'Kalam', 'left'));
});
export function figure(c, name, x, y, s, { lines, stars, col = '#fff', lw = 3, r = 6 }) {
  const { p, e } = D.STARS[name], P = p.map(q => [x + (q[0] - .5) * s, y + (q[1] - .5) * s]);
  if (lines) { c.strokeStyle = lines; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; for (const [a, b] of e) { c.beginPath(); c.moveTo(...P[a]); c.lineTo(...P[b]); c.stroke(); } }
  if (stars) for (const q of P) { const g = c.createRadialGradient(...q, 0, ...q, r * 4); g.addColorStop(0, col); g.addColorStop(.25, col); g.addColorStop(.32, 'rgba(190,215,255,.35)'); g.addColorStop(1, 'rgba(190,215,255,0)'); c.fillStyle = g; ell(c, ...q, r * 4, r * 4); }
}
export const starChart = () => canvas(1000, 1000, (c, w, h) => {
  c.fillStyle = '#1b2c4a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9c48c'; c.lineWidth = 6; c.strokeRect(24, 24, w - 48, h - 48); text(c, 'The four keepers', w / 2, 82, 56, '#efe0b2');
  ['owl', 'hare', 'wolf', 'bear'].forEach((a, i) => { const x = 270 + (i % 2) * 460, y = 285 + (i >> 1) * 390; figure(c, a, x, y, 235, { lines: '#efe0b2', lw: 7 }); c.fillStyle = '#efe0b2'; ell(c, x, y + 172, 37, 37); animal(c, a, x, y + 172, 50, '#1b2c4a', '#efe0b2'); });
  text(c, 'I drew the lines. Count the lights yourself.', w / 2, 942, 36, '#efe0b2', 'Kalam');
});
export const skyField = () => tex(2048, 1200, (c, w, h) => {
  c.clearRect(0, 0, w, h); const r = rng(31);
  for (let i = 0; i < 520; i++) { c.fillStyle = `rgba(210,225,255,${.12 + r() * .3})`; const s = .8 + r() * 1.5; ell(c, r() * w, r() * h, s, s); }
  for (const [a, x, y] of [['wolf', 520, 330], ['owl', 860, 720], ['bear', 1230, 290], ['hare', 1550, 680]]) figure(c, a, x, y, 330, { lines: 'rgba(190,210,245,.23)', lw: 3, stars: 1, r: 8 });
});
export const label = (s, { w = 512, h = 128, px = 72, fg = '#f3ead2', bg = TEAL, f } = {}) => tex(w, h, c => { c.fillStyle = bg; c.fillRect(0, 0, w, h); s.split('\n').forEach((l, i, A) => text(c, l, w / 2, h / 2 + (i - (A.length - 1) / 2) * px * 1.1 + px * .06, px, fg, f)); });
export const badge = (name, fg = '#f3ead2', bg = '#4a3322') => tex(256, 256, (c, w) => { c.fillStyle = bg; c.fillRect(0, 0, w, w); animal(c, name, 128, 130, 190, fg, bg); });
export const symbol = (k, fg = INK, bg = '#efe4cb') => tex(256, 256, (c, w) => { c.fillStyle = bg; c.fillRect(0, 0, w, w); trail(c, k, 128, 128, 190, fg); });
export const flakeTex = (k, fg = '#f3f7fa', bg = '#1f4a50') => tex(256, 256, (c, w) => { c.fillStyle = bg; c.fillRect(0, 0, w, w); flake(c, k, 128, 128, 210, fg, .06); });
export const digit = (n, fg = INK, bg = '#efe4cb') => tex(128, 160, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); text(c, n, w / 2, h / 2 + 8, 124, fg); });
export const clockFace = () => tex(512, 512, (c, w) => { c.fillStyle = '#f3ead2'; c.fillRect(0, 0, w, w); for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; text(c, i, 256 + Math.sin(a) * 190, 262 - Math.cos(a) * 190, 62); } for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30; c.strokeStyle = INK; c.lineWidth = i % 5 ? 3 : 7; c.beginPath(); c.moveTo(256 + Math.sin(a) * 238, 256 - Math.cos(a) * 238); c.lineTo(256 + Math.sin(a) * 250, 256 - Math.cos(a) * 250); c.stroke(); } });
export const pawTex = () => tex(128, 128, c => { c.clearRect(0, 0, 128, 128); c.fillStyle = 'rgba(95,125,150,.75)'; ell(c, 64, 80, 26, 21); for (const [x, y] of [[30, 48], [52, 28], [78, 28], [100, 48]]) ell(c, x, y, 10, 14); });
export const photo = k => tex(420, 320, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#cdbd9d'); g.addColorStop(1, '#e8dcc0'); c.fillStyle = g; c.fillRect(0, 0, w, h); ridge(c, w, 200, 130, 20 + k, '#a8977a', h); c.fillStyle = '#efe6d0'; c.fillRect(0, 240, w, 80); const r = rng(k + 40);
  for (let i = 0; i < 3 + k % 3; i++) { const x = 70 + i * 70 + r() * 20, y = 190 + r() * 16; c.fillStyle = '#4d3d2c'; ell(c, x, y, 13, 15); c.fillRect(x - 18, y + 14, 36, 62); c.strokeStyle = '#4d3d2c'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + 28, y - 44); c.lineTo(x + 28, y + 80); c.stroke(); }
});
export const books = (n, sd) => tex(1024, 256, (c, w, h) => { const r = rng(sd); c.fillStyle = '#1c130d'; c.fillRect(0, 0, w, h); let x = 4; while (x < w - 20) { const b = 24 + r() * 34, H = h * (.72 + r() * .24); c.fillStyle = ['#7b2f27', '#24505a', '#c79a4b', '#3f5a3c', '#d8c9a5', '#4b3a5a', '#8a5a35'][Math.floor(r() * 7)]; c.fillRect(x, h - H, b, H); c.fillStyle = 'rgba(255,240,200,.45)'; c.fillRect(x + 3, h - H + 18, b - 6, 5); c.fillRect(x + 3, h - 34, b - 6, 5); x += b + 2; } });
