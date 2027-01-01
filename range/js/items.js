import { THREE, group, box, cyl, ball, rod, torus, shape, pic, mat, wood, metal, brass, iron, steel, glass, glow, fabric } from '../../js/kit.js';
import { keyModel } from '../../js/items.js';
import * as A from './art.js';
import { dollModel } from './dolls.js';

export const torchModel = p => { const g = group(p), a = metal('#8d9296', .3); const b = cyl(g, .03, .03, .2, a); b.rotation.z = Math.PI / 2; b.position.set(0, .04, 0); const h = cyl(g, .046, .032, .06, metal('#a5332a', .35)); h.rotation.z = Math.PI / 2; h.position.set(.13, .04, 0); const l = cyl(g, .041, .041, .008, glass('#fff3cf', .7)); l.rotation.z = Math.PI / 2; l.position.set(-.0 + .163, .04, 0); box(g, .03, .012, .016, mat('#1d1a18'), .03, .068, 0, .004); return g; };
export const cellsModel = p => { const g = group(p); for (const s of [-1, 1]) { const q = group(g, s * .036, 0, s * .01); cyl(q, .03, .03, .1, mat('#8f2f22', { roughness: .4 })); cyl(q, .0305, .0305, .03, mat('#d8c48a', { roughness: .4 }), 0, .05, 0); cyl(q, .01, .01, .012, brass(), 0, .1, 0); } return g; };
export const canModel = p => { const g = group(p), r = mat('#9c3323', { roughness: .45 }); box(g, .26, .3, .15, r, 0, 0, 0, .02); cyl(g, .022, .022, .05, metal('#c9a24a', .4), -.08, .3, 0); rod(g, [.0, .31, 0], [.0, .36, 0], .01, r); rod(g, [.11, .31, 0], [.11, .36, 0], .01, r); rod(g, [-.01, .36, 0], [.12, .36, 0], .012, r); pic(g, .2, .1, A.label('1 GALLON', { w: 420, h: 210, px: 84, bg: '#e9d9a8', fg: '#7d2618' }), 0, .15, .077); return g; };
export const batteryModel = p => { const g = group(p), k = mat('#1c1b1a', { roughness: .55 }); box(g, .3, .19, .18, k, 0, 0, 0, .012); for (const i of [-.07, 0, .07]) cyl(g, .018, .018, .012, mat('#6c665a'), i, .19, .02); cyl(g, .014, .016, .03, metal('#a89f90', .4), -.12, .19, -.05); cyl(g, .014, .016, .03, metal('#a89f90', .4), .12, .19, -.05); torus(g, .02, .006, mat('#b03522'), .12, .197, -.05).rotation.x = Math.PI / 2; return g; };
export const wrenchModel = p => { const g = group(p), m = steel(); box(g, .03, .26, .012, m, 0, .04, 0, .005); const a = torus(g, .034, .012, m, 0, .33, 0, Math.PI * 1.45); a.rotation.z = -Math.PI * .24 + Math.PI; torus(g, .026, .011, m, 0, .03, 0); return g; };
export const eyeModel = p => { const g = group(p); ball(g, .06, mat('#efe9dc', { roughness: .08 }), 0, .06, 0); const t = group(g, 0, .06, 0); t.rotation.set(-.3, .45, 0); const i = cyl(t, .026, .026, .006, mat('#5f86a0', { roughness: .1 })); i.rotation.x = Math.PI / 2; i.position.set(0, 0, .0545); const q = cyl(t, .011, .011, .004, mat('#0c0c0c', { roughness: .05 })); q.rotation.x = Math.PI / 2; q.position.set(0, 0, .0585); return g; };
const tag = (t, c = '#d9c79c') => ({ color: c, tex: A.label(t, { w: 128, h: 128, px: 40, bg: c }) });
const key = (m, t) => () => keyModel(null, m, t && tag(t));

export const ITEMS = {
  bedkey: { name: 'Brass key', build: key(brass()), snap: { yaw: .3, pitch: .1 } },
  cellarkey: { name: 'Iron key', build: key(iron()), snap: { yaw: .3, pitch: .1 } },
  stormkey: { name: 'Long steel key', build: key(steel()), snap: { yaw: -.4, pitch: .2 } },
  carkey: { name: 'Small key on a ribbon', build: () => { const g = keyModel(null, metal('#d8d3c6', .2)); rod(g, [0, .14, 0], [-.05, .24, 0], .006, fabric('#a93a2c')); rod(g, [0, .14, 0], [.05, .23, .01], .006, fabric('#a93a2c')); return g; }, snap: { yaw: .3, pitch: .1 } },
  gatekey: { name: 'Sticky key', build: key(metal('#a8662f', .35)), snap: { yaw: .2, pitch: .3 } },
  deadtorch: { name: 'Flashlight', desc: 'It rattles. Nothing inside.', build: () => torchModel(null), snap: { yaw: .5, pitch: .5 } },
  cells: { name: 'Two dry cells', build: () => cellsModel(null), snap: { yaw: .5, pitch: .4 } },
  torch: { name: 'Flashlight', toggle: 'torch', build: () => torchModel(null), snap: { yaw: .5, pitch: .5 } },
  doll: { name: 'A doll in a yellow dress', desc: 'The hem is scorched.', build: () => dollModel(null, 'june'), snap: { yaw: .2, pitch: .1 } },
  wrench: { name: 'Wrench', build: () => wrenchModel(null), snap: { yaw: .3, pitch: .1 } },
  can: { name: 'Can of gasoline', build: () => canModel(null), snap: { yaw: .4, pitch: .25 } },
  battery: { name: 'Battery', build: () => batteryModel(null), snap: { yaw: .5, pitch: .5 } },
  roadmap: { name: 'Township map', build: () => { const g = group(null), m = mat('#d9ceb0', { roughness: .9 }); for (let i = 0; i < 3; i++) { const q = box(g, .1, .2, .006, m, (i - 1) * .098, 0, 0, .001); q.rotation.y = i % 2 ? .5 : -.5; } pic(g, .09, .18, A.township(), 0, .1, .006).rotation.y = .5; return g; }, page: () => A.township().image, snap: { yaw: .2, pitch: .1 } },
  eye: { name: 'Glass eye', desc: 'Blue. It was in with the buttons.', build: () => eyeModel(null), snap: { yaw: 0, pitch: .1 } },
};
