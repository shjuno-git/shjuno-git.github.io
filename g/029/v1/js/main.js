"use strict";
// あつまれたっピッ！ — 画面・入力・手ほどき。規則は core.js、絵は art.js、音は sound.js、言葉は i18n.js
// ふりーむ版の決まり: 外のURLを書かない。GitHub 版だけの処理は // [GH] 〜 // [/GH] で囲む。
{
let S = 1, dpr = 1;
// Android の X(アプリ内ブラウザ)は下に欄が重なるのに高さが知らされない
const PAD_Q = /[?&]pad=(\d+)/.exec(location.search);
const PAD_B = PAD_Q ? +PAD_Q[1] : /TwitterAndroid/i.test(navigator.userAgent) ? 200 : 0;
const SAFE = document.createElement('div');
SAFE.style.cssText = 'position:fixed;left:0;bottom:0;width:1px;height:env(safe-area-inset-bottom,0px);visibility:hidden;pointer-events:none';
document.body.appendChild(SAFE);
function fit() {
  const vv = window.visualViewport, vw = vv ? vv.width : innerWidth, vh = vv ? vv.height : innerHeight, pad = Math.max(PAD_B, SAFE.offsetHeight);
  S = Math.min(vw / W, (vh - pad) / H); dpr = window.devicePixelRatio || 1;
  cv.style.width = W * S + 'px'; cv.style.height = H * S + 'px';
  cv.style.left = Math.round((vw - W * S) / 2) + 'px'; cv.style.top = Math.round(Math.max(0, (vh - pad - H * S) / 2)) + 'px';
  cv.width = Math.round(W * S * dpr); cv.height = Math.round(H * S * dpr);
}
addEventListener('resize', fit); if (window.visualViewport) visualViewport.addEventListener('resize', fit); fit();

// ---------- 保存・言葉 ----------
const LS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('tappi_' + k)); localStorage.setItem('tappi_' + k, JSON.stringify(v)); } catch (e) { return null; } };
let lang = LS('lang') || ((navigator.language || 'ja').startsWith('ja') ? 'ja' : 'en');
sndOn = LS('snd') !== false;
let reached = LS('reached') || 0, best = LS('best') || [], seen = LS('seen') || {};
const mark = k => { seen[k] = 1; LS('seen', seen); };
const T = k => TX[lang][k], F = (k, ...a) => T(k).replace(/\{(\d)\}/g, (_, i) => a[i]);

// ---------- 状態 ----------
let scene = 'title', sceneT = 0, menu = false, intro = 0, introT = 0, peek = false;
let G = null, TU = null;                    // TU: 手ほどき {i, done, wrong, t}
let A = null;                               // 動いている手 {steps, i, t, fast}
let V = { got: 0, pop: 0, cur: 0, nxt: 0, spots: [], spotT: 0, banner: 0, notes: [] };
let sel = null, pv = null, held = false, useSwap = false, pickA = null, coach = null, coachN = 0, overT = 0, res = null;

const HOLD = 430, GAP = 85, FLY = 520;
const durOf = s => ({ place: 170, move: 640, hatch: 760, arrive: s.block && s.block.length ? 560 : 460, swap: 320 })[s.t] || Math.max(HOLD + (s.num - 1) * GAP + FLY, s.hatch.length ? 900 : 0);

function begin(st) {
  G = newStage(st); TU = null; scene = 'play'; sceneT = 0; resetView(); V.banner = 1900;
  const k = [0, ICE, BELL, EGG, 0][st]; if (k && !seen['i' + k]) openIntro(k);
}
function resetView() {
  A = null; sel = pv = pickA = coach = res = null; held = useSwap = menu = peek = false; intro = 0; overT = 0;
  V = { got: 0, pop: 0, cur: G.cur, nxt: G.nxt, spots: G.spots, spotT: 0, banner: 0, notes: [] };
}
function openIntro(k) { intro = k; introT = 0; }
function play(steps) { A = { steps, i: 0, t: 0, fast: 1, n: 0 }; sel = pv = null; held = false; cue(); }
function cue() {
  const s = A.steps[A.i];
  if (s.t === 'place') sfx('place');
  else if (s.t === 'move') { sfx('run'); if (s.moves.some(([f]) => s.b[f] === BELL)) sfx('bell'); }
  else if (s.t === 'home') { sfx('cheer'); if (s.hatch.length) sfx('hatch'); if (s.lucky) note(T('lucky'), 180, 318, 34, YEL); }
  else if (s.t === 'arrive') { if (s.adds.length) sfx('arrive'); if (s.block.length) sfx('guard'); }
  else sfx(s.t);
}
function note(t, x, y, size, col) { V.notes.push({ t, x, y, size, col, a: 0 }); }

// ---------- 手ほどき：1段1操作、失敗しない ----------
const LESSON = [
  { cur: 1, nxt: 3, b: { 2: 1, 10: 1, 14: 1, 22: 4, 6: 2, 20: 3 }, spots: [], ok: 12 },
  { cur: 2, nxt: 3, b: { 1: 2, 15: 2, 19: 2, 7: 1, 23: 3 }, spots: [], ok: 16, free: true },
  { cur: 3, nxt: 1, b: { 3: 1, 15: 2, 22: 1 }, spots: [{ i: 11, k: 4 }, { i: 18, k: 2 }], ok: 11 },
];
function lesson(i) {
  const L = LESSON[i], b = Array(N * N).fill(0); for (const k in L.b) b[k] = L.b[k];
  G = { st: 0, board: b, cur: L.cur, nxt: L.nxt, spots: L.spots, got: 0, moves: 0, swaps: 1, hold: 0, carry: 0, over: null };
  TU = { i, done: false, wrong: 0, t: 0 }; scene = 'play'; sceneT = 0; resetView();
}
function endLesson() { mark('tut'); begin(0); }
function lessonPut(c) {
  const L = LESSON[TU.i], p = plan(G.board, c, G.cur);
  if (c !== L.ok) { if (L.free) { TU.wrong++; const m = Math.max(0, ...groups(p.b, G.cur).map(q => q.length)); TU.msg = F('t2m', Math.max(1, MIN - m)); TU.t = 4000; sfx('block'); } return; }
  G.board = p.b; arrive(G, p.steps); G.cur = L.nxt; G.spots = []; TU.msg = null; play(p.steps);
}

// ---------- 1手 ----------
function put(c) {
  if (TU) return lessonPut(c);
  if (coach) { if (--coachN <= 0) coach = null; }
  play(turn(G, c));
}
function doSwap(i, j) { useSwap = false; pickA = null; play(swapTurn(G, i, j)); }
function settled() {                        // 動きが終わった
  const p0 = A.steps[0]; V.from = p0.t === 'place' ? p0.at : null; A = null; V.got = G.got; V.cur = G.cur; V.nxt = G.nxt; V.spots = G.spots; V.spotT = 0;
  if (TU) { TU.done = true; TU.t = 0; return; }
  if (G.over) { overT = .001; return; }
  const free = empties(G.board).length;
  if (!seen.swap && G.swaps && free <= 6 && rescue(G.board)) { mark('swap'); coach = 'swap'; coachN = 1; }
  else if (!seen.stock && G.moves >= 2 && !coach) { mark('stock'); coach = 'stock'; coachN = 2; }
}
function finishStage() {
  scene = 'result'; sceneT = 0;
  if (G.over === 'lose') { res = { win: false, tip: (Math.random() * 3) | 0 }; sfx('lose'); return; }
  const old = best[G.st] || 0, st = G.st;
  if (!old || G.moves < old) best[st] = G.moves;
  reached = Math.max(reached, Math.min(STAGES.length - 1, st + 1)); LS('best', best); LS('reached', reached);
  res = { win: true, final: st === STAGES.length - 1, stars: starsOf(st, G.moves), rec: !!old && G.moves < old };
  sfx('win');
}

// ---------- 進める ----------
function update(dt) {
  const ms = dt * 1000; NOW += ms; sceneT += dt; introT += ms;
  V.pop = Math.max(0, V.pop - dt * 5); V.spotT += ms; if (!intro) V.banner -= ms;
  V.notes = V.notes.filter(n => (n.a += dt) < 1.2);
  if (TU) TU.t += TU.done || !TU.msg ? ms : -ms; if (TU && TU.msg && TU.t <= 0) { TU.msg = null; TU.t = 0; }
  if (scene !== 'play' || menu || intro) return;
  if (A) {
    const s = A.steps[A.i]; A.t += ms * A.fast * (TU ? .7 : 1);
    if (s.t === 'home') {                    // 1匹ずつ おうちに着く
      let n = 0; while (n < s.num && A.t >= HOLD + n * GAP + FLY * .96) n++;
      while (A.n < n) { V.got++; V.pop = 1; sfx('door', A.n); A.n++; }
    }
    if (A.t >= durOf(s)) {
      if (s.bonus) { note(T('swapPlus'), 92, 545, 20, YEL); sfx('bonus'); }
      A.i++; A.t = 0; A.n = 0; if (A.i < A.steps.length) cue(); else settled();
    }
  } else if (overT) { overT += dt; if (overT > .55) finishStage(); }
}

// ---------- ボタン ----------
let btns = []; const PRESS = {};
function hit(x, y, w, h, fn) { btns.push({ x, y, w, h, fn }); }
function button(label, x, y, w, h, fn, o = {}) {
  const key = label + x + ',' + y, p = clamp(1 - (NOW - (PRESS[key] || -999)) / 150), dy = p * 3;
  rr(x, y + 4, w, h, o.r || 16, INK); rr(x, y + dy, w, h, o.r || 16, o.fill || WHITE, INK, 3);
  text(label, x + w / 2, y + h / 2 + 1 + dy, o.size || 16, o.color || INK, { max: w - 14, w: 800 });
  btns.push({ x: x - 3, y: y - 3, w: w + 6, h: h + 8, fn: () => { PRESS[key] = NOW; sfx('click'); fn(); } });
}
const modal = () => { btns = []; hit(0, 0, W, H, () => { }); };   // 下のボタンを押せなくする

// ---------- 盤の動き ----------
let HX = 332, HY = 38;                      // おうちの場所（見本では盤の横）
function drawStep(s, ms) {
  const t = clamp(ms / durOf(s));
  if (s.t === 'place') {
    pieces(s.b, new Set([s.at])); const u = ease(t);
    piece(s.b[s.at], 180 + (px(s.at) - 180) * u, 100 + (py(s.at) - 100) * u - Math.sin(u * Math.PI) * 26, PS); return;
  }
  if (s.t === 'move') {
    const mv = new Map(s.moves), x0 = px(s.at), y0 = py(s.at), w = clamp(t / .3);
    pieces(s.b, new Set([...mv.keys(), s.at]));
    if (t < .55) s.moves.forEach(([f]) => {   // 音の波が 寄ってくる子へ のびる
      const dx = px(f) - x0, dy = py(f) - y0, d = Math.hypot(dx, dy), an = Math.atan2(dy, dx);
      for (let n = 0; n < 3; n++) { const r = d * w - n * 18; if (r < 26) continue; g.globalAlpha = (1 - n * .25) * (1 - clamp((t - .4) / .15)); g.beginPath(); g.arc(x0, y0, r, an - Math.min(.6, 22 / r), an + Math.min(.6, 22 / r)); g.lineCap = 'round'; paint(null, RED, 6 - n); g.globalAlpha = 1; }
    });
    const hop = clamp((t - .2) / .18), u = ease(clamp((t - .38) / .55)), puff = t < .5 ? Math.sin(clamp(t / .5) * Math.PI) : 0;
    piece(s.b[s.at], x0, y0, PS, { sx: 1 + puff * .1, sy: 1 + puff * .06 });
    s.moves.forEach(([f, to]) => {
      let x = px(f) + (px(to) - px(f)) * u, y = py(f) + (py(to) - py(f)) * u, o = {};
      if (hop > 0 && hop < 1) { y -= Math.sin(hop * Math.PI) * 16; o = { sx: .92, sy: 1.1 }; }
      if (u > 0 && u < 1) { y -= Math.abs(Math.sin(u * Math.PI * 3)) * 9; o.rot = Math.sin(u * 18) * .1; }
      piece(s.b[f], x, y, PS, o);
      if (t > .2 && t < .5) text('!', x + 22, y - 24, 26, RED, { edge: WHITE, w: 900 });
    });
    if (t < .7) faded(1 - clamp((t - .55) / .15), x0 - 80, y0 - 84, 160, 80, () => {
      const k = back(t / .2); at(x0 + 12, y0 - 42, k, k, -.18, whistleArt); text(T('piyo') + '!', x0 - 28, y0 - 44, lang === 'ja' ? 22 : 17, RED, { edge: WHITE, w: 900 });
    });
    return;
  }
  if (s.t === 'swap') {
    const u = ease(t), lift = Math.sin(u * Math.PI) * 18; pieces(s.b, new Set([s.a, s.z]));
    for (const [f, to, d] of [[s.a, s.z, -1], [s.z, s.a, 1]]) piece(s.b[f], px(f) + (px(to) - px(f)) * u, py(f) + (py(to) - py(f)) * u + d * lift, PS); return;
  }
  if (s.t === 'hatch') { pieces(s.b, new Set(s.cells)); s.cells.forEach(i => hatchFx(i, s.k, t)); return; }
  if (s.t === 'arrive') {
    pieces(s.b, new Set(s.adds));
    const v = clamp(ms / 420);
    s.adds.forEach(i => piece(s.b[i], px(i), py(i) - (1 - v) * 46 - Math.abs(Math.sin(v * 6.28)) * 12 * (1 - v), PS * (.45 + .55 * v)));
    s.block.forEach(p => {                   // ふせいだ足あと：隅の小さな足あとが ポンと はじけて 星になる（いいことなので あっさり明るく）
      const q = clamp(ms / 520), x = px(p.i) + 25, y = py(p.i) - 25;
      if (q < .35) { const k = back(q / .35) * (1 - q / .35 * .3); at(x, y, k, k, 0, () => { oval(0, 0, 18, 18, WHITE, SUB, 2.5); at(0, -1, .52, .52, 0, () => spotArt(p, 0, 0)); }); }
      else { const e = (q - .35) / .65; for (let n = 0; n < 5; n++) { const a = n / 5 * 6.283 - 1.57, r = 6 + e * 24; star(x + Math.cos(a) * r, y + Math.sin(a) * r, 8.5 * (1 - e * .6), YEL); } }
    });
    return;
  }
  // home：にっこりして はねて、1匹ずつ おうちへ
  const gone = new Set([...s.cells, ...s.flee, ...s.hatch.map(h => h.i)]); pieces(s.b, gone);
  const keep = s.b.map((k, i) => s.cells.includes(i) && ms < HOLD ? k : 0); links(keep, new Set());
  const u = clamp((ms - HOLD) / 420);
  s.hatch.forEach(h => hatchFx(h.i, h.k, clamp(ms / 880)));
  s.flee.forEach(i => faded(1 - u, px(i) - 50, py(i) - 50, 100, 100, () => piece(BELL, px(i) + Math.sin(u * 34) * 4, py(i), PS)));
  s.cells.filter(i => s.b[i] === ICE).forEach(i => {
    if (!u) return piece(ICE, px(i), py(i), PS);
    for (let n = 0; n < 7; n++) { const a = n * .9 + .3, q = 10 * (1 - u); rr(px(i) + Math.cos(a) * u * 56 - q / 2, py(i) + Math.sin(a) * u * 56 - q / 2 + u * u * 30, q, q, 2, '#e9f9ff', '#57b1d8', 2); }
  });
  const q = s.cells.filter(i => s.b[i] !== ICE);
  q.forEach((i, j) => {
    const t0 = ms - HOLD - j * GAP, x = px(i), y = py(i);
    if (t0 < 0) { const h = Math.abs(Math.sin((ms / 210 + j * .25) * Math.PI)); piece(s.b[i], x, y - h * 13, PS, { mood: 'happy', sy: 1 + h * .06 }); return; }
    const v = clamp(t0 / FLY); if (v >= 1) return;
    if (t0 < 380) for (let n = 0; n < 5; n++) { const a = n * 1.257 - .4, w = t0 / 380; star(x + Math.cos(a) * (14 + w * 32), y + Math.sin(a) * (14 + w * 32), 8 * (1 - w) + 1, YEL); }
    const e = v * v * (3 - 2 * v), X = x + (HX - x) * e, Y = y + (HY - y) * e - Math.sin(e * Math.PI) * 34;
    piece(s.b[i], X, Y, PS * (1 - e * .62), { mood: 'happy', rot: Math.sin(v * 16) * .16 });
  });
  if (ms < HOLD + 500 && ms > 60) {
    const cx = q.reduce((a, i) => a + px(i), 0) / q.length, cy = Math.min(...q.map(py)), k = back((ms - 60) / 220);
    faded(1 - clamp((ms - HOLD - 250) / 250), 0, cy - 100, W, 120, () => at(Math.max(96, Math.min(264, cx)), Math.max(130, cy - 46), k, k, -.04, () => text(F('goN', q.length), 0, 0, q.length > 4 ? 29 : 25, YEL, { edge: INK, w: 900 })));
  }
}
// たまご → ふるえて → 割れて生まれる
function hatchFx(i, k, t) {
  const x = px(i), y = py(i);
  if (t < .55) { piece(EGG, x, y, PS, { rot: Math.sin(t * 50) * .12 * (t / .55) }); return; }
  const w = (t - .55) / .45;
  for (let n = 0; n < 7; n++) { const a = n * .9, r = 5 * (1 - w); oval(x + Math.cos(a) * w * 42, y + Math.sin(a) * w * 42, r, r, '#fffdf4', INK, 1.6); }
  piece(k, x, y, PS * (1 + .25 * Math.sin(w * Math.PI)), { mood: 'happy' });
}

// ---------- 見本（タイトル・新しいなかま）：本番と同じ計算・同じ絵 ----------
const DEMO = {
  0: { cur: 1, at: 18, b: { 8: 1, 16: 1, 19: 1, 23: 1, 3: 2, 15: 3, 0: 3, 6: 4, 21: 2 } },
  [ICE]: { cur: 1, at: 12, b: { 11: 1, 13: ICE, 14: 1, 2: 1, 5: 3, 21: 2 } },
  [BELL]: { cur: 2, at: 12, b: { 10: BELL, 2: 1, 24: 3 }, spots: [{ i: 20, k: 1 }, { i: 18, k: 3, extra: 1 }, { i: 4, k: 2, extra: 1 }] },
  [EGG]: { cur: 3, at: 12, b: { 10: EGG, 2: 3, 14: 3, 5: 1, 23: 2 } },
};
function demo(id, x, y, sc, time) {
  const d = DEMO[id]; if (!d.p) { const b = Array(N * N).fill(0); for (const k in d.b) b[k] = d.b[k]; d.s = b; d.p = plan(b, d.at, d.cur); d.len = d.p.steps.reduce((a, s) => a + durOf(s), 0); }
  const PRE = 700, UP = 2000, t0 = time % (UP + d.len + (d.spots ? 2600 : 1100)); let t = t0, phase = 0;
  g.save(); g.translate(x, y); g.scale(sc, sc); g.translate(-180, -(BY - 8)); sheet(); HX = 391; HY = 462; house(HX, HY, 1.1, 0);
  if (t < UP) {
    if (t > PRE) preview(d.p, d.at, d.cur, d.s, []); else pieces(d.s);
    const k = 1 - ease(clamp(t / PRE)); hand(px(d.at) + 16 + k * 60, py(d.at) + 14 + k * 60, t > PRE ? 1 : 0);
  } else {
    t -= UP; phase = 1; let done = true;
    for (const s of d.p.steps) { const l = durOf(s); if (t < l) { if (s.t === 'home') phase = 2; drawStep(s, t); done = false; break; } t -= l; }
    if (done) { phase = 2; pieces(d.p.b); if (d.spots) { d.spots.forEach((p, n) => popSpot(p, t - n * 180, px(d.p.bells[0]), py(d.p.bells[0]))); } }
  }
  g.restore(); HX = 332; HY = 38; return phase;
}
function popSpot(p, t, fx, fy) {
  if (t < 0) return;
  if (p.extra && fx !== undefined) { const u = clamp(t / 420), e = ease(u); if (u < 1) { pawMark(fx + (px(p.i) - fx) * e, fy + (py(p.i) - fy) * e - Math.sin(u * Math.PI) * 46, 12, RED, WHITE); return; } t -= 420; }
  const k = back(t / 260); at(px(p.i), py(p.i), k, k, 0, () => spotArt(p, 0, 0));
}
// 押しているあいだ：だれが来るか・何匹帰るか
function preview(p, c, cur, b, spots) {
  const h = p.steps.find(s => s.t === 'home');
  pieces(b, new Set());
  faded(.65, px(c) - 45, py(c) - 45, 90, 90, () => piece(cur, px(c), py(c), PS));
  ring(c, RED, 5);
  if (h) h.cells.forEach(i => { if (i !== c) ring(i, h.b[i] === ICE ? '#57b1d8' : ORG, 6, 1); }); if (h) ring(c, ORG, 6, 1);
  p.eggs.forEach(i => { ring(i, '#2fa04a', 5); piece(cur, px(i) + 19, py(i) - 19, 28); });
  p.moves.forEach(([f, t]) => arrow(f, t));
  spots.forEach(q => { if (p.b[q.i]) blockMark(q); });
}

// ---------- 場面：タイトル ----------
function sceneTitle() {
  lawn();
  const s = T('title');
  if (lang === 'ja') { // 「ピッ！」だけ 笛の音らしく 赤で とび出す
    g.font = `900 38px ${FONT}`; const a = 'あつまれたっ', b = 'ピッ！', wa = g.measureText(a).width, wb = g.measureText(b).width * 1.12, x0 = 180 - (wa + wb) / 2;
    text(a, x0, 58, 38, WHITE, { edge: INK, w: 900, align: 'left', ew: 10 });
    const j = Math.max(0, Math.sin(NOW / 260)) * 3; at(x0 + wa + wb / 2, 54 - j, 1.12, 1.12, -.07, () => text(b, 0, 0, 38, RED, { edge: WHITE, w: 900, ew: 11 }));
  } else text(s, 180, 58, 33, WHITE, { edge: INK, w: 900, max: 330, ew: 9 });
  text(T('catch'), 180, 97, 15, INK, { max: 330, w: 800 });
  const ph = demo(0, 180, 122, .74, NOW);
  text(T(ph < 2 ? 'demo1' : 'demo2'), 180, 407, 16, INK, { max: 330, w: 800, edge: '#e9f8d8', ew: 5 });
  const go = !seen.tut ? () => lesson(0) : () => begin(reached);
  button(reached ? F('cont', reached + 1) : T('start'), 70, reached ? 430 : 456, 220, 54, go, { size: 21, fill: YEL, r: 27 });
  if (reached) for (let n = 0; n < 5; n++) {
    const x = 34 + n * 61, ok = n <= reached, b = best[n];
    rr(x, 502, 48, 52, 12, ok ? WHITE : 'rgba(255,255,255,.45)', ok ? INK : '#5f9a38', 2.5);
    text('' + (n + 1), x + 24, 519, 20, ok ? INK : '#5f9a38', { w: 800 });
    if (ok) for (let q = 0; q < 3; q++) star(x + 10 + q * 14, 541, 6, b && q < starsOf(n, b) ? YEL : '#d9e2d4');
    if (ok) hit(x - 3, 499, 54, 58, () => { sfx('click'); begin(n); });
  }
  button(T('how'), 14, 584, 106, 36, () => lesson(0), { size: 14, r: 12 });
  button(T(sndOn ? 'sndOn' : 'sndOff'), 127, 584, 106, 36, flipSnd, { size: 14, r: 12 });
  button(T('langB'), 240, 584, 106, 36, () => { lang = lang === 'ja' ? 'en' : 'ja'; LS('lang', lang); document.title = T('title'); }, { size: 14, r: 12 });
}
function flipSnd() { sndOn = !sndOn; LS('snd', sndOn); if (sndOn) sfx('click'); }

// ---------- 場面：あそぶ ----------
function header() {
  if (TU) { text(F('tTag', TU.i + 1), 16, 30, 18, INK, { align: 'left', w: 800 }); house(332, 38, 1, V.pop); button(T('tSkip'), 216, 12, 80, 34, endLesson, { size: 14, r: 12 }); return; }
  const goal = STAGES[G.st].t, left = Math.max(0, goal - V.got);
  rr(10, 12, 38, 38, 11, WHITE, INK, 2.8); for (const y of [23, 31, 39]) line([[20, y], [38, y]], INK, 3.4); hit(4, 4, 50, 52, () => { sfx('click'); menu = true; look(null); });
  text(F('stage', G.st + 1), 60, 18, 14, INK, { align: 'left', w: 800 });
  text(left ? F('left', left) : T('goal'), 302, 18, 17, left ? INK : RED, { align: 'right', w: 900 });
  rr(58, 32, 246, 18, 9, WHITE, INK, 2.8);
  const w = 246 * Math.min(1, V.got / goal); if (w > 2) { g.save(); g.beginPath(); g.roundRect(59.4, 33.4, 243.2, 15.2, 7.6); g.clip(); g.fillStyle = ORG; g.fillRect(59, 33, w, 17); const gh = pv ? pv.home : 0; if (gh) { g.globalAlpha = .55 + .3 * Math.sin(NOW / 140); g.fillStyle = YEL; g.fillRect(59 + w, 33, 246 * gh / goal, 17); g.globalAlpha = 1; } g.restore(); }
  house(332, 38, 1, V.pop);
}
function tray() {
  const fly = A && A.steps[0].t === 'place', a = fly && A.i > 0 ? 1 : 0;
  oval(180, 124, 42, 9, '#6fb93f');
  const c = fly ? (a ? G.cur : 0) : V.cur, n = fly && a ? G.nxt : V.nxt;
  if (c) { const k = a && A.i === 1 ? back(A.t / 260) : 1; piece(c, 180, 100, 64 * k); if (k > .9 && !A) at(194, 121, .72, .72, .1, whistleArt); }
  text(T('now'), 112, 100, 15, INK, { w: 800, max: 62 }); line([[138, 100], [146, 100]], INK, 3);
  rr(239, 80, 92, 42, 14, 'rgba(255,255,255,.75)', INK, 2.2); text(T('next'), 264, 101, 13, INK, { w: 800, max: 40 }); piece(n, 305, 101, 34);
}
function scenePlay() {
  lawn(); header(); tray(); sheet();
  if (A) {
    const s = A.steps[A.i], late = A.steps.findIndex(q => q.t === 'arrive');
    if (s.t !== 'arrive' && (late < 0 || A.i < late)) V.spots.forEach(p => { if (!s.b[p.i]) spotArt(p); });
    drawStep(s, A.t);
  } else {
    if (!G.over) V.spots.forEach((p, n) => { if (!G.board[p.i]) TU ? spotArt(p) : popSpot(p, V.spotT - n * 90, V.from === null ? undefined : px(V.from), V.from === null ? 0 : py(V.from)); });
    if (pv) preview(pv, sel, G.cur, G.board, V.spots); else pieces(G.board);
    if (useSwap) swapDraw();
  }
  if (TU) return lessonDraw();
  buttonsLow(); guide();
  V.notes.forEach(n => faded(1 - clamp((n.a - .8) / .4), 0, n.y - 70, W, 110, () => { const k = back(n.a / .25); at(n.x, n.y - n.a * 22, k, k, 0, () => text(n.t, 0, 0, n.size, n.col, { edge: INK, w: 900 })); }));
  if (V.banner > 0 && !intro) {
    const k = V.banner > 1600 ? back((1900 - V.banner) / 300) : V.banner < 250 ? V.banner / 250 : 1;
    at(180, 320, 1, k, 0, () => { rr(-190, -52, 380, 104, 0, YEL, INK, 4); text(F('stage', G.st + 1), 0, -23, 19, INK, { w: 800 }); text(F('banner', STAGES[G.st].t), 0, 14, 27, INK, { w: 900, max: 320 }); });
  }
  if (intro) introDraw(); if (menu) menuDraw();
}
function buttonsLow() {
  const off = !G.swaps;
  faded(off ? .5 : 1, 8, 556, 172, 80, () => {
    rr(14, 566, 160, 62, 16, INK); rr(14, 562, 160, 62, 16, useSwap ? YEL : WHITE, INK, 3);
    for (const [y, d] of [[585, 1], [601, -1]]) { line([[46 - 14 * d, y], [46 + 14 * d, y]], BLUE, 5); line([[46 + 7 * d, y - 7], [46 + 14 * d, y], [46 + 7 * d, y + 7]], BLUE, 5); }
    text(useSwap ? T('swapOff') : T('swap'), 120, 583, 18, INK, { w: 800, max: 92 }); text(F('swapN', G.swaps), 120, 606, 13, SUB, { max: 92 });
  });
  rr(186, 566, 160, 62, 16, INK); rr(186, 562, 160, 62, 16, WHITE, INK, 3);
  g.setLineDash(G.hold ? [] : [5, 5]); rr(197, 570, 46, 46, 12, '#e8f5dc', SUB, 2); g.setLineDash([]); piece(G.hold, 220, 593, 42);
  text(T(G.hold ? 'stockIn' : 'stock'), 294, 593, 17, INK, { w: 800, max: 90 });
  if (A || G.over) return;
  if (!off) hit(10, 558, 168, 76, () => { sfx('pick'); useSwap = !useSwap; pickA = null; if (coach === 'swap') coach = null; });
  hit(182, 558, 168, 76, () => { sfx('pick'); stockSwap(G); V.cur = G.cur; V.nxt = G.nxt; useSwap = false; if (coach === 'stock') coach = null; });
}
function msg(t, y = 530, size = 16, col = INK) { text(t, 180, y, size, col, { max: 344, w: 800, edge: '#e9f8d8', ew: 5 }); }
function glowBtn(x) { const a = 3 + Math.sin(NOW / 160) * 3; rr(x - a, 562 - a, 160 + a * 2, 62 + a * 2, 18, null, RED, 5); }
function guide() {                           // 盤とボタンの間の1行。いちばん大事なものだけ
  if (A || G.over || intro) return;
  if (pv) {
    if (pv.home) msg(F('goN', pv.home), 518, 21, '#c32c22'); else if (G.st === 0 && G.moves < 4) msg(T('put'), 518, 14);
    if (pv.paws) msg(F('pawsN', pv.paws), 543, 14); else if (V.spots.some(p => pv.b[p.i])) msg(T('blocked'), 543, 14); else if (G.st === 0) msg(T('none'), 543, 14);
    return;
  }
  if (useSwap) return msg(T(pickA !== null ? 'sw2' : empties(G.board).length ? 'sw1' : 'sw0'));
  if (!empties(G.board).length) { msg(T('full'), 530, 16, '#c32c22'); glowBtn(14); return; }
  if (coach) {
    const x = coach === 'stock' ? 186 : 14, l = T(coach === 'stock' ? 'cStock' : 'cSwap'), bx = coach === 'stock' ? 130 : 14, j = Math.sin(NOW / 220) * 2; glowBtn(x);
    rr(bx, 502 + j, 216, 46, 13, WHITE, INK, 3); g.beginPath(); g.moveTo(x + 70, 547 + j); g.lineTo(x + 80, 558 + j); g.lineTo(x + 90, 547 + j); paint(WHITE, INK, 3); rr(x + 69, 542 + j, 22, 5, 0, WHITE);
    text(l[0], bx + 108, 515 + j, 14, INK, { max: 200, w: 800 }); text(l[1], bx + 108, 534 + j, 14, INK, { max: 200, w: 800 }); return;
  }
  const ex = V.from === null || V.from === undefined ? 0 : V.spots.filter(p => p.extra).length;   // ふえた理由を その場で言う
  if (G.st < 2 && ex) msg(F('exN', ex), 530, 15, '#c32c22'); else if (G.st === 0) msg(T('pawHint'), 530, 15);
}
function swapDraw() {
  const r = !empties(G.board).length && pickA === null && rescue(G.board);
  if (r) r.forEach(i => ring(i, RED, 5, 1 + Math.sin(NOW / 160) * 2));
  if (pickA === null) return; ring(pickA, RED, 6);
  around(pickA).forEach(i => { if (canSwap(G.board, pickA, i)) ring(i, clears(swapped(G.board, pickA, i)).length ? ORG : BLUE, 4, Math.sin(NOW / 160) * 1.5); });
}
function lessonDraw() {
  const L = LESSON[TU.i], k = 't' + (TU.i + 1);
  const hint = !TU.done && !A && (!L.free || TU.wrong >= 2 || (!TU.msg && TU.t > 9000));
  if (hint && sel !== L.ok) { ring(L.ok, RED, 6, 1 + Math.sin(NOW / 160) * 3); hand(px(L.ok) + 22, py(L.ok) + 24 + Math.abs(Math.sin(NOW / 260)) * 8, 0); }
  if (L.free && !TU.done && !A && !pv && TU.t < 9000 && !TU.wrong) { const u = (NOW / 2400) % 1, e = ease(clamp(u * 1.3)); faded(1 - clamp((u - .8) / .2), 0, BY, W, 400, () => hand(50 + e * 230, 312, 1)); }
  rr(12, 508, 336, 122, 18, WHITE, INK, 3);
  const l = TU.done ? T(k + 'd') : TU.msg ? [TU.msg, TU.wrong >= 2 ? T('t2h') : ''] : T(k);
  if (A) { const q = A.steps[A.i].t; return text(T(q === 'home' ? 'demo2' : q === 'arrive' ? 'tArr' : A.steps.length > 1 && A.steps[1].t === 'move' ? 'demo1' : 'tPut'), 180, 568, 17, INK, { max: 316, w: 800 }); }
  const y = TU.done ? 530 : 553; text(l[0], 180, y, 17, TU.done ? '#c32c22' : INK, { max: 316, w: 800 }); text(l[1], 180, y + 25, 15, INK, { max: 316 });
  if (pv && pv.home) text(F('goN', pv.home), 180, 606, 18, '#c32c22', { w: 900 });
  if (TU.done) button(T(TU.i < 2 ? 'tNext' : 'tGo'), 100, 576, 160, 40, () => TU.i < 2 ? lesson(TU.i + 1) : endLesson(), { fill: YEL, size: 18, r: 20 });
}
function dim() { g.fillStyle = 'rgba(20,45,32,.62)'; g.fillRect(0, 0, W, H); modal(); }
function introDraw() {
  dim(); const l = T('i' + intro);
  rr(22, 64, 316, 500, 24, '#f4fbec', INK, 4); text(T(intro === BELL ? 'badG' : 'newG'), 180, 91, 15, intro === BELL ? '#c32c22' : SUB, { w: 800 });
  g.font = `900 28px ${FONT}`; const w = g.measureText(l[0]).width; piece(intro, 180 - w / 2 - 10, 128, 48); text(l[0], 180 + 26, 128, 28, INK, { w: 900 });
  demo(intro, 180, 172, .66, introT);
  text(l[1], 180, 446, 16, INK, { max: 290, w: 800 }); text(l[2], 180, 471, 14, SUB, { max: 290 });
  button(T('ok'), 90, 494, 180, 48, () => { mark('i' + intro); intro = 0; }, { fill: YEL, size: 19, r: 24 });
}
function menuDraw() {
  dim(); rr(40, 130, 280, 366, 24, '#f4fbec', INK, 4); text(T('menu'), 180, 168, 24, INK, { w: 900 });
  button(T('resume'), 66, 200, 228, 48, () => menu = false, { fill: YEL, size: 18 });
  button(T('redo'), 66, 260, 228, 44, () => begin(G.st), { size: 15 }); button(T('how'), 66, 316, 228, 44, () => lesson(0), { size: 15 });
  button(T(sndOn ? 'sndOn' : 'sndOff'), 66, 372, 228, 44, flipSnd, { size: 15 }); button(T('toTitle'), 66, 428, 228, 44, toTitle, { size: 15 });
}
function toTitle() { scene = 'title'; sceneT = 0; menu = false; TU = null; }

// ---------- 場面：けっか ----------
const CONF = ['#ff9dba', '#86d13e', '#ffd02b', '#7fa6ea', RED, WHITE];
function snap(x, y, size) {                  // クリアの瞬間の盤
  const s = [...A_LAST].reverse().find(q => q.t === 'home'); if (!s) return; const k = size / 356;
  g.save(); g.translate(x, y); g.scale(k, k); g.translate(-(BX - 8), -(BY - 8)); sheet(); pieces(s.b); s.cells.forEach(i => ring(i, ORG, 7, 1)); g.restore();
}
let A_LAST = [];
function sceneResult() {
  const t = sceneT;
  if (!res.win) {
    lawn(); header(); sheet(); pieces(G.board); dim(); const k = back(t / .4);
    at(180, 310, k, k, 0, () => {
      rr(-150, -170, 300, 340, 24, '#f4fbec', INK, 4); text(T('lose'), 0, -132, 27, INK, { w: 900, max: 270 });
      for (let n = 1; n <= 4; n++) piece(n, (n - 2.5) * 46 + Math.sin(NOW / 90 + n) * 1.5, -78, 54, { sx: .9, mood: 'blink' });
      text(STAGES[G.st].t - G.got <= 12 ? F('loseN', STAGES[G.st].t - G.got) : F('loseG', G.got), 0, -24, 21, '#c32c22', { w: 900 }); text(T('loseTip')[res.tip], 0, 8, 14, INK, { max: 270 });
    });
    if (t > .35) { button(T('retry'), 70, 350, 220, 52, () => begin(G.st), { fill: YEL, size: 20, r: 26 }); button(T('toTitle'), 105, 418, 150, 38, toTitle, { size: 15 }); }
    return;
  }
  const fin = res.final; lawn();
  g.fillStyle = fin ? '#27326e' : '#8fd8f5'; g.fillRect(0, 0, W, 400); oval(60, 420, 210, 70, fin ? '#4f8f52' : '#8fd35b'); oval(310, 425, 190, 62, fin ? '#4f8f52' : '#8fd35b'); g.fillStyle = fin ? '#4f8f52' : '#8fd35b'; g.fillRect(0, 400, W, 240);
  if (fin) {
    for (let n = 0; n < 30; n++) oval((n * 83) % 360, (n * 47) % 340, 1.6, 1.6, '#fff8c8');
    for (let n = 0; n < 5; n++) { const c = (t + n * .47) / 1.6, u = c % 1, r = (Math.floor(c) * 37 + n * 71) % 100, x = 50 + r * 2.6, y = 70 + (r * 53) % 200, d = 15 + 85 * (1 - (1 - u) * (1 - u)); for (let q = 0; q < 16; q++) { const a = q * Math.PI / 8, z = 4.5 * (1 - u); oval(x + Math.cos(a) * d, y + Math.sin(a) * d + u * u * 30, z, z, CONF[(n + q % 2) % 6]); } }
  }
  const p = back(t / .5); at(180, 50, p, p, Math.sin(t * 3) * .02, () => text(T(fin ? 'allClear' : 'clear'), 0, 0, fin ? 36 : 48, YEL, { edge: INK, w: 900, max: 320 }));
  for (let n = 0; n < 3; n++) { const q = back((t - .3 - n * .2) / .4); if (t > .3 + n * .2) star(180 + (n - 1) * 62, n === 1 ? 112 : 119, (n === 1 ? 27 : 23) * q, n < res.stars ? YEL : '#b9c8bd'); }
  const C = fin ? WHITE : INK, E = fin ? INK : null;
  text(F('movesN', G.moves) + (res.rec ? '　' + T('newBest') : best[G.st] < G.moves ? '　' + F('bestN', best[G.st]) : ''), 180, 160, 18, C, { w: 800 }); text(F('star', STAGES[G.st].star[0]), 180, 181, 13, C);
  const sp = back((t - .2) / .5); if (t > .2) at(180, 284, sp, sp, 0, () => snap(-88, -88, 176));
  if (t > .7 && !fin) text(T('peek'), 180, 384, 13, C, { edge: E || '#e9f8d8', ew: 5 });
  house(180, 452, 1.9, Math.max(0, Math.sin(t * 5)) * .25);
  for (let k = 1; k <= 4; k++) { const q = back((t - .4 - k * .1) / .5), j = Math.abs(Math.sin(t * 4.2 + k * .9)); if (t > .4 + k * .1) piece(k, [44, 100, 260, 316][k - 1], 462 - j * 22, 52 * q, { mood: 'happy', sy: 1 + j * .06 }); }
  for (let n = 0; n < (fin ? 90 : 60); n++) { const y = ((n * 41) % 660) + t * (70 + (n * 53) % 110) - 660; if (y < -10 || t > 14) continue; g.save(); g.translate((n * 97.31) % 360 + Math.sin(t * 2 + n) * 18, y % 680); g.rotate(t * 3 + n); g.fillStyle = CONF[n % 6]; g.fillRect(-5, -3, 10, 6 * Math.abs(Math.cos(t * 4 + n)) + 1); g.restore(); }
  if (fin) { const m = best.reduce((a, v) => a + (v || 0), 0), s = best.reduce((a, v, n) => a + (v ? starsOf(n, v) : 0), 0); text(F('total', m, s), 180, 500, 16, WHITE, { w: 800 }); }
  if (t > .6) {
    hit(92, 196, 176, 176, () => { sfx('pick'); peek = true; });
    button(T(fin ? 'again' : 'nextSt'), 60, 516, 240, 54, () => begin(fin ? 0 : G.st + 1), { fill: YEL, size: 21, r: 27 });
    button(T('redo'), 24, 588, 182, 34, () => begin(G.st), { size: 13, r: 12 }); button(T('toTitle'), 218, 588, 118, 34, toTitle, { size: 13, r: 12 });
  }
  if (peek) { dim(); text(T('last'), 180, 112, 20, WHITE, { w: 800 }); snap(8, 150, 344); text(T('back'), 180, 528, 15, WHITE); btns = []; hit(0, 0, W, H, () => peek = false); }
}
const SCENES = { title: sceneTitle, play: scenePlay, result: sceneResult };

// ---------- 入力：押すと見える、はなすと置く（マウスは のせるだけで見える） ----------
const posOf = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / S, y: (e.clientY - r.top) / S }; };
const cellOf = p => { const x = Math.floor((p.x - BX) / CELL), y = Math.floor((p.y - BY) / CELL); return inside(x, y) ? y * N + x : null; };
const ready = () => scene === 'play' && !A && !menu && !intro && !G.over && !(TU && TU.done);
function look(c) {
  if (c !== null && (!ready() || useSwap || G.board[c] || (TU && !LESSON[TU.i].free && c !== LESSON[TU.i].ok))) c = null;
  if (c !== null && TU && TU.msg) { TU.msg = null; TU.t = 0; }
  if (c === sel && (c === null) === !pv) return; sel = c; pv = c === null ? null : plan(G.board, c, G.cur);
}
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); audio(); const p = posOf(e);
  for (let i = btns.length - 1; i >= 0; i--) { const b = btns[i]; if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { b.fn(); look(null); return; } }
  if (scene !== 'play') return;
  if (A) { if (!TU) A.fast = 3; return; }
  if (!ready()) return; V.banner = Math.min(V.banner, 250);
  const c = cellOf(p); if (c === null) return;
  if (useSwap) { if (!G.board[c]) return; if (c === pickA) pickA = null; else if (canSwap(G.board, pickA, c)) return doSwap(pickA, c); else pickA = c; sfx('pick'); return; }
  if (G.board[c] >= ICE && !TU) { sfx('pick'); return openIntro(G.board[c]); }   // なかまを押すと 説明がまた見られる
  try { cv.setPointerCapture(e.pointerId); } catch (_) { } held = true; look(c); if (pv) sfx('pick');
});
cv.addEventListener('pointermove', e => { if (held || e.pointerType === 'mouse') { const o = sel; look(cellOf(posOf(e))); if (held && sel !== null && sel !== o) sfx('pick'); } });
cv.addEventListener('pointerup', e => { if (!held) return; held = false; look(cellOf(posOf(e))); const c = sel; if (c !== null) { sel = pv = null; put(c); } });
cv.addEventListener('pointercancel', () => { held = false; look(null); });
cv.addEventListener('pointerleave', () => { if (!held) look(null); });
cv.addEventListener('contextmenu', e => e.preventDefault());

// ---------- ループ ----------
function render(k) {
  btns = []; g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1; SCENES[scene]();
  if (A) A_LAST = A.steps;
}
let last = performance.now(), auto = true;
function frame(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; if (auto) { update(dt); render(S * dpr); } requestAnimationFrame(frame); }
document.title = T('title'); requestAnimationFrame(frame);

// ---------- 確認用（?dev のときだけ） ----------
if (/[?&]dev\b/.test(location.search)) window.__G = {
  get G() { return G; }, get scene() { return scene; }, get TU() { return TU; }, get busy() { return !!A; }, get step() { return A && A.steps[A.i]; }, get intro() { return intro; }, get pv() { return pv; }, get best() { return best; }, get seen() { return seen; },
  set auto(v) { auto = v; }, set lang(l) { lang = l; }, get lang() { return lang; }, seed(n) { SEED = n; }, begin, lesson, look, put, doSwap, toTitle, openIntro, closeIntro() { intro = 0; },
  set menu(v) { menu = v; }, set useSwap(v) { useSwap = v; }, set time(v) { NOW = v; }, set reached(v) { reached = v; }, bannerOff() { V.banner = 0; },
  adv(sec) { mute = true; for (let t = 0; t < sec - 1e-6; t += 1 / 60) { update(1 / 60); if (A) A_LAST = A.steps; } mute = false; render(S * dpr); },
  wait(max = 20) { let t = 0; while (A && t < max) { this.adv(.1); t += .1; } },
  shot(k) { const o = document.createElement('canvas'), p = g; o.width = W * k; o.height = H * k; g = o.getContext('2d'); try { render(k); } finally { g = p; } return o.toDataURL('image/png'); },
  card() {                                   // リンクカード 1200x630
    const o = document.createElement('canvas'), p = g; o.width = 1200; o.height = 630; g = o.getContext('2d');
    try {
      g.setTransform(3.34, 0, 0, 3.34, 0, -260); lawn(); g.setTransform(1, 0, 0, 1, 0, 0);
      g.save(); g.translate(905, 318); g.scale(1.5, 1.5); g.rotate(.04); g.translate(-180, -320); sheet(); const d = DEMO[0]; if (!d.p) demo(0, -999, -999, .1, 0); preview(d.p, d.at, d.cur, d.s, []); g.restore();
      const L = { w: 900, max: 560 };
      text('あつまれ', 325, 150, 112, WHITE, { ...L, edge: INK, ew: 26 }); text('たっ', 168, 290, 104, WHITE, { ...L, edge: INK, ew: 26 }); at(452, 282, 1, 1, -.07, () => text('ピッ！', 0, 0, 122, RED, { ...L, edge: WHITE, ew: 30 }));
      text('4匹そろえて おうちへ', 325, 408, 40, INK, L); for (let k = 1; k <= 4; k++) piece(k, 45 + k * 112, 520, 108, { mood: 'happy' });
    } finally { g = p; } return o.toDataURL('image/png');
  },
};
}
