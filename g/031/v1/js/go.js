// とちゅうで飛び直す道具のセット。絵・言葉・音・飛び出す粒を まとめて入れかえる（rocket.html?go=soap のように選ぶ）
(function () {
  const A = FELT, { cloth, rr, oval, stars, fluff, ell, eyes, cheeks, DRAW } = A, P = '#fffaf0', S0 = { s: 0 }, N0 = { s: 0, h: 0 };
  const poly = l => c => { l.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.closePath(); };
  const face = (c, x, y, d = 2.7) => { eyes(c, x, y, d, 1.3, [0, 0], ''); cheeks(c, x, y + 2.4, d + 1.8, .8); };
  const ash = sil => c => { c.beginPath(); sil(c); c.fillStyle = 'rgba(150,110,110,.16)'; c.fill(); c.strokeStyle = '#c9a99a'; c.lineWidth = 1.3; c.setLineDash([2.6, 2.4]); c.stroke(); c.setLineDash([]); };
  const tilt = (a, f) => c => { c.save(); c.rotate(a); f(c); c.restore(); };
  const SET = {
    // 霧ふき: 口は左向き。おしりから シュッと吹いて進む
    spray: { n: 'スプレー', go: 'シュッ！', c: ['#ffffff', '#8fd8f0'], why: '掃除の定番。吹いた勢いで進むので、加速の理由がひと目で分かる。うとうとしたゴミ箱に「シュッ」で目がさめるのも合う',
      sil: c => { c.roundRect(-5.5, -1, 13, 13, 4); c.moveTo(-1, -1); c.lineTo(-1, -5); c.lineTo(-10, -6); c.lineTo(-10, -10.5); c.lineTo(3, -12); c.lineTo(8, -9); c.lineTo(5, -5); c.lineTo(4, -1); },
      draw: c => { cloth(c, rr(-1.8, -6.5, 6.6, 6, 1), '#ffb3c4', N0); cloth(c, q => { q.moveTo(-2, -7); q.quadraticCurveTo(-4, -3, -8, -1.6); q.lineTo(-7, .2); q.quadraticCurveTo(-1.6, -1.4, .6, -6); q.closePath(); }, '#ffc93f', N0); cloth(c, q => { q.moveTo(-8, -11); q.lineTo(2, -12.4); q.quadraticCurveTo(8.6, -12, 8.4, -7); q.lineTo(6, -5.2); q.lineTo(-8, -6.2); q.closePath(); }, '#ff7f9c', S0); cloth(c, rr(-11.2, -10.8, 3.6, 4.4, 1), '#ffc93f', N0); cloth(c, q => { q.moveTo(-1.6, -1.6); q.lineTo(4.6, -1.6); q.quadraticCurveTo(8.8, 1, 8.6, 5); q.lineTo(8.2, 9.6); q.quadraticCurveTo(8, 12, 5.6, 12); q.lineTo(-2.6, 12); q.quadraticCurveTo(-5, 12, -5.2, 9.6); q.lineTo(-5.6, 5); q.quadraticCurveTo(-5.8, 1, -1.6, -1.6); q.closePath(); }, '#7fd0ee', S0); cloth(c, rr(-3.9, 7.2, 10.8, 3.2, 1.5), '#d6f3fc', N0); face(c, 1.5, 3, 2.6); },
      snd: (note, hiss, n) => { hiss(.5, 5200, .32, 2400); hiss(.3, 1500, .5, 5200); note(520 + n * 50, .18, .07, 'sine', .02, 900 + n * 90); },
      bit: (c, p, q) => { c.globalAlpha *= .75; ell(c, p.x, p.y, p.r * (1 + 1.6 * (1 - q)), p.r * (1 + 1.6 * (1 - q)), p.a > 1.5 ? '#ffffff' : '#bfeaf8'); } },
    // せっけん: 床が つるつるになって また滑る
    soap: { n: 'せっけん', go: 'つるんっ！', c: ['#ffffff', '#ffc2dc'], why: '「床がつるつるになって、また滑る」で加速の理屈が通る。泡がぷくぷく出て、いちばん可愛く華やか',
      sil: c => { c.roundRect(-12, -5, 24, 16, 7); },
      draw: c => { cloth(c, rr(-12, -5, 24, 16, 7), '#ff9fc4', S0); cloth(c, rr(-9, -3, 18, 6, 3), '#ffc2dc', N0); for (const [x, y, r] of [[-6, -7, 3.6], [0, -9, 4.4], [6.4, -6.6, 3.2]]) { ell(c, x, y, r, r, '#dff5ff'); ell(c, x - r * .3, y - r * .3, r * .3, r * .3, '#ffffff'); } face(c, 0, 4); },
      snd: (note, hiss, n) => { note(300, .28, .16, 'sine', 0, 1300 + n * 90); note(900, .12, .07, 'sine', .14, 1700); hiss(.2, 1800, .4, 4200); },
      bit: (c, p, q) => { const r = p.r * 1.5; ell(c, p.x, p.y, r, r, 'rgba(223,245,255,.55)'); c.strokeStyle = p.a > 1.5 ? '#ffffff' : '#ffb6d4'; c.lineWidth = 1.5; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.stroke(); ell(c, p.x - r * .35, p.y - r * .35, r * .22, r * .22, '#ffffff'); } },
    // ほうき: うしろから はたいて飛ばす。穂は左
    broom: { n: 'ほうき', go: 'パシッ！', c: [ '#fff2b8', '#e8b45c'], why: '大掃除らしさが一番強い。うしろから「パシッ」とはたかれて飛ぶので、勢いが戻る感じも強い',
      sil: tilt(.5, c => { c.rect(-1.3, -14, 2.6, 13); c.moveTo(-3, -1); c.quadraticCurveTo(-5, 5, -8.5, 10); c.quadraticCurveTo(0, 13.5, 8.5, 10); c.quadraticCurveTo(5, 5, 3, -1); }),
      draw: tilt(.5, c => { cloth(c, rr(-1.4, -14, 2.8, 14, 1.4), '#a8714c', N0); const br = q => { q.moveTo(-3.2, -1.6); q.quadraticCurveTo(-4.6, 4, -8.8, 9.6); q.quadraticCurveTo(-6, 11.6, -5, 10.8); q.quadraticCurveTo(-2.6, 13, -1.4, 11.6); q.quadraticCurveTo(1, 13.2, 2.6, 11.4); q.quadraticCurveTo(5, 12.2, 8.8, 9.6); q.quadraticCurveTo(4.6, 4, 3.2, -1.6); q.closePath(); }; cloth(c, br, '#ffcf5c', N0); c.strokeStyle = '#dd9f35'; c.lineWidth = .8; c.lineCap = 'round'; for (const [x, y, u, v] of [[-4.6, 7.4, -6, 9.4], [-1.6, 8.6, -2, 11], [1.6, 8.6, 2, 11], [4.6, 7.4, 6, 9.4]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.stroke(); } cloth(c, rr(-3.9, -3, 7.8, 3.2, 1.3), '#ff7f6b', N0); c.save(); c.translate(0, 4.2); c.rotate(-.25); face(c, 0, 0, 2.2); c.restore(); }),
      snd: (note, hiss, n) => { hiss(.55, 2600, .09); note(240, .12, .3, 'square', 0, 90); hiss(.25, 700, .4, 2600); note(pitchy(n), .2, .08, 'triangle', .05); },
      bit: (c, p, q) => { if (p.a > 1.5) { c.save(); c.translate(p.x, p.y); c.rotate(p.a * 2); c.fillStyle = '#ffd870'; c.fillRect(-p.r * 1.6, -.9, p.r * 3.2, 1.8); c.restore(); } else ell(c, p.x, p.y, p.r * 1.3, p.r * 1.3, 'rgba(255,246,220,.8)'); } },
    // ぞうきん: ぞうきんがけの ダッシュ
    cloth: { n: 'ぞうきん', go: 'ダッシュ！', c: ['#ffffff', '#9ad7c0'], why: '学校の「ぞうきんがけダッシュ」。通った跡がピカピカになる所と合う。形が単純なので、小さいと布だと分かりにくい',
      sil: tilt(-.1, c => { c.moveTo(-12, -6); c.quadraticCurveTo(-6, -9, 0, -7); c.quadraticCurveTo(6, -5, 12, -7.5); c.quadraticCurveTo(10.6, 1, 12, 7.5); c.quadraticCurveTo(6, 10, 0, 8); c.quadraticCurveTo(-6, 6, -12, 8.6); c.quadraticCurveTo(-10.6, 1, -12, -6); }),
      draw: tilt(-.1, c => { const b = q => { q.moveTo(-12, -6); q.quadraticCurveTo(-6, -9, 0, -7); q.quadraticCurveTo(6, -5, 12, -7.5); q.quadraticCurveTo(10.6, 1, 12, 7.5); q.quadraticCurveTo(6, 10, 0, 8); q.quadraticCurveTo(-6, 6, -12, 8.6); q.quadraticCurveTo(-10.6, 1, -12, -6); q.closePath(); }; cloth(c, b, '#bfe3f2', S0); c.lineCap = 'round'; c.strokeStyle = '#ff5f7f'; c.lineWidth = 1.5; c.setLineDash([2.4, 2.5]); for (const l of [[-9.6, -5, -4.6, -1.2], [4.6, 3.4, 9.6, 6], [9.6, -5, 4.6, -1.2], [-4.6, 3.4, -9.6, 6]]) { c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); c.stroke(); } c.setLineDash([]); face(c, 0, 0, 2.8); }),
      snd: (note, hiss, n) => { for (let i = 0; i < 4; i++) note(180 + i * 40, .07, .16, 'square', i * .05, 120); hiss(.35, 1200, .5, 3600); note(pitchy(n), .2, .08, 'triangle', .1); },
      bit: (c, p, q) => { c.save(); c.translate(p.x, p.y); c.rotate(p.a > 1.5 ? .6 : 0); ell(c, 0, 0, p.r * .8, p.r * 1.3, p.a > 1.5 ? '#9fe0f5' : '#ffffff'); c.restore(); } },
    fire: { n: 'ほのお', go: '点火！', c: ['#ffd84d', '#ff7f6b'], why: '今までの形（見比べ用）。元はロケットの打ち上げなので、大掃除とはつながらない',
      sil: null, draw: null,
      snd: (note, hiss, n) => { note(200 + n * 40, .35, .1, 'sawtooth', 0, 760 + n * 120); hiss(.4, 500, .55, 2600); },
      bit: (c, p, q) => ell(c, p.x, p.y, p.r, p.r, '#ffb35c') } };
  const pitchy = n => 420 + n * 70;
  for (const k in SET) { const g = SET[k]; g.k = k; g.on = 'go_' + k; g.off = 'ash_' + k; DRAW[g.on] = g.draw || DRAW.flame; DRAW[g.off] = g.sil ? ash(g.sil) : DRAW.ash; }
  window.GOSET = SET;
})();
