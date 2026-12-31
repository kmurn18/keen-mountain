import { Room, THREE, group, box, cyl, ball, rod, torus, cone, shape, pic, framed, hit, mat, wood, planks, stone, fabric, metal, brass, iron, steel, glow, glass, tex, rng, door, pine, peak, skyDome, snowGround, facade, mark, WALNUT, OAK, TEAL, RED, A } from './common.js';
import * as D from '../data.js';
import { collarModel } from '../items.js';

// Lift hardware is shared with the ride and the summit.
export function tower(p, x, y, z, h, sign, ry = 0) {
  const g = group(p, x, y, z, ry), M = metal('#4f6f74', .5); cyl(g, .16, .26, h, M, 0, 0, 0, 16); box(g, 3.5, .2, .24, M, 0, h, 0, .03); for (const s of [-1, 1]) { box(g, .14, .2, 1.1, iron(), s * 1.6, h + .16, 0, .03); for (const q of [-.4, 0, .4]) { const w = cyl(g, .13, .13, .07, iron(), s * 1.6, 0, 0, 18); w.rotation.z = Math.PI / 2; w.position.set(s * 1.6, h + .36, q); } } box(g, 3.7, .12, .34, mat('#f2f6f8', { roughness: 1 }), 0, h + .2, 0, .05);
  if (sign !== undefined) { box(g, .98, .98, .05, wood('#4a2f1c'), 0, h * .56, .24, .02); pic(g, .88, .88, A.flakeTex(D.TOWERS[sign]), 0, h * .56 + .49, .27); box(g, .5, .3, .05, wood('#4a2f1c'), 0, h * .56 + 1.02, .24, .02); pic(g, .44, .25, A.label(D.ROMAN[sign], { w: 256, h: 144, px: 118, bg: '#e6d9bd', fg: '#2c2622' }), 0, h * .56 + 1.17, .27); }
  return g;
}
export function chair(p, x, y, z, ry = 0) { const g = group(p, x, y, z, ry), M = metal('#3a4a4e', .45), W = wood('#b9543a'); rod(g, [0, 0, 0], [0, -1.15, -.28], .03, M); rod(g, [-.62, -1.15, -.28], [.62, -1.15, -.28], .028, M); for (const s of [-1, 1]) { rod(g, [s * .62, -1.15, -.28], [s * .62, -2.05, -.18], .025, M); rod(g, [s * .62, -2.05, -.18], [s * .62, -2.05, .34], .025, M); rod(g, [s * .62, -1.72, -.24], [s * .62, -1.72, .3], .022, M); } for (let i = 0; i < 4; i++) box(g, 1.2, .03, .115, W, 0, -2.04, -.1 + i * .13, .01); for (let i = 0; i < 3; i++) { const q = box(g, 1.2, .11, .03, W, 0, -1.92 + i * .16, -.235 - i * .018, .01); q.rotation.x = -.1; } return g; }

export default G => {
  const R = new Room('plaza', G, { w: 14, d: 14, h: 9, env: .75 }), { N, E, S, W } = R.walls, sc = R.scene, SN = mat('#f2f6f8', { roughness: 1 }); R.outdoor = true;
  const dayS = skyDome(R, '#7fa9bf', '#bcd3dc', '#e9eff0', { k: 1.25 }), eveS = skyDome(R, '#1a2a55', '#5d6597', '#c98f92'); sc.fog = new THREE.Fog('#d9e5e9', 22, 150); R.clear = 0xd9e5e9;
  const sunL = R.sun({ dir: [-.6, .66, -.22], color: '#ffe9cc', k: 2.3, spread: .035, size: 13 }); const skyL = R.sun({ dir: [0, 1, 0], color: '#cfe3f0', k: 1.15, spread: 1.1, size: 15, map: 1024 });
  snowGround(sc, 120, 120, 4, .22, 6); R.exposure = .8;
  peak(sc, -8, -86, 46, 48, '#dfe8ec', { seed: 5 }); peak(sc, 30, -98, 44, 40, '#cfdde3', { seed: 8 }); peak(sc, -52, -80, 40, 34, '#d3e0e5', { seed: 11 }); peak(sc, 86, -30, 40, 34, '#d3e0e5', { seed: 2 }); peak(sc, 96, 30, 44, 30, '#cfdde3', { seed: 4 }); peak(sc, -90, 6, 48, 38, '#d8e3e8', { seed: 6 });
  const wide = (id, w, l, r, x = 0, d = 8.6, y = 1.7, ly = 1.9, fov = 52) => R.view(id, w, [x, y, d], [x, ly, 0], fov, { left: l, right: r });
  wide('plazaN', 'N', 'plazaW', 'plazaE', 0, 9.4, 1.7, 2.3, 54); wide('plazaE', 'E', 'plazaN', 'plazaS', 0, 8.6); wide('plazaS', 'S', 'plazaE', 'plazaW', 0, 11.2, 1.8, 2.9, 56); wide('plazaW', 'W', 'plazaS', 'plazaN', 0, 8.6);
  R.view('titleView', null, [5.2, 2.3, 7.2], [-1.2, 5.2, -9], 56, { snow: 1 });
  const close = (id, w, cam, at, back, fov = 42, o = {}) => R.view(id, w, cam, at, fov, { back, close: true, ...o });

  // ---- North: the lift
  const L = group(N, .6, 0, 1.6); const M = metal('#4f6f74', .5);
  for (const s of [-1, 1]) box(L, .3, 4.0, .3, M, 0, 0, s * 1.4 - 1, .03); box(L, .5, .4, 4.2, M, 0, 4.0, -1, .04); const bw = cyl(L, 1.6, 1.6, .12, iron(), 0, 3.72, .2, 40); for (let i = 0; i < 6; i++) { const q = box(L, 3.0, .06, .1, metal('#c23b2e', .5), 0, 3.85, .2); q.rotation.y = i * Math.PI / 6; } const rim = torus(L, 1.6, .1, metal('#c23b2e', .5), 0, 3.78, .2); rim.rotation.x = Math.PI / 2;
  box(L, 4.6, .2, 4.8, planks('#7b5136', 9, 34, 1), 0, 4.55, -1, .02); box(L, 4.9, .36, 5.1, SN, 0, 4.75, -1, .16); pic(L, 3.1, .5, A.label('KEEN MOUNTAIN', { w: 1024, h: 164, px: 116, bg: TEAL }), 0, 4.28, 1.34); box(L, 3.3, .62, .08, wood(WALNUT), 0, 3.97, 1.28, .02);
  for (const s of [-1, 1]) rod(L, [s * 1.6, 3.78, .2], [s * 1.6, 21, -62], .025, iron()); tower(L, 0, 0, -10, 6.3); tower(L, 0, 2, -24, 8.2); tower(L, 0, 6, -40, 8.6);
  const ch = chair(L, 1.6, 3.76, .4, Math.PI * 0); chair(L, -1.6, 4.9, -4.2, Math.PI); chair(L, 1.6, 6.3, -9, 0); chair(L, -1.6, 8.3, -16.5, Math.PI); chair(L, 1.6, 9.8, -22, 0); chair(L, -1.6, 12, -30, Math.PI);
  hit(ch, 1.6, 2.4, 1.2, 0, -1.2, 0);
  R.hot(ch, 'chair', () => { if (G.s.f.lift) { G.s.dir = 'up'; G.go('ride0'); } else G.say('The chair hangs still. So does everything else.'); }, ['plazaN', 'chairclose']);
  const sg = group(N, -2.55, 0, 2.5, .22); for (const s of [-1, 1]) box(sg, .1, 1.9, .1, wood(WALNUT), s * .72, 0, 0, .012); box(sg, 1.6, 1.12, .06, wood(WALNUT), 0, .82, .03, .015); pic(sg, 1.48, 1.0, A.chairSign(), 0, 1.38, .065); box(sg, 1.75, .12, .22, SN, 0, 1.93, .02, .05);
  R.go(sg, 'chairsign'); { const g = N.localToWorld(new THREE.Vector3(-2.55 + Math.sin(.22) * 2.1, 1.45, 2.5 + Math.cos(.22) * 2.1)), a = N.localToWorld(new THREE.Vector3(-2.55, 1.38, 2.5)); R.view('chairsign', null, g.toArray(), a.toArray(), 46, { back: 'plazaN', close: true }); }

  // ---- East: lift booth
  const B = group(E, .4, 0, 1.2), BL = planks('#a94a35', 8, 34, 1.3); box(B, 3.2, 2.7, 2.6, BL, 0, 0, -1.0, .02); for (const s of [-1, 1]) box(B, .14, 2.75, .14, wood(CREAM_()), s * 1.6, 0, .3, .02); box(B, 3.9, .16, 3.4, wood(WALNUT), 0, 2.7, -.9, .02).rotation.x = .07; box(B, 4.0, .42, 3.5, SN, 0, 2.82, -.9, .19).rotation.x = .07;
  const wn = group(B, .85, 1.62, .31); box(wn, 1.1, .95, .06, wood('#e6d9bd'), 0, -.475, 0, .02); pic(wn, .94, .8, tex(64, 64, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#7d98a3'); g.addColorStop(1, '#3d5259'); c.fillStyle = g; c.fillRect(0, 0, w, h); }), 0, 0, .035, { rough: .1 }); box(wn, .04, .8, .03, wood('#e6d9bd'), 0, -.4, .035); box(wn, 1.2, .1, .2, SN, 0, -.56, .06, .04);
  const bd = group(B, -.75, 0, .31); const dr = door(bd, 0, { w: 1.02, h: 2.05, side: -1, color: '#24565d', frame: '#e6d9bd' });
  const lk = group(dr.L, .02, .72, .035); box(lk, .52, 1.06, .03, metal('#3a3c40', .5), 0, 0, .01, .015); box(lk, .46, .98, .012, mat('#e6eef1', { roughness: .9 }), 0, .04, .024, .01); pic(lk, .2, .1, tex(256, 128, c => { c.fillStyle = '#e6eef1'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#7e9dae'; c.beginPath(); c.moveTo(20, 118); c.lineTo(112, 20); c.lineTo(150, 62); c.lineTo(176, 38); c.lineTo(236, 118); c.fill(); }), 0, .955, .0315);
  const pegs = D.GATES.map((g, i) => { const y = .85 - i * .122, q = group(lk, 0, y, .032); const m = i % 2 ? '#2d6da8' : '#c23b2e'; box(q, .012, .07, .012, mat(m), 0, -.035, .004); box(q, .035, .025, .006, mat(m), .022, .012, .006); box(q, .36, .014, .006, mat('#9fb4bf'), 0, -.03, 0); const k = cyl(q, .03, .03, .035, brass(), 0, 0, 0, 20); k.rotation.x = Math.PI / 2; k.position.set(-.13, -.022, .016); hit(q, .46, .118, .05, 0, -.005, .01); R.hot(q, 'peg' + i, () => { if (G.s.f.booth) return; G.s.pegs[i] ^= 1; G.sfx('peg'); if (D.GATES.every((v, k) => v === G.s.pegs[k])) G.flag('booth'); G.commit(); }, 'boothlock'); return k; });
  R.go(bd, 'boothlock'); close('boothlock', 'E', [-.36, 1.32, 3.1], [-.36, 1.27, 1.5], 'plazaE', 44); R.hot(bd, 'boothin', () => { if (G.s.f.booth) G.go('booth'); }, 'boothlock');
  pic(B, 1.5, .34, A.label('LIFT OFFICE', { w: 768, h: 174, px: 116, bg: '#4a2f1c' }), .85, 2.38, .31);
  const st = group(E, -2.9, 0, 1.6); for (let i = 0; i < 6; i++) { const k = i % 2 ? .02 : 0; const q = cyl(st, .1, .1, .75, wood('#8a6238', .9), -.25 + (i % 3) * .24 + (i > 2 ? .12 : 0), .1 + (i > 2 ? .2 : 0), 0, 12); q.rotation.x = Math.PI / 2; q.position.y = .12 + (i > 2 ? .2 : 0) + k; } box(st, .85, .12, .85, SN, 0, .42, 0, .05);
  for (const [x, z, s] of [[-4.6, -.8, 1.7], [-6.2, -3, 2.1], [4.6, -.5, 1.6], [6.2, -2.4, 2.2], [3.2, -4, 2], [-2.6, -4.4, 2.2]]) pine(E, x, z, s);

  // ---- South: lodge front, shop door, forecast board
  const winT = ['#6f8d99', '#ffcc7a', '#1f2c3c'].map(k => tex(8, 8, c => { c.fillStyle = k; c.fillRect(0, 0, 8, 8); })); const F = facade(group(S, 0, 0, -.6)); const pd = door(S, 0, { w: 1.25, h: 2.2, side: 1, color: TEAL, frame: '#5a3a26', sign: A.label('SKI SHOP', { w: 640, h: 160, px: 112, bg: '#4a2f1c' }) }); pd.position.z = -.52; R.hot(pd, 'toshop', () => G.go('shopW'), 'plazaS');
  const fb = framed(S, 1.75, 1.2, A.forecast(), 2.75, 1.42, -.28, wood(WALNUT), { f: .06, d: .08 }); for (const s of [-1, 1]) box(fb, .09, 1.5, .08, wood(WALNUT), s * .75, -1.5, -.08, .01); box(fb, 1.98, .1, .2, SN, 0, .68, .05, .04); R.go(fb, 'forecast'); close('forecast', 'S', [2.75, 1.5, 1.85], [2.75, 1.42, -.25], 'plazaS', 44);
  for (let i = 0; i < 4; i++) { const g = group(S, -3.6 + i * .5, 0, .0); rod(g, [0, 0, 0], [.03, 1.5, -.3], .02, mat(D.SKIS[i].color)); rod(g, [.1, 0, 0], [.1, 1.5, -.3], .02, mat(D.SKIS[i].color)); }
  for (const [x, z, s] of [[-7.4, 1, 2], [7.6, .4, 2.3], [-9, -2, 2.6], [9.6, -2.4, 2.8]]) pine(S, x, z, s);

  // ---- West: practice slope behind the fence, snowman, snow bank with a hidden mark, paw prints
  const bank = box(W, 7.2, 1.5, 1.5, SN, 1.2, -.35, .1, .55); const hill = peak(W, 1.5, -17, 17, 10, '#eaf1f4', { seed: 9, y: -.6 }); for (let i = 0; i < 9; i++) { const x = -2.6 + i * .95; box(W, .1, 1.5, .1, wood('#6b4a30'), x, .1, .95, .015); } for (const y of [.75, 1.25]) box(W, 7.9, .13, .05, wood('#7d583a'), 1.2, y, 1.02, .012);
  for (let i = 0; i < 4; i++) { const x = -.6 + i * 1.15 + (i % 2) * .2, c = i % 2 ? '#2d6da8' : '#c23b2e'; rod(W, [x, .8, -1.6 - i * .4], [x, 2.35 + i * .16, -1.6 - i * .4], .03, mat(c)); box(W, .42, .26, .015, mat(c), x + .22, 2.1 + i * .16, -1.6 - i * .4, .005); }
  const ps = pic(W, 1.5, .36, A.label('PRACTICE SLOPE', { w: 768, h: 184, px: 92, bg: '#4a2f1c' }), 3.4, 1.28, 1.1); R.hot(hit(W, 6.2, 1.9, .3, 1.6, 1.55, .8), 'slope', () => G.say('The snow is banked too high to see the tracks. You would need to look down from the lodge.'), 'plazaW');
  const mk = mark(N, 2, 15, -20, 11.5, -36); mk.material.fog = false; mk.material.depthTest = false;
  const sm = group(W, -3.4, 0, 1.9, .3); ball(sm, .52, SN, 0, .4, 0); ball(sm, .37, SN, 0, 1.08, 0); ball(sm, .26, SN, 0, 1.6, 0); cone(sm, .045, .28, mat('#e0762e'), 0, 0, 0).rotation.x = Math.PI / 2; sm.children.at(-1).position.set(0, 1.6, .36); for (const s of [-1, 1]) { ball(sm, .03, mat('#1d1d20'), s * .09, 1.68, .235); rod(sm, [s * .3, 1.15, 0], [s * .82, 1.5, .1], .02, wood('#5a3d28'), .012); } for (let i = 0; i < 3; i++) ball(sm, .032, mat('#1d1d20'), 0, .95 + i * .14, .36); const scf = torus(sm, .235, .06, fabric(RED), 0, 1.38, 0); scf.rotation.x = Math.PI / 2; cyl(sm, .2, .22, .24, mat('#2c3238'), 0, 1.78, 0); cyl(sm, .33, .33, .03, mat('#2c3238'), 0, 1.78, 0);
  R.hot(sm, 'snowman', () => G.say('Somebody gave it a good scarf.'), 'plazaW');
  const pt = A.pawTex(); for (let i = 0; i < 13; i++) { const t = i / 12, x = -2.2 + t * 5.2 + Math.sin(t * 5) * .3, z = 4.4 - t * 2.0; const q = pic(W, .17, .17, pt, x + (i % 2 ? .07 : -.07), .035, z + (i % 2 ? .06 : -.06), { alpha: true }); q.rotation.set(-Math.PI / 2, 0, -1.15); }
  const md = group(W, 3.3, 0, 2.25), mo = group(md); ball(mo, .5, SN, 0, .02, 0, 1.2, .55, .9); ball(mo, .3, SN, .35, .02, .15, 1.2, .5, 1); const hole = group(md); cyl(hole, .42, .3, .02, mat('#b9cbd6', { roughness: 1 }), 0, .03, 0, 24); for (let i = 0; i < 8; i++) ball(hole, .15, SN, Math.cos(i * .8) * .5, .03, Math.sin(i * .8) * .42, 1.2, .6, 1); const co = collarModel(hole); co.position.set(0, .05, 0); co.scale.setScalar(1.5); hit(md, 1.3, .7, 1.1, 0, .25, 0);
  R.go(md, 'mound'); close('mound', 'W', [3.3, 1.5, 4.3], [3.3, .15, 2.25], 'plazaW', 42);
  R.hot(md, 'mound', () => { const f = G.s.f; if (!f.mound) { if (G.use('shovel', true)) { G.flag('mound', 'dig'); G.commit(); } else G.say('The paw prints stop here. Something is under the snow.'); } else if (!f.collar) { f.collar = 1; G.give('collar'); G.commit(); } else G.say('Nothing else. Just a dog-sized dent.'); }, 'mound');
  for (const [x, z, s] of [[-5.6, -1.4, 2], [-7.2, .8, 1.8], [6.4, -1, 2.2], [7.6, 1.6, 1.8], [-3.6, -4, 2.4], [5.2, -5, 2.6]]) pine(W, x, z, s);

  R.on(s => { const f = s.f; pegs.forEach((k, i) => { k.position.x = s.pegs[i] ? .13 : -.13; }); dr.leaf.rotation.y = f.booth ? -1.2 : 0; mk.visible = s.goggles; mo.visible = !f.mound; hole.visible = !!f.mound; co.visible = !f.collar;
    const eve = !!f.ridden; dayS.visible = !eve; eveS.visible = eve; sunL.intensity = eve ? .55 : 2.3; sunL.color.set(eve ? '#d9a0b0' : '#ffe9cc'); skyL.intensity = eve ? .8 : 1.15; skyL.color.set(eve ? '#8d9ee0' : '#cfe3f0'); sc.fog.color.set(eve ? '#7d7ea6' : '#d9e5e9'); sc.environmentIntensity = eve ? .28 : .75;
    F.win.forEach((q, i) => { const on = eve && D.WINDOWS.flat()[i]; q.material.map = on ? winT[1] : eve ? winT[2] : winT[0]; q.material.color.setScalar(on ? 1.9 : 1); q.material.needsUpdate = true; }); });
  function CREAM_() { return '#e6d9bd'; }
  return R;
};
