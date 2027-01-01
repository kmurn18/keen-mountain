// Screenshot every view: node tests/shots.mjs <outdir> [state.json] [view,view] [WxH]   (GAME=range/ for RANGE)
import { chromium } from './pw.mjs'; import { serve } from './serve.mjs'; import fs from 'fs';
const [out, stateF, only, size = '960x640'] = process.argv.slice(2), [w, h] = size.split('x').map(Number); fs.mkdirSync(out, { recursive: true });
const srv = await serve(), b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }); let bad = 0;
p.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && !/GPU stall|GL Driver/.test(m.text()))) { bad++; console.log(m.type(), m.text().slice(0, 400)); } }); let up = false; p.on('pageerror', e => { bad++; console.log('PAGE', e.stack.slice(0, 700)); if (!up) process.exit(1); });
await p.goto(srv.url + (process.env.GAME || '') + '?samples=' + (process.env.SAMPLES || 12)); await p.waitForFunction(() => window.__km?.ready, null, { timeout: 90000 }); up = true;
const shot = async n => { await p.waitForFunction(() => { const e = window.__km.engine; return !e.raf && e.n > 0; }, null, { timeout: 120000 }); await p.screenshot({ path: `${out}/${n}.jpg`, quality: 82, type: 'jpeg' }); };
if (!only) await shot('_title'); await p.click('#play');
const st = stateF && stateF !== '-' ? JSON.parse(fs.readFileSync(stateF)) : {}; await p.evaluate(s => { const G = window.__km; Object.assign(G.s, s); if (s.goggles) G.engine.goggles = true; G.engine.torch = !!s.torch; for (const r of Object.values(G.rooms)) r.refresh(); for (const i of s.inv || []) G.give(i, true); }, st);
const views = only ? only.split(',') : await p.evaluate(() => Object.keys(window.__km.views)); const t0 = Date.now();
for (const v of views) { await p.evaluate(v => window.__km.go(v, true), v); await shot(v); }
console.log(views.length, 'views', ((Date.now() - t0) / 1000).toFixed(1) + 's', 'problems', bad); await b.close(); srv.close();
