import { group, box, cyl, ball, rod, torus, mat, fabric } from '../../js/kit.js';
// Peg dolls for the doll's house, about 20 cm tall before scaling.
const LOOK = { walt: ['#54606b', '#3a3129', 'hat'], edith: ['#8a5364', '#8b8378', 'bun'], ray: ['#a0522f', '#2a211a', 'hat'], june: ['#d6a93c', '#4a3121', 'plait'] };
export function dollModel(p, who) {
  const g = group(p), [c, h, k] = LOOK[who], sk = mat('#d9b48c', { roughness: .5 }), F = mat(c, { roughness: .8 }), H = mat(h, { roughness: .8 }); const skirt = k !== 'hat';
  cyl(g, skirt ? .022 : .03, skirt ? .05 : .034, .1, F, 0, .03, 0, 20); if (!skirt) cyl(g, .031, .031, .035, mat('#37424d'), 0, 0, 0, 20); else cyl(g, .018, .018, .03, sk, 0, 0, 0); cyl(g, .012, .012, .02, sk, 0, .125, 0); ball(g, .028, sk, 0, .16, 0); for (const s of [-1, 1]) { rod(g, [s * .026, .118, 0], [s * .045, .065, .012], .008, F); ball(g, .0035, mat('#14100d', { roughness: .2 }), s * .01, .163, .0265); }
  if (k === 'hat') { cyl(g, .046, .046, .005, H, 0, .176, 0); cyl(g, .022, .026, .026, H, 0, .18, 0); } else { ball(g, .0295, H, 0, .167, -.006); if (k === 'bun') ball(g, .014, H, 0, .195, -.012); else for (const s of [-1, 1]) rod(g, [s * .026, .158, -.004], [s * .034, .11, .004], .007, H); }
  if (who === 'edith') box(g, .034, .06, .006, mat('#e8e0cd'), 0, .04, .038, .002); return g;
}
