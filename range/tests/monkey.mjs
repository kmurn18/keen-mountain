// Random play: tens of thousands of random legal actions, checking for errors, dead ends and lost items.
// node range/tests/monkey.mjs [seed] [house|yard|barn|road], the place to start from
import { chromium } from '../../tests/pw.mjs'; import { serve } from '../../tests/serve.mjs';
const srv = await serve(), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 600, height: 400 } }); const errs = []; p.on('pageerror', e => errs.push(e.stack));
await p.goto(srv.url + 'range/?samples=1&res=.1'); await p.waitForFunction(() => window.__km?.ready, null, { timeout: 60000 }); await p.click('#play');
const r = await p.evaluate(async ([seed, where]) => {
  const G = window.__km, seen = new Set(), bad = new Set(), D = await import('./js/data.js'), { openSteps } = await import('./js/hints.js'); let x = seed, flags = new Set(), ends = 0; const rnd = n => { x = (x + 0x6D2B79F5) | 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; };
  G.fast = true; G.engine.dirty = () => {}; G.save = () => {}; G.sfx = () => {}; const end = G.end; G.end = (...a) => { ends++; end(...a); document.querySelector('#modal .go').click(); };
  // One step short of each answer, with the control that finishes it.
  const back = (a, n) => { a[0] = (a[0] + n - 1) % n; }, near = {
    desk: s => { s.brand = D.DESK.map(d => d.a); back(s.brand, 6); return 'brand0'; }, junedoor: s => { s.height = [...D.JUNE_DOOR]; back(s.height, 10); return 'ht0'; }, eclock: s => { s.eclock = [9, 13]; return 'e1min'; },
    fusebox: s => { s.fuse = D.FUSES.map(f => D.SIZES.indexOf(f) + 1); return 'main'; }, range: s => { s.start = [...D.START]; s.stop = [...D.STOP]; s.temp = 3; return 'temp'; }, phone: s => { s.dial = D.PHONE.slice(0, 6); return 'dial' + D.PHONE[6]; },
    piano: s => { s.keys = D.PLAY.slice(0, 7); return 'key-' + D.PLAY[7]; }, house: s => { if (!s.f.dollin) return; s.dolls = { ...D.DOLLS, walt: null }; s.hold = 'walt'; return 'place-cellar'; }, barnlock: s => { s.barn = [...D.BARN]; back(s.barn, 10); return 'bl0'; }, cabinet: s => { s.cab = [...D.CABINET]; back(s.cab, 10); return 'cb0'; },
    cap: s => { s.wires = [...D.TOWERS]; s.wires[1] = (s.wires[1] + 4) % 6 + 1; return 'wire1'; }, cabin: s => { s.gear = 4; s.choke = D.CHOKE; s.pumps = D.PUMPS; return 'starter'; } };
  // Each item, the flag set when it is picked up, and the flags that mean it was rightly spent.
  const items = { bedkey: ['gotbed', 'bed'], cellarkey: ['gotcellar', 'cellar'], stormkey: ['gotstorm', 'out'], carkey: ['gotcar', 'keyin'], gatekey: ['gotgate', 'gate'], doll: ['gotdoll', 'dollin'], wrench: ['gotwrench'], can: ['gotcan', 'filled'], battery: ['gotbatt', 'batt'], eye: ['eye'], roadmap: ['gotmap'] };
  // Later starting points, so the far half of the game gets as much play as the near half.
  const f = k => Object.fromEntries(k.split(' ').map(k => [k, 1])), house = 'woke desk gotbed bed clock gotcellar cellar june drawer gottorch cells power oven gotdoll dollin house gotstorm charged call piano gotcar', from = {
    yard: { view: 'cellarW', torch: true, inv: ['torch', 'stormkey', 'carkey'], f: f(house) }, barn: { view: 'yardN', torch: true, inv: ['torch', 'carkey'], f: f(house + ' out') },
    road: { view: 'cabin', torch: true, gear: 4, choke: 1, inv: ['torch'], f: f(house + ' out barn cabinet gotwrench gotcan charger gotbatt cardoor filled batt wired keyin gotgate gate started') } }[where];
  if (from) { G.s = Object.assign(JSON.parse(JSON.stringify(G.s)), { dolls: from.view ? { ...D.DOLLS } : {} }, from); if (from.f.gotwrench) G.s.inv.push('wrench'); G.engine.torch = true; G.go(G.s.view, true); }
  const shown = o => { for (let n = o; n; n = n.parent) if (!n.visible) return false; return true; };
  for (let i = 0; i < 50000; i++) {
    if (G.busy || !G.playing) { await new Promise(r => setTimeout(r, 2)); continue; } seen.add(G.view.id); const q = rnd(12), m = document.getElementById('modal'); if (!m.hidden) document.querySelector('#modal .go').click();
    if (q < 7 && (!G.view.room.dark || G.s.torch)) { const L = []; for (const id in G.room.hots) { const o = G.room.hots[id]; if (!shown(o)) continue; for (const h of o.userData.hots) if (!h.in || (h.in === 'wide' ? !G.view.close : h.in.includes(G.view.id))) L.push(h); } if (L.length) { L[rnd(L.length)].act(); G.sel = null; } }
    else if (q < 9) { const e = document.querySelectorAll('#items button'); if (e.length) e[rnd(e.length)].click(); }
    else if (q < 11) { const k = ['left', 'right', 'back'].filter(k => !document.getElementById(k).hidden); if (k.length) document.getElementById(k[rnd(k.length)]).click(); else if (!G.busy && G.playing) bad.add('dead end ' + G.view.id); }
    else if (near[G.view.id] && rnd(3) === 0 && (!G.view.room.dark || G.s.torch)) { const id = near[G.view.id](G.s); G.sel = null; if (id) G.room.hots[id].userData.hots.find(h => h.id === id).act(); }
    if (q < 7 && G.s.inv.length && rnd(2)) G.sel = G.s.inv[rnd(G.s.inv.length)];
    const f = G.s.f; for (const it in items) if (f[items[it][0]] && !G.has(it) && !(items[it][1] && f[items[it][1]])) bad.add('lost ' + it); if (f.gottorch && !G.has('deadtorch') && !G.has('torch')) bad.add('lost flashlight'); if (f.cells && !G.has('cells') && !G.has('torch')) bad.add('lost cells');
    if (!openSteps(G.s).length && G.playing && !f.ended) bad.add('no hint offered with ' + Object.keys(f).join()); if (new Set(Object.values(G.s.dolls).filter(Boolean)).size !== Object.values(G.s.dolls).filter(Boolean).length) bad.add('two dolls in one place');
    Object.keys(f).forEach(k => flags.add(k)); if (i % 3000 === 0) await new Promise(r => setTimeout(r));
  }
  return { ends, views: seen.size, unseen: Object.keys(G.views).filter(v => !seen.has(v)), bad: [...bad], flags: [...flags].join(' ') };
}, [+(process.argv[2] || 7), process.argv[3]]); console.log(process.argv[3] || 'house', JSON.stringify({ ...r, flags: undefined })); console.log(errs.length || r.bad.length ? 'FAIL ' + errs.slice(0, 3).join('\n') : 'PASS'); process.exitCode = errs.length || r.bad.length ? 1 : 0; await b.close(); srv.close();
