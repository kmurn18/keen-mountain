import { start } from '../../js/shell.js';
import { ITEMS } from './items.js';
import { openSteps } from './hints.js';
import { parlor, kitchen } from './rooms/ground.js';
import { hall, bedroom, june } from './rooms/upstairs.js';
import { cellar, yard } from './rooms/outside.js';
import { barn, engine, cabin } from './rooms/barn.js';
import { road } from './rooms/road.js';

const blank = () => ({ view: 'parlorN', inv: [], f: {}, time: 0, hints: 0, n: {}, torch: false,
  brand: [0, 0, 0, 0], dial: '', keys: [], radio: 0, start: [12, 0], stop: [12, 0], temp: 0, height: [0, 0, 0, 0], eclock: [12, 0], lamp: false,
  dolls: {}, hold: null, fuse: [0, 0, 0, 0, 0], barn: [0, 0, 0, 0], cab: [0, 0, 0, 0], wires: [1, 1, 1, 1, 1, 1], gear: 1, choke: 0, pumps: 0, drive: null });

// Game states that between them move every movable part, so baking can tell what is fixed.
const FLAGS = 'desk gotbed piano gotcar call krng power drawer gottorch tin eye oven gotdoll cellar bed june clock gotcellar cells charged house gotstorm lid out barn cabinet gotwrench gotcan charger cardoor filled batt wired started gate gotgate notice mail keyin dollin wardrobe glove gotmap'.split(' ');
function samples() {
  const on = (f, o) => ({ ...blank(), ...o, f: Object.fromEntries(f.map(k => [k, 1])) });
  const moved = { torch: true, brand: [1, 1, 1, 1], radio: 3, start: [3, 20], stop: [5, 40], temp: 4, height: [2, 2, 2, 2], eclock: [9, 14], lamp: true, dolls: { walt: 'cellar', edith: 'kitchen', ray: 'june', june: 'barn' }, hold: 'walt', fuse: [1, 2, 3, 4, 5], barn: [3, 3, 3, 3], cab: [3, 3, 3, 3], wires: [2, 3, 4, 5, 6, 1], gear: 3, choke: 2, pumps: 1, drive: { p: [3, 4], h: 3, m: 7 } };
  const rest = [1, 2, 3, 4].map(i => on([], { dolls: { walt: 'bedroom', edith: 'porch', ray: 'landing', june: 'parlor' }, hold: ['walt', 'edith', 'ray', 'june'][i - 1], gear: i, drive: { p: [5, 2], h: i - 1, m: 1 } }));
  return [on([]), on([], moved), on(FLAGS, moved), ...FLAGS.map(k => on([k])), ...FLAGS.map(k => on(FLAGS.filter(x => x !== k), moved)), ...rest, on(['power', 'charged']), on([])];
}

async function finale() {
  G.busy = true; G.sel = null; G.bar(); G.fade(true); await G.wait(1200); G.s.f.ended = 1; G.go('dawn', true); G.hideNav(); G.sfx('dawn'); await G.wait(500); G.fade(false); await G.wait(8500); G.busy = false;
  G.end('Out of range', 'Time in the house', ['The rain stops at the highway. In the mirror every window of the house is lit, and four people are standing on the porch.', 'The man at the filling station says nobody has lived out there since the lightning in ’58. He walks once around your car and asks, quietly, where you found it.', 'Three threads led nowhere: the glass eye, the count scratched inside the wardrobe, and the knocking in the well.']);
}

const G = start({
  key: 'range-1', blank, items: ITEMS, openSteps, samples, weather: 'rain', pickOnward: true,
  rooms: [yard, parlor, kitchen, hall, bedroom, june, cellar, barn, engine, cabin, road].filter(Boolean),
  fonts: ['400 20px Zilla', '700 20px Zilla', '400 20px Elite', '600 20px Caveat', '400 20px Hand'],
  ambient: (G, v) => v.room.sound || (v.room.outdoor ? 'storm-out' : 'storm-in'),
  combine(G, a, b) { if (![a, b].includes('cells') || ![a, b].includes('deadtorch')) return false; G.drop('cells'); G.drop('deadtorch'); G.give('torch'); G.s.torch = true; G.engine.torch = true; G.sfx('switch'); return true; },
  entered(G, v) { if (!G.playing) return; if (!G.s.f.woke && v.id === 'parlorN') { G.s.f.woke = 1; setTimeout(() => G.say('You remember the storm, and knocking. You do not remember sitting down.'), 900); } if (v.id === 'cellarN' && !G.s.torch) setTimeout(() => G.say('You cannot see your own hands.'), 300); },
  resume: G => { if (G.s.f.ended) { G.s.f.ended = 0; } }, resumed: G => { if (G.s.view === 'dawn') finale(); },
});
G.finale = finale;

// Lightning: one soft swell of light, then thunder a little later. Never a strobe, and none at all
// for anyone who has asked their system for less motion.
(function storm() {
  setTimeout(() => {
    const r = G.view?.room; if (G.ready && !document.hidden && !G.fast && !G.s.f.ended && r && !r.calm) {
      const k = (r.outdoor ? 1 : r.dark ? .12 : .55) * (.6 + Math.random() * .4), t0 = performance.now(), far = Math.random();
      if (!G.still) { const f = now => { const t = (now - t0) / 1000, v = t < .09 ? t / .09 : Math.max(0, 1 - (t - .09) / .75) ** 2; G.engine.lightning(k * v); if (t < .84) requestAnimationFrame(f); else G.engine.lightning(0); }; requestAnimationFrame(f); }
      setTimeout(() => G.playing && G.sfx('thunder', r.outdoor ? 1 - far * .5 : .55 - far * .3), 500 + far * 3800);
    }
    storm();
  }, 16000 + Math.random() * 24000);
})();
