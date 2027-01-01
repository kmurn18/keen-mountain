import { start } from './shell.js';
import { ITEMS } from './items.js';
import { openSteps } from './hints.js';
import { MELODY } from './data.js';
import lounge from './rooms/lounge.js';
import shop from './rooms/shop.js';
import plaza from './rooms/plaza.js';
import booth from './rooms/booth.js';
import summit from './rooms/summit.js';
import hut from './rooms/hut.js';

const blank = () => ({ view: 'loungeN', inv: [], f: {}, goggles: false, time: 0, hints: 0, n: {},
  cab: [0, 0, 0, 0], lock: [1, 1, 1, 1], wax: [], clock: [9, 15], pegs: [0, 0, 0, 0, 0, 0, 0], tiles: null, discs: [0, 0, 0, 0], sw: Array(15).fill(0), box: [1, 1, 1, 1], song: [], radio: 0 });

// Game states that between them move every movable part, so baking can tell what is fixed.
const FLAGS = 'cabinet fire logged melted shopkey shopdoor skiin locker gotski key9 gotice gotmatch gotshovel outopen dug wax gotgog gotfuse clock liftkey booth fusein keyin power lift ridden hut switches gotchart box gothammer rang ended mound collar'.split(' ');
function samples() {
  const zero = [0, 1, 2, 3].map(() => [0, 0, 0, 0]), on = (f, o) => ({ ...blank(), ...o, f: Object.fromEntries(f.map(k => [k, 1])) });
  const moved = { goggles: true, cab: [1, 1, 1, 1], lock: [5, 5, 5, 5], wax: ['red', 'green', 'yellow', 'blue', 'violet'], clock: [3, 40], pegs: Array(7).fill(1), tiles: zero, discs: [2, 2, 2, 2], sw: Array(15).fill(1), box: [4, 4, 4, 4], radio: 2 };
  return [on([]), on([], moved), on(FLAGS, moved), ...FLAGS.map(k => on([k])), ...FLAGS.map(k => on(FLAGS.filter(x => x !== k), moved)), ...[0, 1, 2, 3].map(i => on([], { view: 'ride' + i })), on([])];
}

async function finale() {
  G.busy = true; G.s.goggles = false; G.sel = null; G.bar(); await G.wait(1600);
  G.go('finaleSky', true); G.sfx('finale'); G.hideNav(); await G.wait(6500);
  G.fade(true); await G.wait(1300); G.s.f.ended = 1; G.go('party', true); G.hideNav(); await G.wait(500); G.fade(false); G.sfx('bark'); await G.wait(5200);
  G.busy = false;
  G.end('Goodnight, Keen Mountain', 'Time on the mountain', ['You wake by the fire. The lounge is full, the lifts have stopped, and someone has written your name in the guest book.', 'Three threads led nowhere: the Room 9 key, the numbers on the radio, and Biscuit, who was here the whole time.']);
}

const G = start({
  key: 'keen-mountain-1', blank, items: ITEMS, openSteps, samples, weather: 'snow',
  rooms: [plaza, lounge, shop, booth, summit, hut], fonts: ['400 20px Josefin', '700 20px Josefin', '400 20px Kalam'],
  ambient: (G, v) => v.room.id === 'lounge' && G.s.f.fire ? 'fire' : v.room.outdoor ? 'outside' : 'inside',
  resume: G => { if (G.s.f.rang) { G.s.view = 'bells'; G.s.f.ended = 0; } }, resumed: G => { if (G.s.f.rang) finale(); },
});
G.melody = MELODY; G.finale = finale;
