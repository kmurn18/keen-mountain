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
    const cfg = { inside: [.035, 260], fire: [.03, 260], outside: [.12, 520], summit: [.14, 640], lift: [.13, 560], end: [.02, 220] }[name] || [.03, 260];
    const n = noise(); n.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = cfg[1]; f.Q.value = .8; const v = ac.createGain(); v.gain.value = cfg[0];
    const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = .09; lg.gain.value = cfg[1] * .45; l.connect(lg).connect(f.frequency); n.connect(f).connect(v).connect(g); n.start(); l.start(); bed.stop.push(n, l);
    if (name === 'lift') { const o = ac.createOscillator(), q = ac.createGain(); o.type = 'triangle'; o.frequency.value = 58; q.gain.value = .09; o.connect(q).connect(g); o.start(); bed.stop.push(o); }
    const chords = name === 'end' ? [[196, 247, 294, 392], [165, 247, 330, 392], [147, 220, 294, 370]] : [[147, 220, 330], [131, 196, 294], [165, 247, 370], [110, 220, 262]]; let i = 0;
    bed.iv = setInterval(() => {
      if (ac.state !== 'running') return; const t = ac.currentTime;
      if (name === 'fire' || name === 'end') for (let k = 0; k < 7; k++) burst(t + Math.random() * 2.6, .02, 1400 + Math.random() * 2200, .05 * Math.random(), g);
      if (i++ % 4 === 0) for (const h of chords[(i >> 2) % chords.length]) pad(t, h, name === 'end' ? .022 : .013, g);
      if (Math.random() < .25) tone(t + Math.random(), [587, 659, 880, 988][Math.floor(Math.random() * 4)], 2.6, .012, 'sine', g);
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
  finale: t => { ['owl', 'hare', 'bear', 'owl', 'wolf', 'hare', 'bear', 'wolf'].forEach((a, i) => bell(t + 1 + i * .5, bellHz[a], .16)); },
};
