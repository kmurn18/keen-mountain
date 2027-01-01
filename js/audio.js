// All sound is synthesised, so there are no audio files to load.
let ac, out, bed, bedName = '';
export const audio = {
  muted: false,
  start() { if (ac) { ac.resume?.(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.gain.value = this.muted ? 0 : .8; out.connect(ac.destination); if (this.want) this.ambient(this.want); },
  mute(m) { this.muted = m; if (out) out.gain.setTargetAtTime(m ? 0 : .8, ac.currentTime, .05); },
  suspend(p) { if (ac) p ? ac.suspend() : ac.resume(); },
  play(n, a) { if (ac && FX[n]) try { FX[n](ac.currentTime + .01, a); } catch { /* sound is optional */ } },
  ambient(name) {
    this.want = name; if (!ac || bedName === name) return; bedName = name;
    if (bed) { const b = bed; b.g.gain.setTargetAtTime(0, ac.currentTime, .4); setTimeout(() => { b.stop.forEach(s => { try { s.stop(); } catch { /* already stopped */ } }); clearInterval(b.iv); b.g.disconnect(); }, 2000); }
    const g = ac.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(1, ac.currentTime, .8); g.connect(out); bed = { g, stop: [] };
    const cfg = { inside: [.035, 260], fire: [.03, 260], outside: [.12, 520], summit: [.14, 640], lift: [.13, 560], end: [.02, 220], 'storm-in': [.05, 700], 'storm-out': [.16, 1100], cellar: [.028, 190], barn: [.085, 850], drive: [.1, 620], dawn: [.02, 300] }[name] || [.03, 260];
    const n = noise(); n.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = cfg[1]; f.Q.value = .8; const v = ac.createGain(); v.gain.value = cfg[0];
    const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = .09; lg.gain.value = cfg[1] * .45; l.connect(lg).connect(f.frequency); n.connect(f).connect(v).connect(g); n.start(); l.start(); bed.stop.push(n, l);
    if (name === 'drive') { for (const [f0, g0] of [[41, .1], [82.6, .05]]) { const o = ac.createOscillator(), q = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = f0; const lp = ac.createBiquadFilter(); lp.frequency.value = 190; q.gain.value = g0; o.connect(lp).connect(q).connect(g); o.start(); bed.stop.push(o); } }
    if (name === 'lift') { const o = ac.createOscillator(), q = ac.createGain(); o.type = 'triangle'; o.frequency.value = 58; q.gain.value = .09; o.connect(q).connect(g); o.start(); bed.stop.push(o); }
    const eerie = ['storm-in', 'storm-out', 'cellar', 'barn', 'drive'].includes(name), chords = eerie ? [[110, 131, 165], [98, 147, 156], [104, 123, 185], [82, 123, 174]] : name === 'end' || name === 'dawn' ? [[196, 247, 294, 392], [165, 247, 330, 392], [147, 220, 294, 370]] : [[147, 220, 330], [131, 196, 294], [165, 247, 370], [110, 220, 262]]; let i = 0;
    bed.iv = setInterval(() => {
      if (ac.state !== 'running') return; const t = ac.currentTime;
      if (name === 'fire' || name === 'end') for (let k = 0; k < 7; k++) burst(t + Math.random() * 2.6, .02, 1400 + Math.random() * 2200, .05 * Math.random(), g);
      if (i++ % 4 === 0) for (const h of chords[(i >> 2) % chords.length]) pad(t, h, name === 'end' ? .022 : .013, g);
      if (eerie) { const u = Math.random(); if (u < .05) FX.creak(t + Math.random()); else if (u < .11 && name === 'cellar') FX.drip(t); else if (u < .14 && name === 'storm-in') FX.tap(t); } else if (Math.random() < .25) tone(t + Math.random(), [587, 659, 880, 988][Math.floor(Math.random() * 4)], 2.6, .012, 'sine', g);
    }, 2600);
  },
};
let nb; function noise() { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(); s.buffer = nb; return s; }
function tone(t, f, d, v, type = 'sine', to = out, f2) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(to); o.start(t); o.stop(t + d + .05); }
function pad(t, f, v, to) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 4); g.gain.linearRampToValueAtTime(0, t + 11); o.connect(g).connect(to); o.start(t); o.stop(t + 11.2); }
function burst(t, d, f, v, to = out, type = 'bandpass', q = 1) { const s = noise(), b = ac.createBiquadFilter(), g = ac.createGain(); b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(g).connect(to); s.start(t, Math.random() * 2); s.stop(t + d + .05); }
const bellHz = { bear: 220, wolf: 293.7, owl: 370, hare: 493.9 };
const bell = (t, f, v = .22) => [[1, 1, 4], [2.01, .55, 2.6], [2.76, .35, 1.8], [4.1, .18, 1.1], [5.4, .1, .6]].forEach(([m, a, d]) => tone(t, f * m, d, v * a));
const FX = {
  click: t => burst(t, .05, 1900, .22), dial: t => { burst(t, .035, 2600, .2); tone(t, 210, .05, .06, 'square'); },
  step: t => { burst(t, .12, 420, .12); }, snowstep: t => { burst(t, .16, 900, .13); burst(t + .05, .1, 1500, .07); },
  take: t => { tone(t, 520, .14, .1); tone(t + .07, 780, .2, .09); }, no: t => { burst(t, .08, 300, .3); burst(t + .09, .08, 260, .24); },
  open: t => { burst(t, .28, 480, .3); tone(t, 140, .22, .12, 'triangle', out, 90); tone(t + .12, 392, .5, .07); tone(t + .22, 587, .8, .07); },
  match: t => { burst(t, .5, 3200, .22); burst(t + .35, 1.4, 700, .2); }, dig: t => { for (let i = 0; i < 3; i++) burst(t + i * .28, .24, 850, .3); },
  melt: t => { burst(t, .9, 4200, .1); for (let i = 0; i < 4; i++) tone(t + .2 + i * .17, 900 + i * 130, .09, .05, 'sine', out, 600); },
  wear: t => { burst(t, .12, 700, .18); tone(t, 300, .2, .05); }, peg: t => { burst(t, .05, 900, .3); }, tile: t => { burst(t, .04, 1500, .25); tone(t, 330, .06, .05, 'triangle'); },
  power: t => { tone(t, 48, 1.8, .2, 'sawtooth', out, 96); tone(t + .2, 440, .6, .05); tone(t + .35, 660, .9, .05); }, key: t => { burst(t, .04, 3000, .2); burst(t + .1, .05, 1700, .24); },
  cuckoo: t => { for (let i = 0; i < 2; i++) { tone(t + i * .85, 659, .28, .16); tone(t + i * .85 + .32, 523, .38, .16); } }, desk: t => bell(t, 1320, .1), bell: (t, a) => bell(t, bellHz[a]),
  lever: t => { burst(t, .2, 300, .4); tone(t, 70, .4, .2, 'square', out, 50); }, bark: t => { for (const d of [0, .3]) { tone(t + d, 420, .13, .14, 'sawtooth', out, 210); burst(t + d, .1, 900, .12); } },
  radio: (t, k) => { burst(t, 1.1, 1700, .06); if (k === 'waltz') [392, 494, 587, 494, 587, 740, 587, 494].forEach((f, i) => tone(t + i * .24, f, .3, i % 3 ? .035 : .06, 'triangle')); if (k === 'numbers') for (let i = 0; i < 4; i++) { tone(t + i * .55, 880, .12, .06, 'square'); tone(t + i * .55 + .15, 300 + i * 40, .2, .05, 'sawtooth'); } },
  switch: t => { burst(t, .03, 2400, .3); tone(t, 900, .03, .05, 'square'); },
  thunder: (t, k = 1) => { burst(t, 3.4, 110, .9 * k, out, 'lowpass', .6); burst(t + .25, 2.4, 70, .8 * k, out, 'lowpass', .7); burst(t, .5, 600, .16 * k); burst(t + .9, 3, 90, .5 * k, out, 'lowpass', .6); },
  creak: t => { for (let i = 0; i < 9; i++) tone(t + i * .055 + Math.random() * .02, 190 + i * 13, .05, .018, 'sawtooth', out, 150 + i * 12); }, drip: t => tone(t, 1250, .11, .05, 'sine', out, 620), tap: t => { for (let i = 0; i < 3; i++) burst(t + i * .07, .03, 1900, .03); },
  knock: t => { for (let i = 0; i < 3; i++) { burst(t + i * .42, .09, 190, .7); tone(t + i * .42, 92, .12, .2); } }, paper: t => { burst(t, .16, 3600, .1); burst(t + .07, .12, 2500, .08); },
  piano: (t, f) => { [[1, .2, 1.9], [2, .08, 1.2], [3, .035, .8], [4.02, .02, .5]].forEach(([m, v, d]) => tone(t, f * m, d, v, 'triangle')); burst(t, .02, 1500, .06); },
  pulse: (t, n = 1) => { for (let i = 0; i < n; i++) burst(t + i * .07, .025, 2200, .15); }, ring: t => { for (let k = 0; k < 2; k++) for (let i = 0; i < 14; i++) { tone(t + k * 2 + i * .06, 430, .07, .045); tone(t + k * 2 + i * .06, 480, .07, .045); } },
  voice: t => { for (let i = 0; i < 15; i++) { const d = t + i * .21 + Math.random() * .05; burst(d, .15, 700 + Math.random() * 900, .07, out, 'bandpass', 5); tone(d, 250 + Math.random() * 60, .13, .02, 'sawtooth'); } burst(t, 3.6, 2600, .016); },
  spark: t => { for (let i = 0; i < 6; i++) burst(t + i * .035 + Math.random() * .02, .03, 4200, .32); burst(t, .25, 300, .3); }, chime: t => { [0, .55].forEach((d, i) => bell(t + d, i ? 660 : 880, .09)); },
  crank: t => { for (let i = 0; i < 7; i++) { burst(t + i * .17, .12, 240, .5); tone(t + i * .17, 74, .13, .13, 'sawtooth', out, 62); } }, ignite: t => { for (let i = 0; i < 5; i++) { burst(t + i * .17, .12, 240, .5); tone(t + i * .17, 74, .13, .13, 'sawtooth', out, 62); } burst(t + .9, 1.5, 180, .9, out, 'lowpass'); tone(t + .9, 46, 2.2, .24, 'sawtooth', out, 88); },
  pour: t => { for (let i = 0; i < 16; i++) tone(t + i * .1, 260 + Math.random() * 240 + i * 12, .09, .04, 'sine', out, 200); burst(t, 1.7, 900, .05); }, chain: t => { for (let i = 0; i < 9; i++) burst(t + i * .05 + Math.random() * .03, .04, 3800 + Math.random() * 1500, .14); },
  hum: t => { tone(t, 60, 2.2, .12, 'sawtooth'); tone(t, 120, 1.6, .05); }, hymn: t => [330, 392, 440, 392, 330, 294, 330].forEach((f, i) => { tone(t + i * .45, f, .6, .035, 'triangle'); tone(t + i * .45, f / 2, .6, .025, 'triangle'); }), static: t => burst(t, 1.3, 2400, .09),
  waltz: (t, L) => L.forEach((f, i) => tone(t + i * .4, f, .7, .05, 'triangle')), dawn: t => [196, 247, 294, 392, 494].forEach((f, i) => pad(t + i * .5, f, .05, out)),
  finale: t => { ['owl', 'hare', 'bear', 'owl', 'wolf', 'hare', 'bear', 'wolf'].forEach((a, i) => bell(t + 1 + i * .5, bellHz[a], .16)); },
};
