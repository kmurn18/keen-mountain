// Pieces shared between rooms.
import { THREE, group, box, cyl, ball, rod, torus, cone, shape, pic, framed, hit, ghost, noShadow, mat, wood, planks, stone, plaster, fabric, metal, brass, iron, steel, glow, glass, tex, rng } from '../kit.js';
import * as A from '../art.js';
import { WINDOWS } from '../data.js';

export const WALNUT = '#6d4529', OAK = '#a8703f', PINE = '#c08a55', TEAL = '#24565d', CREAM = '#e6d9bd', RED = '#a93a2c';

// A plank door in a frame. Returns { g, leaf } where leaf turns on its hinge.
export function door(p, x, { w = 1.05, h = 2.15, color = TEAL, frame = WALNUT, side = -1, behind, sign, window: win } = {}) {
  const g = group(p, x, 0, 0), F = wood(frame);
  box(g, .13, h + .12, .16, F, -w / 2 - .06, 0, .06, .012); box(g, .13, h + .12, .16, F, w / 2 + .06, 0, .06, .012); box(g, w + .36, .15, .18, F, 0, h + .03, .07, .012);
  const back = box(g, w, h, .02, mat('#0c1114'), 0, 0, .005); if (behind) { g.behind = pic(g, w, h, behind, 0, h / 2, .012, { lit: true }); }
  g.open = v => { back.visible = !(behind && v); if (g.behind) g.behind.visible = !!v; }; g.open(false); const leaf = group(g, side * w / 2, 0, .05), L = group(leaf, -side * w / 2, 0, 0), n = 5;
  for (let i = 0; i < n; i++) box(L, w / n - .008, h - .02, .05, wood(color), -w / 2 + (i + .5) * w / n, .01, 0, .008);
  for (const y of [.35, h - (win ? .24 : .5)]) box(L, w - .06, .13, .03, wood(color), 0, y, .035, .008);
  const kx = -side * w * .38; cyl(L, .045, .045, .012, brass(), 0, 0, 0).rotation.x = Math.PI / 2; L.children.at(-1).position.set(kx, 1.02, .032); ball(L, .036, brass(), kx, 1.02, .075); box(L, .012, .03, .004, mat('#17110d'), kx, .9, .028);
  if (win) { box(L, .44, .5, .02, F, 0, 1.35, .036, .01); pic(L, .36, .42, win, 0, 1.6, .048, { lit: true }); }
  if (sign) { box(g, w * .8, .24, .03, wood(frame), 0, h + .24, .05, .01); pic(g, w * .76, .2, sign, 0, h + .36, .068); }
  g.leaf = leaf; g.L = L; return g;
}
export function lantern(p, x, y, z, on = true) { const g = group(p, x, y, z); cyl(g, .075, .085, .025, iron(), 0, 0, 0); cyl(g, .055, .055, .15, on ? glow('#ffcf87', 2.6) : glass('#d8d2bd', .5), 0, .025, 0).castShadow = false; cyl(g, .03, .085, .05, iron(), 0, .175, 0); torus(g, .035, .006, iron(), 0, .25, 0); return g; }
export function chairArm(p, x, z, ry, color = RED) { const g = group(p, x, 0, z, ry), f = fabric(color), W = wood(WALNUT); box(g, .78, .2, .74, f, 0, .26, 0, .07); box(g, .78, .72, .2, f, 0, .34, -.32, .09).rotation.x = -.14; for (const s of [-1, 1]) { box(g, .15, .36, .74, f, s * .39, .26, 0, .06); for (const q of [-.28, .28]) cyl(g, .025, .018, .26, W, s * .33, 0, q); } box(g, .56, .11, .56, f, 0, .43, .05, .05); return g; }
export function rug(p, x, z, w, d, cols = ['#8d3227', '#e0cda4', '#24565d']) { const t = tex(768, 512, (c, W, H) => { cols.forEach((k, i) => { c.fillStyle = k; c.fillRect(i * 34, i * 34, W - i * 68, H - i * 68); }); c.fillStyle = cols[1]; for (let i = 0; i < 9; i++) { const X = 145 + i * 60; c.beginPath(); c.moveTo(X, H / 2 - 95); c.lineTo(X + 30, H / 2); c.lineTo(X, H / 2 + 95); c.lineTo(X - 30, H / 2); c.fill(); } c.fillStyle = cols[0]; for (let i = 0; i < 9; i++) { const X = 145 + i * 60; c.beginPath(); c.moveTo(X, H / 2 - 45); c.lineTo(X + 14, H / 2); c.lineTo(X, H / 2 + 45); c.lineTo(X - 14, H / 2); c.fill(); } const r = rng(3); for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,255,255'},.05)`; c.fillRect(r() * W, r() * H, 3, 2); } }); const m = pic(p, w, d, t, x, .012, z, { rough: 1 }); m.rotation.x = -Math.PI / 2; const e = box(p, w, .01, d, fabric(cols[0]), x, 0, z); e.castShadow = false; return m; }
// Turning wheel or dial face that shows one of several pictures.
export function face(p, w, h, texs, x, y, z) { const q = pic(p, w, h, texs[0], x, y, z); q.set = i => { q.material.map = texs[i]; q.material.needsUpdate = true; }; return q; }
export function pine(p, x, z, s = 1, snowy = true, y = 0) { const g = group(p, x, y, z), G = mat('#2f5550', { roughness: .95 }), S = mat('#eef4f6', { roughness: .95 }), r = rng(Math.floor(x * 31 + z * 17 + 900)); cyl(g, .07 * s, .1 * s, .5 * s, wood('#5a3d28'), 0, 0, 0, 8); for (let i = 0; i < 4; i++) { const R = (.85 - i * .19) * s, Y = (.35 + i * .52) * s, H = .95 * s, a = r() * 3; cone(g, R, H, G, 0, Y, 0, 9).rotation.y = a; if (snowy) { const k = cone(g, R * .72, H * .74, S, 0, Y + H * .285, 0, 9); k.rotation.y = a; } } return g; }
export function skyDome(room, top, mid, low, o = {}) {
  const t = tex(16, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(.36, mid); g.addColorStop(.5, low); g.addColorStop(1, low); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const m = new THREE.Mesh(new THREE.SphereGeometry(160, 32, 24), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false })); m.material.color.setScalar(o.k || 1); room.scene.add(m); m.userData.ghost = true; return m;
}
// Low-poly mountain made from a displaced cone.
export function peak(p, x, z, R, H, col, o = {}) {
  const seg = 26, rings = 9, r = rng(o.seed || 3), g = new THREE.ConeGeometry(R, H, seg, rings), q = g.attributes.position, bump = {};
  for (let i = 0; i < q.count; i++) { const y = q.getY(i), t = .5 - y / H, a = Math.atan2(q.getZ(i), q.getX(i)), k = Math.round(a * 40 % 252) + '|' + Math.round(t * rings); if (t < .02) continue; bump[k] ??= [(r() - .5), (r() - .5)]; const e = 1 + bump[k][0] * .36; q.setXYZ(i, q.getX(i) * e, y + bump[k][1] * H * .06 * (t < .95 ? 1 : 0), q.getZ(i) * e); }
  const f = g.toNonIndexed(); f.computeVertexNormals(); const m = new THREE.Mesh(f, mat(col, { roughness: 1, flatShading: true })); m.position.set(x, (o.y || 0) + H / 2, z); m.receiveShadow = true; p.add(m); return m;
}
export function snowGround(p, w, d, seed, amp = .12, flat = 3, col = '#eef3f5') { const g = new THREE.PlaneGeometry(w, d, 70, 70); g.rotateX(-Math.PI / 2); const q = g.attributes.position, r = rng(seed), k = [r() * 9, r() * 9, r() * 9]; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), D = Math.max(0, Math.hypot(x, z) - flat); q.setY(i, (Math.sin(x * .8 + k[0]) * Math.cos(z * .7 + k[1]) + .5 * Math.sin(x * 1.9 + z * 1.3 + k[2])) * amp * Math.min(1, D / 4)); } g.computeVertexNormals(); const m = new THREE.Mesh(g, mat(col, { roughness: 1 })); m.receiveShadow = true; p.add(m); return m; }

// Lodge front, 3 rows of 5 windows. Used in the plaza by day and through the telescope at night.
export function facade(p, night) {
  const g = group(p), W = 11, H = 7.4, L = planks(night ? '#5b4a40' : '#b07a50', 8, 40, 2.4), F = wood(night ? '#51443c' : '#5a3a26'), S = mat(night ? '#8fa6bb' : '#f2f6f8', { roughness: 1 });
  box(g, W, H, .3, L, 0, 0, -.15); box(g, W + .3, .9, .5, stone(night ? '#5a6068' : '#9a9da0'), 0, 0, -.05, .04);
  const roof = [[-W / 2 - 1.1, H - .5], [0, H + 3.1], [W / 2 + 1.1, H - .5]];
  shape(g, [[-W / 2, H], [W / 2, H], [W / 2, H + .1], [0, H + 3.02], [-W / 2, H + .1]], .28, L, 0, 0, -.3);
  for (const s of [-1, 1]) { const a = roof[1], b = s < 0 ? roof[0] : roof[2], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy); const q = box(g, len, .22, 1.7, F, 0, 0, 0); q.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .3); q.rotation.z = Math.atan2(dy, dx) + (dx < 0 ? Math.PI : 0); const n = box(g, len + .1, .34, 1.8, S, 0, 0, 0, .12); n.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + .27, .3); n.rotation.z = q.rotation.z; }
  g.win = [];
  WINDOWS.forEach((row, r) => row.forEach((v, c) => { const x = (c - 2) * 2, y = 6.35 - r * 1.75, on = night && v; box(g, 1.02, 1.16, .1, F, x, y - .58, .03, .02); const q = pic(g, .82, .96, tex(8, 8, k => { k.fillStyle = on ? '#ffcc7a' : night ? '#1a2734' : '#6f8d99'; k.fillRect(0, 0, 8, 8); }), x, y, .09, { lit: true, k: on ? 1.9 : 1 }); box(g, .04, .96, .02, F, x, y - .48, .1); box(g, .82, .04, .02, F, x, y - .02, .1); box(g, 1.16, .1, .24, S, x, y - .64, .1, .04); g.win.push(q); }));
  return g;
}
export function mark(p, i, w, x, y, z, ry = 0) { const m = pic(p, w, w * 420 / 1024, A.mark(i), x, y, z, { alpha: true, lit: true, k: 1.5 }); m.rotation.y = ry; m.renderOrder = 3; m.visible = false; m.userData.ghost = true; return m; }
export * from '../kit.js'; export { A };
