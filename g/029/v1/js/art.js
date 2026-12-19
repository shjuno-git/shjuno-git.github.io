"use strict";
// 絵はすべて canvas。動物は ikimon.js（ワシが決めた！のイキモン）、それ以外は自前の線と面。絵文字は使わない（機種で見た目が変わるため）
const W = 360, H = 640, CELL = 68, BX = 10, BY = 150, PS = 60;
const cv = document.getElementById('c');
let g = cv.getContext('2d');
let NOW = 0;                                // ゲーム内の時刻（ミリ秒）
const INK = '#22382f', RED = '#e8433a', YEL = '#ffd21f', ORG = '#ff8a1e', BLUE = '#2d6fb4', WHITE = '#fff', SUB = '#58705f';
const COL = [null, '#ff9dba', '#e39a52', '#ffd02b', '#7fa6ea'];
const PALE = [null, '#ffd3df', '#f6d8b8', '#fff0a8', '#cbdcfa'];
const FONT = '"Zen Maru Gothic","Hiragino Maru Gothic ProN","BIZ UDPGothic","Meiryo","Noto Sans JP",sans-serif';
const clamp = v => Math.max(0, Math.min(1, v)), ease = v => v < .5 ? 2 * v * v : 1 - 2 * (1 - v) * (1 - v);
const back = u => { u = clamp(u) - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; };
const px = i => BX + (i % N) * CELL + CELL / 2, py = i => BY + (i / N | 0) * CELL + CELL / 2;

// うすくする時は必ずこれ：別の紙に不透明で描いてから、1枚の絵として薄くする
const LY = document.createElement('canvas'), LG = LY.getContext('2d');
function faded(a, x, y, w, h, draw) {
  if (a <= 0) return;
  if (a >= 1 || g === LG) { draw(); return; }
  const main = g, c = main.canvas, m = main.getTransform();
  if (LY.width !== c.width || LY.height !== c.height) { LY.width = c.width; LY.height = c.height; }
  const X = Math.max(0, Math.floor(m.a * x + m.e)), Y = Math.max(0, Math.floor(m.d * y + m.f));
  const R_ = Math.min(c.width, Math.ceil(m.a * (x + w) + m.e)), B = Math.min(c.height, Math.ceil(m.d * (y + h) + m.f));
  if (R_ <= X || B <= Y) return;
  LG.setTransform(1, 0, 0, 1, 0, 0); LG.clearRect(X, Y, R_ - X, B - Y); LG.setTransform(m);
  g = LG; try { draw(); } finally { g = main; }
  main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha *= a; main.drawImage(LY, X, Y, R_ - X, B - Y, X, Y, R_ - X, B - Y); main.restore();
}
function at(x, y, sx, sy, rot, draw) { g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(sx, sy); draw(); g.restore(); }
function rr(x, y, w, h, r, fill, stroke, lw) { g.beginPath(); g.roundRect(x, y, w, h, r); paint(fill, stroke, lw); }
function paint(fill, stroke, lw) { if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.lineJoin = 'round'; g.stroke(); } }
function oval(x, y, rx, ry, fill, stroke, lw, rot) { g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, 7); paint(fill, stroke, lw); }
function line(pts, color, w) { g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
function text(t, x, y, size, color = INK, o = {}) {
  g.font = `${o.w || 700} ${size}px ${FONT}`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle';
  const w = g.measureText(t).width, k = o.max && w > o.max ? o.max / w : 1;
  g.save(); g.translate(x, y); g.scale(k, 1);
  if (o.edge) { g.lineJoin = 'round'; g.lineWidth = o.ew || size * .24; g.strokeStyle = o.edge; g.strokeText(t, 0, 0); }
  g.fillStyle = color; g.fillText(t, 0, 0); g.restore();
  return w * k;
}

// ---------- どうぶつ（だいたい ±27 の中に描く） ----------
const LW = 2.8;
// 動物は「ワシが決めた！」のイキモン（js/ikimon.js）。毎回描くと重いので、ひらき目・とじ目を1回だけ描いて取っておく
const IKI = [null, 'rabbit', 'squirrel', 'duck', 'cat'], IKR = 128, IKS = 600, IKY = 320;  // 投稿画像（3倍）でもぼけない大きさ
// 4種が色で見分けられるように：ウサギは桃色、ネコは青灰色（リスの茶・ヒヨコの黄と かぶらない）
const RECOLOR = [null, { fur: '#ffc4d8', dark: '#e88aab', belly: '#fff4f8', inner: '#ff8fb6', tip: '#d9668f' }, null, null, { fur: '#9fb6dc', dark: '#6f88b8', belly: '#eef3fb', inner: '#f8b4c4' }];
const SPR = {};
function sprite(k, shut) {
  const key = k + (shut ? 'b' : '');
  if (!SPR[key]) {
    const c = document.createElement('canvas'); c.width = c.height = IKS;
    const d = IKIMON.defs[IKI[k]], def = Object.assign({}, d, { params: Object.assign({}, d.params, { item: 'none' }), colors: Object.assign({}, d.colors, RECOLOR[k]) }); // 持ち物は小さいと ごちゃつくので 持たせない
    IKIMON.draw(c.getContext('2d'), def, IKS / 2, IKY, IKR, [.5, .5, .5, .5], false, shut ? 1.428 : 0, { raw: true });
    if (!SPR[k + 'box']) { // 絵の外わく（影はのぞく）を測って、どの動物も同じ箱に おさめる
      const a = c.getContext('2d').getImageData(0, 0, IKS, IKS).data; let x0 = IKS, x1 = 0, y0 = IKS, y1 = 0;
      for (let y = 0; y < IKS; y++) for (let x = 0; x < IKS; x++) if (a[(y * IKS + x) * 4 + 3] > 100) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      SPR[k + 'box'] = { x0, x1, y0, y1 };
    }
    SPR[key] = c;
  }
  return SPR[key];
}
// 原寸 58 の箱：幅・高さとも 60 に おさめ、足もとを y=+29 にそろえる（横は絵の中心）
const ANIMAL = [null, 1, 2, 3, 4].map(k => k && (mood => {
  const c = sprite(k, mood === 'blink'), b = SPR[k + 'box'], q = 60 / Math.max(b.x1 - b.x0, b.y1 - b.y0);
  g.drawImage(c, -(b.x0 + b.x1) / 2 * q, 29 - b.y1 * q, IKS * q, IKS * q);
}));
function star(x, y, r, col, edge) { g.beginPath(); for (let n = 0; n < 10; n++) { const a = -Math.PI / 2 + n * Math.PI / 5, q = n % 2 ? r * .5 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); paint(col, edge || INK, Math.max(2, r * .14)); }
function pawMark(x, y, r, col, edge) {
  const parts = [[0, .4, 1, .8], [-1.05, -.4, .36, .42], [-.4, -1, .36, .42], [.4, -1, .36, .42], [1.05, -.4, .36, .42]];
  if (edge) for (const [a, b, c, d] of parts) oval(x + a * r, y + b * r, c * r + 2, d * r + 2, edge);
  for (const [a, b, c, d] of parts) oval(x + a * r, y + b * r, c * r, d * r, col);
}
function badge(n, x, y) { const w = 14 + n * 15; rr(x - w / 2, y - 10, w, 20, 10, RED, WHITE, 2.5); for (let i = 0; i < n; i++) pawMark(x + (i - (n - 1) / 2) * 15, y + 1, 5, WHITE); }
const SPECIAL = {
  [ICE]: () => {
    rr(-23, -23, 46, 46, 11, '#c4ecfa', INK, LW); rr(-18.5, -18.5, 37, 37, 8, '#e9f9ff');
    for (let n = 0; n < 3; n++) { const a = n * Math.PI / 3 + Math.PI / 6, c = Math.cos(a) * 12, s = Math.sin(a) * 12; line([[-c, -s], [c, s]], '#57b1d8', 4); }
    line([[-16, -8], [-8, -16]], WHITE, 4);
  },
  [BELL]: () => {
    oval(0, 18, 5.5, 5.5, '#b97a10', INK, LW);
    g.beginPath(); g.moveTo(-21, 14); g.quadraticCurveTo(-15, 8, -15, -4); g.arc(0, -4, 15, Math.PI, 0); g.quadraticCurveTo(15, 8, 21, 14); g.closePath(); paint('#ffc928', INK, LW);
    line([[0, -19], [0, -23]], INK, 6); line([[-14, 8.5], [14, 8.5]], '#c98a12', 3); line([[-8, -6], [-6, -11]], WHITE, 4);
    badge(2, 13, -17);
  },
  [EGG]: () => {
    g.beginPath(); g.moveTo(0, -25); g.bezierCurveTo(12, -25, 20, -6, 20, 6); g.bezierCurveTo(20, 18, 11, 25, 0, 25); g.bezierCurveTo(-11, 25, -20, 18, -20, 6); g.bezierCurveTo(-20, -6, -12, -25, 0, -25); g.closePath(); paint('#fffdf4', INK, LW);
    oval(-10, -5, 3, 3.6, '#ffcf8a'); oval(11, 12, 3.6, 3, '#ffcf8a'); oval(-9, 16, 2.6, 2.2, '#ffcf8a'); oval(7, -13, 2.4, 2.8, '#ffcf8a');
    text('?', 0, 4, 27, ORG, { w: 900 });
  },
};
function piece(k, x, y, size, o = {}) {
  if (!k || size < 2) return;
  const u = size / 58; let mood = o.mood;
  if (!mood && k < ICE && ((NOW / 1000 + x * .037 + y * .053) % 4.1) < .13) mood = 'blink';
  // 足もとを支点に のびちぢみ
  const sy = o.sy || 1, sx = o.sx || 1;
  at(x, y + (1 - sy) * 24 * u, u * sx, u * sy, o.rot, () => (k < ICE ? ANIMAL[k](mood) : SPECIAL[k]()));
}
// 首からさげた笛（おく子だけ）
function whistleArt() {
  rr(-1, -11, 24, 10, 3, YEL, INK, 2.6); oval(-4, 0, 11.5, 11.5, YEL, INK, 2.6); rr(0, -9.4, 9, 7, 1, YEL); oval(-4, 1, 4, 4, INK); line([[-10, -4], [-7, -7]], WHITE, 2.6);
}
function house(x, y, s, pop) {
  at(x, y + 20 * s, s * (1 + pop * .12), s * (1 + pop * .2), 0, () => {
    rr(-17, -23, 34, 23, 3, '#fff6dc', INK, 2.6);
    rr(8, -40, 7, 12, 1, '#d8dfe0', INK, 2.2);
    g.beginPath(); g.moveTo(-24, -20); g.lineTo(0, -41); g.lineTo(24, -20); g.closePath(); paint(RED, INK, 2.8);
    rr(-7, -16, 14, 16, [7, 7, 0, 0], pop > .05 ? '#ffe98a' : '#8a5a34', INK, 2.2);
  });
}
function hand(x, y, press) {
  at(x, y, 1 - press * .1, 1 - press * .1, -.3, () => {
    g.beginPath(); g.moveTo(-6, 2); g.arc(0, 0, 6, Math.PI, 0); g.lineTo(6, 17); g.quadraticCurveTo(21, 17, 21, 26); g.lineTo(19, 40); g.quadraticCurveTo(17, 45, 10, 45); g.lineTo(-1, 45); g.quadraticCurveTo(-7, 45, -11, 38); g.lineTo(-18, 26); g.quadraticCurveTo(-14, 19, -6, 26); g.closePath(); paint(WHITE, INK, 3);
    line([[6, 18], [6, 25]], INK, 2); line([[13, 19], [13, 26]], INK, 2);
  });
}
function arrow(f, t) {
  const x1 = px(f), y1 = py(f), x2 = px(t), y2 = py(t), a = Math.atan2(y2 - y1, x2 - x1), tx = x2 + Math.cos(a) * 4, ty = y2 + Math.sin(a) * 4;
  const s = [[x1 + Math.cos(a) * 24, y1 + Math.sin(a) * 24], [tx, ty]], h = [[tx - Math.cos(a - .7) * 15, ty - Math.sin(a - .7) * 15], [tx, ty], [tx - Math.cos(a + .7) * 15, ty - Math.sin(a + .7) * 15]];
  for (const [c, w] of [[WHITE, 11], [RED, 5.5]]) { line(s, c, w); line(h, c, w); }
}
const ring = (i, col, w = 5, grow = 0) => rr(px(i) - 32 - grow, py(i) - 32 - grow, 64 + grow * 2, 64 + grow * 2, 15, null, col, w);

// ---------- 背景（はらっぱ）と レジャーシート ----------
const LAWN = [...Array(46)].map((_, n) => [(n * 97.3) % 360, (n * 61.7) % 640, n % 7]);
function lawn() {
  g.fillStyle = '#8fd35b'; g.fillRect(0, 0, W, H);
  for (const [x, y, k] of LAWN) {
    if (k === 3) { for (let a = 0; a < 5; a++) oval(x + Math.cos(a * 1.257) * 4, y + Math.sin(a * 1.257) * 4, 3, 3, WHITE); oval(x, y, 2.6, 2.6, YEL); }
    else line([[x - 5, y - 5], [x - 2, y + 2], [x, y - 7], [x + 2, y + 2], [x + 5, y - 5]], '#6fb93f', 2.4);
  }
}
function sheet() {
  rr(BX - 8, BY - 4, N * CELL + 16, N * CELL + 18, 12, '#5aa233');
  rr(BX - 8, BY - 8, N * CELL + 16, N * CELL + 16, 12, BLUE, INK, 3);
  for (let i = 0; i < N * N; i++) { const x = BX + (i % N) * CELL, y = BY + (i / N | 0) * CELL; g.fillStyle = (i % 2) ? '#dcebf6' : '#ffffff'; g.fillRect(x, y, CELL, CELL); }
}
// 同じ子どうしは、下の色がつながる。3匹そろうと（あと1匹）はずむ
function links(b, skip) {
  for (const pass of [0, 1]) b.forEach((k, i) => {
    if (!k || k > ICE || skip.has(i)) return;
    for (const [m, ok] of [[i + 1, i % N < N - 1], [i + N, i < N * (N - 1)]]) {
      const v = b[m]; if (!ok || !v || v > ICE || skip.has(m) || !(v === k || k === ICE || v === ICE) || (k === ICE && v === ICE)) continue;
      line([[px(i), py(i) + 4], [px(m), py(m) + 4]], pass ? PALE[k < ICE ? k : v] : COL[k < ICE ? k : v], pass ? 34 : 41);
    }
  });
}
function reach(b) { const s = new Set(); for (let k = 1; k <= 4; k++) for (const q of groups(b, k, true)) if (heads(b, q) === MIN - 1) q.forEach(i => s.add(i)); return s; }
function pieces(b, skip = new Set()) {
  links(b, skip);
  const hot = reach(b);
  b.forEach((k, i) => { if (k && !skip.has(i)) { const j = hot.has(i) ? Math.abs(Math.sin(NOW / 190 + i * .4)) : 0, br = k < ICE ? Math.sin(NOW / 420 + i) * .018 : 0; piece(k, px(i), py(i) - j * 4, PS, { sy: 1 + br + j * .03, sx: 1 - br }); } });
}
// 足あと＝つぎに来る子の よこく
// 予告（足あと）：本物のコマと まちがえないよう、点線のわく＋うすい色の足あと＋半透明の小さな子。ゆっくり息をするように のびちぢみ
function spotArt(p, x = px(p.i), y = py(p.i)) {
  const s = 1 + Math.sin(NOW / 300 + p.i) * .04, pale = p.k < ICE ? PALE[p.k] : '#e4eef3';
  at(x, y, 1, 1, 0, () => {
    g.setLineDash([6, 5]); g.lineDashOffset = -NOW / 60; rr(-29, -29, 58, 58, 14, 'rgba(255,255,255,.45)', SUB, 2.5); g.setLineDash([]); g.lineDashOffset = 0;
    at(0, 0, s, s, 0, () => {
      pawMark(0, 5, 19, pale);
      faded(.7, -27, -27, 54, 54, () => piece(p.k, 0, p.k < ICE ? 10 : 4, p.k < ICE ? 30 : 32));
    });
  });
}
function cross(x, y, r = 10) { for (const [c, w] of [[WHITE, r * 1.1], [INK, r * .55]]) { line([[x - r, y - r], [x + r, y + r]], c, w); line([[x + r, y - r], [x - r, y + r]], c, w); } }
// ふさがる足あと：マスの まん中は 置く子に ゆずり、足あとは 右上の隅に小さく、その上に×（＝この子は 来られない）
function blockMark(q) {
  const x = px(q.i) + 25, y = py(q.i) - 25;
  oval(x, y, 18, 18, WHITE, SUB, 2.5);
  at(x, y - 1, .52, .52, 0, () => spotArt(q, 0, 0));
  cross(x + 12, y + 11, 7);
}
