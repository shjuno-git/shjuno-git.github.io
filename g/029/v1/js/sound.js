"use strict";
// 音はすべて WebAudio で合成（素材ファイルなし）。木琴・木・笛
let AC = null, OUT, VERB, NOISE, sndOn = true;
function audio() {
  if (!sndOn) return null;
  if (!AC) {
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    OUT = AC.createDynamicsCompressor(); OUT.connect(AC.destination);
    NOISE = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const n = AC.sampleRate * .9 | 0, ir = AC.createBuffer(2, n, AC.sampleRate);
    for (let c = 0; c < 2; c++) { const b = ir.getChannelData(c); for (let i = 0; i < n; i++) b[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4); }
    VERB = AC.createConvolver(); VERB.buffer = ir; const w = AC.createGain(); w.gain.value = .22; VERB.connect(w).connect(OUT);
  }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function env(t, a, len, v) {
  const e = AC.createGain(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + a); e.gain.exponentialRampToValueAtTime(.0005, t + len);
  e.connect(OUT); e.connect(VERB); return e;
}
function tone(t, f0, f1, len, v, o = {}) {
  const s = AC.createOscillator(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + (o.glide || len));
  s.connect(env(t, o.a || .005, len, v)); s.start(t); s.stop(t + len + .02);
}
function noise(t, len, freq, q, v, o = {}) {
  const s = AC.createBufferSource(); s.buffer = NOISE; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  s.connect(f).connect(env(t, o.a || .003, len, v)); s.start(t, Math.random() * .4, len + .02);
}
const marimba = (t, f, v) => { tone(t, f, f, .5, v); tone(t, f * 3.93, f * 3.93, .12, v * .35); tone(t, f * 9.2, f * 9.2, .04, v * .15); noise(t, .02, 2500, 1, v * .3); };
const wood = (t, f, v) => { tone(t, f * 1.5, f, .09, v, { glide: .015 }); noise(t, .025, f * 3, 4, v * .8); };
const flute = (t, f, len, v) => { tone(t, f * .97, f, len, v, { type: 'triangle', a: .02, glide: .04 }); noise(t, len, f * 1.5, 3, v * .3, { a: .02 }); };
const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
const SFX = {
  click: t => wood(t, 620, .13),
  pick: t => wood(t, 440, .1),
  place: t => { wood(t, 330, .3); flute(t + .07, 1319, .13, .12); },
  run: t => { for (let i = 0; i < 4; i++) wood(t + .22 + i * .085, i % 2 ? 700 : 560, .09); },
  bell: t => { marimba(t + .2, 1319, .12); marimba(t + .36, 1319, .12); },
  cheer: t => { marimba(t, 784, .13); marimba(t + .09, 1047, .15); },
  door: (t, n) => marimba(t, SCALE[Math.min(8, n)], .13),        // 1匹ごとに音が上がる
  hatch: t => { marimba(t + .2, 988, .13); marimba(t + .28, 1319, .13); },
  arrive: t => { wood(t, 300, .2); wood(t + .09, 230, .2); },
  block: t => { wood(t, 190, .22); wood(t + .07, 150, .16); },
  guard: t => { marimba(t, 1175, .1); marimba(t + .07, 1568, .09); },   // 足あとを ふせいだ（ポロン）
  swap: t => { wood(t, 440, .13); wood(t + .16, 620, .13); },
  bonus: t => { marimba(t, 1175, .14); marimba(t + .1, 1568, .16); },
  lose: t => { wood(t, 330, .2); wood(t + .16, 262, .2); wood(t + .36, 196, .24); },
  win: t => { [0, .07, .14].forEach((d, i) => wood(t + d, 300 + i * 90, .2));[[523, .3], [784, .3], [1319, .3], [784, .5], [1047, .6], [1568, .72]].forEach(([f, d]) => marimba(t + d, f, .16)); },
};
let mute = false;   // 撮影・早送りのとき
function sfx(k, n) { if (mute || !audio()) return; try { SFX[k](AC.currentTime + .01, n); } catch (e) { } }
