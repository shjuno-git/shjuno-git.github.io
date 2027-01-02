// 「2段発射」版の規則と物理だけ（絵なし・ブラウザと node の両方で使う）
// 1つの場所につき1投。1投は3段まで（投げる＝1段め、滑っている間にあと2回 点火）。段が上がるほど大きくなり、点火でまわりも吸う
// 段が上がるほど 通り道の そうじの幅（reach）が広がる。止まる直前に点火すると「ギリギリ点火」で広く吸う。goal こ取るとゴミ箱が満タン → 大発射で場所ごと吹き飛ばして次へ。その前に止まったら やり直し
// 目標に要る物は 最初から全部 盤に見えている（あとから降らない）。大物の中に ごみや道具が詰まっていて、当てるたび 段の分だけ かたさが減って 中身がこぼれ、0で割れて噴き出す。入れものの向きは変わらない
// 場所ごとに新しい仕掛けが1つ増える: へや=かざぐるま まち=花火玉(連鎖) しま=巨大化 うちゅう=無重力。×3は いま飛んでいる全員が3つに分かれる
(function (g) {
  const L = 10, R = 350, T = 70, B = 552, DT = 1 / 120;
  const C = {
    boost: 720, up: 60, vmax: 980, low: 45, fr: .8, dec: 400, wall: .94, gain: 1, // 速さ（1段め・段ごとの上のせ・上限・止まる）と止まりやすさ、ごみ1つの加速
    sizes: [15, 15, 20, 26, 33, 39],                                              // 段ごとの大きさ
    sweep: [0, 20, 31, 43, 55, 66],                                                // 段ごとの そうじの幅（体のまわり どこまで吸うか）
    puff: [0, 0, 46, 66, 86, 104], edge: .5, close: 1.4,                           // 点火で吸う広さ、ギリギリになる残り秒数と その時の倍率
    stages: 3, vac: 90, fan: .5, dash: 130, smash: 800, land: .2, grow: 1.8, spring: 820, gust: 74, blast: 74, ahead: 1.1 // 巨大化の倍率、ばねの速さ、花火の広さ、予告する秒数
  };
  // q=突破に要る割合 items=道具の数 z=入れものの大きさの倍率（世界が広くなるほど小さく見える） n=小さいごみ bag=5点のごみ big=大物を壊せる段
  // big=大物 [割れる段, 中のごみの数, 中の道具…]。split=×3の数 more=点火+1 vac=吸いこみ grow=巨大化 spring=ばね bomb=花火玉 max=ゴミ箱の上限 f=止まりやすさ
  const PLACES = [
    { name: 'つくえ', goal: 185, z: 1, n: 110, bag: 3, big: [[2, 30], [2, 30], [5, 70]], split: 1, more: 1, max: 3 },
    { name: 'へや', goal: 305, z: .94, n: 110, bag: 4, big: [[3, 35], [3, 30, 'split'], [5, 80], [6, 80]], split: 1, more: 1, spring: 4, max: 6 },
    { name: 'まち', goal: 290, z: .88, n: 110, bag: 4, big: [[3, 35], [3, 30, 'split'], [5, 70, 'bomb', 'bomb', 'bomb'], [7, 100]], split: 1, more: 1, bomb: 4, max: 7 },
    { name: 'しま', goal: 430, z: .84, n: 110, bag: 4, big: [[3, 35], [3, 30, 'split'], [6, 90], [6, 90], [9, 150]], split: 1, more: 1, grow: 1, bomb: 2, max: 8 },
    { name: 'うちゅう', goal: 530, z: .8, n: 110, bag: 5, big: [[3, 40], [4, 30, 'split'], [8, 100], [8, 100, 'bomb', 'bomb'], [13, 180]], split: 1, more: 1, grow: 1, spring: 1, bomb: 2, max: 7, f: .95 },
    // さいごの場所: ごみ大王。ごみをためて体当たりすると ためた分だけ こうげき。殻が1枚割れるたび 中身が噴き出し 点火+1
    { name: 'ごみ大王', goal: 550, boss: { hp: 550, shells: 5, v: 75 }, z: .84, n: 110, bag: 4, big: [[3, 35], [3, 30, 'split'], [5, 70]], split: 1, bomb: 2, max: 7 },
  ];
  const LAST = 5; // ここを倒したら クリア。その先は おまけ
  // うちゅうの先は おわりなし
  const MIX = [{ bomb: 5, max: 6 }, { spring: 4, max: 6 }, { split: 2, max: 8 }]; // 先の場所は どれか1つが多い
  const place = k => k < PLACES.length ? PLACES[k] : { ...PLACES[4], ...MIX[(k - 6) % 3], name: 'おわらない宇宙 ' + (k - 5), goal: [530, 540, 540][(k - 6) % 3], z: Math.max(.64, .8 - (k - 5) * .03) };
  let uid = 1;
  const rng = s => { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const left = st => st.trash.reduce((s, p) => s + p.v, 0) + st.bigs.reduce((s, p) => s + p.v, 0);
  function spot(st, rad, gap, list) { let b, v = -1e9; for (let i = 0; i < 50; i++) { const x = L + rad + 8 + st.r() * (R - L - 2 * rad - 16), y = T + rad + 8 + st.r() * (B - T - 2 * rad - 90); let m = 0; for (const o of list) m = Math.min(m, Math.hypot(o.x - x, o.y - y) - o.r - rad - gap); if (m > v) { v = m; b = { x, y }; } if (m >= 0) break; } return b; }
  // 大物の中身: 当たった向きから見た角度と距離を 場所を作る時に決めておく（予告と実物が必ず同じになる）
  function pack(r, v, kinds) { const l = [], put = (o, d) => { let b, m = -1e9; for (let i = 0; i < 24; i++) { const c = { th: (r() - .5) * 2, d: d + r() * (150 - d) }, q = Math.min(...l.map(p => Math.hypot(Math.cos(p.th) * p.d - Math.cos(c.th) * c.d, Math.sin(p.th) * p.d - Math.sin(c.th) * c.d) - p.r - o.r), 0); if (q > m) { m = q; b = c; } } l.push({ id: uid++, ...o, ...b }); };
    for (const k of kinds) put({ k, r: k === 'bomb' ? 13 : 16, n: 6, t: -1 }, 70); const bags = Math.floor(v * .5 / 5); for (let i = 0; i < bags; i++) put({ v: 5, r: 15, a: (r() - .5) * .4 }, 30); for (let i = bags * 5; i < v; i++) put({ v: 1, r: 8, a: r() * 6.3, kind: r() * 3 | 0 }, 20); return l; }
  // 大王は ゆっくり うろつき、とりまきの大物が まわりを回る。位置は時刻だけで決まる（予告と同じになる）
  function prowl(st) { const b = st.boss, t = st.t, hold = (v, a, z) => Math.max(a, Math.min(z, v)); b.r = 40 + b.n * 5; b.x = 180 + Math.sin(t * .8) * 40; b.y = 235 + Math.sin(t * 1.3) * 16; for (const g of st.bigs) if (g.orb !== undefined) { const a = t * .55 + g.orb * 2.094, R0 = 118; g.x = hold(b.x + Math.cos(a) * R0, L + g.r, R - g.r); g.y = hold(b.y + Math.sin(a) * R0, T + g.r, B - g.r); } }
  const load = st => st.got - (st.spent || 0); // いま ためている ごみ
  function ram(st, o, ev) {
    const b = st.boss, dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy) || 1; if (b.hp <= 0 || d >= o.r + b.r) return;
    const nx = dx / d, ny = dy / d, vn = o.vx * nx + o.vy * ny; o.x = b.x + nx * (o.r + b.r); o.y = b.y + ny * (o.r + b.r); if (vn >= 0) return; o.vx -= 2 * vn * nx; o.vy -= 2 * vn * ny; const u = Math.hypot(o.vx, o.vy) || 1, n = Math.min(b.hp, load(st)); if (!n) { ev('dull', { b, ball: o }); return; }
    const v = Math.max(u, 560); o.vx *= v / u; o.vy *= v / u; st.spent = st.got; b.hp -= n; ev('ram', { b, ball: o, n, x: o.x - nx * o.r, y: o.y - ny * o.r });
    while (b.n > 0 && b.hp <= b.max * (b.n - 1) / b.shells) { b.n--; if (!b.hp) { b.n = 0; break; } const a = Math.atan2(ny, nx), x0 = b.x + nx * (b.r - 20), y0 = b.y + ny * (b.r - 20), add = b.packs[b.n].map(p => ({ ...p, x: fold(x0 + Math.cos(a + p.th) * p.d, L + p.r + 2, R - p.r - 2), y: fold(y0 + Math.sin(a + p.th) * p.d, T + p.r + 2, B - p.r - 2), fx: b.x, fy: b.y, at: st.t + C.land })); for (const p of add) (p.k === 'bomb' ? st.gims : p.k ? st.items : st.trash).push(p); st.fires++; ev('shell', { b, ball: o, add }); }
  }
  function fill(st) {
    const P = place(st.k), r = st.r, all = [];
    if (P.boss) { const B = P.boss; st.boss = { x: 180, y: 235, r: 0, hp: B.hp, max: B.hp, n: B.shells, shells: B.shells, packs: Array.from({ length: B.shells }, (_, i) => pack(r, B.v, i === 1 ? ['split'] : i === 2 ? ['bomb', 'bomb'] : [])) }; all.push({ x: 180, y: 235, r: 92 }); }
    for (const [lv, v, ...kinds] of P.big) { const rad = 22 + lv * 2.2; const o = { id: uid++, lv, v, r: rad, has: kinds, pack: pack(r, v, kinds), kind: uid % 5, ...spot(st, rad, 62, all) }; st.bigs.push(o); all.push(o); }
    if (st.boss) { st.bigs.forEach((b, i) => { b.orb = i; }); prowl(st); }
    for (const k of ['split', 'more', 'vac', 'grow']) for (let i = 0; i < (P[k] || 0); i++) { const o = { id: uid++, k, r: 16, ...spot(st, 16, 44, all) }; st.items.push(o); all.push(o); }
    for (const k of ['spring', 'bomb']) for (let i = 0; i < (P[k] || 0); i++) { const o = { id: uid++, k, r: k === 'bomb' ? 13 : 17, n: 6, t: -1, ...spot(st, 15, 30, all) }; st.gims.push(o); all.push(o); }
    for (let i = 0; i < P.bag; i++) { const o = { id: uid++, v: 5, r: 15, a: (r() - .5) * .4, ...spot(st, 15, 10, all) }; st.trash.push(o); all.push(o); }
    let n = 0, t = 0; while (n < P.n && t++ < 900) { let x = L + 12 + r() * (R - L - 24), y = T + 12 + r() * (B - T - 70), a = r() * 6.283; const m = 5 + Math.floor(r() * 6); for (let i = 0; i < m && n < P.n; i++) { x += Math.cos(a) * 19; y += Math.sin(a) * 19; a += (r() - .5) * .6; if (x < L + 10 || x > R - 10 || y < T + 10 || y > B - 46) break; if (all.some(o => Math.hypot(o.x - x, o.y - y) < o.r + 7)) continue; const o = { id: uid++, v: 1, r: 8, a: r() * 6.3, kind: Math.floor(r() * 3), x, y }; st.trash.push(o); all.push(o); n++; } }
    st.total = left(st); st.goal = P.goal;
  }
  function make(r, k = 0) { const st = { r, k, trash: [], items: [], bigs: [], gims: [], stage: 0, fires: C.stages, got: 0, t: 0, broke: false, over: false, balls: [{ id: uid++, x: 180, y: 528, vx: 0, vy: 0, r: size(0, k), f: place(k).f || 1 }] }; fill(st); return st; }
  const moving = st => st.balls.some(o => o.vx || o.vy);
  const need = st => st.boss ? st.boss.hp : Math.max(0, st.goal - st.got), done = st => st.broke ? 1 : st.boss ? 1 - st.boss.hp / st.boss.max : Math.min(1, st.got / st.goal);
  const size = (n, k) => C.sizes[Math.min(5, Math.max(0, n))] * place(k).z, can = st => !st.broke && !st.over && st.fires > 0;
  // あと何秒で止まるか（ごみや道具を取らなければ）
  const rest1 = o => { const v = Math.hypot(o.vx, o.vy); return v <= C.low ? 0 : Math.log((C.fr * v + C.dec) / (C.fr * C.low + C.dec)) / C.fr / (o.f || 1); }, rest = st => st.balls.reduce((m, o) => Math.max(m, rest1(o)), 0);
  const edge = st => moving(st) && rest(st) < C.edge;
  function eat(st, p, o, ev, vac) { const i = st.trash.indexOf(p); if (i < 0) return; st.trash.splice(i, 1); st.got += p.v; ev('take', { p, ball: o, vac }); }
  const suck = (st, x, y, r, o, ev) => { for (const p of st.trash.filter(p => !(p.at > st.t) && Math.hypot(p.x - x, p.y - y) < r)) eat(st, p, o, ev, true); };
  const reach = (st, o) => o.r + C.sweep[Math.min(5, st.stage)] * place(st.k).z / (st.balls.length > 5 ? 1.5 : st.balls.length > 2 ? 1.2 : 1); // そうじの幅（まんなかから）
  const girth = (st, o) => size(st.stage, st.k) * (st.balls.length > 5 ? .84 : 1) * (o.g || 1);
  // 飛ぶ: はじめは投げる（1段め）、滑っている間は点火（次の段へ）。全員が同じ向きへ
  const puff = (st, close) => C.puff[Math.min(5, st.stage)] / (st.balls.length > 5 ? 1.5 : 1) * (close ? C.close : 1);
  function boost(st, a, ev) {
    if (!can(st)) return false; const close = edge(st); st.stage++; st.fires--; if (close) ev('close', {});
    for (const o of st.balls) { const v = Math.min(C.vmax, Math.max(C.boost + C.up * (st.stage - 1), Math.hypot(o.vx, o.vy) + 90)); o.r = girth(st, o); o.x = Math.max(L + o.r, Math.min(R - o.r, o.x)); o.y = Math.max(T + o.r, Math.min(B - o.r, o.y)); o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v; ev('boost', { ball: o, a }); if (st.stage > 1) { const q = puff(st, close); ev('puff', { ball: o, r: o.r + q }); suck(st, o.x, o.y, o.r + q, o, ev); } } return true;
  }
  const power = (st, o) => st.stage + (o && o.g ? 1 : 0); // 割れる段。巨大化した子は 1段上まで
  const fold = (v, a, b) => v < a ? Math.min(b, 2 * a - v) : v > b ? Math.max(a, 2 * b - v) : v;
  // 大物に 力 p で当てる: かたさが減り、減った分の中身が a の向きの先へ こぼれる。0で割れて 残り全部が噴き出す。壁の外へ出る分は はね返る
  function crack(st, b, o, a, p, ev) {
    const end = b.lv <= p, n = end ? b.pack.length : Math.floor(b.pack.filter(q => q.v).length * p / b.lv), cutAt = b.pack.length - n, out = b.pack.slice(cutAt); b.pack = b.pack.slice(0, cutAt); b.lv -= Math.min(b.lv, p); // 道具は先頭に入れてあるので 最後まで残る
    const add = out.map(p => ({ ...p, x: fold(b.x + Math.cos(a + p.th) * p.d, L + p.r + 2, R - p.r - 2), y: fold(b.y + Math.sin(a + p.th) * p.d, T + p.r + 2, B - p.r - 2), fx: b.x, fy: b.y, at: st.t + C.land })), sum = add.reduce((m, p) => m + (p.v || 0), 0);
    b.v -= sum; for (const p of add) (p.k === 'bomb' ? st.gims : p.k ? st.items : st.trash).push(p); if (end) st.bigs.splice(st.bigs.indexOf(b), 1); ev(end ? 'smash' : 'crack', { b, ball: o, add, a, n: sum, p });
  }
  function hitBig(st, o, b, ev) {
    const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy) || 1; if (d >= o.r + b.r || o.cd && o.cd[b.id] > st.t) return; const u = Math.hypot(o.vx, o.vy) || 1, a = Math.atan2(o.vy / u - dy / d, o.vx / u - dx / d);
    o.cd = { ...o.cd, [b.id]: st.t + .6 }; const v = Math.max(u, power(st, o) >= b.lv ? C.smash : 560); o.vx *= v / u; o.vy *= v / u; crack(st, b, o, a, power(st, o), ev); // 同じ子は 通りぬけるまで 1回だけ
  }
  // 花火玉: 火がついて少しあとに爆発。まわりのごみを取り、大物も（次の段の分まで）割り、となりの花火玉に火がつく
  function bombs(st, ev) {
    for (const b of st.gims.slice()) { if (b.t < 0 || (b.t += DT) < .08) continue; st.gims.splice(st.gims.indexOf(b), 1); st.chain = (st.chain || 0) + 1; ev('bomb', { b, ball: b.by, n: st.chain });
      suck(st, b.x, b.y, C.blast, b.by, ev); for (const g of st.bigs.slice()) if (Math.hypot(g.x - b.x, g.y - b.y) < C.blast * .8 + g.r) crack(st, g, b.by, Math.atan2(g.y - b.y, g.x - b.x), st.stage + 1, ev);
      for (const q of st.gims) if (q.k === 'bomb' && q.t < 0 && Math.hypot(q.x - b.x, q.y - b.y) < C.blast + 28) { q.t = 0; q.by = b.by; }
      for (const o of st.balls) { const v = Math.hypot(o.vx, o.vy); if (v && Math.hypot(o.x - b.x, o.y - b.y) < C.blast + o.r) { const z = Math.min(C.vmax, v + 170) / v; o.vx *= z; o.vy *= z; } } }
  }
  function touch(st, o, ev) {
    for (const g of st.gims.slice()) { const dx = o.x - g.x, dy = o.y - g.y, d = Math.hypot(dx, dy) || 1; if (d >= o.r + g.r) continue;
      if (g.at > st.t) continue; if (g.k === 'bomb') { if (g.t < 0) { g.t = 0; g.by = o; } continue; }
      if (o.cd && o.cd[g.id] > st.t) continue; o.cd = { ...o.cd, [g.id]: st.t + .6 }; const u = Math.hypot(o.vx, o.vy) || 1, v = Math.max(u, C.spring); o.vx *= v / u; o.vy *= v / u; g.n--; if (!g.n) st.gims.splice(st.gims.indexOf(g), 1); ev('spring', { g, ball: o }); suck(st, g.x, g.y, C.gust, o, ev); // かざぐるま: 向きは変えずに 加速、まわりを吸う
    }
  }
  function step(st, ev) {
    if (st.broke || st.over) return; st.t += DT; if (st.boss) prowl(st); bombs(st, ev); const born = [];
    for (const o of st.balls) {
      const s = Math.hypot(o.vx, o.vy); if (!s) continue; if (s < C.low) { o.vx = o.vy = 0; ev('stop', { ball: o }); continue; }
      const k = Math.max(0, 1 - (C.fr + C.dec / s) * (o.f || 1) * DT); o.vx *= k; o.vy *= k; o.x += o.vx * DT; o.y += o.vy * DT; let w = 0;
      if (o.x < L + o.r) { o.x = L + o.r; o.vx = Math.abs(o.vx) * C.wall; w = 1; } if (o.x > R - o.r) { o.x = R - o.r; o.vx = -Math.abs(o.vx) * C.wall; w = 1; }
      if (o.y < T + o.r) { o.y = T + o.r; o.vy = Math.abs(o.vy) * C.wall; w = 1; } if (o.y > B - o.r) { o.y = B - o.r; o.vy = -Math.abs(o.vy) * C.wall; w = 1; } if (w) ev('wall', { ball: o, v: s }); for (const b of st.bigs.slice()) hitBig(st, o, b, ev); if (st.gims.length) touch(st, o, ev); if (st.boss) ram(st, o, ev);
      const q0 = reach(st, o); for (let i = st.trash.length - 1; i >= 0; i--) { const p = st.trash[i]; if (!p || p.at > st.t) continue; const ax = p.x - o.x, ay = p.y - o.y, m = q0 + p.r * .5; if (ax * ax + ay * ay >= m * m) continue; eat(st, p, o, ev); const u = Math.hypot(o.vx, o.vy) || 1, z = Math.min(Math.max(u, C.vmax), u + C.gain / Math.sqrt(st.balls.length) * (p.v > 1 ? 4 : 1)) / u; o.vx *= z; o.vy *= z; }
      for (const it of st.items.slice()) {
        if (it.at > st.t || Math.hypot(it.x - o.x, it.y - o.y) >= Math.max(o.r + it.r * .7, q0 * .8)) continue; st.items.splice(st.items.indexOf(it), 1); st.combo = (st.combo || 0) + 1;
        const a = Math.atan2(o.vy, o.vx), v = Math.min(C.vmax, Math.max(640, Math.hypot(o.vx, o.vy) + C.dash)); o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v; ev('item', { it, ball: o, n: st.combo });
        if (it.k === 'split') for (const b of st.balls) { const u = Math.hypot(b.vx, b.vy), w = u ? Math.atan2(b.vy, b.vx) : a + b.id, z = Math.max(u, 640); b.vx = Math.cos(w) * z; b.vy = Math.sin(w) * z; for (const q of [-C.fan, C.fan]) if (st.balls.length + born.length < place(st.k).max) born.push({ ...b, id: uid++, vx: Math.cos(w + q) * z, vy: Math.sin(w + q) * z }); } // 止まった子も もういちど飛ぶ
        if (it.k === 'grow') { o.g = C.grow; o.r = girth(st, o); o.x = Math.max(L + o.r, Math.min(R - o.r, o.x)); o.y = Math.max(T + o.r, Math.min(B - o.r, o.y)); }
        if (it.k === 'vac') suck(st, it.x, it.y, C.vac + o.r, o, ev);
        if (it.k === 'more') st.fires++; // 点火が1回ふえる
      }
    }
    if (born.length) { st.balls.push(...born); for (const o of st.balls) o.r = girth(st, o); }
    if (st.dry) return;
    if (!need(st)) { st.broke = true; ev('break', {}); return; }
    if (st.stage && !moving(st) && !st.gims.some(g => g.t >= 0)) { st.over = true; ev('over', { fires: st.fires }); } // 止まったら この1投はおわり
  }
  // 突き破って次の場所へ。また1投
  function next(st) { const n = make(st.r, st.k + 1);  return n; }
  // このままだと どこで止まるか（道具は数えない。取れば のびる）
  const ghost = (st, items, balls) => ({ ...st, trash: st.trash.slice(), items, bigs: st.bigs.map(b => ({ ...b })), boss: st.boss && { ...st.boss }, gims: st.gims.map(g => ({ ...g })), balls: balls.map(o => ({ ...o })), dry: true });
  const lead = st => st.balls.reduce((a, b) => rest1(a) >= rest1(b) ? a : b);
  function track(st) { const l = st.balls.length > 3 ? [lead(st)] : st.balls, q = ghost(st, [], l), no = () => { }; for (let i = 0; i < 480 && moving(q); i++) step(q, no); return l.map((o, i) => ({ x: q.balls[i].x, y: q.balls[i].y, r: q.balls[i].r, o })); } // 途中で割った大物から×3が出て 増えた子は数えない
  // 予告: 実際と同じ計算を C.ahead 秒先まで。はね返りも、×3で分かれた先も、花火の連鎖も入る
  function peek(st, a) {
    const q = ghost(st, st.items.slice(), st.balls), take = new Set(), its = new Set(), hit = new Set(), gim = new Set(), ways = new Map(), turns = [], spill = [], got = st.got;
    const mark = o => { if (!ways.has(o.id)) ways.set(o.id, []); const w = ways.get(o.id); w.push([o.x, o.y, o.r, o.vx || o.vy || !w.length ? Math.atan2(o.vy, o.vx) : w[w.length - 1][3], reach(q, o)]); }; // 4つめ=進む向き（止まった後は 止まる前の向き） 5つめ=そうじの幅
    boost(q, a, (k, e) => { if (k === 'take') take.add(e.p.id); }); q.balls.forEach(mark);
    const ev = (k, e) => { if (k === 'take') take.add(e.p.id); else if (k === 'smash' || k === 'crack') { hit.add(e.b.id); spill.push(...e.add); } else if (k === 'shell') spill.push(...e.add); else if (k === 'item') { its.add(e.it.id); if (e.it.k === 'split') turns.push([e.it.x, e.it.y]); } else if (k === 'bomb') gim.add(e.b.id); else if (k === 'spring') gim.add(e.g.id); if (k === 'wall' || k === 'ram' || k === 'dull') { mark(e.ball); turns.push([e.ball.x, e.ball.y]); } };
    for (let j = 1, n = C.ahead / DT; j <= n; j++) { step(q, ev); if (j % 5 === 0) q.balls.forEach(mark); }
    return { spill, take, its, hit, gim, turns, way: [...ways.values()], balls: q.balls.length, sum: q.got - got, dmg: st.boss ? st.boss.hp - q.boss.hp : 0 };
  }
  // ===== ねらいめ: 取ると得な物と、いま いちばん いい1つ。×3を取らない投は ほとんどクリアできない（計った結果 0〜11%）ので ×3が いちばん重い =====
  const WORTH = { split: 3, grow: 2, more: 1.2, vac: 1, spring: .8 };
  const room = st => st.balls.length < place(st.k).max; // まだ ふえられるか
  function targets(st) { const n = power(st) + (moving(st) || !st.stage ? 1 : 0), l = []; for (const o of st.items) if (o.k !== 'split' || room(st)) l.push({ id: o.id, k: o.k, x: o.x, y: o.y, r: 23 }); for (const o of st.gims) if (o.k === 'spring') l.push({ id: o.id, k: 'spring', x: o.x, y: o.y, r: o.r + 6 }); for (const b of st.bigs) if (b.has && b.has.includes('split') && b.lv <= n && room(st)) l.push({ id: b.id, k: 'inner', x: b.x, y: b.y, r: b.r }); return l; }
  function gain(st, q, l) { const need0 = need(st); if (st.boss ? q.dmg >= need0 : q.sum >= need0) return 99; let v = q.sum / 12 + q.dmg / 30; for (const t of l) if (q.its.has(t.id) || q.gim.has(t.id) || q.hit.has(t.id)) v += WORTH[t.k] || 1.5; return v; }
  function advise(st) { const l = targets(st), o = lead(st), c = st.boss && load(st) > 40 ? [...l, { id: -1, k: 'boss', x: st.boss.x, y: st.boss.y, r: st.boss.r }] : l.length ? l : st.bigs.filter(b => b.lv <= power(st) + 1).map(b => ({ id: b.id, k: 'big', x: b.x, y: b.y, r: b.r })); let best = null, m = -1; for (const t of c) { const a = Math.atan2(t.y - o.y, t.x - o.x), q = peek(st, a), got = t.k === 'boss' ? q.dmg > 0 : q.its.has(t.id) || q.gim.has(t.id) || q.hit.has(t.id); if (!got) continue; const v = gain(st, q, l) + (WORTH[t.k] || 1.5); if (v > m) { m = v; best = { ...t, a }; } } return best; }
  g.RSIM = { targets, advise, LAST, load, L, R, T, B, DT, C, PLACES, place, rng, make, power, ghost, can, size, boost, rest, rest1, edge, reach, lead, track, puff, step, next, peek, need, done, left, moving };
})(typeof window === 'undefined' ? globalThis : window);
