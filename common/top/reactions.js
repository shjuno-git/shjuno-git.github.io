"use strict";
/* サムネをさわったときの反応。1作品に1つ。どれも、そのゲームの中で実際に起きることを、ゲームのソースの絵・色・動き・言葉で見せる。
   絵は sprite/<id>（ゲーム自身の描画関数から取り出したもの。dev/grab.mjs → dev/plates.py）。別の絵で代用しない。
   サムネにいる物を動かすときは、その物を消した下地 sprite/<id>_p を先に敷く（c.plate）。
   座標は、サムネを 300 x 157.5 とみなした単位（はみ出しは上下左右 M まで描ける）。
   d(c, p, s) … c: 道具（下の Pen）、p: 進み 0→1、s: 秒、c.x / c.y: さわった場所、c.r: 0〜1の乱数（1回の反応の間は同じ） */
const HERE = document.currentScript.src.replace(/[^/]*$/, "");   // このファイルのあるフォルダ（sprite/ はその中）
const W = 300, H = 157.5, M = 46, TAU = Math.PI * 2;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const part = (p, a, b) => clamp((p - a) / (b - a));            // p が a→b の間に 0→1
const mix = (a, b, t) => a + (b - a) * t;
const out = t => 1 - (1 - t) ** 3;
const inn = t => t ** 3;
const hill = t => Math.sin(Math.PI * clamp(t));                // 0→1→0
const back = t => { const s = 1.9; t -= 1; return t * t * ((s + 1) * t + s) + 1; }; // 行きすぎて戻る
const shake = (t, n) => t > 0 && t < 1 ? Math.sin(t * Math.PI * n) * (1 - t) ** 2 : 0; // だんだん小さくなる揺れ
const MARU = '"Hiragino Maru Gothic ProN","Hiragino Kaku Gothic ProN","Noto Sans JP",Meiryo,sans-serif', GOTH = '"Hiragino Kaku Gothic ProN","Noto Sans JP",Meiryo,sans-serif';

class Pen {
  constructor(g, src, x, y, art) { this.g = g; this.src = src; this.x = x; this.y = y; this.r = Math.random(); this.k = src.width / W; Object.assign(this, art); }
  /* サムネ全体。ずらせる */
  img(x = 0, y = 0, a = 1) { const g = this.g; g.save(); g.globalAlpha *= a; g.drawImage(this.src, x, y, W, H); g.restore(); }
  /* 動く物を消した下地。範囲をしぼれる */
  plate(x, y, w, h, a = 1) { const g = this.g, [X, Y, A, B] = this.at; g.save(); g.globalAlpha *= a; if (w) { g.beginPath(); g.rect(x, y, w, h); g.clip(); } g.drawImage(this.under, X, Y, A, B); g.restore(); }
  /* 部品の i 番目を、中心 (x, y)・大きさ k で描く */
  sp(i, x, y, k = 1, { rot = 0, sx = 1, sy = 1, a = 1, ax, ay } = {}) {
    if (a <= 0 || k <= 0) return; const g = this.g, [w, h, cx, cy, s] = this.cell, px = ax ?? cx, py = ay ?? cy;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.scale(k * sx, k * sy); if (s === 1) g.imageSmoothingEnabled = false;
    g.drawImage(this.parts, i * w * s, 0, w * s, h * s, -px, -py, w, h); g.restore();
  }
  /* サムネの一部を切り取って、別の場所に描く */
  cut(x, y, w, h, dx, dy, dw = w, dh = h) { const k = this.k; if (w > 0 && h > 0 && dw > 0 && dh > 0) this.g.drawImage(this.src, x * k, y * k, w * k, h * k, dx, dy, dw, dh); }
  circle(x, y, r, fill, stroke, lw = 3) {
    const g = this.g; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU);
    if (fill) { g.fillStyle = fill; g.fill(); } if (stroke && lw > 0) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
  }
  oval(x, y, a, b, fill, rot = 0) { const g = this.g; g.beginPath(); g.ellipse(x, y, a, b, rot, 0, TAU); g.fillStyle = fill; g.fill(); }
  box(x, y, w, h, r, fill, stroke, lw = 1) { const g = this.g; g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } }
  poly(P, fill, stroke, lw = 1) { const g = this.g; g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.lineJoin = "round"; if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } }
  line(P, col, lw) { const g = this.g; g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y)); g.lineCap = g.lineJoin = "round"; g.strokeStyle = col; g.lineWidth = lw; g.stroke(); }
  star(x, y, r, fill, rot = 0, q = .45, n = 5, stroke, lw) { this.poly([...Array(n * 2)].map((_, i) => { const a = rot - Math.PI / 2 + i * Math.PI / n, d = i % 2 ? r * q : r; return [x + Math.cos(a) * d, y + Math.sin(a) * d]; }), fill, stroke, lw); }
  /* 中心から飛びちる物。f(x, y, i, 残り) */
  burst(n, x, y, t, dist, f, fall = 0) { if (t > 0 && t < 1) for (let i = 0; i < n; i++) { const a = i / n * TAU + (i * 2.4 + this.r) % .5, d = dist * (.6 + (i * .37) % .5) * out(t); this.g.save(); this.g.globalAlpha *= 1 - t * t; f(x + Math.cos(a) * d, y + Math.sin(a) * d + fall * t * t, i, 1 - t); this.g.restore(); } }
  ring(x, y, r, col, lw, a = .999) { if (a >= 1) return; const g = this.g; g.save(); g.globalAlpha *= a; this.circle(x, y, r, null, col, lw); g.restore(); }
  text(s, x, y, size, fill = "#fff", edge, { rot = 0, sc = 1, a = 1, lw = .28, font = MARU, w = 900, al = "center" } = {}) {
    if (sc <= 0 || a <= 0) return; const g = this.g; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.scale(sc, sc);
    g.font = `${w} ${size}px ${font}`; g.textAlign = al; g.textBaseline = "middle"; g.lineJoin = "round";
    if (edge) { g.lineWidth = size * lw; g.strokeStyle = edge; g.strokeText(s, 0, 0); } g.fillStyle = fill; g.fillText(s, 0, 0); g.restore();
  }
  /* サムネの四角（角丸）の中だけに描く */
  clip(f) { const g = this.g; g.save(); g.beginPath(); g.roundRect(0, 0, W, H, 8); g.clip(); f(); g.restore(); }
}

/* ---- ゲームのソースから移した小さな絵 ---- */
// 逃げウサ囲み drawBunny（1マス = 42.9）
function bunny(c, x, y, sy = 1) {
  const g = c.g; g.save(); g.translate(x, y + 20); g.scale(1.03, 1.03 * sy); g.translate(0, -20);
  c.oval(0, 10, 14.1, 11.1, "#fff"); for (const s of [-1, 1]) c.oval(s * 10, -6, 6, 14, "#fff", s * .4); for (const s of [-1, 1]) c.oval(s * 10, -6, 3, 9, "#ffb7d5", s * .4);
  c.circle(-7, 10, 2.4, "#000"); c.circle(7, 10, 2.4, "#000"); c.circle(0, 14, 1.6, "#ff914d"); g.restore();
}
// 豆パリィ drawBean
function bean(c, x, y, r, rot, vx, vy) {
  const g = c.g, d = Math.hypot(vx, vy) || 1; for (let k = 5; k >= 1; k--) { g.save(); g.globalAlpha *= .4 - k * .06; c.circle(x - vx / d * k * 6, y - vy / d * k * 6, r * (1 - k * .13), "#ffb02e"); g.restore(); }
  g.save(); g.translate(x, y); g.rotate(rot); c.oval(1.2, 1.2, r * 1.08, r * .88, "#111"); c.oval(0, 0, r * 1.08, r * .88, "#ffc83a"); g.lineWidth = 1.8; g.strokeStyle = "#111"; g.stroke();
  g.strokeStyle = "rgba(120,70,20,.55)"; g.lineWidth = 1; g.beginPath(); g.moveTo(-r * .5, r * .05); g.quadraticCurveTo(0, -r * .25, r * .5, r * .05); g.stroke(); c.oval(-r * .35, -r * .35, r * .28, r * .14, "rgba(255,255,255,.8)", -.5); g.restore();
}
// 足して５！ CELL_COLORS と光沢
function ball(c, x, y, r, n) {
  const g = c.g, [a, b, d] = { 2: ["#ffc078", "#ff922b", "#e8590c"], 3: ["#ffe066", "#ffd43b", "#f08c00"], 5: ["#ffb3d9", "#ff2d95", "#c2185b"] }[n], q = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
  q.addColorStop(0, a); q.addColorStop(.6, b); q.addColorStop(1, b); c.circle(x, y, r, "#fff"); c.circle(x, y, r * .93, q); c.oval(x - r * .32, y - r * .5, r * .4, r * .2, "rgba(255,255,255,.55)", -.5); c.text(String(n), x, y + r * .05, r * .95, "#fff", d, { lw: .24 });
}
// いつものひつじ wolfSay
function say(c, s, x, y, a) { if (a <= 0) return; const g = c.g; g.save(); g.globalAlpha *= a; g.font = `900 11px ${MARU}`; const w = g.measureText(s).width + 15; c.box(x - w / 2, y - 10, w, 20, 9, "#fff"); c.poly([[x - 3, y + 9], [x + 4, y + 9], [x, y + 15]], "#fff"); c.text(s, x, y + .5, 11, "#4d2f6b"); g.restore(); }
const rows = (c, x, y, w, h, n, f) => { const d = w / n; for (let i = 0; i < n; i++) c.cut(x + i * d, y, d + (i < n - 1 ? .8 : 0), h, x + i * d, y + f(x + (i + .5) * d)); };

// ひっぱり！ゴミばこーん: ゴミ箱の通り道 [進み, x, y]（右の壁→下→左上とはね返る）と、飛びこむごみ [x, y, 絵, 吸われる時]
const POI = [[.27, 126, 127], [.38, 277, 112], [.47, 228, 138], [.58, 176, 126]], poiAt = p => { let i = 0; while (i < 2 && p > POI[i + 1][0]) i++; const [a, x, y] = POI[i], [b, X, Y] = POI[i + 1], t = part(p, a, b); return [mix(x, X, t), mix(y, Y, t)]; };
const POIG = [...Array(34)].map((_, i) => { const x = 201 + (i * 37 % 97), y = 100 + (i * 23 % 49); let t = .28; while (t < .56 && Math.hypot(poiAt(t)[0] - x, poiAt(t)[1] - y) > 30) t += .005; return [x, y, i % 7 === 3 ? 9 : 4 + i % 5, t + (t >= .56 ? i * .003 : 0)]; });

/* ---- 作品ごとの反応 ---- [長さ(秒), 描く関数]。終わりは自動でサムネへ溶けてもどる */
const REACT = {
  // 引っぱって「ばこーん！」。壁ではね返りながら ごみを吸いこみ、床が「ピッカピカ！」になる
  poi: [3, (c, p) => {
    const g = c.g, U = c.under, hh = U.height / 2, floor = n => g.drawImage(U, 0, n * hh, U.width, hh, ...c.at), pull = out(part(p, .03, .2)), fly = part(p, .27, .58), end = part(p, .56, .7), [fx, fy] = poiAt(p);
    const x = fly ? fx : mix(168, 126, pull), y = fly ? fy : mix(123, 127, pull), big = back(part(p, .6, .72)), K = 1.25 + .12 * big, j = 2.4 * shake(part(p, .27, .36), 9);
    c.clip(() => {
      c.img(j); g.save(); g.translate(j, 0); g.save(); g.beginPath(); g.rect(0, 80.5, 196, 77); g.clip(); floor(0); g.restore();
      if (fly) { g.save(); g.beginPath(); for (let t = .27; t < Math.min(p, .58); t += .008) { const [a, b] = poiAt(t); g.moveTo(a + 30, b); g.arc(a, b, 30, 0, TAU); } if (end) { g.moveTo(x + 320 * end, y); g.arc(x, y, 320 * end, 0, TAU); } g.clip(); floor(1); g.restore(); }
      if (pull && !fly) { const L = [[x, y], [277, 112], [228, 138]].map(([a, b], i) => i < pull * 3 ? [a, b] : null).filter(Boolean); if (L.length > 1) { c.line(L, "#5b3a35", 5); c.line(L, "#fffaf0", 3.2); g.save(); g.setLineDash([5, 7]); g.lineDashOffset = -p * 90; c.line(L, "#e8604c", 3.2); g.restore(); } }
      for (const [a, b, n, t] of POIG) { const q = part(p, t, t + .1); if (q > 0 && q < 1) c.sp(n, mix(a, x, q * q), mix(b, y - 14, q * q), .72 * (1 - .5 * q), { rot: q * 4 }); }
      if (fly && fly < 1) for (let i = 5; i > 0; i--) { const t = p - i * .012; if (t > .27) { const [a, b] = poiAt(t); g.save(); g.globalAlpha *= .1 * (6 - i); c.circle(a, b, 25 - i * 2, "#ffe98f"); g.restore(); } }
      for (const [t, a, b] of POI.slice(0, 3)) { const r = part(p, t, t + .1); if (r) c.ring(a + (t > .3 && t < .4 ? 20 : 0), b, 8 + 34 * out(r), "#ffd23f", 5 * (1 - r) + .1, 1 - r); }
      if (end) c.ring(x, y, 150 * out(end), "#fffaf0", 7 * (1 - end) + .1, 1 - end);
      g.restore();
    });
    const sq = fly && fly < 1 ? .1 : -.13 * pull * (1 - fly) + .16 * shake(part(p, .58, .78), 5), hop = end === 1 ? 5 * Math.abs(Math.sin((p - .7) * 20)) * (1 - part(p, .82, .92)) : 0;
    c.sp(!pull ? 0 : !fly ? 1 : fly < 1 ? 2 : 3, x + (!fly && pull === 1 ? Math.sin(p * 260) * .8 : 0), y - hop, K, { rot: fly && fly < 1 ? .3 * (p < .38 ? 1 : -1) : .3 * (1 - pull) * (1 - fly), sx: 1 + sq, sy: 1 - sq });
    if (fly) c.text("ばこーん！", 74, 104, 23, "#ffd23f", "#d13a62", { sc: back(part(p, .27, .34)) * (1 - part(p, .52, .57)), rot: -.07 });
    if (end) { c.text("ピッカピカ！", 76, 122, 21, "#ffd23f", "#d13a62", { sc: back(part(p, .62, .72)), rot: -.05 }); c.burst(12, x, y - 6, part(p, .62, .9), 74, (a, b, i, k) => c.star(a, b, 3 + 4 * k, i % 2 ? "#fffaf0" : "#ffd23f", 0, .32, 4)); for (let i = 0; i < 7; i++) { const t = (p * 5 + i * .37) % 1; c.star(222 + i * 31 % 70, 98 + i * 23 % 52, 5 * hill(t) * part(p, .66, .74), "#fffaf0", 0, .28, 4); } }
  }],
  // 突進したイノシシが、もう1頭とごっつん。+100 で、寝る
  yoketene: [2.2, (c, p) => {
    c.img(); c.plate(); const q = part(p, .04, .34), hit = part(p, .34, .62), x = q < 1 ? -34 + 196 * q : 162 - 7 * out(hit), z = part(p, .55, .95);
    c.sp(q < 1 ? 3 : 2, 187 + 6 * out(hit), 137, .6, { sx: -1, a: 1 });
    c.clip(() => c.sp(q < 1 ? 0 : 1, x, 137 - 5 * hill(part(p, .34, .48)), .6));
    if (q < 1) for (let i = 1; i < 4; i++) if (x > 36) c.oval(x - 14 - i * 9, 144 - i * 2, 4 - i * .8, 3 - i * .6, "rgba(239,226,194,.55)");
    c.burst(7, 175, 128, part(p, .34, .58), 26, (a, b, i, k) => c.star(a, b, 4.5 * k + 1.5, i % 2 ? "#fff6e0" : "#ffe066", i));
    if (hit) c.text("+100", 187, 108 - 9 * out(z) + 6 * (1 - out(hit)), 13, "#ffe066", "#4a3b36", { sc: back(part(p, .34, .44)), font: MARU, w: "bold" });
  }],
  // 真ん中に置いて「ピッ！」。同じ子が1マスとんで寄ってきて、5匹で おうちへ
  tappi: [2.4, (c, p) => {
    c.img(); c.plate(); const go = part(p, .3, .5), j = 13 * hill(go), e = go * go * (3 - 2 * go), happy = p > .56, bob = i => happy ? -5 * Math.abs(Math.sin((p - .56) * 22 + i * .4)) * (1 - part(p, .84, .94)) : 0;
    const R = [[251.5, 105, 0], [mix(200, 225, e), mix(103, 104, e) - j, 1], [mix(252.5, 252, e), mix(54, 80, e) - j, 2], [276, 107, 3], [250, 131, 4]].sort((a, b) => a[1] - b[1]);
    for (const [x, y, i] of R) { const k = i ? .4 : .4 * back(part(p, 0, .12)); if (happy && i > 2) c.box(x - 9.5, y - 10.5, 19, 21, 2, i > 3 ? "#dce8f7" : "#dce8f7"); c.sp(happy ? 1 : 0, x, y + bob(i), k); }
    if (p < .56) { c.sp(2, 256, 111, .34 * back(part(p, .08, .16)), { rot: -.1 }); c.text("ピッ!", 226, 88, 12, "#e2392f", "#fff", { sc: back(part(p, .1, .18)) * (1 - part(p, .3, .36)), rot: -.18 }); for (const [x, y] of [[200, 84], [252, 35]]) c.text("!", x, y, 14, "#e2392f", "#fff", { sc: back(part(p, .18, .26)) * (1 - part(p, .32, .38)) }); }
    else { c.burst(12, 251, 105, part(p, .56, .86), 52, (x, y, i, k) => c.star(x, y, 3 + 3 * k, "#ffd23f", i, .5, 5, "#26383a", 1)); c.text("5匹 おうちへ！", 236, 68, 16, "#ffd23f", "#26383a", { sc: back(part(p, .56, .68)) }); }
  }],
  // まばたきをする。ゲームの drawEye と、冷凍ポッドの窓の場面の開きぐあい（0.5秒で |cos|）をそのまま
  sui: [1.5, (c, p, s) => {
    const g = c.g, x = 223.9, y = 77.5, k = .592, o = s > .3 && s < .8 ? Math.abs(Math.cos((s - .3) / .5 * Math.PI)) : 1, w = 58 * k, h = 26 * o * k; c.img(); if (o === 1) return; c.plate();
    g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y - h * 2, x + w, y); g.quadraticCurveTo(x, y + h * 2, x - w, y); g.closePath(); g.lineJoin = "miter"; g.strokeStyle = "#a9c6ff"; g.lineWidth = .85; g.stroke();
    if (o > .03) { g.clip(); c.circle(x, y, 18 * k, "#3d6aa8"); c.circle(x, y, 8.1 * k, "#cfe2ff"); }
  }],
  // いつものひつじは、とぶ。変装だと見やぶられて、オオカミが あわてて逃げる
  hitsuji: [2.6, (c, p, s) => {
    c.img(); c.plate(); const wolf = c.r < .5, t = wolf ? 5 + Math.floor(c.r * 9.99) * 3 : 0, FX = 221, JW = 46, G = 152, k = .56, x = s * 168 - 28, v = (x - FX + JW) / (JW * 2), air = v > 0 && v < 1, tc = (FX + 28) / 168;
    const shadow = X => c.oval(X, G + 1, 14, 2.8, "rgba(6,14,30,.45)");
    c.clip(() => {
      if (!wolf || s < tc) { const y = G - (air ? 54 * Math.sin(Math.PI * v) : 0); shadow(x); const f = Math.floor(s * 11) % (wolf ? 2 : 4); c.sp(wolf ? t + (air ? 2 : f) : air ? 4 : f, x, y, k); if (!wolf) say(c, "めぇ", x + 4, y - 42, part(s, .85, .95) * (1 - part(s, 1.6, 1.8))); }
      else { const q = s - tc, f = part(q, 0, .3), y = mix(G - 54, G, f * f * (3 - 2 * f)), run = q > .3, X = FX - Math.max(0, q - .3) * 270 + (run ? 0 : Math.sin(q * 70)); shadow(X); c.sp(run ? 21 + Math.floor(q * 16) % 4 : 20, X, y, .6, { sx: run ? -1 : 1 });
        if (q < .7) for (let i = 0; i < 8; i++) { const a = -Math.PI * (.1 + .8 * i / 7); c.g.globalAlpha = 1 - q / .7; c.circle(FX + Math.cos(a) * 78 * q, G - 72 + Math.sin(a) * 90 * q + 156 * q * q, (7 - i % 3) * .6, "#f8f6ef"); c.g.globalAlpha = 1; }
        say(c, "ばれた！", clamp(X, 34, W - 34), y - 50, part(q, .15, .25) * (1 - part(q, .95, 1.1))); }
    });
  }],
  // 「？」がめくれて、今日のイキモンが決まる
  ikimon: [2.5, (c, p) => {
    c.img(); const g = c.g, up = out(part(p, 0, .14)) * (1 - inn(part(p, .88, 1))), t = out(part(p, .12, .34)), f = Math.cos(t * Math.PI), i = Math.floor(c.r * 15.99), I = c.info[i];
    g.save(); g.fillStyle = `rgba(255,253,240,${.55 * up})`; g.beginPath(); g.roundRect(0, 0, W, H, 8); g.fill(); g.translate(mix(193, 150, up), mix(121, 80, up)); const s = mix(.42, 1, up) * (1 + .06 * shake(part(p, .34, .6), 4));
    g.scale(s * Math.max(.03, Math.abs(f)), s); g.shadowColor = "rgba(255,190,40,.8)"; g.shadowBlur = 16; c.box(-46, -58, 92, 116, 7, "#fffef6", "#f7b92e", 2.5); g.shadowBlur = 0;
    if (f > 0) c.text("？", 0, 2, 46, "#c9973a"); else { c.sp(i, 0, 1, .84); c.text(`No.${String(I[0]).padStart(3, "0")}`, 0, -49, 9, "#9a7a3c", null, { w: 700 }); c.text(I[1] + I[2], 0, 40, 9, "#4a3520", null, { w: 700 }); c.text(I[3] + I[4], 0, 50, 9, "#4a3520", null, { w: 700 }); } g.restore();
    c.burst(12, 150, 80, part(p, .22, .5), 92, (x, y, n, k) => c.star(x, y, 3 + 4 * k, n % 2 ? "#ffd23f" : "#fff", n, .35, 4, "#f7b92e", .6));
  }],
  // スライムをタップすると「ぷるん！」。乗っている人が、ぴょん
  slime: [1.7, (c, p) => {
    c.img(); c.plate(); const a = (1 - p) ** 2 * Math.min(1, p * 14); c.g.save(); c.g.beginPath(); c.g.rect(157, 82, 107, 75.5); c.g.clip(); rows(c, 157, 98, 107, 59.5, 40, x => a * 9 * Math.cos(p * 34 - Math.abs(x - 200) * .035) * (1 - Math.abs(x - 210) / 90)); c.g.restore();
    const q = part(p, .06, .62); c.sp(q > 0 && q < 1 ? 0 : 1, mix(195, 212, q), mix(102, 105, q) - 44 * hill(q), .52);
    c.burst(8, 198, 104, part(p, .02, .5), 24, (x, y, i, k) => c.circle(x, y, 1 + 2 * k, "#6fd08c"), 22);
    c.text("ぷるん！", 205, 88 - 11 * part(p, 0, .5), 15, "#fff", "#2a8f4d", { sc: back(part(p, 0, .14)), a: 1 - part(p, .42, .56) }); c.text("ひゃー！", mix(195, 212, q) + 24, 60 - 28 * hill(q) + 22, 9, "#fff", "#2b2b2b", { sc: back(part(p, .1, .22)), a: 1 - part(p, .5, .62) });
  }],
  // 探針で壁をなぞると、ふれた所が光る。まっすぐ → MK-C。C のスイッチを押して解除
  probomb: [3.0, (c, p) => {
    c.img(); c.plate(); const g = c.g, a = part(p, .03, .34), b = part(p, .38, .6), d = part(p, .64, .72), ok = part(p, .74, .8);
    const tip = b === 0 ? (a < 1 ? [mix(212, 269, a), 34] : [269, mix(34, 57, part(p, .34, .38))]) : d === 0 ? [mix(269, 214, b), 57] : [mix(214, 190.7, d), mix(57, 58 + 3 * ok, d)];
    g.save(); g.globalCompositeOperation = "lighter"; for (const [x0, x1, y] of [[212, mix(212, 269, a), 32.2], [269, mix(269, 214, b), 58.6]]) if (Math.abs(x1 - x0) > 1) { const P = []; for (let i = 0; i <= 24; i++) P.push([mix(x0, x1, i / 24), y + Math.sin(i * 2.7 + x0) * .45]); c.line(P, "rgba(124,255,155,.25)", 4.5); c.line(P, "rgba(124,255,155,.95)", 1.1); } g.restore();
    const px = 165, py = 46, m = (tip[1] - py) / (tip[0] - px); c.line([[129, py - (px - 129) * m], tip], "#c9dcd0", 1.6); c.circle(tip[0], tip[1], 1.7, "#eafff0");
    if (p < .62) c.circle(tip[0], b ? 58.6 : 32.2, 3 + Math.sin(p * 90), null, "rgba(124,255,155,.7)", 1);
    if (d) c.box(128, 123.3, 80, 28.6, 3, `rgba(255,201,74,${.25 * d})`, "#ffc94a", 1.6);
    if (ok) { c.burst(16, 190.7, 60, part(p, .74, .92), 26, (x, y, i, k) => c.circle(x, y, .6 + k * 1.3, "#ffdc8c"), 14); c.text("解除", 236, 45, 22, "#7cff9b", "#07100b", { sc: back(ok), font: GOTH }); }
  }],
  // 赤と黄をつなぐと、あいだに橙のアヒルが生まれる
  duck: [2.2, (c, p) => {
    c.img(); const q = out(part(p, .02, .32)), A = [36, 94], B = [73, 118], C = [54, 90], h = [mix(A[0], B[0], q), mix(A[1], B[1], q)], b = part(p, .36, .5), O = "#4a3a30";
    if (b < 1) { c.g.globalAlpha = 1 - b; c.line([A, h], O, 9); c.line([A, h], "#e0483a", 7); c.line([A, h], "#fff", 3); c.circle(...h, 6, "rgba(255,255,255,.45)", "#fff", 1.6); c.g.globalAlpha = 1; }
    if (p > .36) { const r = part(p, .36, .6); c.ring(54, 106, 10 + 34 * out(r), "#fff", 3 * (1 - r) + .1, 1 - r); c.sp(2, C[0], C[1] + 16 - 16 * out(part(p, .36, .6)), .46 * back(part(p, .36, .52)), { rot: .1 * shake(part(p, .5, .85), 5) }); c.burst(8, 54, 100, part(p, .36, .62), 42, (x, y, i, k) => c.star(x, y, 2.5 + 3 * k, ["#ffd23f", "#ff9ec1", "#fff"][i % 3], i, .4)); c.text("NEW！ 橙", 62, 67, 13, "#fff", "#e0483a", { sc: back(part(p, .42, .54)) }); }
  }],
  // 水鉄砲がつらぬくと、クラゲが2匹に、また2匹に分かれる
  kurage: [2.2, (c, p) => {
    const g = c.g; c.img(); const u = [.89, -.456], n = [.456, .89], H0 = [178, 66];
    const beam = (x, y, t) => { if (t <= 0 || t >= 1) return; const L = Math.hypot(x - 80, y - 117), X = 80 + (x - 80) * 270 / L, Y = 117 + (y - 117) * 270 / L; g.save(); g.beginPath(); g.roundRect(0, 0, W, H, 8); g.clip(); g.globalAlpha = 1 - t * t; c.line([[80, 117], [X, Y]], "#4de3ff", 13 * (1 - t * .5)); c.line([[80, 117], [X, Y]], "#eaffff", 6 * (1 - t)); g.restore(); };
    const a = part(p, 0, .2), b = part(p, .28, .55), d = part(p, .56, .8), s1 = [H0[0] + u[0] * 6 + n[0] * 38 * out(b), H0[1] + n[1] * 38 * out(b)], s2 = [H0[0] - n[0] * 34 * out(b), H0[1] - n[1] * 34 * out(b)], fl = Math.sin(p * 22) * 1.5;
    beam(...H0, part(p, .25, .4)); beam(s1[0], s1[1] - 3, part(p, .54, .68));
    if (b === 0) c.sp(0, mix(200, H0[0], out(a)), mix(30, H0[1], out(a)) + fl, .4 * mix(.7, 1, a), { a }); else { c.sp(1, ...s2, .44, { sy: 1 + .15 * shake(b, 4) }); if (d === 0) c.sp(1, ...s1, .44, { sy: 1 + .15 * shake(b, 4) }); else for (const i of [-1, 1]) c.sp(2, s1[0] + i * 24 * out(d), s1[1] + 6 * i * out(d) + fl, .48); }
    for (const [x, y, t, col] of [[...H0, part(p, .28, .46), "#4de3ff"], [...s1, part(p, .56, .74), "#c58bff"]]) if (t && t < 1) c.ring(x, y, 12 + 36 * out(t), col, 3 * (1 - t) + .1, 1 - t);
  }],
  // この向きは刺さらない。はじかれて「不発！」（落ちるコマは、ゲームを実際に動かして撮ったもの）
  kiki: [2.4, (c, p) => {
    const g = c.g, dip = 5 * out(part(p, 0, .13)), up = part(p, .13, .21), f = p < .21 ? Math.floor(up * 5) : 5 + Math.floor(part(p, .21, .6) * 15), hit = part(p, .19, .7), d = 4 * shake(part(p, .19, .42), 7), nx = back(part(p, .68, .84));
    c.clip(() => { g.save(); g.translate(d, Math.abs(d) * -.5); c.img(); c.plate();
      if (hit) { g.globalAlpha = .16 * (1 - part(p, .5, .75)); c.box(-9, -9, W + 18, H + 18, 0, "#ff5a4a"); g.globalAlpha = 1; }
      if (p < .13) c.sp(0, 152.3, 108.1 + dip); else if (f < 20) { if (f < 2) { g.save(); g.beginPath(); g.rect(0, 128, W, 40); g.clip(); c.sp(0, 152.3, 108.1); g.restore(); } g.drawImage(c.foo, f * 288, 0, 288, 288, 85.5, -10.5 + mix(-21, 6, Math.min(1, f / 3)), 168, 168); } else if (nx > 0) c.sp(0, 152.3, 108.1 + 100 * (1 - nx)); g.restore(); });
    c.burst(14, 151, 52, hit, 96, (x, y, i, k) => { const r = 3 + (i * 5) % 4 + 2 * k, q = r * .3 * (i % 2 ? 1 : -1); c.poly([[x - r, y - r * .8], [x + r - q, y - r * .8], [x + r, y - r * .5], [x + r, y + r * .8], [x - r + q, y + r * .8], [x - r, y + r * .5]], "#ff8a73"); }, 60);
    if (hit) c.text("不発！", 151, 84, 25, "#ff6f61", "#241a1e", { sc: back(part(p, .2, .28)), a: 1 - part(p, .72, .82), font: GOTH, lw: .24 });
  }],
  // タップで隕石の向きが反転。器で受けて Catch!
  meteor: [1.9, (c, p) => {
    c.img(); const g = c.g, i = Math.floor(c.r * 4.99), col = ["#ff4a2a", "#4ac8ff", "#b44aff", "#7aff4a", "#ffdd55"][i], s = c.x < 150 ? -1 : 1, x0 = 140 + s * 58, xm = clamp(140 + s * 128, 20, 280), at = q => { const t = part(q, .22, 1), e = t * t * (3 - 2 * t); return [q < .22 ? mix(x0, xm, Math.sin(q / .22 * Math.PI / 2)) : mix(xm, 140, e), mix(-28, 132, q)]; }, q = part(p, 0, .5), hit = part(p, .5, .84);
    if (q < 1) { for (let n = 7; n > 0; n--) { const [x, y] = at(Math.max(0, q - n * .035)); g.globalAlpha = .8 - n * .09; c.circle(x, y, 9 - n * .8, n % 2 ? "#ffdd88" : "#fff"); g.globalAlpha = 1; } const [x, y] = at(q), [x2, y2] = at(Math.min(1, q + .02)); c.sp(i, x, y, .62, { rot: Math.atan2(y2 - y, x2 - x) }); if (Math.abs(q - .22) < .07) c.ring(x, y, 18 + 60 * Math.abs(q - .22), "#fff", 1.6, .8); }
    else { const L = 1 - hit; if (hit < .7) for (const k of [0, .5]) { g.save(); g.globalAlpha = .8 * (1 - hit / .7); g.translate(140, 137); g.rotate(k * 1.57 + hit * 2); const r = 24 + 14 * hit; g.fillStyle = col; g.globalAlpha *= k ? .5 : 1; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); }
      for (const o of [0, .25]) { const w = part(hit, o, o + .7); c.ring(140, 137, 16 + 78 * out(w), "#e8f6ff", 4 * (1 - w) + .1, 1 - w); } c.burst(12, 140, 134, hit, 74, (x, y, n, k) => c.star(x, y, 2 + 5 * k, col, n, .45)); c.text("Catch!", 140, 104 - 8 * out(hit), 21, "#fff", "#0a0f24", { sc: back(part(p, .5, .6)), a: 1 - part(p, .82, .92), font: "sans-serif", w: "bold" }); }
  }],
  // うさぎは毎ターン、草むらをタテヨコに 0〜2マス逃げる
  bunny: [1.9, (c, p) => {
    c.img(); const P = c.x < 80 && c.y > 105 || c.r < .4 ? [[57, 127], [57, 82], [102, 82]] : [[102, 82], [57, 82], [57, 127]], a = back(part(p, 0, .14)), z = 1 - inn(part(p, .84, .94)), u = part(p, .24, .48) + part(p, .54, .78), i = Math.min(1, Math.floor(u)), f = u - i, e = f * f * (3 - 2 * f);
    const x = mix(P[i][0], P[i + 1][0], e), y = mix(P[i][1], P[i + 1][1], e) - 15 * hill(f), base = mix(P[i][1], P[i + 1][1], e) + 22, k = Math.min(a, z);
    if (f > 0 && f < 1) c.oval(x, base - 2, 11, 3, "rgba(20,60,20,.25)");
    if (k > 0) { c.g.save(); c.g.beginPath(); c.g.rect(x - 30, 0, 60, base); c.g.clip(); bunny(c, x, y + 42 * (1 - k)); c.g.restore(); }
    for (const [t, q] of [[part(p, 0, .24), P[0]], [part(p, .84, 1), P[2]]]) c.burst(7, q[0], q[1] + 14, t, 20, (X, Y, n, L) => c.line([[X - 2, Y], [X, Y - 3 * L - 1], [X + 2, Y]], "#3f9a3a", 1.4), 6);
  }],
  // 泡で押し上げて、球を穴へ。+1000
  water: [2.0, (c, p) => {
    c.img(); c.plate(); const q = part(p, .1, .5), e = q * q * (3 - 2 * q), x = mix(111.7, 158, e) - 16 * hill(q) * (1 - q), y = mix(82, 64, e) - 34 * hill(q), hit = part(p, .5, .86), g = c.g;
    c.clip(() => { for (let i = 0; i < 16; i++) { const b = part(p, .012 * i, .3 + .02 * i); if (b && b < 1) { g.globalAlpha = 1 - b; c.circle(98 + (i * 7.3) % 26 + Math.sin(b * 9 + i) * 3, 158 - b * (66 + (i % 4) * 12), 1.6 + (i % 4), null, "#cfeaff", 1); g.globalAlpha = 1; } } if (p < .3) { g.globalAlpha = 1 - part(p, .16, .3); const G = g.createLinearGradient(0, 150, 0, 96); G.addColorStop(0, "rgba(180,220,255,.9)"); G.addColorStop(1, "rgba(150,200,255,0)"); c.poly([[111, 157], [94, 100], [128, 100]], G); g.globalAlpha = 1; } });
    const s = 1 - inn(part(p, .46, .58)); if (s > 0) { c.circle(x, y, 13.5 * s, "#ff8fd0"); c.circle(x - 4 * s, y - 4 * s, 5.2 * s, "rgba(255,255,255,.7)"); }
    if (hit) { c.ring(161, 64, 46 * (1 + hit * .5), "#ffffc8", 5 * (1 - hit) + .1, 1 - hit); const T = hit, k = .75 * (1 + hill(T) * .9); c.ring(161, 64 - 20 * T, 14 + 50 * T, "#ff8fd066", 3 * (1 - T) + .1); c.text("+1000", 161, 60 - 22 * T, 20, "#ffd966", "#000", { sc: k, a: (1 - T) ** 1.4, lw: .16, font: "system-ui,sans-serif", w: "bold" }); }
  }],
  // 箱をずらすと、はみ出した桃が ちぎれて反対側へ。1段そろって消える
  fruits: [2.2, (c, p) => {
    c.img(); const g = c.g, Y = 57, h = 50, a = inn(part(p, .06, .24)), b = back(part(p, .26, .46)), fl = part(p, .5, .72), z = part(p, .72, .78);
    c.clip(() => {
      if (a) { c.box(247, Y, 53, h, 0, "#fffdfe"); c.cut(247, Y, 53, h, 247 + 60 * a, Y + 2 * Math.sin(a * 9)); }
      if (b > 0) c.cut(247, Y, 50, h, mix(-54, 1.5, b), Y, 47, h);
      if (fl && !z && Math.floor(fl * 6) % 2 === 0) { g.globalAlpha = .75; c.box(3, Y + 1, 244, h - 2, 9, "#fff"); g.globalAlpha = 1; }
      if (z) { c.box(1, Y - 1, 246, h + 1, 0, "#ffeee9"); for (let i = 1; i < 6; i++) c.box(i * 50 - 1.5, Y - 1, 1, h + 1, 0, "#ffdfe2"); }
    });
    if (z) { for (let k = 0; k < 5; k++) c.burst(6, 28 + k * 48, 82, part(p, .72, .96), 24, (x, y, i, L) => c.circle(x, y, 1.5 + 3 * L, ["#ff6b8a", "#ffb347", "#8fd66b", "#b48cf0", "#ff9ac5"][(i + k) % 5]), 16); c.text("+7", 125, 80 - 14 * part(p, .72, .96), 24, "#ff4fa0", "#fff", { sc: back(z) }); }
  }],
  // ひも犬が ぐるっと走って、星をひもで囲む。ゲット！
  himo: [2.6, (c, p) => {
    c.img(); c.plate(180, 60, 40, 42); const g = c.g, S = [30, 121], L = part(p, .02, .22), O = part(p, .22, .56), got = part(p, .58, .7), a0 = -.75, P0 = [196, 82], pt = t => [S[0] + Math.cos(a0 - t * 6.5) * 40, S[1] + Math.sin(a0 - t * 6.5) * 34], E0 = pt(0);
    if (got) c.plate(0, 90, 62, 62); if (got && got < 1) { g.save(); g.translate(...S); const k = 1 + .35 * hill(got * .6) - got; g.scale(k, k); c.cut(1, 90, 58, 62, -29, -31); g.restore(); }
    const path = []; for (let i = 0; i <= 14 * L; i++) { const t = i / 14; path.push([mix(P0[0], E0[0], t), mix(P0[1], E0[1], t) + 26 * hill(t)]); } if (L === 1) for (let i = 0; i <= 44 * O; i++) path.push(pt(i / 44));
    if (p < .58) c.line(path, "#ff8844", 2.6); else { const f = part(p, .58, .78); g.globalAlpha = 1 - f; const loop = [...Array(44)].map((_, i) => pt(i / 43)); c.poly(loop, "rgba(255,220,120,.7)", "#ff8844", 3); g.globalAlpha = 1; c.ring(...S, 20 + 50 * out(f), "#fff", 4 * (1 - f) + .1, 1 - f); c.text("ゲット！", S[0] + 16, S[1] - 12 * out(part(p, .58, .9)), 17, "#fff", "#ff8844", { sc: back(part(p, .58, .68)), font: GOTH }); }
    const D = p < .58 ? path[path.length - 1] : pt(1), pr = path[path.length - 3] || P0, left = p < .02 ? 0 : p < .58 ? D[0] < pr[0] : 0; c.sp(left ? 1 : 0, D[0], D[1] - 1.5 * Math.abs(Math.sin(p * 60)) * (p < .58), .86);
  }],
  // タップしている間は飛べる。でも、目をつぶるので地面が見えない
  piyo: [2.3, (c, p) => {
    c.img(); const g = c.g, dark = part(p, .1, .15) * (1 - part(p, .74, .77)), f = part(p, .02, .74), x = mix(-44, 279, f), y = 58 - 28 * hill(part(p, .08, .72)) - 3 * Math.sin(p * 40) * (p > .1 && p < .7) + 4 * hill(part(p, .74, .82)), st = part(p, .1, .74);
    c.clip(() => { c.box(186, 12, 80, 46, 0, "#222"); if (dark) { g.globalAlpha = dark; c.box(219, 75, 81, 43, 0, "#222"); g.globalAlpha = dark * .82; c.box(78, 75, 82, 43, 0, "#222"); g.globalAlpha = 1; } c.box(204 - 178 * st, 117, 178 * st + 1, 33, 0, "#222"); c.cut(187, 12, 77, 45, x - 32, y - 17, 64, 37.4); });
    if (p > .76) c.burst(8, 279, 74, part(p, .76, .92), 20, (a, b, i, k) => c.circle(a, b - 4, 1 + 2 * k, "#ff9800"));
  }],
  // ゲージを数字ぴったりで止めると、JUST! でヤサイが抜ける
  yasai: [2.0, (c, p) => {
    c.img(); const g = c.g, lv = out(part(p, 0, .3)), top = mix(156, 62, lv), fly = part(p, .32, .86), dr = back(part(p, .42, .6)), veg = (x, y, w, n, col, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); c.box(-w / 2, -w / 2, w, w, 6.5, col, "#000", 1.2); c.text(String(n), 0, 1, 12, "#fff", null, { font: "sans-serif", w: "bold" }); g.restore(); };
    c.clip(() => { if (top > 62.5) c.box(16.5, 62, 33.5, top - 62, 0, "#2b2b2b"); if (p > .32) { g.save(); g.beginPath(); g.rect(230, 137, 60, 21); g.clip(); c.box(230, 130, 60, 30, 0, "#2b2b2b"); veg(260, 129 + 21 * dr, 36, 1, "#4CAF50"); g.restore(); } });
    if (p > .3 && p < .42) c.box(14, 60, 38, 98, 2, null, "#fff", 2);
    if (fly && fly < 1) { const t = fly * .95; g.save(); g.globalAlpha = 1 - part(fly, .8, 1); veg(260 - 190 * t, 148 - 260 * t + 250 * t * t, 40, 2, "#FF9800", -t * 7); g.restore(); } c.ring(260, 148, 10 + 40 * out(part(p, .32, .5)), "#ffeb3b", 4 * (1 - part(p, .32, .5)) + .1, 1 - part(p, .32, .5));
    if (p > .32) c.text("JUST!", 226, 122 - 10 * part(p, .32, .9), 22, "#000", "#FFEB3B", { sc: back(part(p, .32, .42)), a: 1 - part(p, .74, .9), lw: .2, font: "sans-serif", w: "bold" });
  }],
  // 手札の -1 と、伏せたカードを交換。めくれて -3、これで 21
  make21: [2.6, (c, p) => {
    c.img(); const g = c.g, t = part(p, .18, .48), e = t * t * (3 - 2 * t), done = part(p, .5, .6), F = [117, 65], K = [194, 120.5], card = (x, y, w, h, v, sx = 1) => { g.save(); g.translate(x, y); g.scale(Math.max(.03, sx), 1); c.box(-w / 2, -h / 2, w, h, 0, v ? "#fff" : "#222", "#000", .8); if (v) c.text(v, 0, 1, w * .42, "#000", null, { font: "sans-serif", w: 400 }); g.restore(); };
    if (t < 1) { c.box(173.5, 93, 41, 55, 0, "#1a3b5a"); c.box(104, 46.5, 27, 37, 0, "#123a2a"); const a = c.g; a; c.box(249, 105, 37, 30, 0, "#1a3b5a"); c.text("23", 267, 121, 23, "#9fb4c8", null, { font: GOTH, w: 700 });
      const h = 16 * hill(t); card(mix(K[0], F[0], e) - h, mix(K[1], F[1], e), mix(38, 25, e), mix(51, 34, e), "-1"); const f = Math.cos(part(t, .2, .8) * Math.PI); card(mix(F[0], K[0], e) + h, mix(F[1], K[1], e), mix(25, 38, e), mix(34, 51, e), f < 0 ? "-3" : null, Math.abs(f)); }
    else { const k = 1 + .55 * hill(part(p, .5, .7)); c.box(249, 105, 37, 30, 0, "#1a3b5a"); c.cut(249, 105, 37, 30, 267.5 - 18.5 * k, 120 - 15 * k, 37 * k, 30 * k); g.globalAlpha = (1 - done) * .7; c.box(0, 0, W, H, 8, "#fff"); g.globalAlpha = 1; c.burst(14, 267, 120, part(p, .5, .8), 40, (x, y, i, L) => c.star(x, y, 2 + 3 * L, "#ffd700", i)); }
  }],
  // 左右のバーでパリィして、鬼に CRITICAL!
  ryote: [2.3, (c, p) => {
    const T = [0, .2, .42, .6], P = [[176, -30], [270, 36], [31, 62], [222, 108]], g = c.g, i = p < T[1] ? 0 : p < T[2] ? 1 : 2, t = part(p, T[i], T[i + 1]), A = P[i], B = P[i + 1], hit = part(p, .6, .9);
    c.img(5 * shake(part(p, .6, .8), 7), 3 * shake(part(p, .6, .8), 5));
    if (p < .6) bean(c, mix(A[0], B[0], t), mix(A[1], B[1], t), 9.5, p * 30, B[0] - A[0], B[1] - A[1]);
    [[1, 273, 36, 1], [2, 27, 62, -1]].forEach(([n, x, y, s]) => { const q = part(p, T[n], T[n] + .2); if (!q || q >= 1) return; c.ring(x, y, 6 + 26 * out(q), "#fff", 5 * (1 - q) + .1, 1 - q); c.ring(x, y, 6 + 26 * out(q), "#111", 1.4 * (1 - q) + .1, 1 - q); c.text("PARRY!", x - s * 40, y + 22 - 8 * q, 15, "#fff", "#111", { sc: back(part(q, 0, .3)), a: (1 - q) * 1.6 }); });
    if (hit) { c.burst(10, 222, 108, hit, 46, (x, y, n, k) => bean(c, x, y, 1 + 2.4 * k, n, 0, 0), 20); g.save(); g.globalAlpha = Math.min(1, (1 - hit) * 2); g.translate(214, 92 - 10 * hit); g.rotate(-.12); const s = Math.min(1, hit * 6) * (1 + Math.sin(hit * 14) * .04); g.scale(s, s); c.star(0, 0, 38, "#ff3b3b", 0, .5, 10, "#111", 2.4); c.text("CRITICAL!", 0, 1, 13.5, "#ffe14a", "#111"); g.restore(); }
  }],
  // 1手目から番号の順に、連鎖して消えていく
  gcp: [2.6, (c, p) => {
    c.img(); const X = [25, 75, 125, 174.5, 224.5, 274.5], O = [[3, 0, 1], [2, 0, 2], [3, 1, 2], [1, 0, 3], [4, 1, 3], [4, 0, 4], [5, 0, 5], [5, 1, 6], [2, 1, 13], [1, 1, 14]], COL = ["#ffd166", "#ff9f6b", "#ff6b9d", "#c77dff", "#5be6a0"], seq = [1, 2, 3, 4, 5, 6, 13, 14]; let last = 0;
    for (const [i, j, n] of O) { const s = seq.indexOf(n), a = .03 + s * .075, t = part(p, a, a + .11), x = X[i], y = j ? 82 : 32; if (!t) continue; last = Math.max(last, s + 1); const k = t < .35 ? mix(1, 1.35, t / .35) : mix(1.35, .1, (t - .35) / .65);
      c.box(x - 22.5, y - 22.5, 45, 45, 7, "#331a55"); if (t < 1) c.cut(x - 21.5, y - 21.5, 43, 43, x - 21.5 * k, y - 21.5 * k, 43 * k, 43 * k); c.burst(8, x, y, part(p, a + .05, a + .2), 26, (q, w, m, L) => c.circle(q, w, 1 + 2.4 * L, COL[s % 5])); }
    if (last) { const a = .03 + (last - 1) * .075; c.text(`${seq[last - 1]} コンボ`, 150, 57, 21 + last * 1.4, "#fffbe8", COL[(last - 1) % 5], { sc: mix(.6, 1, back(part(p, a, a + .06))), lw: .22 }); }
  }],
  // ギリギリをすり抜けて、かすりを稼ぐ
  nige: [1.9, (c, p) => {
    const g = c.g; c.img(); c.plate(); const t = part(p, .06, .62), at = q => [mix(-20, 230, q), 64 + 26 * Math.sin((1 - q) * 3.1) * (1 - q)], n = at(t), q1 = at(Math.min(1, t + .02)), an = t < .98 ? Math.atan2(q1[1] - n[1], q1[0] - n[0]) : 0;
    c.clip(() => { for (const [x, d, o] of [[92, 1, .3], [168, -1, .46]]) { const y = 72 + d * (p - o) * 330 + (d > 0 ? 24 : -28); c.star(x, y, 9, "#ff3cac", p * 6, .45); c.circle(x, y, 2.4, "#ffd6ee"); }
      for (let i = 1; i < 26; i++) { const a = at(clamp(t - (26 - i) * .014)), b = at(clamp(t - (25 - i) * .014)); g.globalAlpha = i / 26 * .6 * (1 - part(p, .62, .8)); c.line([a, b], "#37f0ff", i / 26 * 5); } g.globalAlpha = 1;
      g.save(); g.translate(n[0], n[1]); g.rotate(an); g.translate(3, 0); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 13, Math.PI * 5 / 6, Math.PI * 7 / 6); g.closePath(); g.fillStyle = "#37f0ff"; g.fill(); g.restore(); c.circle(n[0], n[1], 3, "#fff"); });
    c.text("かすり +50", 96, 62 - 14 * part(p, .3, .6), 13, "#ffe65c", "#1a0f38", { sc: back(part(p, .3, .38)), a: 1 - part(p, .52, .62) }); c.text("ギリギリ! +150", 172, 44 - 14 * part(p, .46, .8), 16, "#ff6a3d", "#1a0f38", { sc: back(part(p, .46, .54)), a: 1 - part(p, .76, .88) });
  }],
  // 高さ → 横 → 傾き を決めて、構えたまま突っこむ
  fish: [2.3, (c, p) => {
    c.img(); c.plate(); const step = (a, b) => out(part(p, a, b)), h = step(.04, .12), s = step(.18, .26), r = step(.32, .4), go = inn(part(p, .46, .58)), hit = part(p, .58, .92);
    c.clip(() => { if (hit < 1) c.sp(1, 181.4 - 20 * hit, 133.6 - 175 * out(hit) + 40 * hit * hit, 1, { ax: 31.4, ay: 88.6, sx: hit ? Math.cos(hit * 16) : 1, rot: hit * 2 }); c.sp(0, 234 + 7 * s - 50 * go, 105 - 9 * h - 3 * go, 1 - .07 * go, { rot: -.3 * r - .08 * go }); });
    for (const a of [.12, .26, .4]) { const q = part(p, a, a + .09); if (q && q < 1) c.ring(236, 100, 34 + 14 * q, "#fff", 2 * (1 - q) + .1, 1 - q); }
    c.burst(10, 178, 124, part(p, .58, .8), 44, (x, y, i, k) => c.star(x, y, 2 + 4 * k, "#ffe14a", i, .4, 4));
  }],
  // 金の星が出て、JACKPOT!!。電球が流れて光る
  kuji: [2.0, (c, p) => {
    const g = c.g, d = shake(part(p, .22, .5), 9); c.img(4 * d, 2 * d); const f = part(p, .22, .5);
    for (let i = 0; i < 10; i++) { const on = (Math.floor(p * 26) + 10 - i) % 3 === 0; if (on) { g.save(); g.shadowColor = "#ffcc00"; g.shadowBlur = 10; c.circle(16 + i * 29.7, 28.6, 5, i === 9 ? "#ff6a5a" : "#fff3b0"); g.restore(); } }
    const s = p < .22 ? .5 : p < .42 ? mix(.5, 2, back(part(p, .22, .42))) : mix(2, 0, inn(part(p, .7, .86))), y = p < .22 ? mix(-20, 52, out(part(p, 0, .2))) : 52, au = part(p, .22, .62);
    if (au && au < 1) { g.globalAlpha = .55 * (1 - au); c.clip(() => c.star(150, 64, 40 + 150 * out(au), "#ffcc00", au, .72, 16)); g.globalAlpha = 1; }
    if (s > 0) { g.save(); g.shadowColor = "#ffcc00"; g.shadowBlur = 12; c.star(150, y, 15 * s, "#ffcc00", 0, .5, 5, "#000", 1.5); g.restore(); c.circle(150 - 4 * s, y - 3 * s, 2.6 * s, "rgba(255,255,255,.45)"); }
    c.burst(32, 150, 56, part(p, .3, .85), 130, (x, Y, i, k) => c.circle(x, Y, 1 + 2.6 * k, i % 3 ? "#ffcc00" : "#fff3b0"), 40); if (f < 1 && f) { g.globalAlpha = .55 * (1 - f); c.box(0, 0, W, H, 8, "#fff3b0"); g.globalAlpha = 1; }
  }],
  // 足し算の答えが 3。ゴールの 3 へ進んで CLEAR!
  sansu: [2.1, (c, p) => {
    c.img(4 * shake(part(p, .52, .72), 7)); c.plate(113, 48, 51, 52); const t = part(p, .12, .34), e = back(t), g = c.g, n = part(p, .34, .56);
    if (n) c.box(116, 1, 47, 47, 2, `rgba(255,202,40,${.55 * (1 - part(p, .8, .92))})`); c.ring(139, 26, 20 + 34 * out(n), "#ffb300", 4 * (1 - n) + .1, n ? 1 - n : 0); c.sp(1, 139, mix(74, 26, e), 1.4 * (1 + .2 * hill(t)));
    c.burst(10, 139, 26, n, 46, (x, y, i, k) => c.star(x, y, 2 + 4 * k, i % 2 ? "#ffca28" : "#fff", i, .35, 4, "#ffb300", .5));
    const s = part(p, .42, .52); if (s) { g.save(); g.globalAlpha = s; g.translate(150, 88); g.rotate(-.2); const k = mix(2.4, 1, out(s)); g.scale(k, k); c.box(-52, -18, 104, 36, 5, "rgba(255,255,255,.9)", "#d84315", 3); c.text("CLEAR!", 0, 1.5, 24, "#d84315", null, { w: "bold" }); g.restore(); }
  }],
  // タップするたび直角に曲がって、GOAL へ
  yokeroke: [2.4, (c, p) => {
    c.img(); c.plate(); const g = c.g, P = [[185, -14], [185, 72], [157, 72], [157, 115], [250, 117]], R = [1, 2, 5, 8], L = [86, 28, 43, 93], tot = 250; let d = part(p, .02, .74) * tot, i = 0; while (i < 3 && d > L[i]) d -= L[i++]; const u = Math.min(1, d / L[i]), x = mix(P[i][0], P[i + 1][0], u), y = mix(P[i][1], P[i + 1][1], u), rot = Math.PI / 2 * mix(i ? R[i - 1] : 1, R[i], i ? out(clamp(d / 16)) : 1), goal = part(p, .74, .96);
    c.clip(() => { const tr = part(p, .02, .74) * tot; for (let k = 1; k < 7; k++) { let q = tr - k * 5, j = 0; if (q < 0) break; while (j < 3 && q > L[j]) q -= L[j++]; const w = 5 + k, X = mix(P[j][0], P[j + 1][0], q / L[j]), Y = mix(P[j][1], P[j + 1][1], q / L[j]); g.globalAlpha = .45 - k * .06; c.box(X - w / 2, Y - w / 2, w, w, 0, "#9a9a9a"); g.globalAlpha = 1; }
      if (goal < .25) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(.82, .82); c.poly([[-10, -10], [10, 0], [-10, 10]], "#f5c542"); c.circle(-3, 0, 2, "#0b1f33"); g.restore(); } });
    [[1, 86], [2, 114], [3, 157]].forEach(([n, at]) => { const q = clamp((part(p, .02, .74) * tot - at) / 34); if (q > 0 && q < 1) c.ring(...P[n], 9 + 16 * out(q), "#14b8a6", 3.5 * (1 - q) + .1, 1 - q); });
    if (goal) { c.ring(250, 122, 16 + 40 * out(goal), "#14b8a6", 5 * (1 - goal) + .1, 1 - goal); c.burst(12, 250, 122, goal, 40, (X, Y, n, k) => c.box(X - 2, Y - 2, 2 + 3 * k, 2 + 3 * k, 0, n % 2 ? "#14b8a6" : "#f5c542")); }
  }],
  // 降ってきた言葉を、オギは左・ハギは右へ
  ogiyahagi: [1.7, (c, p) => {
    c.img(); const g = c.g, ogi = c.x < 150, word = (ogi ? ["荻", "OGI", "おぎ", "オギ"] : ["萩", "HAGI", "はぎ", "ハギ"])[Math.floor(c.r * 3.99)], col = ogi ? "#ff6666" : "#f0b400", s = ogi ? -1 : 1, f = part(p, 0, .4), t = out(part(p, .4, .54)), hit = part(p, .5, .86), a = part(p, 0, .1);
    g.globalAlpha = .84 * a; c.box(0, 0, W, H, 8, "#f5f5f5"); g.globalAlpha = 1; const z = 1 + .14 * hill(part(hit, 0, .5)), [x, y, w, h] = ogi ? [6, 4, 102, 146] : [184, 4, 112, 146]; c.clip(() => { c.cut(x, y, w, h, x + w / 2 - w * z / 2, y + h / 2 - h * z / 2, w * z, h * z); });
    if (hit < .5) c.text(word, 150 + s * 92 * t, mix(-24, 78, f), 34, col, "#fff", { a: 1 - part(hit, .1, .5), w: "bold", lw: .2 }); c.burst(15, 150 + s * 92, 78, hit, 66, (X, Y, i, k) => c.star(X, Y, 3 + 5 * k, i % 3 ? col : ogi ? "#ffb3b3" : "#ffe08a", i + p * 6));
  }],
  // となりの 2 と 3 がくっついて 5 に。はじけて消える
  plus5: [1.9, (c, p) => {
    c.img(); const g = c.g, t = inn(part(p, .06, .24)), pop = part(p, .24, .56), z = part(p, .6, .7), X = 100, Y = 28.6;
    g.save(); g.beginPath(); g.rect(0, 0, W, 42.8); g.clip(); c.circle(49.8, Y, 21.6, "#ffe5ee"); c.circle(X, Y, 21.6, "#ffe5ee"); if (t < 1) { ball(c, X, Y, 19.8, 3); ball(c, mix(49.8, X, t), Y, 19.8, 2); } g.restore();
    if (t === 1 && z < 1) { const k = pop < .4 ? mix(1, 1.9, out(pop / .4)) : mix(1.9, 1.4, out((pop - .4) / .6)); for (let i = 0; i < 3; i++) { const q = part(pop, i * .18, .5 + i * .18); if (q && q < 1) c.ring(X, Y + 4, 20 + 50 * out(q), "#ff2d95", 4 * (1 - q) + .1, 1 - q); } ball(c, X, Y + 4 * pop, 19.8 * (k + .3 * z), 5); }
    if (z) { c.burst(16, X, Y + 4, part(p, .66, .92), 54, (x, y, i, k) => c.circle(x, y, 1.5 + 4 * k, ["#ff2d95", "#ffb3d9", "#ffd43b"][i % 3]), 12); c.text("+5555", X, Y - 12 * part(p, .66, .92), 19, "#fff", "#c2185b", { sc: back(part(p, .64, .74)) }); }
  }],
  // ？に入る数を決めると、「正 解！」。答えが はずんで紙吹雪
  nibungi: [2.3, (c, p) => {
    c.img(); const g = c.g, ans = 5 + Math.floor(c.r * 3.99), n = Math.min(ans, 1 + Math.floor(p / .44 * ans)), ok = part(p, .46, .66), k = ok ? Math.max(.1, back(ok)) : 1 + .12 * (1 - (p / .44 * ans) % 1), x = 169.8, y = 49.2;
    if (ok) { g.globalAlpha = .28 * (1 - part(p, .85, .95)); c.box(0, 0, W, H, 8, "#ffb3c8"); g.globalAlpha = 1; } c.circle(x, y, 15.6, "#f0e6cf"); c.line([[x + 11, y + 8], [x + 17, y + 12.5]], "#6b4a30", 1.2); c.circle(x, y, 15.2 * k, "#f0975c", "#d9763a", 1); c.text(String(n), x, y + .5, 14 * k, "#fff", "rgba(0,0,0,.18)");
    c.burst(26, x, y, part(p, .46, .92), 76, (X, Y, i, L) => { g.translate(X, Y); g.rotate(i + p * 9); c.box(-2.2, -1.3, 4.4, 2.6, 0, ["#f0975c", "#ffd166", "#7bc8a4", "#ff8fab", "#8ab6f0"][i % 5]); }, 46); if (ok) c.text("正 解！", 106, 92, 23, "#5b3a26", "#f0975c", { sc: back(part(p, .46, .58)), lw: .16 });
  }],
  // 美化委員のフーくんが飛びこんで、コショウをけちらす
  fufukosho: [2.0, (c, p) => {
    c.img(); c.plate(); const t = part(p, .04, .4), b = part(p, .72, .96), bk = b * b * (3 - 2 * b), hx = clamp(c.x, 60, 240), hy = clamp(c.y, 34, 120), at = q => [mix(43, hx + 26, q), mix(141, hy - 8, q) - 22 * hill(q)], A = at(1), x = b ? mix(A[0], 43, bk) : at(out(t))[0], y = b ? mix(A[1], 141, bk) : at(out(t))[1], g = c.g;
    for (let i = 0; i < 7; i++) { const px = hx + Math.cos(i * 2.4) * (8 + i * 4), py = hy + Math.sin(i * 2.4) * (6 + i * 3), h = .2 + i * .018, q = Math.max(0, p - h) * 2, v = (i % 2 ? 1 : -1) * (60 + i * 16), k = back(part(p, 0, .1)); c.sp(0, px + v * q, py - (96 + i * 9) * q + 190 * q * q, .85 * k, { rot: q * (i % 2 ? 9 : -9), a: 1 - part(q, .7, 1.05) }); const r = part(p, h, h + .16); if (r && r < 1) c.ring(px, py, 3 + 12 * r, "#fff", 1.6 * (1 - r) + .1, 1 - r); }
    g.save(); g.imageSmoothingEnabled = false; g.translate(x, y); g.scale(b && b < 1 ? -1 : 1, 1); g.drawImage(c.foo, Math.floor(p * 26) % 4 * 26, 0, 26, 37, -17, -24, 34, 48.4); g.restore();
  }],
  // ボールは打つ！ 光の輪と火の尾を引いて、ホームラン
  goenball: [2.1, (c, p) => {
    const g = c.g, d = shake(part(p, .36, .56), 7); c.img(3 * d); c.plate(); const t = part(p, .02, .36), hit = part(p, .36, .9), sw = part(p, .27, .42), HX = 150, HY = 92;
    c.clip(() => { c.box(120, 76, 60, 40, 0, `rgba(255,90,220,${.28 - .1 * hit})`, "#ff5adc", 1.4); c.sp(2, 78, 104, 5.3, { ax: 0, ay: 16, rot: mix(1.7, .4, out(sw)) }); });
    if (!hit) { const k = mix(.35, 3.2, t * t); c.sp(0, HX, mix(22, HY, t * t), k); }
    else { const q = out(part(hit, 0, .8)), x = HX + 118 * q, y = HY - 132 * q, k = 3.2 * (1 - .72 * q), a = Math.atan2(-132, 118); if (hit < .8) { g.save(); g.translate(x, y); g.rotate(a); const L = 70 * (1 - q * .4), G = g.createLinearGradient(0, 0, -L, 0); G.addColorStop(0, "rgba(255,150,40,.85)"); G.addColorStop(.45, "rgba(255,150,40,.5)"); G.addColorStop(1, "rgba(255,150,40,0)"); const w = 8 * k; c.poly([[0, -w], [-L * .25, -w * .85], [-L * .5, -w * .28], [-L * .75, -w * .45], [-L, 0], [-L * .75, w * .45], [-L * .5, w * .28], [-L * .25, w * .85], [0, w]], G); g.restore(); c.sp(0, x, y, k, { rot: hit * 14 }); }
      for (const o of [0, .15]) { const r = part(hit, o, o + .45); if (r && r < 1) c.ring(HX, HY, 14 + 62 * out(r), "#fff6b0", 6 * (1 - r) + .1, 1 - r); } c.text("ホームラン！ +100", 150, 122 - 8 * out(hit), 20, "#ffe14d", "#7a1f1f", { sc: back(part(p, .38, .5)) }); }
  }],
};

/* ---- 絵の用意 ---- 部品は、サムネが画面に近づいたら読む */
const ART = {};
const load = src => new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ng; i.src = src; });
function art(id) {
  const s = (typeof SPRITE === "object" && SPRITE[id]) || {}; if (ART[id]) return ART[id];
  const a = ART[id] = { ok: false, cell: s.s, at: s.p, info: s.info }, jobs = [];
  if (s.s) jobs.push(load(`${HERE}sprite/${id}.${s.s[5]}`).then(i => a.parts = i)); if (s.p) jobs.push(load(`${HERE}sprite/${id}_p.webp`).then(i => a.under = i)); const X = { fufukosho: "foo.png", kiki: "kiki_miss.webp" }[id]; if (X) jobs.push(load(HERE + "sprite/" + X).then(i => a.foo = i));
  a.wait = Promise.all(jobs).then(() => { a.ok = true; }, () => { delete ART[id]; }); if (!jobs.length) a.ok = true; return a;
}
const near = new IntersectionObserver(L => L.forEach(e => { if (e.isIntersecting) { near.unobserve(e.target); art(e.target.dataset.id); } }), { rootMargin: "300px" });
new MutationObserver(() => document.querySelectorAll(".pic[data-id]:not([data-w])").forEach(e => { e.dataset.w = 1; near.observe(e); })).observe(document.documentElement, { childList: true, subtree: true });

/* ---- 動かす係 ----  react(サムネの入った要素, 作品id, clientX, clientY) */
const calm = matchMedia("(prefers-reduced-motion: reduce)");
function react(el, id, cx, cy) {
  const img = el.querySelector("img"), R = REACT[id];
  if (!R || el._on || el._hold || calm.matches || !img.complete || !img.naturalWidth) return false;
  const A = art(id); if (!A.ok) { if (!el._w) { el._w = 1; A.wait.then(() => { el._w = 0; if (A.ok && el.isConnected && !el._cut) react(el, id, cx, cy); }); } return true; }
  const b = el.getBoundingClientRect(), k = b.width / W, dpr = Math.min(2, devicePixelRatio || 1);
  const x = cx == null ? W / 2 : clamp((cx - b.left) / k, 0, W), y = cy == null ? H / 2 : clamp((cy - b.top) / k, 0, H);
  const src = document.createElement("canvas"); src.width = Math.round(W * k * dpr); src.height = Math.round(H * k * dpr);
  const s = src.getContext("2d"); s.beginPath(); s.roundRect(0, 0, src.width, src.height, 8 * k * dpr); s.clip(); s.drawImage(img, 0, 0, src.width, src.height);
  const cv = document.createElement("canvas"); cv.className = "fx"; cv.width = Math.round((W + 2 * M) * k * dpr); cv.height = Math.round((H + 2 * M) * k * dpr);
  cv.style.cssText = `left:${-M * k}px;top:${-M * k}px;width:${(W + 2 * M) * k}px;height:${(H + 2 * M) * k}px`;
  const g = cv.getContext("2d"), c = new Pen(g, src, x, y, { parts: A.parts, under: A.under, cell: A.cell, at: A.at, info: A.info, foo: A.foo }), u = k * dpr; let t0 = 0;
  const draw = p => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, cv.width, cv.height); g.setTransform(u, 0, 0, u, M * u, M * u); g.save(); R[1](c, p, p * R[0]); g.restore();
    const e = part(p, .91, 1); if (e) { g.globalAlpha = 1; g.save(); g.globalCompositeOperation = "destination-out"; g.globalAlpha = e; g.fillRect(-M, -M, W + 2 * M, H + 2 * M); g.restore(); g.save(); g.globalCompositeOperation = "destination-over"; c.img(); g.restore(); } // 描いたもの全体を1枚として薄くし、うしろに元のサムネ
  };
  const frame = now => {
    t0 ||= now; const p = (now - t0) / 1000 / R[0];
    if (p >= 1 || el._cut || !el.isConnected) { cv.remove(); el.classList.remove("on"); el._on = false; return; }
    draw(p); requestAnimationFrame(frame);
  };
  el._on = true; el._cut = false; draw(0.0001); el.append(cv); el.classList.add("on"); requestAnimationFrame(frame);
  return true;
}
