import { Room, THREE, group, box, cyl, ball, rod, torus, cone, shape, pic, framed, hit, mat, wood, planks, stone, fabric, metal, brass, iron, steel, glow, glass, tex, rng, door, face, lantern, pine, peak, skyDome, snowGround, facade, WALNUT, OAK, TEAL, RED, A } from './common.js';
import * as D from '../data.js';
import { chair } from './plaza.js';

export default G => {
  const R = new Room('summit', G, { w: 14, d: 14, h: 9, env: .3 }), { N, E, S, W } = R.walls, sc = R.scene, SN = mat('#e4ebf4', { roughness: 1 }); R.outdoor = true; R.clear = 0x31507a;
  skyDome(R, '#0b1631', '#31507a', '#c08a8c', { k: 1.15 }); sc.fog = new THREE.Fog('#59678f', 40, 230); R.exposure = 1.12;
  R.sun({ dir: [-.75, .32, .5], color: '#ffa98a', k: 1.25, spread: .05, size: 13 }); R.sun({ dir: [0, 1, 0], color: '#8fa8e6', k: 1.35, spread: 1.1, size: 15, map: 1024 });
  snowGround(sc, 44, 44, 14, .2, 5, '#e6edf5'); { const g = peak(sc, 0, 0, 60, 40, '#cfdaea', { seed: 21, y: -41.5 }); g.receiveShadow = false; }
  for (const [x, z, r, h, y, s] of [[-40, -95, 44, 50, -36, 5], [36, -110, 50, 56, -34, 8], [110, -40, 50, 52, -38, 11], [100, 50, 46, 44, -40, 2], [-105, 40, 46, 40, -42, 6], [-110, -30, 44, 40, -40, 9], [30, 120, 50, 34, -40, 4], [-50, 115, 46, 32, -40, 12]]) peak(sc, x, z, r, h, '#a9b6d6', { seed: s, y });
  const wide = (id, w, l, r, d = 8.4, y = 1.7, ly = 2.0, fov = 52) => R.view(id, w, [0, y, d], [0, ly, 0], fov, { left: l, right: r, sound: 'summit' });
  wide('summitN', 'N', 'summitW', 'summitE'); wide('summitE', 'E', 'summitN', 'summitS'); wide('summitS', 'S', 'summitE', 'summitW', 9); wide('summitW', 'W', 'summitS', 'summitN', 8.6, 1.7, 4.4, 58);
  R.views.summitS.enter = s => { s.f.ridden = 1; };
  const close = (id, w, cam, at, back, fov = 42, o = {}) => R.view(id, w, cam, at, fov, { back, close: true, sound: 'summit', ...o });

  // ---- North: four bells
  const B = group(N, 0, 0, 1.6), OW = wood('#6b4428'); for (const s of [-1, 1]) { box(B, .3, 3.3, .3, OW, s * 2.45, 0, 0, .03); const q = box(B, .16, 1.3, .16, OW, 0, 0, 0, .02); q.position.set(s * 2.05, 2.75, 0); q.rotation.z = s * .8; box(B, .5, .3, .5, SN, s * 2.45, 0, 0, .12); } box(B, 5.7, .32, .36, OW, 0, 3.2, 0, .03); for (const s of [-1, 1]) { const q = box(B, 6.2, .09, .8, wood('#4e2f1b'), 0, 3.78, s * .31, .02); q.rotation.x = s * .62; const n = box(B, 6.3, .16, .78, SN, 0, 3.86, s * .34, .07); n.rotation.x = s * .62; }
  const prof = [[0, 1], [.16, 1], [.3, .93], [.36, .78], [.4, .5], [.5, .22], [.68, .03], [.7, 0], [.62, .02], [.44, .22], [.33, .5], [.28, .78], [0, .9]].map(p => new THREE.Vector2(...p)), lathe = new THREE.LatheGeometry(prof, 48), order = ['bear', 'wolf', 'owl', 'hare'], swing = {};
  order.forEach((a, i) => { const k = 1.02 - i * .15, x = -1.62 + i * 1.08, g = group(B, x, 3.08, 0), M = metal('#c08f45', .32); torus(g, .07, .018, iron(), 0, -.02, 0); const b = new THREE.Mesh(lathe, M); b.scale.setScalar(k); b.position.y = -.08 - k; b.castShadow = b.receiveShadow = true; g.add(b); torus(g, .43 * k, .018 * k, M, 0, -.08 - k * .62, 0).rotation.x = Math.PI / 2; ball(g, .075 * k, iron(), 0, -.08 - k * .98, 0); hit(g, 1.0, 1.35, .9, 0, -.55, 0); const bd = new THREE.Mesh(new THREE.CircleGeometry(.15, 36), new THREE.MeshStandardMaterial({ map: A.badge(a, '#f3ead2', '#4a2f1c'), roughness: .8 })); bd.position.set(x, 3.36, .185); B.add(bd); swing[a] = g;
    R.hot(g, 'bell-' + a, () => { const s = G.s; if (s.f.rang) return; if (G.sel !== 'hammer') { G.sfx('no'); return G.say(G.has('hammer') ? 'You have a hammer for this.' : 'It has no clapper. A knuckle barely makes it hum.'); } G.sfx('bell', a); s.song = [...s.song, a].slice(-8); for (const q in swing) swing[q].rotation.x = 0; g.rotation.x = -.16; if (s.song.join() === D.MELODY.join()) { G.flag('rang', null); G.commit(); G.finale(); } else G.commit(); }, 'bells'); });
  hit(B, 5.6, 3.9, .1, 0, 1.95, -.6); R.go(B, 'bells'); close('bells', 'N', [0, 1.95, 6.3], [0, 2.35, 1.6], 'summitN', 48);
  const au = pic(N, 150, 62, tex(1500, 620, (c, w, h) => { c.clearRect(0, 0, w, h); A.aurora(c, w, h); }), 0, 34, -70, { lit: true, alpha: true, k: 2.4 }); au.material.fog = false; au.material.blending = THREE.AdditiveBlending; au.userData.ghost = true;
  R.view('finaleSky', 'N', [0, 1.5, 9.8], [0, 5.0, 0], 62, { sound: 'end' });

  // ---- East: patrol hut
  const H = group(E, .3, 0, 1.0), HL = planks('#7d5236', 9, 38, 1.4); box(H, 4.8, 2.6, 3, HL, 0, 0, -1.4, .02); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const q = cyl(H, .12, .12, .3, wood('#5a3a24'), 0, 0, 0, 14); q.rotation.x = Math.PI / 2; q.position.set(s * 2.4, .4 + i * .6, .16); }
  shape(H, [[-2.4, 0], [2.4, 0], [0, 1.35]], .3, HL, 0, 2.6, -.22); for (const s of [-1, 1]) { const q = box(H, 3.15, .14, 3.8, wood('#4e2f1b'), 0, 0, 0, .02); q.position.set(s * 1.36, 3.27, -1.1); q.rotation.z = -s * .513; const n = box(H, 3.2, .3, 3.9, SN, 0, 0, 0, .13); n.position.set(s * 1.4, 3.48, -1.1); n.rotation.z = -s * .513; }
  const hw = group(H, 1.35, 1.5, .12); box(hw, 1.05, 1.0, .08, wood('#e6d9bd'), 0, -.5, 0, .02); pic(hw, .86, .8, tex(8, 8, c => { c.fillStyle = '#ffc56f'; c.fillRect(0, 0, 8, 8); }), 0, 0, .045, { lit: true, k: 1.7 }); box(hw, .05, .8, .03, wood('#e6d9bd'), 0, -.4, .05); box(hw, .86, .05, .03, wood('#e6d9bd'), 0, -.02, .05); box(hw, 1.2, .1, .22, SN, 0, -.6, .08, .04);
  { const p = E.localToWorld(new THREE.Vector3(1.65, 1.5, 2.1)); R.point(p.x, p.y, p.z, '#ffb45e', 5, 5); const q = E.localToWorld(new THREE.Vector3(-.4, 2.2, 1.9)); R.point(q.x, q.y, q.z, '#ffb45e', 2.4, 4); }
  const hd = group(H, -.75, 0, .11), dr = door(hd, 0, { w: 1.05, h: 2.05, side: -1, color: '#24565d', frame: '#4e2f1b' }); lantern(hd, .85, 1.75, .12); pic(H, 1.7, .32, A.label('SKI PATROL', { w: 850, h: 160, px: 110, bg: '#a93a2c' }), 0, 2.86, .1);
  const lp = group(dr.L, .05, .5, .035); box(lp, .5, 1.24, .03, metal('#3a3c40', .5), 0, 0, .01, .015); const ft = [0, 1, 2, 3, 4, 5].map(k => A.flakeTex(k));
  const discs = D.DISC_TOWER.map((t, i) => { const g = group(lp, 0, 1.085 - i * .305, .03); const k = cyl(g, .128, .128, .03, brass(), 0, 0, 0, 36); k.rotation.x = Math.PI / 2; k.position.set(.07, 0, .01); const q = new THREE.Mesh(new THREE.CircleGeometry(.112, 36), new THREE.MeshStandardMaterial({ map: ft[0], roughness: .8 })); q.position.set(.07, 0, .027); g.add(q); pic(g, .11, .12, A.label(D.ROMAN[t], { w: 176, h: 192, px: 104, bg: '#e6d9bd', fg: '#2c2622' }), -.155, 0, .002); hit(g, .48, .295, .05, 0, 0, .01);
    R.hot(g, 'disc' + i, () => { if (G.s.f.hut) return; G.s.discs[i] = (G.s.discs[i] + 1) % 6; G.sfx('dial'); if (D.DISCS.every((v, n) => v === G.s.discs[n])) G.flag('hut'); G.commit(); }, 'hutdoor'); return q; });
  R.go(hd, 'hutdoor'); close('hutdoor', 'E', [-.42, 1.24, 3.05], [-.42, 1.14, 1.1], 'summitE', 46); R.hot(hd, 'hutin', () => { if (G.s.f.hut) G.go('hutN'); }, 'hutdoor');
  const sk = group(E, 3.4, 0, 1.8); for (const s of [-.1, .1]) rod(sk, [s, 0, 0], [s * 1.1, 1.8, -.35], .035, mat(s < 0 ? '#c23b2e' : '#c23b2e')); const wd = group(E, -3.3, 0, 1.5); for (let i = 0; i < 9; i++) { const q = cyl(wd, .11, .11, .8, wood('#8a6238', .9), 0, 0, 0, 12); q.rotation.x = Math.PI / 2; q.position.set(-.42 + (i % 4) * .24 + (i > 3 ? .12 : 0) + (i > 6 ? .24 : 0), .13 + Math.floor(i / 4) * .2, 0); }

  // ---- South: top of the lift, telescope
  const L = group(S, 1.5, 0, 1.4), M = metal('#4f6f74', .5); box(L, .4, 3.9, .4, M, 0, 0, -.6, .03); box(L, .5, .36, 2.6, M, 0, 3.8, -.4, .04); const rim = torus(L, 1.6, .1, metal('#c23b2e', .5), 0, 3.6, .3); rim.rotation.x = Math.PI / 2; for (let i = 0; i < 4; i++) { const q = box(L, 3.1, .06, .1, metal('#c23b2e', .5), 0, 3.57, .3); q.rotation.y = i * Math.PI / 4; } box(L, 1.1, .2, 2.9, SN, 0, 4.14, -.4, .09); for (const s of [-1, 1]) rod(L, [s * 1.6, 3.6, .3], [s * 1.6, -18, -60], .025, iron());
  const c1 = chair(L, -1.6, 3.55, .5, 0); chair(L, 1.6, 2.7, -2.4, Math.PI); hit(c1, 1.6, 2.4, 1.2, 0, -1.2, 0); R.hot(c1, 'chairdown', () => { G.s.dir = 'down'; G.go('ride3'); }, 'summitS');
  const T = group(S, -2.4, 0, 2.6); for (let i = 0; i < 3; i++) rod(T, [Math.cos(i * 2.1 + .5) * .42, 0, Math.sin(i * 2.1 + .5) * .42], [0, 1.25, 0], .026, brass()); const tb = group(T, 0, 1.36, 0); tb.rotation.x = .16; cyl(T, .06, .06, .12, iron(), 0, 1.22, 0); for (const [r, z0, z1, m] of [[.085, -.75, .05, metal('#24565d', .4)], [.065, 0, .42, brass()], [.045, .4, .62, brass()]]) rod(tb, [0, 0, z0], [0, 0, z1], r, m, r, 24); torus(tb, .09, .015, brass(), 0, 0, -.75); hit(T, .9, 1.8, 1.5, 0, .9, 0);
  R.hot(T, 'telescope', () => G.go('scope'), 'summitS');
  for (const [w, x, z, s] of [[N, -5.4, -1, 1.5], [N, 5.8, -2, 1.8], [E, -5.4, -1, 1.8], [E, 5.6, -.6, 1.6], [S, -5.6, -1, 1.5], [S, 6.2, 0, 1.7], [W, -5.2, .4, 1.3], [W, 5.4, 0, 1.6]]) pine(w, x, z, s);
  const post = group(S, 4.4, 0, 2.2, -.15); box(post, .13, 2.6, .13, OW, 0, 0, 0, .015); [['LODGE', .3, 1], ['SUMMIT 9,140', 0, -1]].forEach(([t, z, d], i) => { const q = group(post, d * .35, 2.2 - i * .4, .08); box(q, 1.15, .3, .04, wood('#8a5a35'), 0, -.15, 0, .01); pic(q, 1.08, .25, A.label(t, { w: 768, h: 178, px: 96, bg: '#8a5a35' }), 0, 0, .023); });

  // ---- West: the open sky
  const sky = pic(W, 118, 69, A.skyField(), 0, 38, -62, { lit: true, k: 1.5, alpha: true }); sky.lookAt(W.localToWorld(new THREE.Vector3(0, 1.7, 4))); sky.material.fog = false; sky.renderOrder = -1; R.go(sky, 'sky'); close('sky', 'W', [0, 1.7, 4], [0, 38, -62], 'summitW', 47, { snow: 0 });
  const rl = group(W, 0, 0, 1.2); for (let i = 0; i < 6; i++) box(rl, .1, 1.05, .1, OW, -3.2 + i * 1.28, 0, 0, .015); box(rl, 6.7, .1, .14, OW, 0, 1.02, 0, .015); box(rl, 6.6, .08, .05, OW, 0, .55, 0, .01); box(rl, 6.75, .07, .18, SN, 0, 1.12, 0, .03);

  R.on(s => { discs.forEach((q, i) => { q.material.map = ft[s.discs[i]]; q.material.needsUpdate = true; }); dr.leaf.rotation.y = s.f.hut ? -1.2 : 0; au.visible = !!s.f.rang; });

  // ---- Through the telescope
  const P = new Room('scope', G, { w: 14, d: 14, h: 9, env: .22 }); P.outdoor = true; P.clear = 0x0b1631; skyDome(P, '#0b1631', '#1c3157', '#3a4e78'); facade(P.scene, true); snowGround(P.scene, 90, 60, 6, .3, 3, '#a9bbd2').position.y = .1; P.sun({ dir: [.5, .6, .6], color: '#9db4e8', k: .9, spread: .1, size: 14 }); for (const [x, z, s] of [[-7.6, 1.5, 2.4], [-9.6, -1, 3], [7.6, 1.8, 2.5], [10, -1.6, 3.2], [-5.2, 4.2, 1.2], [5.6, 4, 1.3]]) pine(P.scene, x, z, s); peak(P.scene, 6, -60, 50, 34, '#4b608c', { seed: 4 });
  P.view('scope', null, [0, 6.5, 34], [0, 4.75, 0], 23, { back: 'summitS', close: true, scope: true, sound: 'summit', snow: .4 });
  return [R, P];
};
