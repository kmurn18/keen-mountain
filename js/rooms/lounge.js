import { Room, THREE, group, box, cyl, ball, rod, torus, shape, pic, framed, hit, ghost, mat, wood, planks, stone, plaster, fabric, metal, brass, iron, steel, glow, glass, tex, rng, door, lantern, chairArm, rug, face, mark, WALNUT, OAK, PINE, TEAL, CREAM, RED, A } from './common.js';
import * as D from '../data.js';
import { logModel, iceModel, keyModel, skiModel } from '../items.js';

export default G => {
  const R = new Room('lounge', G, { w: 8, d: 7, h: 3.3, env: .3 }), { N, E, S, W } = R.walls, sc = R.scene;
  R.shell({ floor: planks('#9a6a45', 8, 46, 1.5), wall: plaster('#d9cdb2'), ceil: planks('#80553a', 6, 40, 1.6), wainscot: planks('#7b5136', 9, 34, 1), wainH: 1.0 });
  for (const x of [-2.6, 0, 2.6]) box(sc, .22, .24, 7, wood('#5c3a24'), x, 3.06, 0, .02);
  R.area({ k: 13 }); const fireL = R.lamp({ x: 0, y: .55, z: -2.75, tx: 0, ty: .3, tz: 2, sx: .3, sz: .08, color: '#ff9a4a', k: 0, angle: 1.35, decay: 1 });
  const fireP = R.point(0, .5, -3.05, '#ff8a3a', 0, 2.5); R.point(3.3, 2.1, -1.2, '#ffc987', 1.6, 4); const deskP = R.point(-2.1, 1.7, 2.6, '#ffc987', 2.2, 3.5);
  R.lamp({ x: -2.7, y: 2.0, z: -3.2, tx: -1.7, ty: 0, tz: 0, sx: .4, sz: .05, sy: .3, color: '#cfe4f2', k: 5, angle: .9, map: 512 });

  const wide = (id, w, l, r, x = 0, dist) => R.view(id, w, [x, 1.62, dist], [x * .8, 1.36, 0], 50, { left: l, right: r });
  R.view('loungeN', 'N', [0, 1.62, 5.35], [0, 1.4, 0], 57, { left: 'loungeW', right: 'loungeE' }); wide('loungeE', 'E', 'loungeN', 'loungeS', 0, 6.4); wide('loungeS', 'S', 'loungeE', 'loungeW', 0, 6.0); wide('loungeW', 'W', 'loungeS', 'loungeN', 0, 6.4);
  const close = (id, w, cam, at, back, fov = 42, o = {}) => R.view(id, w, cam, at, fov, { back, close: true, ...o });

  // ---- North: window, fireplace, painting, log basket
  const win = group(N, -2.6, 1.75, .065), F = wood(WALNUT);
  const day = pic(win, 1.5, 1.6, A.slopeView(), 0, 0, 0, { lit: true, k: 1.05 }), night = pic(win, 1.5, 1.6, A.nightView(), 0, 0, .001, { lit: true });
  const fr = pic(win, 1.5, 1.6, A.frost(false), 0, 0, .02, { lit: true, alpha: true, k: .95 }), fr2 = pic(win, 1.5, 1.6, A.frost(true), 0, 0, .02, { lit: true, alpha: true, k: .95 });
  for (const [w, h, x, y] of [[1.74, .12, 0, .8], [1.74, .12, 0, -.92], [.12, 1.62, -.81, -.81], [.12, 1.62, .81, -.81]]) box(win, w, h, .16, F, x, y, .06, .012); box(win, 1.95, .06, .26, F, 0, -.97, .1, .012);
  R.go(win, 'window'); close('window', 'N', [-2.6, 1.76, 1.95], [-2.6, 1.74, 0], 'loungeN', 50);
  R.hot(win, 'frost', () => G.say(G.s.f.fire ? 'Someone skied the practice slope before it all went quiet.' : 'Frosted solid. The room is too cold.'), 'window');

  const fp = group(N, .15, 0, 0), rs = rng(12), cols = ['#8f8a84', '#a29b92', '#7f7d7b', '#98908a', '#b0a89c'].map((c, i) => stone(c, i + 2));
  const stack = (x0, x1, y0, y1, z) => { for (let y = y0; y < y1 - .02;) { const h = Math.min(.17 + rs() * .1, y1 - y); for (let x = x0; x < x1 - .02;) { let w = .2 + rs() * .26; if (x1 - x - w < .13) w = x1 - x; box(fp, w - .014, h - .014, z + rs() * .05, cols[Math.floor(rs() * 5)], x + w / 2, y, z / 2, .03); x += w; } y += h; } };
  box(fp, 2.3, 1.45, .32, mat('#4a4643'), 0, 0, .16); box(fp, 1.12, .8, .04, mat('#1b1512', { roughness: 1 }), 0, .16, .325);
  stack(-1.2, -.58, .14, 1.42, .4); stack(.58, 1.2, .14, 1.42, .4); stack(-.58, .58, 1.0, 1.42, .4); stack(-.95, .95, 1.56, 3.3, .22);
  box(fp, 2.75, .14, .95, stone('#8a8683', 4), 0, 0, .47, .03); box(fp, 2.75, .13, .56, wood('#6b4226'), 0, 1.44, .29, .02);
  box(fp, 1.1, .02, .36, mat('#2a211d'), 0, .141, .5); const grate = group(fp, 0, .16, .5); for (let i = 0; i < 7; i++) rod(grate, [-.3 + i * .1, .05, -.12], [-.3 + i * .1, .05, .14], .009, iron()); for (const s of [-.33, .33]) { rod(grate, [s, 0, .14], [s, .22, .14], .013, iron()); ball(grate, .024, brass(), s, .24, .14); }
  const lg = group(fp, 0, .2, .5), l1 = logModel(lg); const l2 = logModel(lg); l2.position.set(.03, .1, -.05); l2.rotation.y = .3; l2.visible = false;
  const flame = group(fp, 0, .24, .53), fl = (s, c, k, z) => { for (let i = 0; i < 6; i++) { const h = s * (.22 + rs() * .22), x = -.2 + i * .08; const q = shape(flame, [[0, 0], [.055 * s, h * .3], [.02, h * .62], [.03 * (i % 2 ? 1 : -1), h], [-.03, h * .55], [-.055 * s, h * .28]], .01, glow(c, k), x, 0, z); q.castShadow = q.receiveShadow = false; } }; fl(1.25, '#ff6a1c', 2.2, -.03); fl(.95, '#ffa12e', 3, .01); fl(.6, '#ffe08a', 3.6, .05);
  R.go(fp, 'hearth'); close('hearth', 'N', [.15, 1.0, 2.6], [.15, .62, .2], 'loungeN', 44);
  R.hot(fp, 'grate', () => {
    const f = G.s.f;
    if (G.use('log')) { f.logged = 1; G.sfx('peg'); G.commit(); }
    else if (G.sel === 'matches') { if (!f.logged) G.say('Nothing to burn yet.'); else if (G.use('matches')) { G.flag('fire', 'match'); G.commit(); G.go('hearth', true); G.say('Warmth, at last. The frost on the window is letting go.'); } }
    else if (G.sel === 'ice') { if (!f.fire) G.say('It would sit there all winter. The hearth is stone cold.'); else { G.use('ice'); f.melted = 1; G.sfx('melt'); G.commit(); } }
    else if (!f.fire) G.say(f.logged ? 'Ready to light.' : 'Cold ashes and an empty grate.');
  }, 'hearth');
  const wet = group(fp, .78, .145, .68), wk = keyModel(wet); wk.rotation.x = -Math.PI / 2; wk.position.set(0, .012, 0); wk.rotation.z = .7; const pud = cyl(wet, .13, .13, .004, glass('#a9cfe0', .5)); pud.castShadow = false; hit(wet, .3, .12, .3, 0, .05, 0);
  R.hot(wet, 'wetkey', () => { if (!G.s.f.shopkey) { G.s.f.shopkey = 1; G.give('shopkey'); G.commit(); } }, ['hearth', 'loungeN']);
  const pan = framed(N, 1.5, .68, A.panorama(), .15, 2.32, .27, wood('#8a5a2e'), { f: .06 }); R.go(pan, 'painting'); close('painting', 'N', [.15, 2.25, 2.2], [.15, 2.25, 0], 'loungeN', 44);
  R.hot(pan, 'paint', () => G.say('Keen Mountain, before the lifts were painted over.'), 'painting');
  const m1 = mark(N, 0, 1.25, .15, 2.32, .3);
  lantern(fp, -1.12, 1.57, .3); const ck = group(fp, 1.0, 1.57, .3); cyl(ck, .1, .07, .16, mat('#e6d9bd')); for (let i = 0; i < 5; i++) rod(ck, [0, .12, 0], [Math.cos(i * 1.3) * .12, .34 + (i % 2) * .08, Math.sin(i * 1.3) * .1], .006, mat('#4a5a3a')); for (let i = 0; i < 5; i++) ball(ck, .02, mat(RED), Math.cos(i * 1.3) * .12, .35 + (i % 2) * .08, Math.sin(i * 1.3) * .1);
  const bk = group(N, 2.15, 0, .62); cyl(bk, .34, .27, .36, wood('#a67a48', .9), 0, 0, 0, 24); torus(bk, .335, .024, wood('#8a6238'), 0, .36, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 6; i++) { const q = logModel(bk); q.rotation.set(0, .4 + i * .9, (i % 2 ? 1.25 : 1.05)); q.position.set(-.12 + (i % 3) * .1, .3, -.1 + (i >> 1) * .09); }
  R.hot(bk, 'basket', () => { if (G.s.f.logged) G.say('One log is plenty.'); else if (G.has('log')) G.say('One log is plenty.'); else { G.give('log'); G.commit(); } }, 'wide');
  chairArm(sc, 3.05, -2.0, -.75); const tb = group(sc, 3.3, 0, -.95);
  const pin = group(N, 3.2, 1.75, .02); for (const s of [-1, 1]) { const k = skiModel(pin, D.SKIS[s < 0 ? 0 : 2], 1.7); k.position.set(s * .5, -.75, .03 + s * .012); k.rotation.z = s * .6; }

  // ---- East: trail map, front doors, dog poster, yellow ski
  const mp = framed(E, 1.3, 1.52, A.trailMap(), -2.15, 1.78, .02, wood(WALNUT)); R.go(mp, 'map'); close('map', 'E', [-2.15, 1.8, 2.15], [-2.15, 1.78, 0], 'loungeE', 46);
  const dr = group(E, 0, 0, 0), snowT = tex(256, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#c8d9e2'); g.addColorStop(1, '#eef4f7'); c.fillStyle = g; c.fillRect(0, 0, w, h); const r = rng(8); for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(150,180,200,${r() * .16})`; c.beginPath(); c.ellipse(r() * w, r() * h, 4 + r() * 40, 3 + r() * 10, 0, 0, 7); c.fill(); } });
  const d1 = door(dr, -.56, { w: 1.0, side: -1, window: snowT }), d2 = door(dr, .56, { w: 1.0, side: 1, window: snowT }); box(dr, 2.6, .32, .05, wood(WALNUT), 0, 2.42, .06, .012); pic(dr, 2.4, .26, A.label('KEEN MOUNTAIN LODGE', { w: 1024, h: 112, px: 78, bg: '#4a2f1c' }), 0, 2.58, .09);
  R.go(dr, 'front'); close('front', 'E', [0, 1.55, 2.5], [0, 1.4, 0], 'loungeE', 46);
  R.hot(dr, 'front', () => { if (G.sel === 'key9' || G.sel === 'shopkey') return G.say('It is not locked. It is buried.'), G.sfx('no'); G.sfx('no'); G.say('The doors give an inch and stop. There is snow right to the top of the glass.'); }, 'front');
  const pst = pic(E, .62, .85, A.dogPoster(), 2.75, 1.75, .02); R.go(pst, 'poster'); close('poster', 'E', [2.75, 1.75, 1.35], [2.75, 1.75, 0], 'loungeE', 44);
  const ys = group(E, 1.62, 0, .3); const yk = skiModel(ys, D.SKIS[1], 1.62); yk.rotation.set(-.13, 0, -.06); hit(ys, .5, 1.75, .3, 0, .87, -.1);
  R.hot(ys, 'yellowski', () => { if (!G.s.f.gotski) { G.s.f.gotski = 1; G.give('yellowski'); G.commit(); } }, 'wide');
  const bench = group(E, 2.6, 0, .42); box(bench, 1.3, .08, .42, wood(OAK), 0, .42, 0, .015); for (const s of [-.52, .52]) box(bench, .08, .42, .36, wood(OAK), s, 0, 0, .01); for (const s of [-.34, -.12, .22]) { box(bench, .15, .2, .13, fabric(s > 0 ? '#24565d' : '#3a3030'), s, 0, -.03, .04); box(bench, .15, .09, .3, fabric(s > 0 ? '#24565d' : '#3a3030'), s, 0, .04, .035); }
  const pg = group(E, -1.2, 0, 0); 
  rug(sc, 0, -.35, 3.0, 2.0);
  // small table by the armchair
  cyl(tb, .3, .3, .035, wood(OAK), 0, .52, 0); cyl(tb, .035, .05, .52, wood(WALNUT), 0, 0, 0); lantern(tb, 0, .555, 0);

  // ---- South: front desk, key board, clock, calendar, guest book
  const dk = group(S, -.1, 0, 1.05); box(dk, 3.5, 1.02, .62, planks('#7b4c2c', 5, 34, .8), 0, 0, 0, .02); box(dk, 3.7, .07, .78, wood('#a8703f', .4), 0, 1.02, 0, .02); for (let i = 0; i < 4; i++) box(dk, .7, .66, .03, wood('#8d5a35'), -1.29 + i * .86, .18, .31, .02);
  R.go(dk, 'desk'); close('desk', 'S', [.45, 1.75, 2.75], [.45, 1.08, 1.0], 'loungeS', 44);
  const bkT = [A.guestBook(false), A.guestBook(true)], gb = group(dk, .3, 1.09, .05); box(gb, .74, .03, .5, mat('#5a2a20'), 0, 0, 0, .008); box(gb, .7, .025, .46, mat('#efe4cb'), 0, .025, 0, .006); const gp = pic(gb, .7, .47, bkT[0], 0, .0535, 0); gp.rotation.x = -Math.PI / 2; gb.rotation.x = .04;
  R.go(gb, 'guestbook', ['loungeS', 'desk']); close('guestbook', 'S', [.2, 1.98, 1.42], [.2, 1.1, 1.08], 'desk', 46);
  const be = group(dk, -.42, 1.09, .12); cyl(be, .085, .085, .015, wood(WALNUT)); const bh = ball(be, .065, brass(), 0, .02, 0, 1, .75, 1); cyl(be, .012, .012, .03, brass(), 0, .062, 0); hit(be, .22, .16, .22, 0, .06, 0);
  R.hot(be, 'deskbell', () => { G.sfx('desk'); if (!G.s.f.rung) { G.s.f.rung = 1; G.say('It rings out through an empty lodge.'); } }, ['desk', 'loungeS']);
  const k9 = group(dk, 1.25, 1.1, .12), k9m = keyModel(k9, steel(), { color: '#7b2f27', tex: A.digit(9, '#f3ead2', '#7b2f27') }); k9m.rotation.set(-Math.PI / 2, 0, .5); k9m.scale.setScalar(1.25); hit(k9, .3, .1, .3, 0, .04, 0);
  R.hot(k9, 'key9', () => { if (!G.s.f.key9) { G.s.f.key9 = 1; G.give('key9'); G.commit(); } }, ['desk', 'loungeS']);
  lantern(dk, -1.45, 1.09, 0);
  const kb = group(S, 1.35, 1.35, .02); box(kb, 1.3, .92, .05, wood('#5f3b24'), 0, 0, .02, .015); for (let i = 0; i < 8; i++) { const x = -.45 + (i % 4) * .3, y = .68 - (i >> 2) * .4; pic(kb, .14, .1, A.label(String(i + 1), { w: 128, h: 92, px: 78, bg: '#c79a4b', fg: '#2c1b0f' }), x, y, .047); rod(kb, [x, y - .1, .045], [x, y - .1, .085], .007, brass()); }
  R.hot(kb, 'keyboard', () => G.say('Eight rooms, eight empty hooks.'), 'desk'); R.go(kb, 'desk');
  const cal = pic(S, .62, .855, A.calendar(), -1.5, 1.82, .02); R.go(cal, 'calendar', ['loungeS', 'desk']); close('calendar', 'S', [-1.5, 1.82, 1.02], [-1.5, 1.82, 0], 'loungeS', 54);
  // cuckoo clock
  const cc = group(S, 0, 1.72, .02), cw = wood('#6b3f22'); box(cc, .56, .62, .24, cw, 0, 0, .12, .015); for (const s of [-1, 1]) { const q = box(cc, .56, .05, .36, wood('#4e2c18'), 0, 0, 0, .012); q.position.set(s * .2, .76, .16); q.rotation.z = -s * .72; }
  shape(cc, [[-.28, 0], [.28, 0], [0, .25]], .22, cw, 0, .61, .01); const fc = cyl(cc, .2, .2, .02, wood('#8a5a2e')); fc.rotation.x = Math.PI / 2; fc.position.set(0, .3, .245); const dial = new THREE.Mesh(new THREE.CircleGeometry(.175, 40), new THREE.MeshStandardMaterial({ map: A.clockFace(), roughness: .8 })); dial.position.set(0, .3, .258); cc.add(dial);
  const hh = group(cc, 0, .3, .266), mh = group(cc, 0, .3, .272); box(hh, .018, .1, .005, mat('#2c1b10'), 0, -.012, 0); box(mh, .012, .15, .005, mat('#2c1b10'), 0, -.015, 0); cyl(cc, .012, .012, .02, brass()).rotation.x = Math.PI / 2; cc.children.at(-1).position.set(0, .3, .275);
  const cd = box(cc, .13, .13, .02, wood('#a93a2c'), 0, .63, .235, .006), bird = group(cc, 0, .69, .25); ball(bird, .035, mat('#d9a441'), 0, 0, .06, 1, 1, 1.2); ball(bird, .024, mat('#d9a441'), 0, .035, .09); const bk2 = cyl(bird, .001, .009, .03, mat('#b6402f')); bk2.rotation.x = Math.PI / 2; bk2.position.set(0, .035, .125); box(bird, .03, .012, .12, cw, 0, -.04, .03);
  pic(cc, .17, .1, tex(256, 150, c => { c.fillStyle = '#6b3f22'; c.fillRect(0, 0, 256, 150); A.chairIcon(c, 128, 86, 118, '#e8c98a'); }), 0, .055, .2445);
  const wts = [-.12, .12].map(s => { rod(cc, [s, 0, .12], [s, -.34, .12], .004, brass()); const q = cyl(cc, .026, .018, .13, metal('#5b4634', .5), s, -.46, .12); return q; });
  const kn = [-1, 1].map(s => { const g = group(cc, s * .4, .3, .2); const q = cyl(g, .07, .07, .035, brass(), 0, 0, 0, 14); q.rotation.x = Math.PI / 2; q.position.y = 0; const h = s < 0 ? .055 : .062; box(g, s < 0 ? .016 : .011, h, .006, mat('#2c1b10'), 0, -h / 2, .02); rod(g, [-s * .12, 0, -.02], [0, 0, -.02], .01, brass()); return g; });
  R.go(cc, 'clock', ['loungeS', 'desk']); close('clock', 'S', [0, 2.0, 1.5], [0, 2.0, 0], 'loungeS', 48);
  const turn = (i, n) => () => { const f = G.s.f; if (f.clock) return; G.s.clock[i] = (G.s.clock[i] % 60 + n) % (i ? 60 : 12); G.sfx('dial'); if (G.s.clock[0] % 12 === D.CLOCK.h && G.s.clock[1] === D.CLOCK.m) { G.flag('clock', 'cuckoo'); G.say('Last chair.'); } G.commit(); };
  R.hot(kn[0], 'hour', turn(0, 1), 'clock'); R.hot(kn[1], 'minute', turn(1, 5), 'clock');
  const lk = group(cc, 0, -.02, .31), lkm = keyModel(lk, brass(), { color: '#1f4a50' }); lkm.scale.setScalar(.8); lk.position.set(0, .56, .37); hit(lk, .16, .2, .1, .02, .04, 0);
  R.hot(lk, 'liftkey', () => { if (!G.s.f.liftkey) { G.s.f.liftkey = 1; G.give('liftkey'); G.commit(); } }, ['clock', 'loungeS']);
  const shl = group(S, 3.0, 0, .2); for (let i = 0; i < 5; i++) { box(shl, 1.3, .04, .32, wood(WALNUT), 0, .1 + i * .5, 0); if (i < 4) { const q = pic(shl, 1.2, .36, A.books(i, i + 3), 0, .32 + i * .5, .1); } } for (const s of [-1, 1]) box(shl, .05, 2.25, .34, wood(WALNUT), s * .65, 0, 0); box(shl, 1.3, 2.2, .02, wood(WALNUT), 0, 0, -.15); lantern(shl, .3, 2.25, .02, false);
  const dbowl = 0;

  // ---- West: ski shop door, bar cabinet, ice bucket
  const sd = door(W, -2.05, { w: 1.1, side: -1, color: '#a93a2c', sign: A.label('SKI SHOP', { w: 512, h: 128, px: 96, bg: '#4a2f1c' }), behind: tex(64, 128, (c, w, h) => { c.fillStyle = '#93aaa4'; c.fillRect(0, 0, w, h); c.fillStyle = '#8c6f50'; c.fillRect(0, 92, w, 36); }) });
  R.go(sd, 'shopdoor'); close('shopdoor', 'W', [-2.05, 1.5, 2.3], [-2.05, 1.3, 0], 'loungeW', 48);
  R.hot(sd, 'shopdoor', () => { if (G.s.f.shopdoor) return G.go('shopE'); if (G.use('shopkey')) { G.flag('shopdoor', 'key'); G.commit(); G.go('shopE'); } else { G.sfx('no'); G.say(G.sel === 'key9' ? 'It does not even go in.' : 'Locked.'); } }, 'shopdoor');
  const open2 = () => G.go('shopE'); R.hot(sd, 'shopopen', open2, []);
  const cb = group(W, .95, 0, .36), CW = wood('#7a4a2a', .5); box(cb, 2.5, .08, .6, CW, 0, .02, 0); box(cb, 2.5, .9, .03, CW, 0, .1, -.28); for (const s of [-1.23, -.62, .62, 1.23]) box(cb, .05, .92, .56, CW, s, .06, 0); box(cb, 2.64, .07, .7, wood('#b27a48', .35), 0, .98, .02, .02); box(cb, 1.2, .03, .52, CW, 0, .5, -.02);
  for (const s of [-.93, .93]) { box(cb, .56, .86, .04, CW, s, .09, .28, .012); box(cb, .4, .68, .02, wood('#94603a'), s, .18, .305, .01); ball(cb, .022, brass(), s * .78, .55, .33); }
  const lid = group(cb, 0, 0, .28); const drL = group(lid, -.6, 0, 0), drR = group(lid, .6, 0, 0); box(drL, .59, .86, .04, CW, .3, .09, 0, .012); box(drR, .59, .86, .04, CW, -.3, .09, 0, .012);
  const plate = group(drR, -.6, .5, .03), dial4 = []; const pl4 = group(drL, .6, .5, .03);
  const pback = box(cb, 1.0, .46, .03, metal('#6e5633', .45), 0, .31, .315, .02); const sym = D.SHAPES.map(s => A.symbol(s));
  const dg = D.CABINET.map((a, i) => { const x = -.36 + i * .24, g = group(cb, x, .43, .335); const k = cyl(g, .1, .1, .03, brass(), 0, 0, 0, 32); k.rotation.x = Math.PI / 2; k.position.set(0, 0, .01); const q = new THREE.Mesh(new THREE.CircleGeometry(.085, 32), new THREE.MeshStandardMaterial({ map: sym[0], roughness: .8 })); q.position.z = .027; g.add(q); const bg = new THREE.Mesh(new THREE.CircleGeometry(.075, 32), new THREE.MeshStandardMaterial({ map: A.badge(a), roughness: .8 })); bg.position.set(0, .215, .003); g.add(bg); dial4.push(q);
    R.hot(g, 'cab' + i, () => { if (G.s.f.cabinet) return; G.s.cab[i] = (G.s.cab[i] + 1) % 4; G.sfx('dial'); if (D.CABINET.every((x, k) => D.SHAPES[G.s.cab[k]] === D.TRAILS[x])) G.flag('cabinet'); G.commit(); }, 'cabinet'); return g; });
  const lockSet = [pback, ...dg]; R.go(cb, 'cabinet'); close('cabinet', 'W', [.95, 1.15, 2.05], [.95, .62, .36], 'loungeW', 44);
  const inn = group(cb, 0, .53, 0); [[-.42, '#3f6b4a'], [-.28, '#8a4a22'], [.3, '#24565d'], [.44, '#c79a4b']].forEach(([x, c]) => { cyl(inn, .045, .045, .2, mat(c, { roughness: .2 }), x, 0, -.08); cyl(inn, .016, .035, .1, mat(c, { roughness: .2 }), x, .2, -.08); });
  const mb = group(inn, 0, 0, .1); box(mb, .15, .04, .1, mat('#a93a2c'), 0, 0, 0, .004); const mt = pic(mb, .1, .07, A.badge('owl', '#f3ead2', '#a93a2c'), 0, .0415, 0); mt.rotation.x = -Math.PI / 2; mb.rotation.y = .3; hit(mb, .26, .16, .2, 0, .06, 0);
  R.hot(mb, 'matches', () => { if (!G.s.f.gotmatch) { G.s.f.gotmatch = 1; G.give('matches'); G.commit(); } }, ['cabinet', 'loungeW']);
  const bu = group(cb, .85, 1.05, .02); cyl(bu, .17, .13, .24, steel(), 0, 0, 0, 32); torus(bu, .17, .012, steel(), 0, .24, 0).rotation.x = Math.PI / 2; const ic = mat('#d4ebf3', { roughness: .15 }); for (let i = 0; i < 9; i++) { const q = box(bu, .075, .07, .07, ic, Math.cos(i * 2.4) * .09, .18 + (i % 3) * .015, Math.sin(i * 2.4) * .09, .015); q.rotation.set(i, i * 2, 0); } const ib = group(bu, 0, .2, 0), ibm = iceModel(ib); ib.rotation.set(.2, .5, .25); hit(ib, .28, .25, .28, 0, .08, 0);  hit(bu, .5, .5, .4, 0, .2, 0);
  R.go(bu, 'bucket', ['loungeW', 'cabinet']); close('bucket', 'W', [1.7, 1.95, 1.35], [1.8, 1.25, .38], 'loungeW', 40);
  R.hot(ib, 'ice', () => { if (!G.s.f.gotice) { G.s.f.gotice = 1; G.give('ice'); G.commit(); G.say('Solid ice, with a brass key frozen inside.'); } }, 'bucket');
  for (let i = 0; i < 4; i++) { const q = cyl(cb, .035, .028, .09, glass('#dbe8ea', .4), -.95 + i * .11, 1.05, .06 + (i % 2) * .1); } lantern(cb, -.35, 1.05, -.05);
  const sh2 = group(W, .95, 1.75, .02); box(sh2, 2.3, .05, .24, wood(WALNUT), 0, 0, .12, .01); ['owl', 'hare', 'wolf', 'bear'].forEach((a, i) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(.19, .19, .03, 36), [wood('#8a5a2e'), new THREE.MeshStandardMaterial({ map: A.badge(a, '#5a3a22', '#d9b27a'), roughness: .8 }), wood('#8a5a2e')]); q.rotation.set(Math.PI / 2, Math.PI / 2, 0); q.position.set(-.8 + i * .53, .25, .09); q.castShadow = true; sh2.add(q); });
  chairArm(sc, -3.15, -2.75, .95, '#24565d');

  // ---- Party dressing for the ending
  const party = group(sc); const bulbs = ['#ffb347', '#ff6a5a', '#7ad0c0', '#ffe08a']; for (let k = 0; k < 2; k++) for (let i = 0; i <= 26; i++) { const t = i / 26, x = -3.8 + 7.6 * t, z = -3.2 + k * 1.6, y = 2.95 - Math.sin(t * Math.PI * 3) ** 2 * .3; ball(party, .035, glow(bulbs[i % 4], 3), x, y, z); }
  const dogG = group(party, -1.25, 0, -1.75, .5), df = fabric('#8a5a35'), dw = fabric('#f0e4cc'); ball(dogG, .24, df, 0, .2, 0, 1.5, .75, .95); ball(dogG, .15, df, .38, .32, .12); ball(dogG, .085, dw, .46, .27, .23); ball(dogG, .024, mat('#1c1512'), .485, .3, .305); for (const s of [-1, 1]) { const q = ball(dogG, .06, fabric('#5f3b22'), .38 + s * .13, .33, .1, .6, 1.4, .8); ball(dogG, .014, mat('#120d0b', { roughness: .2 }), .41 + s * .055, .35, .255); } torus(dogG, .125, .02, fabric(RED), .3, .25, .08).rotation.y = 1.2; const tail = rod(dogG, [-.33, .22, 0], [-.55, .34, .12], .035, df, .02);
  const people = [['#24565d', -2.35, -2.0, .75, 0], ['#a93a2c', 1.75, -1.75, -.5, 1], ['#c79a4b', 2.75, -1.2, -.75, 2], ['#4b3a5a', -3.1, -1.2, .8, 3], ['#3f6b4a', 1.05, -2.2, -.15, 4]]; for (const [c, x, z, ry, n] of people) {
    const g = group(party, x, 0, z, ry), sk = mat(['#e8bd98', '#8d5a3c', '#c98f68', '#f0cdb0', '#6d4630'][n]), ink = mat('#1c1512', { roughness: .3 }), cf = fabric(c), hat = fabric(['#e0cda4', '#e7ad2c', '#a93a2c', '#7ab0a8', '#e9e4da'][n]); g.scale.setScalar([.98, 1.04, .92, 1.0, .96][n]);
    for (const s of [-1, 1]) { cyl(g, .085, .075, .5, fabric('#2d3038'), s * .1, .06, 0); box(g, .13, .1, .24, mat('#3a2a20'), s * .1, 0, .04, .04); }
    cyl(g, .2, .27, .66, cf, 0, .5, 0); ball(g, .2, cf, 0, 1.15, 0, 1.12, .62, .9); torus(g, .13, .05, hat, 0, 1.27, 0).rotation.x = Math.PI / 2;
    ball(g, .17, sk, 0, 1.46, 0, 1, .98, .95); ball(g, .178, hat, 0, 1.53, -.02, 1.02, .82, 1.02); torus(g, .163, .03, hat, 0, 1.53, -.005).rotation.x = 1.45; ball(g, .05, mat('#f3ead2'), 0, 1.71, -.02);
    for (const s of [-1, 1]) ball(g, .017, ink, s * .06, 1.455, .152); ball(g, .02, sk, 0, 1.425, .168); const sm = torus(g, .045, .007, ink, 0, 1.4, .153, Math.PI); sm.rotation.z = Math.PI;
    rod(g, [-.21, 1.13, 0], [-.3, .74, .06], .06, cf, .05); ball(g, .055, sk, -.3, .7, .07); rod(g, [.21, 1.13, 0], [.27, .9, .16], .06, cf, .055); rod(g, [.27, .9, .16], [.15, 1.0, .3], .055, cf, .048); ball(g, .052, sk, .14, 1.01, .32); cyl(g, .045, .04, .1, mat('#f3ead2'), .12, 1.02, .36); }
  R.view('party', 'N', [.2, 1.5, 5.6], [0, 1.2, 0], 46, { sound: 'end', snow: 0 });

  R.on(s => {
    const f = s.f, lit = !!f.fire || !!f.ended;
    fr.visible = !lit; fr2.visible = lit; fr2.material.color.set(f.ridden || f.ended ? '#5f7896' : '#f2f2f2'); night.visible = !!f.ridden; lg.visible = !!f.logged || lit; l2.visible = lit; flame.visible = lit; fireL.intensity = lit ? 10 : 0; fireP.intensity = lit ? 5 : 0;
    wet.visible = !!f.melted && !f.shopkey; m1.visible = s.goggles; ys.visible = !f.gotski; k9.visible = !f.key9; ib.visible = !f.gotice;
    R.lamps[0].l.intensity = f.ended ? 15 : f.ridden ? 9 : 13; R.lamps[2].l.intensity = f.ridden ? .6 : 5;
    dial4.forEach((q, i) => { q.material.map = sym[s.cab[i]]; q.material.needsUpdate = true; }); const o = !!f.cabinet; lockSet.forEach(x => { x.visible = !o; }); drL.rotation.y = o ? -1.9 : 0; drR.rotation.y = o ? 1.9 : 0; mb.visible = !f.gotmatch;
    sd.leaf.rotation.y = f.shopdoor ? -1.15 : 0; sd.open(f.shopdoor);
    hh.rotation.z = -(s.clock[0] % 12 + s.clock[1] / 60) * Math.PI / 6; mh.rotation.z = -s.clock[1] * Math.PI / 30; cd.visible = !f.clock; bird.visible = !!f.clock; lk.visible = !!f.clock && !f.liftkey;
    gp.material.map = bkT[f.ended ? 1 : 0]; party.visible = !!f.ended;
  });
  return R;
};
