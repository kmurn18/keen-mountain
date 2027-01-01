// Small modelling kit: materials, textures, boxes, rooms and views.
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
export { THREE };

export function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export function canvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
export function tex(w, h, fn, repeat) {
  const t = new THREE.CanvasTexture(canvas(w, h, fn));
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const memo = {}; const once = (k, f) => memo[k] ??= f();

const grain = () => once('grain', () => tex(1024, 256, (c, w, h) => {
  const r = rng(7); c.fillStyle = '#e9e9e9'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    const y = r() * h, a = 2 + r() * 5, f = 1 + Math.floor(r() * 3), p = r() * 7;
    c.strokeStyle = `rgba(${r() < .7 ? '70,60,55' : '255,255,255'},${.05 + r() * .13})`; c.lineWidth = .6 + r() * 2;
    c.beginPath(); for (let x = 0; x <= w; x += 16) c.lineTo(x, y + Math.sin(x / w * Math.PI * 2 * f + p) * a); c.stroke();
  }
}, true));
const plankTex = (n, vary) => once('pl' + n + vary, () => tex(1024, 1024, (c, w, h) => {
  const r = rng(n * 13 + 3), ph = h / n;
  for (let i = 0; i < n; i++) {
    const v = 232 - r() * vary; c.fillStyle = `rgb(${v},${v - 3},${v - 6})`; c.fillRect(0, i * ph, w, ph);
    for (let k = 0; k < 44; k++) {
      const y = i * ph + r() * ph, a = r() * 3, p = r() * 7; c.strokeStyle = `rgba(60,45,35,${.04 + r() * .11})`; c.lineWidth = .6 + r() * 1.6;
      c.beginPath(); for (let x = 0; x <= w; x += 16) c.lineTo(x, Math.min((i + 1) * ph, Math.max(i * ph, y + Math.sin(x / w * 12.566 + p) * a))); c.stroke();
    }
    c.fillStyle = 'rgba(25,15,10,.75)'; c.fillRect(0, i * ph, w, 3.5); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(0, i * ph + 4, w, 2);
    const j = r() * w; c.fillStyle = 'rgba(25,15,10,.6)'; c.fillRect(j, i * ph, 3, ph);
  }
}, true));
const speck = (k, a) => once('sp' + k + a, () => tex(512, 512, (c, w, h) => {
  const r = rng(k); c.fillStyle = '#efefef'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { const s = 1 + r() * 12; c.fillStyle = `rgba(${r() < .55 ? '90,90,95' : '255,255,255'},${r() * a})`; c.beginPath(); c.ellipse(r() * w, r() * h, s, s * (.4 + r() * .6), r() * 3, 0, 7); c.fill(); }
}, true));

export const mat = (color, o = {}) => once('m' + color + JSON.stringify(o), () => new THREE.MeshStandardMaterial({ color, roughness: .75, ...o }));
export const wood = (color, rough = .62) => once('w' + color + rough, () => { const m = new THREE.MeshStandardMaterial({ color, map: grain(), roughness: rough }); m.userData.uv = [1.1, .28]; return m; });
export const planks = (color, n = 8, vary = 40, size = 1.6, rough = .7) => once('p' + color + n + vary + size, () => { const m = new THREE.MeshStandardMaterial({ color, map: plankTex(n, vary), roughness: rough }); m.userData.uv = [size * 1.5, size]; return m; });
export const stone = (color, k = 5) => once('s' + color + k, () => { const m = new THREE.MeshStandardMaterial({ color, map: speck(k, .16), roughness: .92 }); m.userData.uv = [.7, .7]; return m; });
export const plaster = color => once('pt' + color, () => { const m = new THREE.MeshStandardMaterial({ color, map: speck(11, .018), roughness: .95 }); m.userData.uv = [1.5, 1.5]; return m; });
export const fabric = color => once('f' + color, () => { const m = new THREE.MeshStandardMaterial({ color, map: speck(21, .12), roughness: 1 }); m.userData.uv = [.3, .3]; return m; });
export const metal = (color, rough = .35) => mat(color, { metalness: .85, roughness: rough });
export const BRASS = '#c79a4b', IRON = '#3a3c40', STEEL = '#aeb4b8';
export const brass = () => metal(BRASS, .3), iron = () => metal(IRON, .5), steel = () => metal(STEEL, .32);
export const glow = (color, k = 1.6) => once('g' + color + k, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) }));
export const glass = (color = '#bcd6df', op = .22) => once('gl' + color + op, () => new THREE.MeshStandardMaterial({ color, transparent: true, opacity: op, roughness: .08, metalness: .1, depthWrite: false }));

// World-scale box mapping; the grain follows the longest side.
function worldUV(g, m, w, h, d, seed) {
  const s = m.userData?.uv; if (!s) return;
  const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, long = m.userData.dir || (w >= h && w >= d ? 0 : h >= d ? 1 : 2), o = (seed * .37) % 1;
  for (let i = 0; i < p.count; i++) {
    const a = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))], v = [p.getX(i), p.getY(i), p.getZ(i)];
    const k = a.indexOf(Math.max(...a)), ax = [0, 1, 2].filter(q => q !== k), A = ax.includes(long) ? long : ax[0], B = ax.find(q => q !== A);
    u.setXY(i, v[A] / s[0] + o, v[B] / s[1] + o * 3.1);
  }
}
let seed = 1;
const add = (p, m, x, y, z) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };

// Box standing on y (its bottom).
export function box(p, w, h, d, m, x = 0, y = 0, z = 0, r = 0) {
  const g = r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d);
  worldUV(g, m, w, h, d, seed++);
  return add(p, new THREE.Mesh(g, m), x, y + h / 2, z);
}
export function cyl(p, r0, r1, h, m, x = 0, y = 0, z = 0, seg = 28) {
  const g = new THREE.CylinderGeometry(r0, r1, h, seg);
  return add(p, new THREE.Mesh(g, m), x, y + h / 2, z);
}
// Cylinder between two points.
export function rod(p, a, b, r, m, r2 = r, seg = 12) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
  const o = add(p, new THREE.Mesh(new THREE.CylinderGeometry(r2, r, L, seg), m), ...A.clone().lerp(B, .5).toArray());
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); return o;
}
export const ball = (p, r, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const o = add(p, new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), m), x, y, z); o.scale.set(sx, sy, sz); return o; };
export const torus = (p, R, r, m, x = 0, y = 0, z = 0, arc = Math.PI * 2) => add(p, new THREE.Mesh(new THREE.TorusGeometry(R, r, 12, 40, arc), m), x, y, z);
export function cone(p, r, h, m, x = 0, y = 0, z = 0, seg = 9) { const o = add(p, new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m), x, y + h / 2, z); return o; }
export function shape(p, pts, depth, m, x = 0, y = 0, z = 0, bevel = 0) {
  const s = new THREE.Shape(pts.map(q => new THREE.Vector2(...q)));
  return add(p, new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: !!bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 }), m), x, y, z);
}
export const group = (p, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p?.add(g); return g; };
// Flat picture facing +z, centred on x, y.
export function pic(p, w, h, t, x = 0, y = 0, z = .01, o = {}) {
  const m = o.lit ? new THREE.MeshBasicMaterial({ map: t, transparent: !!o.alpha }) : new THREE.MeshStandardMaterial({ map: t, roughness: o.rough ?? .9, transparent: !!o.alpha });
  if (o.lit && o.k) m.color.setScalar(o.k);
  if (o.alpha) m.depthWrite = false;
  const q = add(p, new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), x, y, z); q.castShadow = false; if (o.lit) q.receiveShadow = false; return q;
}
export function framed(p, w, h, t, x, y, z, m, o = {}) {
  const g = group(p, x, y, z), f = o.f || .05, d = o.d || .05;
  box(g, w + f * 2, f, d, m, 0, h / 2, d / 2, .008); box(g, w + f * 2, f, d, m, 0, -h / 2 - f, d / 2, .008);
  box(g, f, h, d, m, -w / 2 - f / 2, -h / 2, d / 2, .008); box(g, f, h, d, m, w / 2 + f / 2, -h / 2, d / 2, .008);
  g.pic = pic(g, w, h, t, 0, 0, .012, o); return g;
}
export function hit(p, w, h, d, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), once('hit', () => new THREE.MeshBasicMaterial({ visible: false })));
  m.userData.hit = true; m.position.set(x, y, z); p.add(m); return m;
}
export const ghost = o => { o.traverse(q => { q.userData.ghost = true; }); return o; };
export const noShadow = o => { o.traverse(q => { q.castShadow = false; }); return o; };

const WALLS = { N: 0, E: -Math.PI / 2, S: Math.PI, W: Math.PI / 2 };
export class Room {
  constructor(id, G, { w = 8, d = 7, h = 3.3, env = .35 } = {}) {
    Object.assign(this, { id, G, w, d, h, views: {}, hots: {}, fns: [], exposure: 1 });
    this.scene = new THREE.Scene(); this.scene.environment = G.engine.env; this.scene.environmentIntensity = env;
    this.lamps = []; this.walls = {};
    for (const k in WALLS) {
      const g = this.walls[k] = group(this.scene, 0, 0, 0, WALLS[k]), D = (k === 'N' || k === 'S' ? d : w) / 2;
      g.position.set(k === 'E' ? D : k === 'W' ? -D : 0, 0, k === 'S' ? D : k === 'N' ? -D : 0); g.updateMatrixWorld(true);
    }
  }
  shell({ floor, wall, ceil, walls = {}, wainscot, wainH = 1 }) {
    const { w, d, h, scene } = this;
    box(scene, w, .1, d, floor, 0, -.1, 0).castShadow = false;
    const c = box(scene, w, .1, d, ceil, 0, h, 0); c.castShadow = false;
    for (const k of 'NESW') {
      const L = k === 'N' || k === 'S' ? w : d, g = this.walls[k];
      const q = box(g, L, h, .1, walls[k] || wall, 0, 0, -.05); q.castShadow = false;
      if (wainscot) { box(g, L, wainH, .03, wainscot, 0, 0, .015).castShadow = false; box(g, L, .05, .06, wainscot, 0, wainH, .03, .01); }
      box(g, L, .12, .04, wainscot || wood('#6b4a30'), 0, 0, .035, .008).castShadow = false;
    }
  }
  // Large soft light: a wide shadowed spot that wanders over a rectangle while the image refines.
  area(o) { return this.lamp({ sx: this.w * .4, sz: this.d * .4, y: this.h - .15, angle: 1.32, color: '#fff2de', k: 9, ty: 0, map: 1024, ...o }); }
  lamp({ x = 0, y = 2, z = 0, tx = x, ty = 0, tz = z, sx = .06, sz = .06, sy = 0, color = '#ffd9a0', k = 5, angle = 1, decay = 1.1, map = 1024, dist = 0, shadow = true }) {
    const l = new THREE.SpotLight(color, k, dist, angle, 1, decay);
    l.position.set(x, y, z); l.target.position.set(tx, ty, tz); this.scene.add(l, l.target);
    if (shadow) { l.castShadow = true; l.shadow.mapSize.set(map, map); l.shadow.bias = -.0012; l.shadow.normalBias = .025; l.shadow.camera.near = .05; l.shadow.camera.far = 25; }
    this.lamps.push({ l, o: l.position.clone(), t: l.target.position.clone(), sx, sy, sz }); return l;
  }
  point(x, y, z, color, k, dist = 6) { const l = new THREE.PointLight(color, k, dist, 1.6); l.position.set(x, y, z); this.scene.add(l); return l; }
  sun({ dir, color, k, spread = .05, size = 14, map = 2048, at = [0, 0, 0] }) {
    const l = new THREE.DirectionalLight(color, k); this.scene.add(l, l.target); l.target.position.set(...at);
    l.castShadow = true; l.shadow.mapSize.set(map, map); Object.assign(l.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 90 }); l.shadow.bias = -.0008; l.shadow.normalBias = .04;
    this.lamps.push({ l, dir: new THREE.Vector3(...dir).normalize(), spread, at: new THREE.Vector3(...at) }); return l;
  }
  jitter(j) {
    let q = 0;
    for (const p of this.lamps) {
      const a = j[(2 + q) % 6] * 2 - 1, b = j[(3 + q) % 6] * 2 - 1; q += 2;
      if (p.dir) { const v = p.dir.clone().add(new THREE.Vector3(a, Math.abs(a * b) * .5, b).multiplyScalar(p.spread)).normalize(); if (v.y < .08) v.y = .08; p.l.position.copy(p.at).addScaledVector(v, 40); }
      else { p.l.position.set(p.o.x + a * p.sx, p.o.y + a * b * p.sy, p.o.z + b * p.sz); if (p.sx > .5) p.l.target.position.set(p.t.x + a * p.sx * .75, p.t.y, p.t.z + b * p.sz * .75); }
    }
  }
  // A view, given in the frame of a wall (x right, y up, z into the room) or in world space.
  view(id, wall, cam, at, fov = 50, o = {}) {
    const f = v => { const q = new THREE.Vector3(...v); return wall ? this.walls[wall].localToWorld(q) : q; };
    this.views[id] = this.G.views[id] = { id, room: this, cam: f(cam), at: f(at), fov, ...o };
  }
  // Make an object clickable. `in` limits it to some views.
  hot(o, id, act, where) {
    (o.userData.hots ??= []).push({ id, act, in: where === 'wide' ? where : where && [].concat(where) }); this.hots[id] = o; return o;
  }
  go(o, view, where) { return this.hot(o, 'to:' + view, () => this.G.go(view), where || 'wide'); }
  on(fn) { this.fns.push(fn); }
  refresh() { for (const f of this.fns) f(this.G.s); }
}

// ---- Draw-call baking. Sibling meshes that share a material and never change are drawn as one.
// The originals stay in the scene on layer 1, unseen, so clicks still land on the right object.
function join(list) {
  const pos = [], nor = [], uv = [], idx = []; let base = 0; const v = new THREE.Vector3(), N = new THREE.Matrix3();
  for (const m of list) {
    m.updateMatrix(); N.getNormalMatrix(m.matrix); const g = m.geometry, p = g.attributes.position, n = g.attributes.normal, t = g.attributes.uv, flip = m.matrix.determinant() < 0;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrix); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(N).normalize(); nor.push(v.x, v.y, v.z); uv.push(t ? t.getX(i) : 0, t ? t.getY(i) : 0); }
    const c = g.index ? g.index.count : p.count, at = i => base + (g.index ? g.index.getX(i) : i); for (let i = 0; i < c; i += 3) flip ? idx.push(at(i), at(i + 2), at(i + 1)) : idx.push(at(i), at(i + 1), at(i + 2)); base += p.count;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
// `states` are sample game states; anything that differs between them is left alone.
export function bake(room, states) {
  const G = room.G, keep = G.s, sig = new Map(), moving = new Set(), all = []; room.scene.traverse(o => all.push(o));
  const look = o => { o.updateMatrix(); return o.visible + o.matrix.elements.map(e => e.toFixed(4)).join() + (o.material?.uuid || '') + (o.material?.map?.uuid || ''); };
  for (const s of states) { G.s = s; room.refresh(); for (const o of all) { const k = look(o); if (sig.has(o) && sig.get(o) !== k) moving.add(o); sig.set(o, k); } }
  G.s = keep; room.refresh();
  for (const p of all) {
    const sets = new Map();
    for (const m of p.children) { if (!m.isMesh || m.children.length || moving.has(m) || !m.visible || m.userData.hots || m.userData.ghost || m.renderOrder || Array.isArray(m.material) || m.material.transparent || m.material.visible === false) continue; const k = m.material.uuid + m.castShadow + m.receiveShadow; sets.has(k) ? sets.get(k).push(m) : sets.set(k, [m]); }
    for (const L of sets.values()) { if (L.length < 2) continue; const q = new THREE.Mesh(join(L), L[0].material); q.castShadow = L[0].castShadow; q.receiveShadow = L[0].receiveShadow; q.raycast = () => {}; q.userData.ghost = true; p.add(q); for (const m of L) m.layers.set(1); }
  }
}
