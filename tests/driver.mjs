// Drives a game with real mouse clicks. play(path, size, out, steps) opens it, runs the steps and reports.
import { chromium } from './pw.mjs'; import { serve } from './serve.mjs'; import fs from 'fs';
export async function play(path, size, out, steps) {
const [w, h] = size.split('x').map(Number); if (out) fs.mkdirSync(out, { recursive: true });
const srv = await serve(), b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < h }); const errs = [];
p.on('pageerror', e => errs.push(e.stack)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.goto(srv.url + path + '?samples=1&res=' + (out ? .7 : .3)); await p.waitForFunction(() => window.__km?.ready, null, { timeout: 90000 }); await p.evaluate(() => { window.__km.fast = true; }); await p.click('#play');
const ok = (c, m) => { if (!c) throw new Error('FAIL ' + m); };
const S = f => p.evaluate(f); const view = () => S(() => window.__km.s.view); let clicks = 0, last;
// Find a point on the stage where a click reaches `id`, starting from the object's centre.
const find = id => p.evaluate(id => { const G = window.__km, o = G.room.hots[id]; if (!o) return null; const c = G.engine.camera, box = [1e9, 1e9, -1e9, -1e9], V = c.position.constructor; c.updateMatrixWorld(); o.updateWorldMatrix(true, true);
  o.traverse(m => { if (!m.geometry) return; m.geometry.computeBoundingBox(); const q = m.geometry.boundingBox; for (let i = 0; i < 8; i++) { const v = new V(i & 1 ? q.max.x : q.min.x, i & 2 ? q.max.y : q.min.y, i & 4 ? q.max.z : q.min.z).applyMatrix4(m.matrixWorld).project(c); if (v.z > 1) continue; const x = (v.x + 1) / 2, y = (1 - v.y) / 2; box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); } });
  const [a, b2, d, e] = [Math.max(.005, box[0]), Math.max(.005, box[1]), Math.min(.995, box[2]), Math.min(.995, box[3])], st = document.getElementById('stage').getBoundingClientRect(), L = [];
  for (let i = 1; i < 14; i++) for (let j = 1; j < 14; j++) L.push([a + (d - a) * i / 14, b2 + (e - b2) * j / 14, Math.hypot(i - 7, j - 7)]); L.sort((x, y) => x[2] - y[2]); let best = null, px = Math.min((d - a) * st.width, (e - b2) * st.height);
  for (const [x, y] of L) { if (G.pick(x, y)?.id !== id) continue; const X = Math.round(st.left + x * st.width), Y = Math.round(st.top + y * st.height); if (G.pick((X - st.left) / st.width, (Y - st.top) / st.height)?.id !== id) continue; if (document.elementFromPoint(X, Y)?.id !== 'gl') continue; best = [X, Y]; break; } return best && { x: best[0], y: best[1], px }; }, id);
const small = {}; const hit = async (id, n = 1) => { for (let i = 0; i < n; i++) { const q = await find(id); ok(q, `cannot click ${id} in ${await view()}`); if (q.px < 26) small[id] = await view() + ' ' + Math.round(q.px); last = { id, ...q }; await p.mouse.click(q.x, q.y); clicks++; } };
const go = async v => { await hit('to:' + v); ok(await view() === v, `expected ${v}, in ${await view()}, last click ${JSON.stringify(last)}`); };
const nav = async (k, v) => { await p.click('#' + k); clicks++; if (v) ok(await view() === v, `nav ${k}: expected ${v}, in ${await view()}`); };
const item = i => p.click(`[data-item=${i}]`), use = async (i, id) => { await item(i); await hit(id); };
const flag = async f => ok(await p.evaluate(f => !!window.__km.s.f[f], f), 'flag ' + f); const has = i => p.evaluate(i => window.__km.has(i), i);
const pic = async n => { if (!out) return; await S(() => { const e = window.__km.engine; e.samples = 8; e.dirty(); }); await p.waitForFunction(() => !window.__km.engine.raf, null, { timeout: 60000 }); await p.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 82 }); await S(() => { window.__km.engine.samples = 1; }); };
// A full run saves the game after every step. PART=2/3 then plays only that third, starting from the
// saved step before it, and checks that it ends exactly where the full run did.
const file = `${process.env.TMPDIR || '/tmp'}/steps-${path.replace(/\W/g, '') || 'keen'}.json`, [part, of] = (process.env.PART || '1/1').split('/').map(Number), total = +process.env.STEPS || 0, from = Math.floor(total * (part - 1) / of), to = of > 1 ? Math.floor(total * part / of) : 1e9, saved = of > 1 ? JSON.parse(fs.readFileSync(file)) : []; let at = 0;
const snap = () => p.evaluate(() => JSON.stringify({ ...window.__km.s, time: 0 }));
const step = async (n, f) => { const i = at++; if (i < from || i >= to) return; if (i && i === from) await p.evaluate(s => { const G = window.__km; G.s = JSON.parse(s); G.sel = null; G.bar(); G.go(G.s.view, true); }, saved[i - 1]); const t = Date.now(); await f(); const s = await snap(); if (of === 1) { saved[i] = s; fs.writeFileSync(file, JSON.stringify(saved)); } else if (i === to - 1) ok(s === saved[i], 'same state as the full run after ' + n); console.log('ok', n, ((Date.now() - t) / 1000).toFixed(1) + 's'); };
const turnTo = async v => { for (let i = 0; i < 4 && await view() !== v; i++) await nav('right'); ok(await view() === v, 'turn to ' + v); };
// Turn until `id` can be clicked, then click it.
const seek = async (id, n = 1) => { let best = null; for (let i = 0; i < 4; i++) { const q = await find(id); if (q?.px >= 26) return hit(id, n); if (q && !(best?.px >= q.px)) best = { px: q.px, v: await view() }; if (!await p.isVisible('#right')) break; await nav('right'); } if (best) { if (await view() !== best.v) await turnTo(best.v); return hit(id, n); } ok(false, `cannot find ${id} from ${await view()}`); };
const look = async (...ids) => { for (const id of ids) { await seek('to:' + id); ok(await view() === id, 'look at ' + id); await pic(id); await nav('back'); } };
const close = () => p.click('#modal .go');
try {
  await steps({ p, out, ok, S, view, hit, go, nav, item, use, flag, has, pic, step, turnTo, seek, look, close, find });
  ok(!errs.length, 'page errors: ' + errs.join('\n')); console.log(`PASS ${size}, ${clicks} clicks. Small targets (px):`, JSON.stringify(small));
} catch (e) { console.log(e.message, '\nitems', await S(() => window.__km.s.inv.join()), errs.join('\n').slice(0, 800)); await S(() => { window.__km.engine.samples = 10; window.__km.engine.dirty(); }); await p.waitForTimeout(3000); await p.screenshot({ path: (process.env.TMPDIR || '/tmp') + '/fail-' + size + '.jpg', type: 'jpeg' }); process.exitCode = 1; }
await b.close(); srv.close();
}
