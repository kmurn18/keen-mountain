import { THREE, group, box, cyl, ball, rod, torus, shape, pic, mat, wood, metal, brass, iron, steel, glass, glow, fabric, tex, rng } from './kit.js';
import * as A from './art.js';
import { SKIS } from './data.js';

export function logModel(p) { const g = group(p); const l = cyl(g, .07, .075, .5, wood('#7a5537', .9)); l.rotation.z = Math.PI / 2; l.position.y = .07; for (const s of [-1, 1]) { const e = cyl(g, .062, .062, .006, mat('#d9b483')); e.rotation.z = Math.PI / 2; e.position.set(s * .251, .07, 0); } rod(g, [.05, .1, .03], [.1, .19, .07], .02, wood('#7a5537', .9), .015); return g; }
export function matchModel(p) { const g = group(p); box(g, .14, .035, .09, mat('#a93a2c'), 0, 0, 0, .004); pic(g, .09, .06, A.badge('owl', '#f3ead2', '#a93a2c'), 0, .0365, 0).rotation.x = -Math.PI / 2; box(g, .05, .028, .082, mat('#e6d8b8'), .075, .003, 0); for (let i = 0; i < 4; i++) { rod(g, [.05, .032, -.03 + i * .02], [.13, .034, -.032 + i * .021], .003, mat('#ecd9ad')); ball(g, .006, mat('#a93a2c'), .13, .034, -.032 + i * .021); } return g; }
export function keyModel(p, m = brass(), tag) { const g = group(p); torus(g, .035, .009, m, 0, .11, 0); rod(g, [0, .08, 0], [0, -.05, 0], .008, m); box(g, .03, .012, .008, m, .018, -.05, 0); box(g, .024, .012, .008, m, .015, -.025, 0); if (tag) { const t = group(g, .055, .055, .012); t.rotation.z = -.35; box(t, .075, .11, .008, mat(tag.color), 0, -.06, 0, .004); if (tag.tex) pic(t, .06, .06, tag.tex, 0, -.02, .006); } return g; }
export function iceModel(p) { const g = group(p); const b = box(g, .2, .16, .16, new THREE.MeshStandardMaterial({ color: '#cfe9f3', transparent: true, opacity: .5, roughness: .1, metalness: 0, depthWrite: false }), 0, 0, 0, .03); b.castShadow = false; const k = keyModel(g); k.position.set(.02, .08, 0); k.rotation.z = 1.2; k.scale.setScalar(.95); return g; }
const skiTex = {};
export function skiModel(p, s, L = 1.6) {
  const g = group(p), w = .11; skiTex[s.id] ??= A && tex(64, 1024, (c, W, H) => A.skiPattern(c, s, 0, 0, W, H));
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w * .46, L * .88); sh.quadraticCurveTo(w * .42, L * .97, 0, L); sh.quadraticCurveTo(-w * .42, L * .97, -w * .46, L * .88); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: .018, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 1, curveSegments: 10 });
  const ps = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < ps.count; i++) uv.setXY(i, ps.getX(i) / w + .5, ps.getY(i) / 1.76);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: skiTex[s.id], roughness: .35 })); m.castShadow = m.receiveShadow = true; g.add(m);
  box(g, .075, .05, .05, iron(), 0, L * .42, .045, .01); box(g, .06, .03, .07, steel(), 0, L * .36, .05, .008); return g;
}
export function shovelModel(p) { const g = group(p); rod(g, [0, .3, 0], [0, 1.15, 0], .016, wood('#b98a56')); box(g, .16, .03, .035, wood('#7a4a2a'), 0, 1.13, 0, .012); shape(g, [[-.13, .02], [-.1, -.02], [.1, -.02], [.13, .02], [.13, .32], [-.13, .32]], .012, metal('#c23b2e', .4), 0, 0, -.006, .006); rod(g, [0, .1, .012], [0, .36, .008], .014, steel()); return g; }
export function goggleModel(p) {
  const g = group(p); const s = new THREE.Shape(); s.absellipse(-.05, 0, .062, .05, Math.PI / 2, Math.PI * 1.5); s.lineTo(-.02, -.05); s.quadraticCurveTo(0, -.03, .02, -.05); s.absellipse(.05, 0, .062, .05, -Math.PI / 2, Math.PI / 2); s.closePath();
  const f = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .03, bevelSize: .008, bevelThickness: .008, bevelSegments: 3 }), mat('#33251d', { roughness: .6 })); g.add(f);
  const l = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .004, bevelSize: .001, bevelThickness: .006, bevelSegments: 3 }), mat('#f09a2a', { roughness: .08, metalness: .35 })); l.scale.set(.86, .82, 1); l.position.z = .036; g.add(l);
  const b = torus(g, .115, .013, fabric('#a93a2c'), 0, 0, -.02, Math.PI); b.rotation.x = -Math.PI / 2; b.scale.set(1, 1.1, 2); f.castShadow = true; return g;
}
export function fuseModel(p) { const g = group(p); const b = cyl(g, .035, .035, .13, glass('#cfe6ea', .4), 0, .02, 0); b.castShadow = false; cyl(g, .04, .04, .04, brass(), 0, 0, 0); cyl(g, .04, .04, .04, brass(), 0, .13, 0); rod(g, [0, .03, 0], [0, .14, 0], .004, glow('#ffb35a', 1.2)); return g; }
export function collarModel(p) { const g = group(p); const c = torus(g, .1, .012, fabric('#a93a2c'), 0, .03, 0); c.rotation.x = Math.PI / 2; c.scale.set(1, 1, 2.2); const t = cyl(g, .038, .038, .006, brass(), 0, 0, .125); t.rotation.x = 1.2; return g; }
export function chartModel(p) { const g = group(p); const r = cyl(g, .03, .03, .34, mat('#1b2c4a')); r.rotation.z = 1.2; r.position.y = .1; for (const s of [-1, 1]) { const q = cyl(g, .034, .034, .02, brass()); q.rotation.z = 1.2; q.position.set(-s * .16 * Math.sin(1.2), .1 + s * .16 * Math.cos(1.2), 0); } return g; }
export function hammerModel(p) { const g = group(p); rod(g, [0, 0, 0], [0, .34, 0], .014, wood('#8a5a35')); const h = cyl(g, .04, .04, .13, brass(), 0, .3, 0); h.rotation.z = Math.PI / 2; for (const s of [-1, 1]) { const c = cyl(g, .045, .045, .02, brass()); c.rotation.z = Math.PI / 2; c.position.set(s * .07, .365, 0); } return g; }

export const ITEMS = {
  log: { name: 'Split log', desc: 'Dry pine. It smells of the summer.', build: logModel },
  matches: { name: 'Matches', desc: 'Four left.', build: matchModel },
  ice: { name: 'Block of ice', desc: 'There is a brass key frozen in the middle.', build: iceModel },
  shopkey: { name: 'Brass key', desc: 'Still wet. A little ski is stamped on the bow.', build: p => keyModel(p) },
  key9: { name: 'Room 9 key', desc: 'A heavy tag, worn smooth: Room 9.', build: p => keyModel(p, steel(), { color: '#7b2f27', tex: A.digit(9, '#f3ead2', '#7b2f27') }) },
  yellowski: { name: 'Yellow ski', desc: 'One ski, no partner. The dots are hand painted.', build: p => skiModel(p, SKIS.find(s => s.id === 'yellow'), 1.2), snap: { yaw: .3, pitch: .1 } },
  shovel: { name: 'Snow shovel', desc: 'Property of Keen Mountain.', build: shovelModel, snap: { yaw: .4, pitch: .15 } },
  goggles: { name: 'Amber goggles', desc: 'Everything looks like late afternoon through these.', build: goggleModel, wear: true },
  fuse: { name: 'Fuse', desc: 'Heavy glass, brass caps. The wire is whole.', build: fuseModel },
  liftkey: { name: 'Lift key', desc: 'The tag has a chairlift on it.', build: p => keyModel(p, brass(), { color: '#1f4a50', tex: tex(128, 128, c => { c.fillStyle = '#1f4a50'; c.fillRect(0, 0, 128, 128); A.chairIcon(c, 64, 74, 92, '#f3ead2'); }) }) },
  collar: { name: 'Dog collar', desc: 'Red leather. The tag says Biscuit, and nothing else.', build: collarModel },
  chart: { name: 'Star chart', desc: '', build: chartModel, page: A.starChart },
  hammer: { name: 'Bell hammer', desc: 'Brass, and much heavier than it looks.', build: hammerModel },
};
