// 硬い敵の絵。本番は armor（ほこりナイト）。ほかは選ばなかった案で、rocket.html?big=名前 で見られる（kagu=前の家具）。100x100 の箱に描く。底は y=45
// n=残りの硬さを 1〜5 枚に直した数（当てるたび減って、身につけた物がはがれる） k=個体の番号（色ちがい）
(function () {
  const F = FELT, { cloth, ell, rr, oval, stars, fluff, line, inside, ontop, INK, WHITE } = F, EYE = '#3d2a35', CHEEK = '#ff9a9a';
  const poly = l => c => { l.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  const layers = lv => lv <= 1 ? 1 : lv <= 3 ? 2 : lv <= 5 ? 3 : lv <= 8 ? 4 : 5, at = (c, x, y, a, f) => { c.save(); c.translate(x, y); c.rotate(a); f(); c.restore(); };
  const dots = (c, x, y, d, r, l, f = EYE) => { for (const s of [-1, 1]) { ell(c, x + s * d + l[0] * 1.6, y + l[1] * 1.4, r, r * 1.1, f); ell(c, x + s * d + l[0] * 1.6 - r * .3, y + l[1] * 1.4 - r * .4, r * .32, r * .32, '#fff'); } };
  const ouch = (c, x, y, d, r) => { for (const s of [-1, 1]) line(c, [[x + s * (d + r), y - r], [x + s * (d - r * .7), y], [x + s * (d + r), y + r]], EYE, r * .6); };
  // ほこりナイトの装備: 5マント 4空き缶のよろい 3木べら 2なべのふた 1なべ。はがれると そのまま飛んでいく
  const GEAR = {
    5: c => cloth(c, poly([[-20, -24], [20, -24], [44, 24], [22, 18], [0, 25], [-22, 18], [-44, 24]]), '#e0607a', { s: WHITE, k: .88 }),
    4: c => { cloth(c, rr(-19, -11, 38, 22, 7), '#f2725f', { s: 0, h: 1 }); if (F.rimming()) return; c.fillStyle = WHITE; c.fillRect(-19, -5, 38, 9); cloth(c, stars(0, -.5, 2, 5), '#ffc93f', { s: 0, h: 0 }); },
    3: c => { cloth(c, rr(-2.5, -28, 5, 46, 2.5), '#d79b6e', { s: 0 }); cloth(c, oval(0, -33, 9, 11), '#e9c08f', { s: 0 }); ell(c, 0, -33, 5.5, 7.5, '#c98f5f'); },
    2: c => { cloth(c, oval(0, 0, 17), '#a9bbe2', { s: '#7f95c4', k: .74 }); cloth(c, oval(0, 0, 4.5), '#55617f', { s: 0, h: 1.5 }); },
    1: c => { for (const s of [-1, 1]) cloth(c, rr(s * 33 - 7, -5, 14, 8, 4), '#55617f', { s: 0 }); cloth(c, q => { q.moveTo(-31, 4); q.quadraticCurveTo(-31, -29, 0, -29); q.quadraticCurveTo(31, -29, 31, 4); q.closePath(); }, '#7f95c4', { s: 'rgba(255,255,255,.6)', k: .8, y: -10 }); cloth(c, rr(-34, -1, 68, 7, 3.5), '#a9bbe2', { s: 0, h: 1.5 }); cloth(c, oval(0, -31, 5, 4), '#55617f', { s: 0, h: 0 }); } };
  const SET = {
    armor: { name: 'ほこりナイト', gear: GEAR, draw(c, T, l, u, n, k) { // 台所道具で武装した わたぼこり
      const B = ['#b3a6cc', '#a5b3cc', '#c9a9bb'][k % 3], w = Math.sin(T * 3) * .06, up = u > .3 ? -.5 : 0;
      if (n >= 5) at(c, 0, 20, w, () => GEAR[5](c));
      for (const s of [-1, 1]) cloth(c, oval(s * 14, 41, 9, 5), '#7e7394', { s: 0 });
      cloth(c, fluff(0, 12, 32, 29, 13, .13, T * .5), B, { s: 0 });
      if (n >= 4) at(c, 0, 27, 0, () => GEAR[4](c));
      if (u > .3) ouch(c, 0, 1, 11, 5); else dots(c, 0, 1, 11, 4.6, l); for (const s of [-1, 1]) ell(c, s * 20, 9, 4.6, 3, CHEEK); if (n < 4) line(c, [[-4, 11], [0, 9], [4, 11]], EYE, 2.2);
      at(c, 0, -9 + (u > .3 ? -6 : 0), w, () => GEAR[1](c));
      if (n >= 3) at(c, 35, 16, .25 + w * 2 + up, () => GEAR[3](c));
      if (n >= 2) at(c, -33, 20 - (u > .3 ? 5 : 0), -w, () => GEAR[2](c));
    } },
    yarn: { name: 'けいとだまおやぶん', draw(c, T, l, u, n, k) { // 巻いた毛糸の層＝硬さ。当てるたび ほどけて小さくなる
      const R = 24 + n * 3.6, y = 45 - R, C = [['#e8718a', '#f79bab', '#c9506e'], ['#4fa9a2', '#83cfc6', '#348680'], ['#e5a13c', '#f8c673', '#c07f22']][k % 3], r = Math.sin(T * 2) * .05;
      if (n >= 3) for (const s of [-1, 1]) at(c, s * R * .42, y - R * .5, s * .5, () => { cloth(c, rr(-2.4, -R * .95, 4.8, R * 1.2, 2.4), '#e9c08f', { s: 0 }); cloth(c, oval(0, -R * .95, 5), '#b8764a', { s: 0, h: 1 }); });
      line(c, [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [R * .55 + i * 4, 43 - Math.sin(i * .9 + T * 4) * 3 - (i > 5 ? (i - 5) * 2 : 0)]), C[2], 3.6);
      at(c, 0, y, r, () => { cloth(c, oval(0, 0, R), C[0], { s: 0 }); c.save(); c.beginPath(); oval(0, 0, R)(c); c.clip(); c.lineCap = 'round'; for (const [a, m, f, w] of [[-.7, 0, C[1], 3.4], [.85, 0, C[2], 3], [0, 1, C[1], 3.4]]) { c.save(); c.rotate(a); for (let i = -3; i < 4; i++) { if (m && i > -1) continue; c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.ellipse(0, i * R * .2 - R * .45, R * 1.15, R * .5, 0, .25, 2.9); c.stroke(); } c.restore(); } c.restore();
        ell(c, 0, R * .16, R * .62, R * .31, '#4b2b3d'); if (u > .3) { for (const s of [-1, 1]) line(c, [[s * R * .44, R * .04], [s * R * .2, R * .16], [s * R * .44, R * .28]], WHITE, 3); } else for (const s of [-1, 1]) { ell(c, s * R * .28 + l[0] * 2, R * .18 + l[1], R * .14, R * .17, '#fff3b0'); ell(c, s * R * .28 + l[0] * 3.4, R * .2 + l[1] * 2, R * .065, R * .09, EYE); }
        line(c, [[-R * .64, R * .02], [-R * .2, -R * .1], [0, R * .02]], C[1], R * .15); line(c, [[R * .64, R * .02], [R * .2, -R * .1], [0, R * .02]], C[1], R * .15); });
    } },
    slime: { name: 'ごみゼリー', draw(c, T, l, u, n, k) { // すけていて 中のごみが見える。当てるたび しぼむ
      const C = ['#7fce8c', '#f2a25c', '#79bfe6'][k % 3], W = 27 + n * 3.6, H = 36 + n * 8, q = Math.sin(T * 4) * 2 + u * 7, d = c => { c.moveTo(-W - q - 4, 45); c.bezierCurveTo(-W - q - 7, 45 - H * .55, -W * .62, 45 - H + q, 0, 45 - H + q); c.bezierCurveTo(W * .62, 45 - H + q, W + q + 7, 45 - H * .55, W + q + 4, 45); c.quadraticCurveTo(W * .55, 49, 0, 45.5); c.quadraticCurveTo(-W * .55, 49, -W - q - 4, 45); c.closePath(); };
      cloth(c, d, C, { s: 0 }); c.save(); c.beginPath(); d(c); c.clip(); ell(c, 0, 45, W * 1.1, H * .5, 'rgba(255,255,255,.28)'); const it = ['can', 'paper', 'banana', 'candy', 'sock']; for (let i = 0; i < 3 + n * 2; i++) { const a = i * 2.4, m = .62 + (i % 3) * .17; inside(c, it[(i + k) % 5], Math.cos(a) * W * m * .95, 45 - H * .44 + Math.sin(a) * H * .4 * m + 5 + Math.sin(T * 2 + i) * 1.5, 7.5, a); } c.globalAlpha = .26; c.fillStyle = C; c.fillRect(-60, -60, 120, 120); c.globalAlpha = 1; ell(c, -W * .42, 45 - H * .74, W * .2, H * .07, 'rgba(255,255,255,.75)'); c.restore();
      const y = 45 - H * .5; if (u > .3) ouch(c, 0, y, 13, 5.5); else { dots(c, 0, y, 13, 5.4, l); for (const s of [-1, 1]) line(c, [[s * 7, y - 7], [s * 19, y - 10]], EYE, 2.6); } for (const s of [-1, 1]) ell(c, s * 22, y + 8, 5, 3.2, CHEEK); c.strokeStyle = EYE; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-7, y + 9); c.quadraticCurveTo(-3.5, y + 5.5, 0, y + 9); c.quadraticCurveTo(3.5, y + 12.5, 7, y + 9); c.stroke();
      if (n >= 3) at(c, 2, 46 - H + q, .12, () => { cloth(c, poly([[-13, 2], [-15, -11], [-7, -5], [0, -14], [7, -5], [15, -11], [13, 2]]), '#ffd24d', { s: 0 }); });
    } },
    tape: { name: 'ガムテぐるぐる', draw(c, T, l, u, n, k) { // ガムテープの巻き＝硬さ。すきまから目だけ光る
      const w = Math.sin(T * 3) * 2, M = ['#c9925c', '#b98a78', '#a99a6a'][k % 3], P = ['#f6e2b3', '#ffc9c4', '#cfe3f2'][k % 3], d = c => { c.moveTo(-36, 45); c.lineTo(-40, -14); c.quadraticCurveTo(-39, -38 - n, -12, -37 - n); c.lineTo(16, -39 - n); c.quadraticCurveTo(40, -36 - n, 39, -10); c.lineTo(36, 45); c.closePath(); };
      if (n <= 3) { ontop(c, 'banana', -24, -36 - n, 10, -.5); ontop(c, 'can', 14, -40 - n, 10, .3); } if (n <= 1) ontop(c, 'paper', -5, -42, 9);
      cloth(c, d, M, { s: 0 }); c.save(); c.beginPath(); d(c); c.clip(); const B = [[30, -.1], [13, .14], [-29, .1], [-38, -.2], [22, -.42]]; for (let i = 0; i < n; i++) at(c, 0, B[i][0], B[i][1], () => { c.fillStyle = 'rgba(60,24,40,.25)'; c.fillRect(-60, -5, 120, 15); c.fillStyle = P; c.fillRect(-60, -7, 120, 14); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-60, -5, 120, 2); }); c.restore();
      cloth(c, rr(-31, -18, 62, 20, 9), '#47303f', { s: 0, h: 0 }); if (u > .3) ouch(c, 0, -8, 13, 0.01); for (const s of [-1, 1]) { if (u > .3) line(c, [[s * 20, -14], [s * 10, -8], [s * 20, -2]], '#fff3b0', 3.2); else { c.save(); c.beginPath(); c.moveTo(s * 5, -7); c.lineTo(s * 24, -15); c.lineTo(s * 26, 4); c.lineTo(s * 4, 4); c.clip(); ell(c, s * 14 + l[0] * 2.5, -8 + l[1] * 1.5, 7.5, 7.5, '#fff3b0'); ell(c, s * 14 + l[0] * 5, -8 + l[1] * 3, 3.2, 3.6, EYE); c.restore(); } }
      if (n >= 2) at(c, 37, 12, .5 + w * .06, () => cloth(c, poly([[-3, -6], [16, -7], [13, -3], [17, 0], [13, 4], [16, 7], [-3, 7]]), P, { s: 0 })); if (n >= 4) for (const s of [-1, 1]) at(c, s * 15, -2, s * .8, () => { c.fillStyle = P; c.fillRect(-13, 9, 26, 7); });
    } },
    jar: { name: 'ぎゅうづめビン', draw(c, T, l, u, n, k) { // 中身が丸見えのビン。金具の数＝硬さ
      const C = ['#f2725f', '#5fb6a8', '#8b87d6'][k % 3], w = Math.sin(T * 3) * .03, o = (5 - n) * 1.6 + u * 7, d = rr(-34, -25, 68, 70, 17);
      at(c, 0, 0, w, () => { cloth(c, d, '#d5eef4', { s: 0 }); c.save(); c.beginPath(); d(c); c.clip(); const it = ['paper', 'can', 'candy', 'banana', 'sock', 'pencil']; for (let i = 0; i < 26; i++) inside(c, it[(i * 5 + k) % 6], -27 + (i % 5) * 13.5 + (i / 5 & 1) * 5, 39 - (i / 5 | 0) * 12, 8.6, i * 2); c.fillStyle = 'rgba(190,232,242,.18)'; c.fillRect(-40, -30, 80, 80); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.roundRect(-28, -17, 6, 46, 3); c.fill(); c.restore(); c.strokeStyle = '#a9d3de'; c.lineWidth = 2.5; c.beginPath(); d(c); c.stroke();
        cloth(c, rr(-22, 0, 44, 29, 8), '#fff6df', { s: C, k: .88, y: 14.5 }); if (u > .3) ouch(c, 0, 10, 10, 4); else { dots(c, 0, 11, 10, 3.6, l); for (const s of [-1, 1]) line(c, [[s * 4, 6], [s * 15, 3.5]], EYE, 2.6); } line(c, [[-6, 22], [-2, 19.5], [2, 22], [6, 19.5]], EYE, 2.4);
        at(c, 0, -28 - o, w * 2 + (5 - n) * .03, () => { cloth(c, rr(-36, -9, 72, 15, 6), C, { s: WHITE, k: .92, ky: .5, y: -1 }); cloth(c, rr(-30, -18, 60, 11, 6), C, { s: 0, h: 0 }); }); for (let i = 0; i < Math.min(4, n - 1); i++) { const x = [-34, 34, -17, 17][i]; cloth(c, rr(x - 4, -34, 8, 22, 3.5), '#ffd24d', { s: 0 }); ell(c, x, -17, 1.8, 1.8, '#b98a2c'); } });
    } },
    crab: { name: 'がらくたヤドカリ', draw(c, T, l, u, n, k) { // 背おった がらくたの高さ＝硬さ。当てるたび 上から落ちる
      const C = ['#f58a6c', '#f2a0b5', '#8cb4e6'][k % 3], w = Math.sin(T * 4), h = u > .3; for (const s of [-1, 1]) for (const i of [0, 1]) line(c, [[s * (16 + i * 7), 30], [s * (25 + i * 9), 33 + w * (i ? 1 : -1)], [s * (28 + i * 9), 43]], C, 5.5);
      const S = [() => { cloth(c, q => { q.moveTo(-27, 30); q.quadraticCurveTo(-32, -4, 0, -5); q.quadraticCurveTo(32, -4, 27, 30); q.closePath(); }, ['#7f95c4', '#7bbfa8', '#d79b78'][k % 3], { k: .82, y: 14 }); cloth(c, rr(-30, 24, 60, 7, 3.5), '#dfe6fb', { s: 0, h: 1 }); }, () => { cloth(c, rr(-15, -19, 30, 16, 3), '#f2725f', { s: 0 }); c.fillStyle = WHITE; c.fillRect(-15, -14, 30, 6); }, () => { cloth(c, q => { q.moveTo(-18, -32); q.lineTo(18, -32); q.quadraticCurveTo(17, -18, 8, -18); q.lineTo(-8, -18); q.quadraticCurveTo(-17, -18, -18, -32); }, '#fff6e6', { s: 0 }); c.strokeStyle = '#fff6e6'; c.lineWidth = 3.4; c.beginPath(); c.arc(18, -27, 5, -1.6, 1.8); c.stroke(); line(c, [[-15, -28], [15, -28]], '#7cc4ea', 2); }, () => cloth(c, rr(-11, -43, 22, 12, 3), '#8ed2c4', { s: WHITE, k: .7, y: -37, w: 1 }), () => ontop(c, 'banana', 0, -49, 11)];
      for (let i = 0; i < n; i++) at(c, Math.sin(T * 3 + i) * i * .7 + (h ? (i % 2 ? 4 : -4) * i * .5 : 0), h ? -i * 1.5 : 0, 0, S[i]);
      cloth(c, oval(0, 30, 21, 13), C, { s: 0 }); for (const s of [-1, 1]) { line(c, [[s * 8, 22], [s * 9, 13]], C, 4); ell(c, s * 9, 11, 6, 6.4, WHITE); ell(c, s * 9 + l[0] * 2, 11 + l[1] * 2, 3.4, 3.8, EYE); if (!h) line(c, [[s * 3, 7], [s * 15, 4.5]], C, 4); ell(c, s * 14, 31, 3.8, 2.5, '#ff7f8c'); } line(c, [[-4, 33], [0, 31], [4, 33]], EYE, 2.2);
      for (const s of [-1, 1]) at(c, s * 32, 21 + (h ? -12 : w * 1.5), s * (.2 + (h ? .5 : 0)), () => { cloth(c, q => { q.moveTo(0, 9); q.bezierCurveTo(-13, 5, -12, -13, -3, -14); q.lineTo(0, -5); q.lineTo(4, -14); q.bezierCurveTo(13, -12, 13, 5, 0, 9); }, C, { s: 0 }); });
    } },
  };
  const q = typeof location === 'undefined' ? '' : new URLSearchParams(location.search).get('big'); window.BIGSET = { SET, layers, cur: q === 'kagu' ? null : SET[q] || SET.armor };
})();
