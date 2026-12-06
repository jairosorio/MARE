/* Sonido de MARE: musica moderna corporativa cuando se forma el logo + campanitas de LINA al entrar.
   Uso: window.mareMusica.play()  -  VOL_MUSICA y VOL (campanitas): 0 = silencio, 1 = maximo */
(() => {
  'use strict';
  const VOL_MUSICA = 0.35;
  let playing = false;
  const SND = (() => {
 const VOL = 0.35;
 let ctx = null, out = null;
 const get = () => {
  try {
   if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); out = ctx.createGain(); out.gain.value = VOL; out.connect(ctx.destination); }
   if (ctx.state === 'suspended') ctx.resume();
   return ctx;
  } catch (e) { return null; }
 };
 const tone = (at, f, dur, g = .25, type = 'sine', f2) => {
  const c = get(); if (!c) return; const t = c.currentTime + at;
  const o = c.createOscillator(), v = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .012); v.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(v); v.connect(out); o.start(t); o.stop(t + dur + .05);
 };
 const whoosh = (at, dur = .7, g = .22, f1 = 300, f2 = 3200) => {
  const c = get(); if (!c) return; const t = c.currentTime + at;
  const n = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(), bp = c.createBiquadFilter(), v = c.createGain(); s.buffer = n; bp.type = 'bandpass'; bp.Q.value = 1.4;
  bp.frequency.setValueAtTime(f1, t); bp.frequency.exponentialRampToValueAtTime(f2, t + dur * .8);
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + dur * .45); v.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(bp); bp.connect(v); v.connect(out); s.start(t); s.stop(t + dur);
 };
 const bell = (at, f, g = .2, dur = 2.2) => { tone(at, f, dur, g, 'sine'); tone(at, f * 2.01, dur * .6, g * .35, 'sine'); tone(at, f * 3.02, dur * .35, g * .15, 'triangle'); };
 const chime = (at, g = .2) => { [1046.5, 1318.5, 1568, 2093].forEach((f, i) => bell(at + i * .11, f, g * (1 - i * .12))); for (let i = 0; i < 8; i++) tone(at + .35 + i * .07, 2600 + Math.random() * 1800, .25, .05, 'sine'); };
 const running = () => !!(get() && ctx.state === 'running');
 return { get, tone, whoosh, bell, chime, running };
})();
  /* Musica moderna corporativa (sintetizada) cuando se forma el logo: al abrir la app y al volver con SALIR.
     Si el navegador no deja sonar sin un toque, suena con el primer toque en la pantalla. */
  let pend = false, sonando = false;
  const corp = () => {
    const c = SND.get(); if (!c) { pend = true; return; }
    if (c.state !== 'running') { pend = true; return; }
    if (sonando) return; sonando = true;
    const out = c.createGain(), comp = c.createDynamicsCompressor(); out.connect(comp); comp.connect(c.destination);
    const t0 = c.currentTime + 0.06, B = 0.5, bars = 4, end = t0 + bars * 4 * B;
    out.gain.setValueAtTime(0, t0); out.gain.linearRampToValueAtTime(VOL_MUSICA, t0 + 0.3);
    out.gain.setValueAtTime(VOL_MUSICA, end - 1.2); out.gain.linearRampToValueAtTime(0.0001, end + 0.8);
    const noise = (() => { const b = c.createBuffer(1, c.sampleRate * 0.4, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })();
    const osc = (t, f, dur, type, g, lp) => { const o = c.createOscillator(), v = c.createGain(); o.type = type; o.frequency.value = f; let n = o;
      if (lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); n = fl; }
      v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + 0.01); v.gain.exponentialRampToValueAtTime(0.0001, t + dur); n.connect(v); v.connect(out); o.start(t); o.stop(t + dur + 0.05); return o; };
    const pad = (t, fs, dur) => fs.forEach(f => [-6, 6].forEach(dt => { const o = c.createOscillator(), v = c.createGain(), fl = c.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt; fl.type = 'lowpass'; fl.frequency.value = 1100;
      v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(0.035, t + 0.35); v.gain.setValueAtTime(0.035, t + dur - 0.2); v.gain.linearRampToValueAtTime(0.0001, t + dur + 0.3);
      o.connect(fl); fl.connect(v); v.connect(out); o.start(t); o.stop(t + dur + 0.4); }));
    const kick = t => { const o = c.createOscillator(), v = c.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
      v.gain.setValueAtTime(0.55, t); v.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(v); v.connect(out); o.start(t); o.stop(t + 0.32); };
    const hit = (t, f, q, dur, g, type) => { const s = c.createBufferSource(), fl = c.createBiquadFilter(), v = c.createGain(); s.buffer = noise; fl.type = type; fl.frequency.value = f; fl.Q.value = q;
      v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(fl); fl.connect(v); v.connect(out); s.start(t); s.stop(t + dur); };
    const F = { C3: 130.81, F3: 174.61, G3: 196, A3: 220, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880 };
    const CH = [['C3', ['C4', 'E4', 'G4'], ['C5', 'E5', 'G5', 'E5']], ['G3', ['D4', 'G4', 'B4'], ['B4', 'D5', 'G5', 'D5']], ['A3', ['C4', 'E4', 'A4'], ['A4', 'C5', 'E5', 'C5']], ['F3', ['C4', 'F4', 'A4'], ['A4', 'C5', 'F4', 'C5']]];
    CH.forEach(([bass, chord, arp], m) => {
      const tb = t0 + m * 4 * B;
      pad(tb, chord.map(n => F[n]), 4 * B);
      [0, 1.5, 2, 3.5].forEach(x => osc(tb + x * B, F[bass] / 2, 0.45, 'triangle', 0.22));
      for (let k = 0; k < 8; k++) osc(tb + k * B / 2, F[arp[k % 4]] || 0, 0.22, 'square', 0.035, 2600);
      if (m > 0) for (let b = 0; b < 4; b++) kick(tb + b * B);
      if (m > 0) [1, 3].forEach(b => hit(tb + b * B, 1800, 0.9, 0.18, 0.28, 'bandpass'));
      for (let b = 0; b < 8; b++) hit(tb + b * B / 2 + B / 4, 8000, 0.7, 0.05, m ? 0.12 : 0.06, 'highpass');
    });
    try { SND.chime(end - t0 - 1.9, 0.16); } catch (e) {}
    setTimeout(() => { sonando = false; try { out.disconnect(); } catch (e) {} }, (end - c.currentTime + 1.2) * 1000);
  };
  const musica = () => { const c = SND.get(); if (!c) return; if (c.state === 'running') corp(); else { pend = true; try { c.resume().then(() => { if (pend && c.state === 'running') { pend = false; corp(); } }); } catch (e) {} } };
  const alToque = () => { if (pend) { pend = false; const c = SND.get(); if (c && c.resume) c.resume().then(corp, corp); else corp(); } };
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, alToque, { capture: true, passive: true }));
  const inicio = () => { if (document.getElementById('intro')) musica(); };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', inicio); else inicio();
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#replay')) setTimeout(inicio, 120); }, true);
  /* Campanitas de LINA cuando aparece Peter (al entrar) */
  const play = () => {
    if (playing) return; playing = true;
    try { if (SND.get()) { SND.chime(.75, .22); SND.tone(.75, 523.25, 2.4, .12); SND.tone(.75, 784, 2.4, .08); } } catch (e) {}
    setTimeout(() => { playing = false; }, 3000);
  };
  window.mareMusica = { play };
})();
