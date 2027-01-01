// Everything around the rooms that does not depend on which game it is: saving, items, dialogs,
// hints, pointer and keys, weather, start-up. Each game calls start() with its own parts.
import { Engine } from './engine.js';
import { audio } from './audio.js';
import { bake } from './kit.js';

export function start(cfg) {
const $ = id => document.getElementById(id), KEY = cfg.key, blank = cfg.blank, ITEMS = cfg.items;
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
    audio.ambient(v.sound || cfg.ambient(this, v)); this.engine.dark = !!v.room.dark; if (v.room.dark && v.close) this.engine.aim(.5, .48); this.engine.torch = !!this.s.torch; cfg.entered?.(this, v);
    nav(); hush(); snow.set(v.snow ?? (v.room.outdoor ? 1 : 0)); this.save();
  },
  say(t) { const p = $('say'); p.textContent = t; p.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(hush, 2200 + t.length * 55); },
  has(i) { return this.s.inv.includes(i); },
  give(i, silent) { if (!this.has(i)) this.s.inv.push(i); if (!silent) this.sfx('take'); bar(); },
  drop(i) { this.s.inv = this.s.inv.filter(x => x !== i); if (this.sel === i) this.sel = null; bar(); },
  // True when the player clicked with this item selected. Spends the item unless `keep`.
  use(i, keep) { if (this.sel !== i) return false; if (keep) { this.sel = null; bar(); } else this.drop(i); return true; },
  flag(k, fx = 'open') { this.s.f[k] = 1; if (fx) this.sfx(fx); },
  modal, cfg, get muted() { return audio.muted; },
};
let sayT; const hush = () => $('say').classList.remove('on');

function nav() { const v = G.view; for (const k of ['left', 'right', 'back']) $(k).hidden = !v[k] || !G.playing; $('back').classList.toggle('onward', !!v.onward); $('back').setAttribute('aria-label', v.onward ? 'Go on' : 'Step back'); }
function turn(k) { const v = G.view; if (G.playing && v[k] && $('modal').hidden) { const t = v[k]; typeof t === 'function' ? t(G) : G.go(t); } }
for (const k of ['left', 'right', 'back']) $(k).onclick = () => turn(k);

// ---- Items
const icons = {};
const icon = (i, big) => icons[i + (big ? 'B' : '')] ??= G.engine.snapshot(ITEMS[i].build(null), big ? 420 : 144, ITEMS[i].snap);
function bar() {
  const b = $('items'); b.replaceChildren(...G.s.inv.map(i => {
    const e = document.createElement('button'), m = document.createElement('img'); m.src = icon(i); m.alt = ''; e.append(m); e.dataset.item = i;
    e.title = ITEMS[i].name; e.setAttribute('aria-label', ITEMS[i].name); const on = ITEMS[i].wear ? G.s.goggles : ITEMS[i].toggle ? G.s[ITEMS[i].toggle] : G.sel === i; e.classList.toggle('sel', on); e.setAttribute('aria-pressed', on);
    e.onclick = () => pick(i); return e;
  }));
}
function pick(i) {
  const it = ITEMS[i]; if (G.sel && G.sel !== i && cfg.combine?.(G, G.sel, i)) { G.sel = null; bar(); return G.commit(); }
  if (it.toggle) { G.sel = null; G.s[it.toggle] = !G.s[it.toggle]; G.sfx('switch'); bar(); G.engine.torch = !!G.s.torch; return G.commit(); }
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
  if (!G.playing) return; const L = cfg.openSteps(G.s); if (!L.length) return modal('Look around', ['Nothing is stuck right now. Try the places you have not looked at yet.']);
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
G.pick = (x, y) => { if (G.view.room.dark && !G.s.torch) return null; for (const h of G.engine.hits(x, y)) { for (let o = h.object; o; o = o.parent) for (const q of o.userData.hots || []) if (live(q)) return q; if (!h.object.userData.hit) return null; } return null; }; // an unseen click box with nothing to do here lets the click through
// A fingertip is wider than some of the things in the rooms, so a tap that lands on nothing tries just around it.
const tap = e => { const [x, y] = at(e), q = G.pick(x, y); if (q || e.pointerType === 'mouse') return q; const s = stage.getBoundingClientRect(); for (const r of [9, 18]) for (let a = 0; a < 8; a++) { const n = G.pick(x + Math.cos(a * Math.PI / 4) * r / s.width, y + Math.sin(a * Math.PI / 4) * r / s.height); if (n) return n; } return null; };
$('gl').addEventListener('click', e => {
  if (!G.playing || !$('modal').hidden || G.busy) return; if (G.view.onward && !cfg.pickOnward) return turn('back'); if (G.view.room.dark) G.engine.aim(...at(e)); const q = tap(e), had = G.sel;
  if (q) { q.act(); if (had && G.sel === had) { G.sel = null; bar(); } } else if (had) { G.sel = null; bar(); } else hush();
});
$('gl').addEventListener('touchmove', e => { if (G.playing && G.view.room.dark) G.engine.aim(...at(e.touches[0])); }, { passive: true });
let mv = 0; $('gl').addEventListener('pointermove', e => { if (e.pointerType === 'touch' || !G.playing) return; if (G.view.room.dark) G.engine.aim(...at(e)); const t = performance.now(); if (t - mv < 40) return; mv = t; $('gl').style.cursor = G.view.onward || G.pick(...at(e)) ? 'pointer' : 'default'; });
addEventListener('keydown', e => {
  if (!$('modal').hidden) { if (e.key === 'Escape') close(); if (e.key === 'Tab') { const b = [...document.querySelectorAll('#modal button')], i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length]?.focus(); } return; }
  const k = { ArrowLeft: 'left', ArrowRight: 'right', ArrowDown: 'back', Escape: 'back' }[e.key] || (G.view?.onward && e.key === 'ArrowUp' ? 'back' : null); if (k) { e.preventDefault(); turn(k); }
});

// ---- Falling snow or rain: a light 2D layer, only outdoors
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const snow = (() => {
  const c = $('snow'), x = c.getContext('2d'), rain = cfg.weather === 'rain', P = Array.from({ length: rain ? 170 : 130 }, () => [Math.random(), Math.random(), .4 + Math.random()]); let on = 0, last = 0;
  const draw = t => { if (!on) return; requestAnimationFrame(draw); if (t - last < (rain ? 30 : 40)) return; const d = Math.min(.1, (t - last) / 1000); last = t; const w = c.width = stage.clientWidth, h = c.height = stage.clientHeight;
    if (rain) { x.lineWidth = 1; for (const p of P.slice(0, P.length * on)) { p[1] += d * (1.5 + p[2] * .9); p[0] -= d * .22; if (p[1] > 1.05) { p[1] = -.08; p[0] = Math.random() * 1.15; } const L = h * .045 * (.5 + p[2]); x.strokeStyle = `rgba(196,214,232,${.1 + p[2] * .13})`; x.beginPath(); x.moveTo(p[0] * w, p[1] * h); x.lineTo(p[0] * w - L * .13, p[1] * h + L); x.stroke(); } return; }
    x.fillStyle = 'rgba(255,255,255,.75)';
    for (const p of P.slice(0, P.length * on)) { p[1] += d * .09 * p[2]; p[0] += d * .025 * Math.sin(t / 1900 + p[2] * 9) + d * .012; if (p[1] > 1.02) { p[1] = -.02; p[0] = Math.random(); } if (p[0] > 1.02) p[0] = -.02; x.beginPath(); x.arc(p[0] * w, p[1] * h, p[2] * 1.7, 0, 7); x.fill(); } };
  return { set(v) { if (still) v = 0; const was = on; on = v; if (!v) x.clearRect(0, 0, c.width, c.height); else if (!was) requestAnimationFrame(draw); } };
})();

// ---- Ending
Object.assign(G, {
  still, bar, wait: ms => new Promise(r => setTimeout(r, G.fast ? 5 : ms)),
  hideNav() { for (const k of ['left', 'right', 'back']) $(k).hidden = true; }, nav,
  fade(on) { $('fade').classList.toggle('on', on); },
  // The last card. `lines` are paragraphs; the time and hint counts go after the first.
  end(title, clock, lines) {
    G.playing = false; nav(); locked = true; const t = G.s.time, dl = document.createElement('dl');
    for (const [a, b] of [[clock, `${Math.floor(t / 3600) ? Math.floor(t / 3600) + ' h ' : ''}${Math.floor(t / 60) % 60} min`], ['Hints used', G.s.hints]]) { const d = document.createElement('dt'), e = document.createElement('dd'); d.textContent = a; e.textContent = b; dl.append(d, e); }
    modal(title, [lines[0], dl, ...lines.slice(1)], [['Play again', restart]]); try { localStorage.removeItem(KEY); } catch { /* private mode */ }
  },
});

// ---- Boot
function size() { const r = stage.getBoundingClientRect(); if (r.width && r.height) G.engine.resize(r.width, r.height); }
function begin() { G.playing = true; $('title').classList.add('gone'); $('title').hidden = true; $('app').classList.add('on'); for (const r of Object.values(G.rooms)) r.refresh(); bar(); cfg.resume?.(G); G.go(G.views[G.s.view] ? G.s.view : blank().view, true); cfg.resumed?.(G); }
async function boot() {
  try { G.engine = new Engine($('gl')); } catch { $('play').textContent = 'This game needs WebGL'; return; }
  await Promise.all(cfg.fonts.map(f => document.fonts.load(f))).catch(() => {});
  const q = new URLSearchParams(location.search); if (q.has('samples')) G.engine.samples = +q.get('samples'); if (q.has('res')) G.engine.res = +q.get('res');
  for (const make of cfg.rooms) { for (const r of [].concat(make(G))) { G.rooms[r.id] = r; if (!q.has('nobake')) bake(r, cfg.samples()); r.refresh(); } await new Promise(r => setTimeout(r)); }
  try { setMute(!!localStorage.getItem(KEY + '-mute')); } catch { /* private mode */ }
  new ResizeObserver(size).observe(stage); size();
  const saved = load(), sv = G.s.view; G.go(G.views.titleView ? 'titleView' : blank().view, true); G.s.view = sv;
  $('play').disabled = false; $('play').textContent = saved ? 'Continue' : 'Start'; $('fresh').hidden = !saved;
  $('play').onclick = () => { audio.start(); begin(); }; $('fresh').onclick = () => { audio.start(); restart(); };
  setInterval(() => { if (G.playing && !document.hidden) { G.s.time++; if (G.s.time % 10 === 0) G.save(); } }, 1000);
  document.addEventListener('visibilitychange', () => audio.suspend(document.hidden));
  $('gl').addEventListener('webglcontextrestored', () => G.engine.dirty()); G.ready = true;
}
boot(); return G;
}
