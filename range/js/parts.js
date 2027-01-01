// Props and controls shared between RANGE's rooms.
import { THREE, group, box, cyl, ball, rod, torus, cone, shape, pic, framed, hit, mat, wood, planks, stone, plaster, fabric, metal, brass, iron, steel, glow, glass, tex, rng } from '../../js/kit.js';
import * as A from './art.js';
export * from '../../js/kit.js'; export { A }; export { face, door, rug, chairArm, peak, skyDome } from '../../js/rooms/common.js';

export const DARK = '#4a2f20', WALNUT = '#64412a', OAK = '#936238', CREAM = '#d9ceb2', RUST = '#8f4128', SAGE = '#5d6f5f', SLATE = '#3b4a58', BONE = '#e4dac2';
const FL = -Math.PI / 2;

// Something to read, pinned to a wall: a picture plus the close view that fills the screen with it.
export const reach = (w, h, fov = 38) => Math.max(h, w / 1.42) / 2 / Math.tan(fov * Math.PI / 360) * 1.1;
export function note(R, wall, id, t, w, h, x, y, back, o = {}) {
  const p = o.on || R.walls[wall], q = pic(p, w, h, t, x, y, o.z ?? .02); q.rotation.z = o.tilt || 0;
  const [vx, vy, vz] = o.at || [x, y, o.z ?? .02]; R.view(id, wall, [vx, vy, vz + reach(w, h)], [vx, vy, vz], 38, { fit: [w, h, reach(w, h)], back, close: true, ex: o.ex, paper: true });
  const c = o.grow ? hit(p, w * o.grow, h * o.grow, .03, x, y, (o.z ?? .02) + .01) : q; R.go(c, id, o.where); return q;
}
// The same, lying flat. x, y, z are in the wall's frame.
export function flat(R, wall, id, t, w, h, x, y, z, back, o = {}) {
  const p = R.walls[wall], q = pic(p, w, h, t, x, y, z); q.rotation.set(FL, 0, o.tilt || 0); const d = reach(w, h);
  R.view(id, wall, [x, y + d * .97, z + d * .22], [x, y, z], 38, { fit: [w, h, d], back, close: true, ex: o.ex, paper: true }); const c = hit(p, Math.max(.24, w * (o.grow || 1.1)), .1, Math.max(.24, h * (o.grow || 1.1)), x, y + .045, z); R.go(c, id, o.where); q.area = c; return q;
}
// A row of wheels that step through pictures. `st` picks the array of positions out of the state.
export function wheels(R, p, o) {
  const { n, w, h = w * 1.2, gap = w * .18, view, id, texs, st, done, fx = 'dial' } = o, G = R.G, out = [];
  for (let i = 0; i < n; i++) { const g = group(p, (i - (n - 1) / 2) * (w + gap), 0, 0); box(g, w + .016, h + .016, .02, mat('#17120e'), 0, -h / 2 - .008, 0); const T = texs(i); cyl(g, h * .52, h * .52, w * .98, mat('#8b8172', { metalness: .5, roughness: .5 }), 0, 0, 0, 24).rotation.z = Math.PI / 2; g.children.at(-1).position.set(0, 0, -h * .44); const q = pic(g, w, h, T[0], 0, 0, Math.max(.0135, h * .09), { rough: .6 }); q.set = k => { q.material.map = T[k]; }; hit(g, w, h, .05, 0, 0, h * .09);
    R.hot(g, id + i, () => { if (done(G.s)) return; const a = st(G.s); a[i] = (a[i] + 1) % T.length; G.sfx(fx); G.commit(); o.check(a); }, view); out.push(q); }
  R.on(s => out.forEach((q, i) => q.set(st(s)[i]))); return out;
}
export const digits = (bg = '#d9cdb0', fg = '#241d17') => Array.from({ length: 10 }, (_, i) => tex(128, 156, c => { c.fillStyle = bg; c.fillRect(0, 0, 128, 156); const g = c.createLinearGradient(0, 0, 0, 156); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(.22, 'rgba(0,0,0,0)'); g.addColorStop(.78, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); A.text(c, i, 64, 82, 104, fg); c.fillStyle = g; c.fillRect(0, 0, 128, 156); }));
export const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
// Two hands on a dial of radius r. set(h, m) turns them.
export function hands(p, r, z = .02, col = '#1d1a18') {
  const H = group(p, 0, 0, z), M = group(p, 0, 0, z + .008), m = mat(col, { roughness: .4 }); box(H, r * .09, r * .56, .005, m, 0, -r * .08, 0, .002); box(M, r * .06, r * .84, .005, m, 0, -r * .1, 0, .002); cyl(M, r * .07, r * .07, .01, brass()).rotation.x = Math.PI / 2; M.children.at(-1).position.set(0, 0, .004);
  return { H, M, set(h, n) { H.rotation.z = -(h % 12 + n / 60) * Math.PI / 6; M.rotation.z = -n * Math.PI / 30; } };
}
export function lampTable(p, x, y, z, s = 1, shade = '#e2c48e') { const g = group(p, x, y, z); g.scale.setScalar(s); cyl(g, .07, .09, .03, brass()); cyl(g, .018, .03, .24, brass(), 0, .03, 0); const off = mat(shade, { roughness: 1, side: THREE.DoubleSide }), on = glow('#ffd593', 1.5), c = new THREE.Mesh(new THREE.CylinderGeometry(.09, .17, .19, 24, 1, true), off); c.position.y = .34; c.castShadow = false; g.add(c); g.set = v => { c.material = v ? on : off; }; return g; }
export function oilLamp(p, x, y, z, s = 1) { const g = group(p, x, y, z); g.scale.setScalar(s); cyl(g, .06, .075, .02, brass()); ball(g, .06, glass('#c98f3c', .55), 0, .065, 0, 1, .8, 1).castShadow = false; cyl(g, .03, .035, .03, brass(), 0, .11, 0); const f = ball(g, .016, glow('#ffc36a', 5), 0, .175, 0, .8, 1.9, .8); f.castShadow = false; const ch = cyl(g, .028, .042, .2, glass('#ffeccc', .16), 0, .14, 0); ch.castShadow = false; return g; }
export function chair(p, x, z, ry, c = WALNUT) { const g = group(p, x, 0, z, ry), W = wood(c); box(g, .42, .035, .4, W, 0, .44, 0, .01); for (const s of [-1, 1]) { rod(g, [s * .18, 0, .17], [s * .17, .45, .16], .017, W); rod(g, [s * .18, 0, -.18], [s * .18, .98, -.21], .018, W); } for (const y of [.62, .76, .92]) box(g, .36, .06, .018, W, 0, y, -.2, .006); return g; }
// Sash window onto the storm.
export function sash(p, x, y, w, h, view, o = {}) { const g = group(p, x, y, .02), F = wood(o.frame || '#cfc6b0', .7); g.view = pic(g, w, h, view, 0, 0, 0, { lit: true, k: o.k || .9 }); for (const [a, b, c, d] of [[w + .18, .09, 0, h / 2], [w + .24, .08, 0, -h / 2 - .08], [.09, h, -w / 2 - .045, -h / 2], [.09, h, w / 2 + .045, -h / 2]]) box(g, a, b, .1, F, c, d, .03, .01); box(g, w, .045, .05, F, 0, -.022, .02); box(g, .03, h, .04, F, 0, -h / 2, .015); if (o.curtain) for (const s of [-1, 1]) { const m = fabric(o.curtain); for (let i = 0; i < 4; i++) cyl(g, .035, .05, h + .25, m, s * (w / 2 - .02 + i * .055), -h / 2 - .12, .1, 10); rod(g, [-w / 2 - .25, h / 2 + .14, .1], [w / 2 + .25, h / 2 + .14, .1], .012, iron()); } return g; }
export function plate(p, x, y, z, r = .13) { const g = group(p, x, y, z); cyl(g, r, r * .7, .014, mat(BONE, { roughness: .35 })); torus(g, r * .9, .006, mat('#8fa3ad', { roughness: .4 }), 0, .014, 0).rotation.x = FL; return g; }
export const books = (p, x, y, z, n, seed = 1) => { const r = rng(seed), C = ['#6b2f26', '#33453f', '#3d4a61', '#7a5b33', '#4b3a4e', '#8c7a58']; let X = x; for (let i = 0; i < n; i++) { const w = .025 + r() * .03, h = .18 + r() * .09; box(p, w, h, .15, mat(C[Math.floor(r() * 6)], { roughness: .8 }), X + w / 2, y, z, .004); X += w + .002; } };
export const padlock = (p, x, y, z, s = 1, c = brass()) => { const g = group(p, x, y, z); g.scale.setScalar(s); box(g, .09, .08, .03, c, 0, -.08, 0, .01); const t = torus(g, .03, .008, steel(), 0, 0, 0, Math.PI); t.position.y = 0; box(g, .012, .024, .004, mat('#120d0a'), 0, -.055, .016); return g; };
export function chainRun(p, a, b, n = 12, sag = .1) { const m = metal('#6d6a66', .5); for (let i = 0; i < n; i++) { const t = (i + .5) / n, y = a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, k = torus(p, .024, .007, m, a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t); k.rotation.set(i % 2 ? 1.2 : 0, i % 2 ? .3 : 0, .9); k.scale.set(1.35, .8, 1); } }

// The dashboard of June's car, used parked in the barn and again on the road.
export function dash(p) {
  const g = group(p), B = mat('#3f5f63', { roughness: .32, metalness: .35 }), C = metal('#c9c6bd', .22), K = mat('#1a1917', { roughness: .6 }); const top = cyl(g, .16, .16, 1.9, mat('#2c4447', { roughness: .55 }), 0, 0, 0, 24); top.rotation.z = Math.PI / 2; top.position.set(0, .86, -.62); box(g, 1.9, .34, .16, B, 0, .56, -.56, .04); box(g, 1.9, .02, .02, C, 0, .72, -.475, .006); box(g, 1.9, .6, .1, K, 0, 0, -.7);
  const gauge = (x, r, t) => { const q = group(g, x, .745, -.47); cyl(q, r + .012, r + .012, .02, C, 0, 0, 0, 32).rotation.x = Math.PI / 2; const f = pic(q, r * 2, r * 2, t, 0, 0, .016, { alpha: true, rough: .4 }); const nd = group(q, 0, 0, .02); box(nd, .006, r * .78, .003, mat('#b8402a'), 0, 0, 0); return { q, f, nd }; };
  const face = (t, n) => tex(256, 256, c => { A.dot(c, 128, 128, 127, '#ece2c6'); for (let i = 0; i <= n; i++) { const a = Math.PI * (.8 + i * 1.4 / n); A.line(c, [[128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92], [128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112]], 6); } A.text(c, t, 128, 180, 34); });
  g.speed = gauge(-.44, .085, face('M.P.H.', 8)); g.fuel = gauge(-.2, .062, face('FUEL', 4));
  const wh = group(g, -.42, .74, -.2); wh.rotation.x = -.5; torus(wh, .2, .016, mat('#d9cfb6', { roughness: .35 })); torus(wh, .11, .006, C); for (const a of [.3, Math.PI - .3, -Math.PI / 2]) rod(wh, [0, 0, -.02], [Math.cos(a) * .2, Math.sin(a) * .2, 0], .01, C); cyl(wh, .04, .05, .03, C).rotation.x = Math.PI / 2; rod(g, [-.42, .74, -.2], [-.42, .56, -.6], .025, K); g.wheel = wh; return g;
}
