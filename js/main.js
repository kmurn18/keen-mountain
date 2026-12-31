import { Engine } from './engine.js';
import { audio } from './audio.js';
import { ITEMS } from './items.js';
import { openSteps } from './hints.js';
import { MELODY } from './data.js';
import { bake } from './kit.js';
import lounge from './rooms/lounge.js';
import shop from './rooms/shop.js';
import plaza from './rooms/plaza.js';
import booth from './rooms/booth.js';
import summit from './rooms/summit.js';
import hut from './rooms/hut.js';

const $ = id => document.getElementById(id), KEY = 'keen-mountain-1';
const blank = () => ({ view: 'loungeN', inv: [], f: {}, goggles: false, time: 0, hints: 0, n: {},
  cab: [0, 0, 0, 0], lock: [1, 1, 1, 1], wax: [], clock: [9, 15], pegs: [0, 0, 0, 0, 0, 0, 0], tiles: null, discs: [0, 0, 0, 0], sw: Array(15).fill(0), box: [1, 1, 1, 1], song: [], radio: 0 });
const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.f ? { ...blank(), ...s } : null; } catch { return null; } };

const G = window.__km = {
  s: load() || blank(), views: {}, rooms: {}, sel: null, playing: false,
  save() { if (this.playing) try { localStorage.setItem(KEY, JSON.stringify(this.s)); } catch { /* private mode */ } },
  // Call after any change to the state.
  commit() { this.room.refresh(); this.engine.goggles = this.s.goggles && this.playing; this.engine.dirty(); this.save(); },
  sfx(n, a) { audio.play(n, a); },
  go(id, quiet) {
    const v = this.views[id]; if (!v) throw new Error('No view ' + id);
    this.s.view = id; this.view = v; this.room = v.room; v.enter?.(this.s); this.room.refresh();
    this.engine.goggles = this.s.goggles && this.playing && !v.scope; this.engine.show(v.room, v);
    if (!quiet) this.sfx(v.room.outdoor ? 'snowstep' : v.close ? 'click' : 'step');
    audio.ambient(v.sound || (v.room.id === 'lounge' && this.s.f.fire ? 'fire' : v.room.outdoor ? 'outside' : 'inside'));
    nav(); hush(); snow.set(v.snow ?? (v.room.outdoor ? 1 : 0)); this.save();
  },
  say(t) { const p = $('say'); p.textContent = t; p.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(hush, 2200 + t.length * 55); },
  has(i) { return this.s.inv.includes(i); },
  give(i, silent) { if (!this.has(i)) this.s.inv.push(i); if (!silent) this.sfx('take'); bar(); },
  drop(i) { this.s.inv = this.s.inv.filter(x => x !== i); if (this.sel === i) this.sel = null; bar(); },
  // True when the player clicked with this item selected. Spends the item unless `keep`.
  use(i, keep) { if (this.sel !== i) return false; if (keep) { this.sel = null; bar(); } else this.drop(i); return true; },
  flag(k, fx = 'open') { this.s.f[k] = 1; if (fx) this.sfx(fx); },
  modal, finale,
};
let sayT; const hush = () => $('say').classList.remove('on');

function nav() { const v = G.view; for (const k of ['left', 'right', 'back']) $(k).hidden = !v[k] || !G.playing; $('back').classList.toggle('onward', !!v.onward); $('back').setAttribute('aria-label', v.onward ? 'Ride on' : 'Step back'); }
function turn(k) { const v = G.view; if (G.playing && v[k] && $('modal').hidden) { const t = v[k]; typeof t === 'function' ? t(G) : G.go(t); } }
for (const k of ['left', 'right', 'back']) $(k).onclick = () => turn(k);

// ---- Items
const icons = {};
const icon = (i, big) => icons[i + (big ? 'B' : '')] ??= G.engine.snapshot(ITEMS[i].build(null), big ? 420 : 144, ITEMS[i].snap);
function bar() {
  const b = $('items'); b.replaceChildren(...G.s.inv.map(i => {
    const e = document.createElement('button'), m = document.createElement('img'); m.src = icon(i); m.alt = ''; e.append(m); e.dataset.item = i;
    e.title = ITEMS[i].name; e.setAttribute('aria-label', ITEMS[i].name); const on = ITEMS[i].wear ? G.s.goggles : G.sel === i; e.classList.toggle('sel', on); e.setAttribute('aria-pressed', on);
    e.onclick = () => pick(i); return e;
  }));
}
function pick(i) {
  const it = ITEMS[i];
  if (it.wear) { G.s.goggles = !G.s.goggles; G.sfx('wear'); G.engine.goggles = G.s.goggles && !G.view.scope; if (!G.s.f.woreOnce) { G.s.f.woreOnce = 1; G.say(it.desc); } bar(); G.commit(); if (G.view.scope) G.engine.goggles = false; return; }
  if (G.sel === i || it.page) { G.sel = null; bar(); return examine(i); }
  G.sel = i; G.sfx('click'); bar(); G.say(it.name);
}
function examine(i) { const it = ITEMS[i], m = document.createElement('img'); m.src = it.page ? (it.url ??= it.page().toDataURL()) : icon(i, true); m.alt = it.name; modal(it.name, [m, ...(it.desc ? [it.desc] : [])]); }

// ---- Dialogs
let after;
function modal(title, body, acts = [['Close', null]], onClose) {
  const c = document.querySelector('#modal .card'), h = document.createElement('h2'); h.textContent = title; after = onClose;
  const row = document.createElement('div'); row.className = 'row';
  for (const [l, f, q] of acts) { const b = document.createElement('button'); b.className = 'go' + (q ? ' quiet' : ''); b.textContent = l; b.onclick = () => { if (f && f() === false) return; close(); }; row.append(b); }
  c.replaceChildren(h, ...body.map(x => { if (typeof x !== 'string') return x; const p = document.createElement('p'); p.textContent = x; return p; }), row);
  $('modal').hidden = false; c.scrollTop = 0; row.firstChild.focus({ preventScroll: true });
}
let locked = false;
function close() { if (locked) return; $('modal').hidden = true; const f = after; after = null; f?.(); }
$('modal').onclick = e => { if (e.target === $('modal')) close(); };

let hintAt = 0;
$('hint').onclick = () => { hintAt = 0; showHint(); };
function showHint() {
  if (!G.playing) return; const L = openSteps(G.s); if (!L.length) return modal('Look around', ['Nothing is stuck right now. Try the places you have not looked at yet.']);
  const st = L[hintAt % L.length], k = G.s.n[st.t] || 0, ul = document.createElement('ul'); ul.className = 'hints';
  for (let i = 0; i < k; i++) { const li = document.createElement('li'), h = st.h[i]; li.textContent = typeof h === 'function' ? h() : h; ul.append(li); }
  const acts = []; if (k < 3) acts.push([['Give me a nudge', 'Tell me more', 'Show the answer'][k], () => { G.s.n[st.t] = k + 1; G.s.hints++; G.save(); showHint(); return false; }]);
  if (L.length > 1) acts.push(['Another puzzle', () => { hintAt++; showHint(); return false; }, 1]); acts.push(['Close', null, 1]);
  modal(st.t, k ? [ul] : ['Hints come in three steps, so you can stop early.'], acts);
}
$('menu').onclick = () => { if (G.playing) modal('Paused', ['Click things to look closer, pick them up or use them. Select an item first to use it, or click it twice to look at it.', 'Your progress saves by itself in this browser.'], [['Keep playing', null], ['Full screen', () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); }, 1], ['Start over', () => { modal('Start over?', ['This clears your progress.'], [['Start over', restart], ['Keep playing', null, 1]]); return false; }, 1]]); };
const setMute = m => { audio.mute(m); $('sound').classList.toggle('muted', m); $('sound').setAttribute('aria-pressed', m); try { localStorage.setItem(KEY + '-mute', m ? 1 : ''); } catch { /* private mode */ } };
$('sound').onclick = () => setMute(!audio.muted);
function restart() { locked = false; G.s = blank(); G.sel = null; begin(); }

// ---- Pointer
const stage = $('stage'), at = e => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
const live = h => !h.in || (h.in === 'wide' ? !G.view.close : h.in.includes(G.view.id));
G.pick = (x, y) => { const h = G.engine.hits(x, y)[0]; for (let o = h?.object; o; o = o.parent) for (const q of o.userData.hots || []) if (live(q)) return q; return null; };
$('gl').addEventListener('click', e => {
  if (!G.playing || !$('modal').hidden || G.busy) return; if (G.view.onward) return turn('back'); const q = G.pick(...at(e)), had = G.sel;
  if (q) { q.act(); if (had && G.sel === had) { G.sel = null; bar(); } } else if (had) { G.sel = null; bar(); } else hush();
});
let mv = 0; $('gl').addEventListener('pointermove', e => { if (e.pointerType === 'touch' || !G.playing) return; const t = performance.now(); if (t - mv < 40) return; mv = t; $('gl').style.cursor = G.view.onward || G.pick(...at(e)) ? 'pointer' : 'default'; });
addEventListener('keydown', e => {
  if (!$('modal').hidden) { if (e.key === 'Escape') close(); if (e.key === 'Tab') { const b = [...document.querySelectorAll('#modal button')], i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length]?.focus(); } return; }
  const k = { ArrowLeft: 'left', ArrowRight: 'right', ArrowDown: 'back', Escape: 'back' }[e.key] || (G.view?.onward && e.key === 'ArrowUp' ? 'back' : null); if (k) { e.preventDefault(); turn(k); }
});

// ---- Falling snow: a light 2D layer, only outdoors
const snow = (() => {
  const c = $('snow'), x = c.getContext('2d'), P = Array.from({ length: 130 }, () => [Math.random(), Math.random(), .4 + Math.random()]); let on = 0, last = 0; const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const draw = t => { if (!on) return; requestAnimationFrame(draw); if (t - last < 40) return; const d = Math.min(.1, (t - last) / 1000); last = t; const w = c.width = stage.clientWidth, h = c.height = stage.clientHeight; x.fillStyle = 'rgba(255,255,255,.75)';
    for (const p of P.slice(0, P.length * on)) { p[1] += d * .09 * p[2]; p[0] += d * .025 * Math.sin(t / 1900 + p[2] * 9) + d * .012; if (p[1] > 1.02) { p[1] = -.02; p[0] = Math.random(); } if (p[0] > 1.02) p[0] = -.02; x.beginPath(); x.arc(p[0] * w, p[1] * h, p[2] * 1.7, 0, 7); x.fill(); } };
  return { set(v) { if (still) v = 0; const was = on; on = v; if (!v) x.clearRect(0, 0, c.width, c.height); else if (!was) requestAnimationFrame(draw); } };
})();

// ---- Ending
const wait = ms => new Promise(r => setTimeout(r, G.fast ? 5 : ms));
async function finale() {
  G.busy = true; G.s.goggles = false; G.sel = null; bar(); await wait(1600);
  for (const k of ['left', 'right', 'back']) $(k).hidden = true;
  G.go('finaleSky', true); G.sfx('finale'); for (const k of ['left', 'right', 'back']) $(k).hidden = true; await wait(6500);
  $('fade').classList.add('on'); await wait(1300); G.s.f.ended = 1; G.go('party', true); for (const k of ['left', 'right', 'back']) $(k).hidden = true; await wait(500); $('fade').classList.remove('on'); G.sfx('bark'); await wait(5200);
  G.busy = false; epilogue();
}
function epilogue() {
  G.playing = false; nav(); locked = true; const t = G.s.time, dl = document.createElement('dl');
  for (const [a, b] of [['Time on the mountain', `${Math.floor(t / 3600) ? Math.floor(t / 3600) + ' h ' : ''}${Math.floor(t / 60) % 60} min`], ['Hints used', G.s.hints]]) { const d = document.createElement('dt'), e = document.createElement('dd'); d.textContent = a; e.textContent = b; dl.append(d, e); }
  modal('Goodnight, Keen Mountain', ['You wake by the fire. The lounge is full, the lifts have stopped, and someone has written your name in the guest book.', dl, 'Three threads led nowhere: the Room 9 key, the numbers on the radio, and Biscuit, who was here the whole time.'], [['Play again', restart]]);
  try { localStorage.removeItem(KEY); } catch { /* private mode */ }
}

// Game states that between them move every movable part, so baking can tell what is fixed.
const FLAGS = 'cabinet fire logged melted shopkey shopdoor skiin locker gotski key9 gotice gotmatch gotshovel outopen dug wax gotgog gotfuse clock liftkey booth fusein keyin power lift ridden hut switches gotchart box gothammer rang ended mound collar'.split(' ');
function samples() {
  const zero = [0, 1, 2, 3].map(() => [0, 0, 0, 0]), on = (f, o) => ({ ...blank(), ...o, f: Object.fromEntries(f.map(k => [k, 1])) });
  const moved = { goggles: true, cab: [1, 1, 1, 1], lock: [5, 5, 5, 5], wax: ['red', 'green', 'yellow', 'blue', 'violet'], clock: [3, 40], pegs: Array(7).fill(1), tiles: zero, discs: [2, 2, 2, 2], sw: Array(15).fill(1), box: [4, 4, 4, 4], radio: 2 };
  return [on([]), on([], moved), on(FLAGS, moved), ...FLAGS.map(k => on([k])), ...FLAGS.map(k => on(FLAGS.filter(x => x !== k), moved)), ...[0, 1, 2, 3].map(i => on([], { view: 'ride' + i })), on([])];
}

// ---- Boot
function size() { const r = stage.getBoundingClientRect(); if (r.width && r.height) G.engine.resize(r.width, r.height); }
function begin() { G.playing = true; $('title').classList.add('gone'); $('title').hidden = true; $('app').classList.add('on'); for (const r of Object.values(G.rooms)) r.refresh(); bar(); if (G.s.f.rang) { G.s.view = 'bells'; G.s.f.ended = 0; } G.go(G.views[G.s.view] ? G.s.view : 'loungeN', true); if (G.s.f.rang) finale(); }
async function boot() {
  try { G.engine = new Engine($('gl')); } catch { $('play').textContent = 'This game needs WebGL'; return; }
  await Promise.all(['400 20px Josefin', '700 20px Josefin', '400 20px Kalam'].map(f => document.fonts.load(f))).catch(() => {});
  const q = new URLSearchParams(location.search); if (q.has('samples')) G.engine.samples = +q.get('samples'); if (q.has('res')) G.engine.res = +q.get('res');
  for (const make of [plaza, lounge, shop, booth, summit, hut]) { for (const r of [].concat(make(G))) { G.rooms[r.id] = r; if (!q.has('nobake')) bake(r, samples()); r.refresh(); } await new Promise(r => setTimeout(r)); }
  try { setMute(!!localStorage.getItem(KEY + '-mute')); } catch { /* private mode */ }
  new ResizeObserver(size).observe(stage); size();
  const saved = load(), sv = G.s.view; G.go('titleView', true); G.s.view = sv;
  $('play').disabled = false; $('play').textContent = saved ? 'Continue' : 'Start'; $('fresh').hidden = !saved;
  $('play').onclick = () => { audio.start(); begin(); }; $('fresh').onclick = () => { audio.start(); restart(); };
  setInterval(() => { if (G.playing && !document.hidden) { G.s.time++; if (G.s.time % 10 === 0) G.save(); } }, 1000);
  document.addEventListener('visibilitychange', () => audio.suspend(document.hidden));
  $('gl').addEventListener('webglcontextrestored', () => G.engine.dirty()); G.ready = true;
}
G.melody = MELODY; boot();
