// How much of the screen each clickable thing gets, in every view it can be used from. Lists anything
// whose best view still gives it less than a fingertip-sized patch. node range/tests/reach.mjs [WxH] [step 0-4]
import { chromium } from '../../tests/pw.mjs'; import { serve } from '../../tests/serve.mjs';
const [w, h] = (process.argv[2] || '1200x800').split('x').map(Number), srv = await serve(), b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } });
await p.goto(srv.url + 'range/?samples=1&res=.1'); await p.waitForFunction(() => window.__km?.ready, null, { timeout: 60000 }); await p.click('#play');
const r = await p.evaluate(async only => {
  const G = window.__km, st = document.getElementById('stage').getBoundingClientRect(), best = {}, all = new Set(); G.engine.dirty = () => {}; G.sfx = () => {}; G.save = () => {};
  const f = k => Object.fromEntries(k.split(' ').filter(Boolean).map(k => [k, 1])), house = 'woke desk bed june cellar drawer clock power oven house dollin';
  // The start, halfway, and near the end, with things still waiting to be picked up; then everything open.
  for (const F of ['woke', house, house + ' out', house + ' out barn cabinet charger piano mail glove', house + ' out barn cabinet gotwrench gotcan charger gotbatt cardoor filled batt wired keyin gate started glove tin wardrobe cells gottorch mail'].filter((_, i) => only == null || i === +only)) { G.s.f = f(F); G.s.torch = true;
    for (const id in G.views) { if (/titleView|dawn|road/.test(id)) continue; G.go(id, true); G.room.refresh(); for (const k in G.room.hots) { const o = G.room.hots[k]; for (const q of o.userData.hots) all.add(q.id); } const sc = G.room.scene; sc.updateMatrixWorld(true); sc.updateMatrixWorld = () => {}; const n = {}, X = Math.round(st.width / 20), Y = Math.round(st.height / 20); for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) { const q = G.pick((x + .5) / X, (y + .5) / Y); if (q) n[q.id] = (n[q.id] || 0) + 1; } delete sc.updateMatrixWorld; for (const k in n) { const s = Math.round(Math.sqrt(n[k] * 400)); if (!(best[k]?.[0] >= s)) best[k] = [s, id]; } } await new Promise(r => setTimeout(r)); }
  return { small: Object.entries(best).filter(([, v]) => v[0] < 26).sort((a, b) => a[1][0] - b[1][0]).map(([k, v]) => `${k} ${v.join(' in ')}`), never: [...all].filter(k => !best[k]), best };
}, process.argv[3]); if (process.env.JSON) console.log(JSON.stringify(r)); else { delete r.best; console.log(`${w}x${h}`, JSON.stringify(r, null, 1)); } await b.close(); srv.close();
