// Random play: thousands of random legal actions, checking for errors, dead ends and lost items.
import { chromium } from './pw.mjs'; import { serve } from './serve.mjs';
const srv = await serve(), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 600, height: 400 } }); const errs = []; p.on('pageerror', e => errs.push(e.stack));
await p.goto(srv.url + '?samples=1&res=.1'); await p.waitForFunction(() => window.__km?.ready, null, { timeout: 60000 }); await p.click('#play');
const r = await p.evaluate(async seed => {
  const G = window.__km, seen = new Set(), bad = new Set(); let x = seed, flags = new Set(); const rnd = n => { x = (x * 1103515245 + 12345) & 0x7fffffff; return (x >> 8) % n; };
  G.fast = true; G.engine.dirty = () => {}; G.save = () => {}; G.sfx = () => {}; const D = await import('./js/data.js');
  // One step short of each answer, with the control that finishes it.
  const near = { cabinet: s => { s.cab = D.CABINET.map(a => D.SHAPES.indexOf(D.TRAILS[a])); s.cab[0] = (s.cab[0] + 3) % 4; return 'cab0'; }, locker: s => { s.lock = [...D.LOCKER_CODE]; s.lock[0] = (s.lock[0] + 9) % 10; return 'lock0'; }, waxchest: s => { s.wax = D.WAX_ORDER.slice(0, 4); return 'wax-' + D.WAX_ORDER[4]; }, clock: s => { s.clock = [4, 45]; return 'minute'; }, boothlock: s => { s.pegs = [...D.GATES]; s.pegs[0] ^= 1; return 'peg0'; }, panel: s => { s.tiles = s.tiles.map(r => r.map(() => 0)); s.tiles[0][0] = 3; return 'tile00'; }, hutdoor: s => { s.discs = [...D.DISCS]; s.discs[0] = (s.discs[0] + 5) % 6; return 'disc0'; }, cabinethut: s => { s.sw = D.WINDOWS.flat(); s.sw[0] ^= 1; return 'sw0'; }, strongbox: s => { s.box = [...D.BOX_CODE]; s.box[0]--; return 'box0'; } };
  const need = { log: ['logged'], matches: ['fire'], ice: ['melted'], shopkey: ['shopdoor'], yellowski: ['skiin'], shovel: [], goggles: [], fuse: ['fusein'], liftkey: ['keyin'], chart: [], hammer: [] }, got = { yellowski: 'gotski', matches: 'gotmatch', ice: 'gotice', shopkey: 'shopkey', shovel: 'gotshovel', goggles: 'gotgog', fuse: 'gotfuse', liftkey: 'liftkey', chart: 'gotchart', hammer: 'gothammer' };
  for (let i = 0; i < 60000; i++) {
    seen.add(G.view.id); const q = rnd(12);
    if (q < 7) { const L = []; for (const id in G.room.hots) { const o = G.room.hots[id]; let v = true; for (let n = o; n; n = n.parent) v &&= n.visible; if (!v) continue; for (const h of o.userData.hots) if (!h.in || (h.in === 'wide' ? !G.view.close : h.in.includes(G.view.id))) L.push(h); } if (L.length) { L[rnd(L.length)].act(); G.sel = null; } }
    else if (q < 9) { const e = document.querySelectorAll('#items button'); if (e.length) e[rnd(e.length)].click(); if (!document.getElementById('modal').hidden) document.querySelector('#modal .go').click(); }
    else if (q < 11) { const k = ['left', 'right', 'back'].filter(k => !document.getElementById(k).hidden); if (k.length) document.getElementById(k[rnd(k.length)]).click(); else if (!G.view.back) bad.add('dead end ' + G.view.id); }
    else if (near[G.view.id] && rnd(2)) { const id = near[G.view.id](G.s); G.sel = null; G.room.hots[id].userData.hots.find(h => h.id === id).act(); }
    if (q < 7 && G.s.inv.length && rnd(2)) G.sel = G.s.inv[rnd(G.s.inv.length)];
    const f = G.s.f; for (const it in need) if (got[it] && f[got[it]] && !G.has(it) && !need[it].some(k => f[k]) && !(it === 'liftkey' && !f.liftkey)) bad.add('lost ' + it);
    Object.keys(f).forEach(k => flags.add(k));  if (i % 4000 === 0) await new Promise(r => setTimeout(r));
  }
  return { views: seen.size, unseen: Object.keys(G.views).filter(v => !seen.has(v)), bad: [...bad], flags: [...flags].join(' '), inv: G.s.inv.join(' ') };
}, +(process.argv[2] || 7)); console.log(JSON.stringify(r)); console.log(errs.length || r.bad.length ? 'FAIL ' + errs.slice(0, 3).join('\n') : 'PASS'); process.exitCode = errs.length || r.bad.length ? 1 : 0; await b.close(); srv.close();
