"use strict";
// 規則だけ（描画なし）。node の dev/bot.js からも使う。
const N = 5, MIN = 4;                       // 5x5、同じ子が4匹つながると帰る
const ICE = 5, BELL = 6, EGG = 7;           // 1〜4 は動物
const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// k:動物の種類 x:毎回来る数 t:帰す数 bell/egg:出る割合 star:星3つ・2つの手数
const STAGES = [
  { k: 3, x: 1, t: 16, ice: 0, bell: 0, egg: 0, star: [7, 10] },
  { k: 3, x: 2, t: 24, ice: .2, bell: 0, egg: 0, star: [9, 12] },
  { k: 4, x: 1, t: 30, ice: .2, bell: .1, egg: 0, star: [18, 22] },
  { k: 4, x: 2, t: 36, ice: .2, bell: .14, egg: .12, star: [17, 21] },
  { k: 4, x: 3, t: 40, ice: .2, bell: .16, egg: .14, star: [16, 20] },
];
const SWAP_MAX = 2;

let SEED = null;                            // 撮影・確認のときだけ種を入れる
function R() {
  if (SEED === null) return Math.random();
  SEED = (SEED + 0x6D2B79F5) | 0; let t = Math.imul(SEED ^ SEED >>> 15, 1 | SEED);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
const rnd = n => R() * n | 0;
const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
const empties = b => [...b.keys()].filter(i => !b[i]);
const around = i => DIR.map(([dx, dy]) => [i % N + dx, (i / N | 0) + dy]).filter(([x, y]) => inside(x, y)).map(([x, y]) => y * N + x);

// c から見て たて・よこ それぞれ一番近い子を、となりまで寄せる
function whistle(b, c) {
  const cx = c % N, cy = c / N | 0, moved = [];
  for (const [dx, dy] of DIR) {
    let x = cx + dx, y = cy + dy;
    while (inside(x, y) && !b[y * N + x]) { x += dx; y += dy; }
    if (!inside(x, y)) continue;
    const from = y * N + x, to = (cy + dy) * N + cx + dx;
    if (from !== to) { b[to] = b[from]; b[from] = 0; moved.push([from, to]); }
  }
  return moved;
}
// つながり（同じ子。ice=true なら氷もつなぎ役に入れる）
function groups(b, k, ice) {
  const ok = v => v === k || (ice && v === ICE), seen = new Set(), out = [];
  for (let s = 0; s < N * N; s++) {
    if (!ok(b[s]) || seen.has(s)) continue;
    const q = [s]; seen.add(s);
    for (let h = 0; h < q.length; h++) for (const m of around(q[h])) if (!seen.has(m) && ok(b[m])) { seen.add(m); q.push(m); }
    out.push(q);
  }
  return out;
}
const heads = (b, cells) => cells.filter(i => b[i] !== ICE).length;   // 氷は数に入らない
function clears(b) {
  const out = [];
  for (let k = 1; k <= 4; k++) for (const q of groups(b, k, true)) if (heads(b, q) >= MIN) out.push({ k, cells: q });
  return out;
}
// 帰れる子がいなくなるまで。となりの すず は鳴りやみ、たまご は生まれる
function settle(b, steps) {
  let n = 0;
  for (let cl; (cl = clears(b)).length;) {
    const cells = [...new Set(cl.flatMap(c => c.cells))], flee = [], hatch = [];
    cl.forEach(c => c.cells.forEach(i => around(i).forEach(m => {
      if (b[m] === BELL && !flee.includes(m)) flee.push(m);
      if (b[m] === EGG && !hatch.some(h => h.i === m)) hatch.push({ i: m, k: c.k });
    })));
    const num = heads(b, cells);
    steps.push({ t: 'home', b: b.slice(), cells, cl, flee, hatch, num });
    n += num;
    cells.forEach(i => b[i] = 0); flee.forEach(i => b[i] = 0); hatch.forEach(h => b[h.i] = h.k);
  }
  return n;
}
// c に cur を置いたときに起きること（来る子はまだ入れない）
function plan(board, c, cur) {
  const b = board.slice(), steps = [];
  b[c] = cur;
  steps.push({ t: 'place', b: b.slice(), at: c });
  const before = b.slice(), m = whistle(b, c);
  if (m.length) steps.push({ t: 'move', b: before, moves: m, at: c });
  const bells = m.filter(([f]) => before[f] === BELL).map(([, t]) => t);
  const eggs = m.filter(([f]) => before[f] === EGG).map(([, t]) => t);
  if (eggs.length) { eggs.forEach(t => b[t] = cur); steps.push({ t: 'hatch', b: b.slice(), cells: eggs, k: cur }); }
  const home = settle(b, steps);
  return { steps, b, moves: m, bells, eggs, home, paws: Math.min(4, m.length + bells.length * 2) };
}

function pickSpots(G) {
  const s = STAGES[G.st], b = G.board, e = empties(b), cnt = v => b.filter(q => q === v).length;
  let ice = cnt(ICE), bell = cnt(BELL), egg = cnt(EGG);
  const want = s.x + G.carry;
  G.spots = [];
  while (G.spots.length < want && e.length) {
    let k = 1 + rnd(s.k);
    if (ice < 2 && R() < s.ice) { k = ICE; ice++; }
    else if (bell < 2 && R() < s.bell) { k = BELL; bell++; }
    else if (egg < 1 && R() < s.egg) { k = EGG; egg++; }
    G.spots.push({ i: e.splice(rnd(e.length), 1)[0], k, extra: G.spots.length >= s.x });
  }
  G.carry = 0;
}
function newStage(st) {
  const s = STAGES[st], G = { st, got: 0, moves: 0, swaps: 1, hold: 0, carry: 0, spots: [], over: null };
  do {
    G.board = Array(N * N).fill(0);
    for (let n = 0; n < 9; n++) { const e = empties(G.board); G.board[e[rnd(e.length)]] = n || !st ? 1 + rnd(s.k) : ICE; }
  } while (clears(G.board).length);
  G.cur = 1 + rnd(s.k); G.nxt = 1 + rnd(s.k);
  pickSpots(G);
  return G;
}
// 1手。G を進めて、見せる順の steps を返す
function turn(G, c) {
  const p = plan(G.board, c, G.cur), steps = p.steps, goal = STAGES[G.st].t;
  G.board = p.b; G.moves++; G.got += p.home; G.carry = p.paws;
  if (p.home >= 5 && G.swaps < SWAP_MAX) { G.swaps++; steps[steps.length - 1].bonus = true; }
  if (G.got < goal) arrive(G, steps);
  G.cur = G.nxt; G.nxt = 1 + rnd(STAGES[G.st].k);
  finish(G);
  return steps;
}
// 足あとがふさがっていなければ、その子が来る
function arrive(G, steps) {
  const come = G.spots.filter(p => !G.board[p.i]), block = G.spots.filter(p => G.board[p.i]);
  if (!come.length) return;
  come.forEach(p => G.board[p.i] = p.k);
  steps.push({ t: 'arrive', b: G.board.slice(), adds: come.map(p => p.i), block });
  const i = steps.length; G.got += settle(G.board, steps);
  for (const s of steps.slice(i)) s.lucky = true;
}
function finish(G) {
  if (G.got >= STAGES[G.st].t) { G.over = 'win'; G.spots = []; return; }
  pickSpots(G);
  if (stuck(G)) G.over = 'lose';
}
function stockSwap(G) {
  if (G.hold) [G.cur, G.hold] = [G.hold, G.cur];
  else { G.hold = G.cur; G.cur = G.nxt; G.nxt = 1 + rnd(STAGES[G.st].k); }
}
// 席がえ：となり合う2匹を入れかえる（笛は鳴らず、子も来ない）
const swapped = (b, i, j) => { const c = b.slice();[c[i], c[j]] = [c[j], c[i]]; return c; };
const canSwap = (b, i, j) => i !== null && around(i).includes(j) && b[i] && b[j] && b[i] !== b[j];
function rescue(b) {                        // 1回の入れかえで帰せる組
  for (let i = 0; i < N * N; i++) for (const j of around(i)) if (j > i && canSwap(b, i, j) && clears(swapped(b, i, j)).length) return [i, j];
  return null;
}
const stuck = G => !empties(G.board).length && !(G.swaps > 0 && rescue(G.board));
function swapTurn(G, i, j) {
  const steps = [{ t: 'swap', b: G.board.slice(), a: i, z: j }], b = swapped(G.board, i, j);
  G.got += settle(b, steps); G.board = b; G.swaps--;
  if (G.got >= STAGES[G.st].t) { G.over = 'win'; G.spots = []; }
  else if (stuck(G)) G.over = 'lose';
  return steps;
}
const starsOf = (st, moves) => moves <= STAGES[st].star[0] ? 3 : moves <= STAGES[st].star[1] ? 2 : 1;
if (typeof module !== 'undefined') module.exports = { N, STAGES, newStage, turn, plan, clears, groups, empties, rescue, swapTurn, stockSwap, around, swapped, canSwap, settle };
