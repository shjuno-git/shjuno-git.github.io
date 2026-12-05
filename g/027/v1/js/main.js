"use strict";
{
const W = 360, H = 640;
const cv = document.getElementById('c');
let ctx = cv.getContext('2d');
// うとうと用: 景色を いったん別のキャンバスに描き、縮小→拡大で 1回だけ ぼかす(ctx.filter は 描画ごとに重い)
const SB = document.createElement('canvas'), sbx = SB.getContext('2d');
const SS = document.createElement('canvas'), ssx = SS.getContext('2d');
let S = 1, dpr = 1;
// Android の X(アプリ内ブラウザ)は 下の 約190px に ×・URL の欄と ツイートの欄が 重なるのに、
// ページに 知らされる 高さ(innerHeight・visualViewport)は 重なった 分を 含んだまま。測れないので 決まった 数で あける。
// 実機(2026-11-29)で 150 は 足りず、200 で「見やぶる」が 欄に かからなかった。欄を 引っ込めても ×・URL の 丸い欄は 残る。
// iPhone の X は 見えている 高さが 正しく 知らされるので あけない。?pad=数 で 試せる。
const PAD_Q = /[?&]pad=(\d+)/.exec(location.search);
const PAD_B = PAD_Q ? +PAD_Q[1] : /TwitterAndroid/i.test(navigator.userAgent) ? 200 : 0;
// iPhone の ホームバーなどの 安全な余白(env)を 読むための 見えない箱
const SAFE = document.createElement('div');
SAFE.style.cssText = 'position:fixed;left:0;bottom:0;width:1px;height:env(safe-area-inset-bottom,0px);visibility:hidden;pointer-events:none';
document.body.appendChild(SAFE);
function fit() {
  // 見えている 範囲(アプリの バーや キーボードを 除いた 高さ)に 合わせる
  const vv = window.visualViewport;
  const vw = vv ? vv.width : innerWidth, vh = vv ? vv.height : innerHeight;
  const pad = Math.max(PAD_B, SAFE.offsetHeight);
  S = Math.min(vw / W, (vh - pad) / H);
  dpr = window.devicePixelRatio || 1;
  cv.style.width = W * S + 'px';
  cv.style.height = H * S + 'px';
  cv.style.left = Math.round((vw - W * S) / 2) + 'px';
  cv.style.top = Math.round(Math.max(0, (vh - pad - H * S) / 2)) + 'px';
  cv.width = Math.round(W * S * dpr);
  cv.height = Math.round(H * S * dpr);
}
addEventListener('resize', fit);
if (window.visualViewport) visualViewport.addEventListener('resize', fit);
fit();

const F = '"Zen Maru Gothic", "Hiragino Maru Gothic ProN", "Kosugi Maru", "M PLUS Rounded 1c", "Yu Gothic UI", "Meiryo", sans-serif';
const GOAL = 30;      // 眠るのに必要な数
const GY = 420;       // 地面(羊の足元)
const FX = 180;       // 柵の位置
const JW = 78;        // 跳ぶ区間の半分の幅
const ANOM_RATE = 0.32;
const PEN_NEW = 3;     // はじめての ちがいを みのがした
const PEN_KNOWN = 8;   // しっている ちがいを みのがした
const PEN_FALSE = 5;   // ふつうの ひつじで めを あけた
const GRACE = 0.55;   // 画面を出た後も目をあけて間に合う時間

const ANOM = [
  // へたな 変装
  { k: 'tie', n: 'ネクタイを してた', s: 'ネクタイ', t: 1, e: ['Wearing a tie', 'Tie'] },
  { k: 'mustache', n: 'りっぱな ひげが 生えてた', s: 'ひげ', t: 1, e: ['Fancy mustache', 'Mustache'] },
  { k: 'glasses', n: 'サングラスを してた', s: 'サングラス', t: 1, e: ['Wearing sunglasses', 'Shades'] },
  { k: 'cotton', n: 'わたあめ だった', s: 'わたあめ', t: 1, e: ['It was cotton candy', 'Candy'] },
  { k: 'cloud', n: 'くも だった', s: 'くも', t: 1, e: ['It was a cloud', 'Cloud'] },
  { k: 'stack', n: 'かたぐるま してた', s: 'かたぐるま', t: 1, e: ['Piggyback ride', 'Piggyback'] },
  { k: 'big', n: 'いつもより 大きかった', s: '大きい', t: 1, e: ['Way too big', 'Huge'] },
  { k: 'shaved', n: 'まるがり だった', s: 'まるがり', t: 1, e: ['Shaved bald', 'Shaved'] },
  { k: 'high', n: '跳びすぎた', s: '跳びすぎ', t: 1, e: ['Jumped way too high', 'Too high'] },
  { k: 'zipper', n: '背中に チャックが あった', s: 'チャック', t: 1, e: ['Zipper on its back', 'Zipper'] },
  { k: 'upright', n: '2本足で 来た', s: '2本足', t: 1, e: ['Walked on two legs', 'Two legs'] },
  // ふつうの 変装
  { k: 'whiteface', n: '顔が まっしろ だった', s: 'まっしろ', t: 2, e: ['White face', 'White face'] },
  { k: 'tiny', n: 'いつもより 小さかった', s: '小さい', t: 2, e: ['Way too small', 'Tiny'] },
  { k: 'back', n: '後ろ向きで 跳んだ', s: '後ろ向き', t: 2, e: ['Jumped backwards', 'Backwards'] },
  { k: 'ears', n: 'オオカミの 耳が 出てた', s: '耳', t: 2, e: ['Wolf ears showing', 'Ears'] },
  { k: 'tail', n: 'しっぽが 出てた', s: 'しっぽ', t: 2, e: ['Tail showing', 'Tail'] },
  { k: 'longlegs', n: '足が 長かった', s: 'あしなが', t: 2, e: ['Long legs', 'Long legs'] },
  { k: 'lowmeh', n: '声が 低かった', s: '低い声', t: 2, e: ['Voice too low', 'Low voice'] },
  { k: 'spin', n: '空中で 回った', s: 'くるり', t: 2, e: ['Spun in midair', 'Spin'] },
  // じょうずな 変装(ねむくなってから)
  { k: 'moo', n: '「モー」と 鳴いた', s: 'モー', t: 3, e: ['Said \"Moo\"', 'Moo'] },
  { k: 'noshadow', n: '影が なく すべってきた', s: 'すべる', t: 3, e: ['No shadow, just sliding', 'Sliding'] },
  { k: 'walk', n: '柵を すりぬけた', s: 'すりぬけ', t: 3, e: ['Walked through the fence', 'Ghost'] },
  { k: 'wolfeyes', n: 'オオカミの 目を してた', s: 'オオカミの目', t: 3, e: ['Wolf eyes', 'Wolf eyes'] },
  { k: 'faint', n: 'すけていた', s: 'すけすけ', t: 3, e: ['See-through', 'Faint'] },
  { k: 'wshadow', n: '影が オオカミだった', s: '影', t: 3, e: ['Wolf-shaped shadow', 'Shadow'] },
];
const TIER2 = 8, TIER3 = 18;   // ここまで 数えたことが あると 上手な 変装が 出はじめる
const AN = Object.fromEntries(ANOM.map(a => [a.k, a]));

// ---------- ことば(日本語 / English) ----------
let lang = 'ja';
try { lang = localStorage.getItem('nemuHitsuji.lang') || (/^ja/i.test(navigator.language || '') ? 'ja' : 'en'); } catch (e) {}
const TX = {
  ja: {
    title1: 'いつもの', title2: 'ひつじ', catch: 'オオカミの 変装を 見やぶろう',
    rules: g => [`ひつじを ${g}匹 数えたら 眠れる。`, 'いつもと 違う ひつじは オオカミの 変装！', '気づいたら「見やぶる」を タップ。', '間違えると 数えた ひつじが 逃げちゃう。'],
    tapStart: 'タップで 始める', book: '図鑑', sound: '音',
    practice: '練習', p0a: 'これが いつもの ひつじ', p0b: '大きさ・見た目・動き・鳴き声を 覚えよう',
    p0c: 'よく 見て 覚えてね', p0d: '次の ひつじは……', p1a: 'あれ？ ネクタイを してる！', p1b: 'オオカミの 変装だ！「見やぶる」を タップ',
    p3a: '眠くなると 画面が ゆれて ぼやける', p3b: 'これは 変装じゃないよ。ひつじを よく 見てね',
    p2a: '準備 OK？', p2b: '本番は 間違えると 数えた ひつじが 逃げるよ', p2c: 'ひつじは だんだん 速くなるよ（変装じゃないよ）',
    start1: '本番 スタート', start2: 'ひつじを 数えて 眠ろう', tapAnywhere: 'どこでも タップ',
    btn: '見やぶる', btnSubP: 'オオカミが 来たら', btnNow: '今だ！', btnSub: 'オオカミだ！',
    spotted: '見やぶった！', missed: '見のがした！', newOne: '知らない 変装！', woke: '起きちゃった！', wokeSub: 'いつもの ひつじ だった',
    wokeNote: n => `${n}匹 逃げちゃった`, introNote: 'どこか 1つでも ちがえば オオカミの 変装！',
    p4a: 'もう 1匹 来るよ', p4b: 'いつもと ちがう ところが あったら「見やぶる」', backOk: 'これくらいの ちがいでも オオカミ！', backMiss: '少しの ちがいでも オオカミの 変装だよ',
    ran: n => `${n}匹 逃げちゃった`, ranFirst: n => `初めてなので ${n}匹 逃げただけ`, safe: '逃げる ひつじが いなくて セーフ',
    guess: 'カンで 見やぶった！', secs: v => `${v}秒`, secsSpot: v => `${v}秒で 見やぶった！`, combo: n => `${n}連続！　`, best: '　自己ベスト！',
    nothing: '……', nothingSub: 'まだ 何も 来てない',
    tier: 'オオカミが 本気に なった', tier2: '変装が 少し 上手に なるよ', tier3: '変装が とても 上手に なるよ',
    meh: 'めぇ', lowmeh: 'メ゛ェ〜', moo: 'モー', busted: 'ばれた！', heh: 'しめしめ', usual: 'いつもの ひつじ', wasWolf: 'オオカミだった！',
    of: g => `/ ${g}匹`, wakes: n => `起きちゃった ${n}`, tapCont: 'タップで 続ける', drowsy: 'うとうと……',
    night1: 'おやすみなさい', night2: 'ひつじを 数えよう……',
    cUsualSheep: 'いつもの ひつじ', cUsual: 'いつも', cThis: '今回', cGoes: '進む →',
    cShadow: '影 あり・足が 動く', cNoShadow: '影 なし・すべる', cFaint: '薄いのが いつも',
    back: '戻る', cont: '続ける', detail: (a, b) => `見つけた ${a}回　見のがした ${b}回`, tapClose: 'タップで 閉じる',
    slept: 'ぐっすり 眠った……', stat: (t, n) => `眠るまで ${t}　起きちゃった ${n}回`, fastest: v => `最速の 見やぶり ${v}秒`,
    wSpotted: n => `見やぶった 変装 ${n}`, wMissed: n => `見のがした 変装 ${n}`, none: 'なし', noneMissed: 'ひとつも ない！', upset: 'オオカミは くやしそう',
    openBook: '図鑑を 見る', again: 'もう 1回',
  },
  en: {
    title1: 'The Usual', title2: 'Sheep', catch: 'Spot the wolf in sheep\'s clothing',
    rules: g => [`Count ${g} sheep to fall asleep.`, 'Even slightly odd sheep are wolves!', 'Noticed one? Tap "Spot it".', 'Mistakes make your sheep run off.'],
    tapStart: 'Tap to start', book: 'Book', sound: 'Sound',
    practice: 'Practice', p0a: 'This is the usual sheep', p0b: 'Remember its size, look, moves and voice',
    p0c: 'Watch closely', p0d: 'Here comes the next one...', p1a: 'Huh? It\'s wearing a tie!', p1b: 'A wolf in disguise! Tap "Spot it"',
    p3a: 'Sleepiness makes the screen sway and blur', p3b: 'That is not a disguise. Keep watching the sheep',
    p2a: 'Ready?', p2b: 'From now on, mistakes cost you sheep', p2c: 'Sheep get faster over time (not a disguise)',
    start1: 'Start the night', start2: 'Count sheep and fall asleep', tapAnywhere: 'Tap anywhere',
    btn: 'Spot it', btnSubP: 'when a wolf comes', btnNow: 'Now!', btnSub: 'It\'s a wolf!',
    spotted: 'Spotted!', missed: 'Missed it!', newOne: 'New disguise!', woke: 'Woke up!', wokeSub: 'Just a normal sheep',
    wokeNote: n => `You woke up. ${n} sheep wandered off`, introNote: 'Anything different means a wolf!',
    p4a: 'One more is coming', p4b: 'If anything looks different, tap "Spot it"', backOk: 'Even a small difference means a wolf!', backMiss: 'Even a small difference means a wolf',
    ran: n => `${n} sheep ran away`, ranFirst: n => `First time, so only ${n} ran away`, safe: 'No sheep to run away. Safe!',
    guess: 'Lucky guess!', secs: v => `${v}s`, secsSpot: v => `Spotted in ${v}s!`, combo: n => `${n} in a row!  `, best: '  New best!',
    nothing: '...', nothingSub: 'Nothing here yet',
    tier: 'The wolves got serious', tier2: 'Disguises get a bit better', tier3: 'Disguises get much better',
    meh: 'Baa', lowmeh: 'Bwaah', moo: 'Moo', busted: 'Busted!', heh: 'Heh heh', usual: 'The usual sheep', wasWolf: 'It was a wolf!',
    of: g => `/ ${g} sheep`, wakes: n => `Woke up ${n}`, tapCont: 'Tap to continue', drowsy: 'Drowsy...',
    night1: 'Good night', night2: 'Let\'s count sheep...',
    cUsualSheep: 'The usual sheep', cUsual: 'Usual', cThis: 'This one', cGoes: 'goes →',
    cShadow: 'shadow, legs move', cNoShadow: 'no shadow, slides', cFaint: 'faint = usual',
    back: 'Back', cont: 'Continue', detail: (a, b) => `Spotted ${a}   Missed ${b}`, tapClose: 'Tap to close',
    slept: 'Sound asleep...', stat: (t, n) => `Time ${t}   Woke up ${n}`, fastest: v => `Fastest spot ${v}s`,
    wSpotted: n => `Spotted ${n}`, wMissed: n => `Missed ${n}`, none: 'None', noneMissed: 'Not a single one!', upset: 'The wolf looks upset',
    openBook: 'Open book', again: 'Play again',
  },
};
function L(k, ...a) { const v = TX[lang][k] !== undefined ? TX[lang][k] : TX.ja[k]; return typeof v === 'function' ? v(...a) : v; }
function nameOf(k) { return lang === 'en' ? AN[k].e[0] : AN[k].n; }
function shortOf(k) { return lang === 'en' ? AN[k].e[1] : AN[k].s; }
function setLang(l) { lang = l; try { localStorage.setItem('nemuHitsuji.lang', l); } catch (e) {} document.documentElement.lang = l; document.title = l === 'en' ? 'The Usual Sheep' : 'いつものひつじ'; }

// ---------- 音の オン / オフ ----------
let muted = false;
try { muted = localStorage.getItem('nemuHitsuji.mute') === '1'; } catch (e) {}
function setMuted(m) { muted = m; try { localStorage.setItem('nemuHitsuji.mute', m ? '1' : '0'); } catch (e) {} }


// ずかん: 種類ごとに [みつけた回数, みのがした回数]
let stats = {};
try { stats = JSON.parse(localStorage.getItem('nemuHitsuji.stats') || '{}') || {}; } catch (e) {}
try { JSON.parse(localStorage.getItem('nemuHitsuji.found') || '[]').forEach(k => { if (!stats[k]) stats[k] = [1, 0]; }); } catch (e) {}
function bump(k, i) {
  (stats[k] = stats[k] || [0, 0])[i]++;
  try { localStorage.setItem('nemuHitsuji.stats', JSON.stringify(stats)); } catch (e) {}
}
function nFound() { return ANOM.filter(a => stats[a.k] && stats[a.k][0] > 0).length; }
function seen(k) { return stats[k] && (stats[k][0] + stats[k][1]) > 0; }

const stars = Array.from({ length: 46 }, () => ({
  x: Math.random() * W, y: Math.random() * 330, r: 0.6 + Math.random() * 1.6, p: Math.random() * 6.28,
}));

// ---------- 状態 ----------
let mode = 'title';
let sheep = null, grace = null, nextIn = 0.6;
let count = 0, wakes = 0, caught = [], missed = [], lastType = '', spawned = 0;
let playTime = 0, introSeen = 0, eye = 0, winT = 0, winPending = 0;
let msg = null, poofs = [], bubble = null, shake = 0, drop = 0;
let t = 0;
let introStep = 0, introFrozen = false, startT = 0;
let lastDrop = 0, gain = 0;
const START_T = 3.6, CLOSE_T = 1.0;   // 目をとじる → おやすみなさい
let dayStart = false;
const ZX = W - 46, ZY = 24, ZW = 72;  // ゲーム中の ずかんボタン
// ひつじ小屋: 羊はドアに駆けこむ。ドアのまん中を過ぎてから HUT_T 秒が「見やぶる」の猶予
const HX = 312, DL = HX + 8, DW = 46, DT = GY - 74, DC = DL + DW / 2;
const HUT_T = 1.0;
let hutFx = null;   // { ok, t } 窓の明かりと「いつもの ひつじ」
const DROOP = 1.2;  // うとうと揺れの長さ
function lose(n) { lastDrop = Math.min(n, count); count = Math.max(0, count - n); drop = 1; }
let zukanFrom = 'title', zukanSel = null, zukanAge = 0, winSel = null, winIcons = [];
let droop = 0, droopT = 4;
// オオカミの演出: catch = 見やぶって にげる / miss = 小屋から出てきて 羊が にげる / peek = タイトルで のぞくだけ
let wfx = null;
// 数えた 羊は 手前の 草はらで ねむる。数が へると 起きて にげていく
let bed = [], runners = [];
function bedPos(i) { const row = Math.floor(i / 15), col = i % 15; return [W - 16 - col * 22.5 - row * 11, row ? 500 : 468]; }
let peak = 0, tierShown = 1, streak = 0, shoots = [];
function tierNow() { return peak >= TIER3 ? 3 : peak >= TIER2 ? 2 : 1; }
// 見やぶる はやさ: 羊が 画面に 見えてから タップまでの 秒数
let rts = [], best = 99;
try { best = Number(localStorage.getItem('nemuHitsuji.best')) || 99; } catch (e) {}

function setMsg(text, sub, col, type, hold) { msg = { text, sub, col: col || '#fff', type, hold: !!hold, t: hold || 2.4, age: 0 }; }

function resetPlay() {
  bubble = null; hutFx = null; winSel = null; wfx = null; bed = []; runners = [];
  dayStart = mode === 'intro';
  startT = START_T; hutFx = null;
  sheep = null; grace = null; nextIn = 0.9;
  count = 0; wakes = 0; caught = []; missed = []; lastType = ''; spawned = 0;
  rts = []; peak = 0; tierShown = 1; streak = 0; shoots = [];
  playTime = 0; eye = 0; msg = null; poofs = []; bubble = null; winPending = 0;
  mode = 'play';
  nextIn = START_T + 0.3;
  sfx.night();
}

function spawn() {
  let type = 'normal';
  if (mode === 'intro' && introStep === 1) type = 'tie';
  if (mode === 'intro' && introStep === 2) type = 'back';   // 少しだけ ちがう オオカミ。止めずに 流す
  if (mode === 'title' && spawned >= 1 && lastType === 'normal' && Math.random() < 0.3) {
    const pool = ANOM.filter(a => a.t <= 2);
    type = pool[Math.floor(Math.random() * pool.length)].k;
  }
  if (mode === 'play') {
    const tr = tierNow();
    if (tr > tierShown) {
      tierShown = tr;
      if (!msg) setMsg(L('tier'), L(tr === 2 ? 'tier2' : 'tier3'), '#ffc38a');
    }
    if (spawned >= 2 && Math.random() < ANOM_RATE) {
      const pool = ANOM.filter(a => a.k !== lastType && a.t <= tr);
      type = pool[Math.floor(Math.random() * pool.length)].k;
    }
  }
  lastType = type;
  spawned++;
  const dz = Math.min(count / GOAL, 1);
  const dur = mode === 'play' ? 2.9 - dz * 0.8 : 3.0;
  sheep = { type, u: 0, dur, dir: type === 'reverse' ? -1 : 1, said: false, counted: false, hoverT: 0, phase: 0 };
}

// 羊の位置。a は進行方向に沿った座標(左→右)
function place(sh) {
  const a = -55 + sh.u * 470;
  const x = sh.dir > 0 ? a : W - a;
  let y = GY, air = false, v = -1;
  if (Math.abs(a - FX) < JW && sh.type !== 'walk') {
    v = (a - (FX - JW)) / (JW * 2);
    const h = sh.type === 'high' ? 290 : 92;
    y = GY - h * Math.sin(Math.PI * v);
    air = true;
  }
  return { x, y, air, v, a };
}

// ---------- 音 ----------
// 新しい 効果音(ノイズ・倍音・声の共鳴。毎回おなじ音。メロディは 固定)
let ac = null, sfxReady = false;
function ensureAudio() {
  try {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    if (!sfxReady) initSfx();
  } catch (e) {}
}
function makeBus(ac) {
  // すべての音が通る 共通の出口: 少しこもらせて、短い残響を足し、軽く圧縮する(音の質感をそろえる)
  const input = ac.createGain();
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; lp.Q.value = 0.5;
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3;
  const master = ac.createGain(); master.gain.value = 0.9;
  const conv = ac.createConvolver();
  const len = Math.floor(ac.sampleRate * 1.1), ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  conv.buffer = ir;
  const wet = ac.createGain(); wet.gain.value = 0.18;
  input.connect(lp); lp.connect(comp); lp.connect(conv); conv.connect(wet); wet.connect(comp);
  comp.connect(master); master.connect(ac.destination);
  input.lp = lp; input.wet = wet;
  return input;
}

function makeSfx(ac, out, isMuted) {
  // 毎回おなじ音(ゆらぎなし)。鳴き声も、メロディも、いつも おなじ
  const T = () => ac.currentTime;
  // 立ち上がり a 秒 → peak → hold 秒 たもつ → rel 秒で 消える
  function env(g, t, a, peak, hold, rel) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    if (hold > 0) g.gain.setValueAtTime(peak, t + a + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + rel);
  }
  let nb = null, nOff = 0;
  function noiseSrc() {
    if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; return s;
  }
  // ノイズの かたまり(息・こすれ・ぽふっ)。f → f2 へ フィルターが うごく
  function puff(t, dur, o) {
    const n = noiseSrc(), fl = ac.createBiquadFilter(), g = ac.createGain();
    fl.type = o.type || 'bandpass'; fl.frequency.setValueAtTime(o.f, t);
    if (o.f2) fl.frequency.exponentialRampToValueAtTime(o.f2, t + dur);
    fl.Q.value = o.q || 1;
    env(g, t, o.a || 0.004, o.vol, 0, dur);
    n.connect(fl); fl.connect(g); g.connect(out);
    n.start(t, nOff); nOff = (nOff + 0.173) % 0.8; n.stop(t + dur + 0.05);
  }
  // 単音(サイン波など)。glide があれば その高さまで 下がる/上がる
  function tone(t, f, vol, dur, type, glide) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dur);
    env(g, t, 0.004, vol, 0, dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
  }
  // 素朴な 音(もとの音): 音程が すべる 1本の 波。ぽわっと した 響きは かけない
  function ctone(t, f1, f2, dur, type, vol) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f1, t);
    o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  // ゆっくり 立ち上がって 消える 音(att 秒で ふくらむ)
  function swell(t, f, vol, att, rel, type) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'triangle'; o.frequency.value = f;
    env(g, t, att, vol, 0, rel);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + att + rel + 0.05);
  }
  // 木をたたく音: ずれた倍音を 重ねて、出だしに ノイズ
  function knock(t, pitch, vol) {
    [[1, 1, 1], [2.3, 0.5, 0.5], [4.1, 0.25, 0.28]].forEach(([r, v, d]) => tone(t, pitch * r, vol * v, 0.13 * d, 'sine'));
    puff(t, 0.025, {f: 2400, q: 1.5, vol: vol * 0.7, a: 0.001});
  }
  // オルゴール・鈴: 整数倍でない 倍音を それぞれ 違う長さで 鳴らす
  function bell(t, f, vol, decay) {
    [[1, 1, 1], [2.76, 0.5, 0.55], [5.4, 0.25, 0.3], [8.93, 0.12, 0.18]].forEach(([r, v, d]) =>
      tone(t, f * r, vol * v, decay * d, 'sine'));
  }
  // ハープ・マリンバの 一音
  function pluck(t, f, vol, dec) {
    tone(t, f, vol, dec, 'sine'); tone(t, f * 2, vol * 0.35, dec * 0.5, 'sine'); tone(t, f * 3.01, vol * 0.1, dec * 0.25, 'sine');
  }
  function marimba(t, f, vol) {
    tone(t, f, vol, 0.5, 'sine'); tone(t, f * 3.97, vol * 0.36, 0.12, 'sine'); tone(t, f * 9.2, vol * 0.12, 0.05, 'sine');
    puff(t, 0.02, {f: 2000, q: 1, vol: vol * 0.32, a: 0.001});
  }
  // ゆっくり ふくらんで 消える 響き(和音の 下地)
  function pad(t, f, vol, att, rel) {
    const o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter();
    o.type = 'triangle'; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = 650;
    env(g, t, att, vol, 0.25, rel);
    o.connect(l); l.connect(g); g.connect(out); o.start(t); o.stop(t + att + 0.25 + rel + 0.1);
  }
  // 音名 → 周波数
  const N = {G3: 196.0, C4: 261.63, D4: 293.66, E4: 329.63, G4: 392.0, A4: 440.0, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0, C6: 1046.5, E6: 1318.5};
  // 旋律を オルゴールで。notes = [[音名, 拍数], ...]。音名が null なら 休み。さいごの音は ながく ひびく。さいごの音の 時刻を 返す
  function melody(t, beat, notes, vol, lastVol) {
    let tt = t, tl = t;
    notes.forEach(([n, b], i) => {
      const last = i === notes.length - 1;
      if (n) bell(tt, N[n], last ? lastVol : vol, last ? 3.0 : Math.max(1.0, b * beat * 2.4));
      tl = tt; tt += b * beat;
    });
    return tl;
  }

  // 声: のこぎり波 + フォルマント(口の共鳴)+ ふるえ(ビブラート)+ 息
  function voice(t, o) {
    const osc = ac.createOscillator(), osc2 = ac.createOscillator();
    osc.type = osc2.type = 'sawtooth';
    osc.frequency.setValueAtTime(o.f0, t); osc.frequency.linearRampToValueAtTime(o.f1, t + o.dur);
    osc2.frequency.setValueAtTime(o.f0 * 1.011, t); osc2.frequency.linearRampToValueAtTime(o.f1 * 1.011, t + o.dur);   // すこしずらして ざらつかせる
    const lfo = ac.createOscillator(), lg = ac.createGain();
    lfo.frequency.value = o.vib; lg.gain.value = o.f0 * o.vibDepth;
    lfo.connect(lg); lg.connect(osc.frequency); lg.connect(osc2.frequency);
    const g = ac.createGain(); env(g, t, 0.035, o.vol, o.dur * 0.45, o.dur * 0.55);
    o.formants.forEach(([ff, q, v]) => {
      const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = ff; b.Q.value = q;
      const fg = ac.createGain(); fg.gain.value = v;
      osc.connect(b); osc2.connect(b); b.connect(fg); fg.connect(g);
    });
    g.connect(out);
    [osc, osc2, lfo].forEach(x => { x.start(t); x.stop(t + o.dur + 0.1); });
    puff(t, o.dur * 0.8, {f: o.formants[0][0] * 1.2, q: 2, vol: o.vol * 0.25, a: 0.03});
  }

  // ---- 旋律(ペンタトニック=ド レ ミ ソ ラ だけ。ぜったい にごらない)----
  // 夜のはじまり A: 「ミ ソ ミ レ ド」と ゆれて、ドに おちつく(ゆりかごの ゆれ)
  const NIGHT_A = [['E5', 1], ['G5', 1], ['E5', 0.5], ['D5', 0.5], ['C5', 2]];
  // 夜のはじまり B: 高いところから 星が こぼれるように 下りてきて、低いドで ねむる
  const NIGHT_B = [['G5', 0.35], ['E5', 0.35], ['D5', 0.35], ['C5', 0.35], ['A4', 0.35], ['G4', 0.5], ['C4', 2]];
  // 眠れた A: 「ド レ ミ ド ソ ミ ド ー」(ソは 高いソ。さいごのドだけ のばす)
  const WIN_A = [['C5', 1], ['D5', 1], ['E5', 1], ['C5', 1], ['G5', 1], ['E5', 1], ['C5', 4]];
  // 眠れた B: おなじ 並びで ソだけ 低いソ
  const WIN_B = [['C5', 1], ['D5', 1], ['E5', 1], ['C5', 1], ['G4', 1], ['E5', 1], ['C5', 4]];

  function night(mel) {
    const t = T();
    puff(t, 0.8, {type: 'lowpass', f: 1800, f2: 300, q: 0.7, vol: 0.03, a: 0.14});
    [130.81, 196.0, 261.63, 329.63].forEach((f, i) => pad(t + i * 0.05, f, 0.017, 0.6, 1.9));
    melody(t + 0.25, 0.36, mel, 0.034, 0.04);
  }
  function win(mel, beat) {
    const t = T();
    const tl = melody(t, beat, mel, 0.04, 0.055);
    // 下地: 曲のあいだ ずっと やさしく 鳴る ドの 和音。さいごに もう一度 ふくらむ
    pad(t, 130.81, 0.02, 0.7, 3.4); pad(t + 0.1, 196.0, 0.014, 0.8, 3.2);
    [261.63, 329.63].forEach((f, i) => pad(tl + i * 0.06, f, 0.02, 0.5, 2.6));
    puff(tl + 0.4, 1.1, {type: 'lowpass', f: 1500, f2: 250, q: 0.7, vol: 0.04, a: 0.25});
  }

  return {
    // 柵を 跳ぶ: もとの 素朴な「ぴょん」(夢の世界らしい メルヘンな 音)
    jump() { if (isMuted()) return; ctone(T(), 420, 700, 0.14, 'sine', 0.08); },
    // めぇ(いつもの 鳴き声。いつも おなじ)
    meh() { if (isMuted()) return; const t = T(); const f = 430;
      voice(t, {f0: f, f1: f * 0.93, dur: 0.55, vib: 28, vibDepth: 0.055, vol: 0.045,
        formants: [[720, 9, 2.6], [1250, 9, 2], [2600, 8, 0.7]]});
    },
    // 低くて にごった 声
    lowmeh() { if (isMuted()) return; const t = T(); const f = 185;
      voice(t, {f0: f, f1: f * 0.9, dur: 0.5, vib: 22, vibDepth: 0.08, vol: 0.03,
        formants: [[520, 8, 3], [920, 8, 2.2], [1800, 6, 0.5]]});
    },
    // モー: ゆっくり ふるえる 低い声
    moo() { if (isMuted()) return; const t = T();
      voice(t, {f0: 112, f1: 98, dur: 1.0, vib: 5, vibDepth: 0.03, vol: 0.023,
        formants: [[360, 8, 3.5], [720, 8, 2.4]]});
    },
    // 「見やぶる」ボタン: もとの 素朴な「ぴゅい↑」(下から 上へ すべる)
    open() { if (isMuted()) return; ctone(T(), 300, 900, 0.18, 'triangle', 0.12); },
    // 「見やぶる」候補: 木の かるい 「こつ」(さっきまでの 音)
    openKnock() { if (isMuted()) return; knock(T(), 520, 0.3); },
    // 「見やぶる」候補: 小さな「ぴっ↑」(みじかく 高く)
    openPi() { if (isMuted()) return; const t = T(); ctone(t, 500, 1500, 0.09, 'triangle', 0.1); },
    // 「見やぶる」候補: ちいさな 鈴「ちりん」
    openBell() { if (isMuted()) return; bell(T(), 1174.7, 0.11, 0.55); },
    // 「見やぶる」候補: 木琴「ぽん」
    openPon() { if (isMuted()) return; marimba(T(), 784, 0.26); },
    // 見やぶった: 2つの鈴が ずれて ちりん
    good() { if (isMuted()) return; const t = T(), f = 810;
      bell(t, f, 0.075, 0.9); bell(t + 0.1, f * 1.335, 0.06, 1.0);
    },
    // まちがえた: 枕に おちたような にぶい 「どさ」
    bad() { if (isMuted()) return; const t = T();
      tone(t, 130, 0.34, 0.3, 'sine', 58);
      puff(t, 0.16, {type: 'lowpass', f: 420, q: 0.7, vol: 0.2, a: 0.006});
    },
    // 数えた羊が 減る: ずるっと すべる
    drop() { if (isMuted()) return; const t = T();
      puff(t, 0.45, {f: 1400, f2: 220, q: 2, vol: 0.3, a: 0.02});
      tone(t, 260, 0.2, 0.4, 'sine', 110);
    },
    // おやすみ(夜の はじまり)
    night() { if (isMuted()) return; night(NIGHT_A); },
    nightB() { if (isMuted()) return; night(NIGHT_B); },
    // いつもの羊が 小屋に 入る: 小さな「ぴっ↑」(聞き比べの ③。みじかく 高く)
    ok() { if (isMuted()) return; ctone(T(), 500, 1500, 0.09, 'triangle', 0.1); },
    // オオカミ登場: のどの うなり(ふるえる 低い のこぎり波)
    wolf() { if (isMuted()) return; const t = T();
      const o = ac.createOscillator(), am = ac.createOscillator(), amg = ac.createGain(), vg = ac.createGain(), g = ac.createGain();
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
      o.type = 'sawtooth'; o.frequency.setValueAtTime(98, t); o.frequency.linearRampToValueAtTime(68, t + 0.75);
      am.frequency.value = 34; amg.gain.value = 0.5; vg.gain.value = 0.5;
      am.connect(amg); amg.connect(vg.gain);                       // 低い ふるえ(ぐるる)
      env(g, t, 0.06, 0.09, 0.3, 0.4);
      o.connect(lp); lp.connect(vg); vg.connect(g); g.connect(out);
      [o, am].forEach(x => { x.start(t); x.stop(t + 0.85); });
      puff(t, 0.6, {type: 'lowpass', f: 700, q: 0.7, vol: 0.05, a: 0.05});
    },
    // 羊が にげる: ぱたぱた 足音(間隔は すこしずつ ずれる)
    flee() { if (isMuted()) return; const t = T(); let tt = t;
      const gap = [0.07, 0.085, 0.065, 0.08, 0.07, 0.09];
      for (let i = 0; i < 6; i++) {
        tt += gap[i];
        puff(tt, 0.05, {f: 420, q: 2, vol: 0.07 * (1 - i * 0.1), a: 0.002});
        tone(tt, 110, 0.06 * (1 - i * 0.1), 0.06, 'sine', 70);
      }
    },
    // 変装が はじける: しゃぼん玉の「ぽこっ」(やわらかい 破裂音)
    bare() { if (isMuted()) return; const t = T();
      tone(t, 320, 0.26, 0.07, 'sine', 1100);
      puff(t, 0.05, {type: 'lowpass', f: 1800, q: 0.7, vol: 0.05, a: 0.002});
      tone(t + 0.1, 520, 0.1, 0.06, 'sine', 1500);
    },
    // 変装が はじける(さっきまで): ぼふっ
    bareFuwa() { if (isMuted()) return; const t = T();
      puff(t, 0.28, {type: 'lowpass', f: 3200, f2: 500, q: 0.7, vol: 0.16, a: 0.006});
      tone(t, 200, 0.14, 0.1, 'sine', 90);
    },
    // 眠れた(子守歌)
    win() { if (isMuted()) return; win(WIN_A, 0.4); },
    winB() { if (isMuted()) return; win(WIN_B, 0.4); },

    // ---- 見やぶった瞬間の 候補・第1弾 ----
    // ① 変装が びりっと 破れる → 毛が ぼふっ
    yabuTear() { if (isMuted()) return; const t = T(); const gaps = [0.03, 0.026, 0.034, 0.024, 0.03, 0.028]; let tt = t;
      for (let i = 0; i < 6; i++) { puff(tt, 0.03, {type: 'highpass', f: 2500, q: 0.7, vol: 0.05, a: 0.001}); tt += gaps[i]; }
      puff(t, tt - t + 0.04, {f: 2600, f2: 1500, q: 0.8, vol: 0.04, a: 0.01});
      puff(tt, 0.22, {type: 'lowpass', f: 2600, f2: 450, q: 0.7, vol: 0.1, a: 0.004});
      tone(tt, 190, 0.12, 0.1, 'sine', 85);
    },
    // ② 指ぱちん: かわいた 「ぱちっ」
    yabuSnap() { if (isMuted()) return; const t = T();
      puff(t, 0.04, {f: 2000, q: 4, vol: 0.9, a: 0.0005});
      puff(t, 0.012, {type: 'highpass', f: 5000, q: 0.7, vol: 0.3, a: 0.0005});
      tone(t, 900, 0.3, 0.05, 'sine', 450);
    },
    // ③ オオカミの 「きゃんっ!」(ばれて びっくり)
    yabuYelp() { if (isMuted()) return; const t = T(); const f = 470;
      const base = {vib: 0, vibDepth: 0, vol: 0.045};
      voice(t, Object.assign({f0: f, f1: f * 1.9, dur: 0.2, formants: [[650, 8, 2.5], [1750, 8, 1.6], [2700, 6, 0.5]]}, base));
      voice(t + 0.19, Object.assign({f0: f * 1.9, f1: f * 1.2, dur: 0.24, formants: [[700, 8, 2.5], [1600, 8, 1.6], [2700, 6, 0.5]]}, base));
      puff(t, 0.2, {type: 'lowpass', f: 2400, f2: 500, q: 0.7, vol: 0.1, a: 0.005});
    },
    // ④ しゃぼん玉が はじける 「ぽこっ」
    yabuPop() { if (isMuted()) return; const t = T();
      tone(t, 320, 0.3, 0.07, 'sine', 1100);
      puff(t, 0.05, {type: 'lowpass', f: 1800, q: 0.7, vol: 0.06, a: 0.002});
      tone(t + 0.1, 520, 0.12, 0.06, 'sine', 1500);
    },
    // ⑤ ハンコを ぽんっ(判定ずみ)
    yabuStamp() { if (isMuted()) return; const t = T();
      tone(t, 165, 0.42, 0.11, 'sine', 88);
      puff(t, 0.05, {f: 900, q: 1.5, vol: 0.15, a: 0.002});
      puff(t + 0.03, 0.07, {f: 4200, q: 1, vol: 0.03, a: 0.01});
    },
    // ⑥ マリンバの 1音 「こーん」
    yabuMarimba() { if (isMuted()) return; marimba(T(), 659.25, 0.28); },
    // ⑦ 「はっ」と 息を すう → こつ(気づいた!)
    yabuGasp() { if (isMuted()) return; const t = T();
      puff(t, 0.14, {f: 1200, f2: 2300, q: 1.2, vol: 0.06, a: 0.04});
      knock(t + 0.15, 700, 0.08);
    },

    // ---- 見やぶった瞬間の 素朴な 候補(ゲームでは 毛の「ぼふっ」が 同時に 鳴る)----
    // ⑰ もとの 音「ちゃらん」(高い ミ・ラ・ミと かけあがる 3音)
    goodOld() { if (isMuted()) return; const t = T();
      [660, 880, 1320].forEach((f, i) => ctone(t + i * 0.08, f, f, 0.18, 'triangle', 0.1));
    },
    // ⑱ 素朴な 正解チャイム「ピン↑ポーン↓」
    yabuCheapChime() { if (isMuted()) return; const t = T();
      ctone(t, 1318.5, 1318.5, 0.09, 'triangle', 0.1);
      ctone(t + 0.09, 1046.5, 1046.5, 0.4, 'triangle', 0.1);
    },
    // ⑲ 変装が びりっ → 素朴な「ちゃらん」
    yabuCheapTear() { if (isMuted()) return; const t = T(); let tt = t;
      [0.024, 0.02, 0.026, 0.02, 0.024].forEach(g => { puff(tt, 0.03, {type: 'highpass', f: 2500, q: 0.7, vol: 0.05, a: 0.001}); tt += g; });
      puff(t, 0.13, {f: 2600, f2: 1500, q: 0.8, vol: 0.035, a: 0.01});
      [660, 880, 1320].forEach((f, i) => ctone(t + 0.12 + i * 0.08, f, f, 0.18, 'triangle', 0.1));
    },
    // ⑳ 素朴な かけあがり「ド ミ ソ ド」
    yabuCheapArp() { if (isMuted()) return; const t = T();
      [523.25, 659.25, 784, 1046.5].forEach((f, i) => ctone(t + i * 0.07, f, f, i === 3 ? 0.35 : 0.14, 'triangle', 0.09));
    },
    // ㉑ やさしい「ピン↑ポーン↓」(跳ぶ音・小屋の音と 同じ サイン波)
    yabuSoftChime() { if (isMuted()) return; const t = T();
      ctone(t, 1318.5, 1318.5, 0.1, 'sine', 0.07);
      ctone(t + 0.1, 1046.5, 1046.5, 0.45, 'sine', 0.08);
    },

    // ---- 見やぶった瞬間の 組み合わせ(ゲームでは 毛の「ぼふっ」が 同時に 鳴る)----
    // ⑮ 変装が びりっと 破れて → 正解の チャイム「ピン↑ポーン↓」
    yabuTearChime() { if (isMuted()) return; const t = T(); let tt = t;
      [0.024, 0.02, 0.026, 0.02, 0.024].forEach(g => { puff(tt, 0.03, {type: 'highpass', f: 2500, q: 0.7, vol: 0.05, a: 0.001}); tt += g; });
      puff(t, 0.13, {f: 2600, f2: 1500, q: 0.8, vol: 0.035, a: 0.01});
      bell(t + 0.13, N.E6, 0.065, 0.35); bell(t + 0.23, N.C6, 0.085, 1.2);
    },
    // ⑯ オオカミの 「きゃんっ!」→ 正解の チャイム
    yabuYelpChime() { if (isMuted()) return; const t = T(); const f = 470;
      const base = {vib: 0, vibDepth: 0, vol: 0.04};
      voice(t, Object.assign({f0: f, f1: f * 1.9, dur: 0.2, formants: [[650, 8, 2.5], [1750, 8, 1.6], [2700, 6, 0.5]]}, base));
      voice(t + 0.19, Object.assign({f0: f * 1.9, f1: f * 1.2, dur: 0.24, formants: [[700, 8, 2.5], [1600, 8, 1.6], [2700, 6, 0.5]]}, base));
      bell(t + 0.36, N.E6, 0.05, 0.35); bell(t + 0.46, N.C6, 0.065, 1.1);
    },

    // ---- 見やぶった瞬間の 候補・第2弾 ----
    // ⑧ ハープが かけあがる 「きらりん」
    yabuHarp() { if (isMuted()) return; const t = T();
      ['C5', 'E5', 'G5', 'C6', 'E6'].forEach((n, i, a) => pluck(t + i * 0.055, N[n], i === a.length - 1 ? 0.07 : 0.05, i === a.length - 1 ? 0.9 : 0.35));
      puff(t + 0.2, 0.25, {type: 'highpass', f: 6000, q: 0.7, vol: 0.02, a: 0.03});
    },
    // ⑨ 剣を ぬくような 「しゃきーん」
    yabuPing() { if (isMuted()) return; const t = T();
      puff(t, 0.1, {type: 'highpass', f: 3000, f2: 9000, q: 0.7, vol: 0.05, a: 0.04});
      bell(t + 0.07, 1568, 0.075, 1.1);
    },
    // ⑩ 「ぴこーん!」ひらめいた
    yabuPiko() { if (isMuted()) return; const t = T();
      tone(t, 600, 0.2, 0.1, 'triangle', 1500);
      tone(t + 0.1, 1500, 0.13, 0.3, 'sine', 1500);
      tone(t + 0.1, 3000, 0.02, 0.15, 'sine', 3000);
    },
    // ⑪ 木琴の 2音「ミ→ソ」(ぽん ぽーん)
    yabuWood2() { if (isMuted()) return; const t = T();
      marimba(t, 659.25, 0.1); marimba(t + 0.09, 783.99, 0.14);
    },
    // ⑫ ふわっと ひかる 和音「ぱぁっ」
    yabuBloom() { if (isMuted()) return; const t = T();
      [523.25, 659.25, 783.99].forEach((f, i) => swell(t + i * 0.03, f, 0.06, 0.05, 0.7, 'triangle'));
      bell(t + 0.08, 1568, 0.04, 0.9);
      puff(t, 0.3, {f: 3000, f2: 6000, q: 0.8, vol: 0.03, a: 0.08});
    },
    // ⑬ 正解の チャイム「ピン↑ ポーン↓」
    yabuChime() { if (isMuted()) return; const t = T();
      bell(t, N.E6, 0.07, 0.35); bell(t + 0.1, N.C6, 0.09, 1.2);
    },
    // ⑭ 星が ちりばめられる「きらきらっ」
    yabuSparkle() { if (isMuted()) return; const t = T();
      [2093, 1760, 2349, 1976, 1568, 2637].forEach((f, i) => { tone(t + i * 0.05, f, 0.05, 0.35, 'sine'); tone(t + i * 0.05, f * 2.76, 0.015, 0.12, 'sine'); });
    },
  };
}

const SFX_NAMES = ['jump', 'meh', 'moo', 'lowmeh', 'open', 'good', 'bad', 'drop', 'night', 'ok', 'wolf', 'flee', 'bare', 'win'];
const sfx = {};
SFX_NAMES.forEach(k => { sfx[k] = () => {}; });   // 音の 準備が できるまでは 何も 鳴らさない
function initSfx() {
  const real = makeSfx(ac, makeBus(ac), () => muted);
  // 「見やぶった」の 音は ここで 決める(?good=yabuChime のように URL でも 試せる。open=openPon, night=nightB, win=winB も 同じ)
  real.good = real.yabuSoftChime;
  const re = /[?&](good|night|win|open)=(\w+)/g; let q;
  while ((q = re.exec(location.search))) if (real[q[2]]) real[q[1]] = real[q[2]];
  SFX_NAMES.forEach(k => { sfx[k] = real[k]; });
  sfxReady = true;
}

// ---------- 判定 ----------
// 動きの 変装は その動きを 見せてから はやさを 数える
function visible(sh, p) {
  switch (sh.type) {
    case 'walk': return p.a >= FX - JW;       // とぶはずの ところを 歩いた
    case 'high': return p.v >= 0.12;          // ふつうより 高く あがりはじめた
    case 'hover': return sh.hoverT > 0;       // 空中で とまった
    case 'moo': return sh.said;               // 「モー」と ないた
    case 'lowmeh': return sh.said;            // 低い 声で ないた
    case 'spin': return p.v >= 0.15;          // 回りはじめた
    default: return true;
  }
}
function target() { return grace ? grace.sh : sheep; }

function introCatch() {
  if (!(introStep === 1 && introFrozen && sheep)) return;
  eye = 1; sfx.open();
  const p = place(sheep);
  poofs.push({ x: p.x, y: p.y - 30, t: 0, type: 'tie', dir: 1 });
  sheep = null; introFrozen = false;
  wfx = { kind: 'catch', t: 0, len: 1.0, cardAt: 0.7, x: p.x, y: p.y, dir: 1, done() {
    setMsg(L('spotted'), nameOf('tie'), '#ffe27a', 'tie', 99);
    msg.note = L('introNote');
  } };
  sfx.good(); sfx.bare();
  introStep = 2; nextIn = 1.2;
}
// 練習の 2匹目(後ろ向き): 自分で 見やぶれたか、見のがして オオカミが 出てくるかで「少しの ちがいでも オオカミ」を 覚える
function introBack() {
  const sh = target();
  if (introStep !== 2 || !sh || sh.type !== 'back' || eye > 0) return;
  eye = 1; sfx.open();
  let px, py;
  if (grace && sh === grace.sh) { grace = null; px = DC; py = GY - 30; }
  else { const p = place(sh); px = p.x; py = p.y - 30; sheep = null; }
  poofs.push({ x: px, y: py, t: 0, type: 'back', dir: sh.dir });
  wfx = { kind: 'catch', t: 0, len: 1.0, cardAt: 0.7, x: px, y: py + 30, dir: sh.dir, done() {
    setMsg(L('spotted'), nameOf('back'), '#ffe27a', 'back', 99);
    msg.note = L('backOk');
  } };
  sfx.good(); sfx.bare();
  introStep = 3; nextIn = 1.2;
}
function openEyes() {
  if (mode !== 'play' || eye > 0 || winPending > 0 || startT > 0.3 || wfx) return;
  eye = 1;
  sfx.open();
  const sh = target();
  if (!sh) { setMsg(L('nothing'), L('nothingSub')); return; }
  let px, py;
  if (grace && sh === grace.sh) { grace = null; px = sh.dir > 0 ? DC : 30; py = GY - 30; }
  else { const p = place(sh); px = p.x; py = p.y - 30; sheep = null; }
  poofs.push({ x: px, y: py, t: 0, type: sh.type, dir: sh.dir });
  nextIn = 1.1;
  if (sh.type !== 'normal') {
    caught.push(sh.type);
    bump(sh.type, 0);
    if (!sh.counted) { count++; gain = 1; }
    const k = sh.type, rt = sh.vis || 0, guess = rt <= 0, nb = !guess && rt < best;
    if (!guess) rts.push(rt);
    if (nb) { best = rt; try { localStorage.setItem('nemuHitsuji.best', String(rt)); } catch (e) {} }
    streak++;
    for (let i = 0; i < Math.min(streak - 1, 4); i++) shoots.push({ t: -0.25 * i, x: 150 + Math.random() * 190, y: 18 + Math.random() * 90 });
    wfx = { kind: 'catch', t: 0, len: 1.0, cardAt: 0.7, x: px, y: py + 30, dir: sh.dir, done() {
      setMsg(L('spotted'), nameOf(k), '#ffe27a', k, count >= GOAL ? 0 : 99);
      const tm = guess ? L('guess') : streak >= 2 ? L('secs', rt.toFixed(2)) : L('secsSpot', rt.toFixed(2));
      msg.note = (streak >= 2 ? L('combo', streak) : '') + tm + (nb ? L('best') : '');
      if (count >= GOAL) winPending = 1.4;
    } };
    sfx.good(); sfx.bare();
  } else {
    wakes++; streak = 0;
    lose(PEN_FALSE); shake = 0.4;
    setMsg(L('woke'), L('wokeSub'), '#ffb3b3', 'normal', 99);
    msg.note = L('wokeNote', PEN_FALSE);
    sfx.bad();
    if (lastDrop > 0) setTimeout(() => sfx.flee(), 150);   // 数えていた ひつじが 逃げていく 足音
  }
}

function resolve(sh) {
  if (mode === 'play' || mode === 'intro' || mode === 'title') { hutFx = { ok: sh.type === 'normal', t: 0 }; if (sh.type === 'normal' && mode !== 'title') sfx.ok(); }
  if (mode === 'title' && sh.type !== 'normal') { wfx = { kind: 'peek', t: 0, len: 1.5, flee: [] }; return; }
  if (mode === 'intro' && sh.type === 'back') {
    introStep = 3;
    wfx = { kind: 'miss', t: 0, len: 1.95, cardAt: 0.95, pen: 0, lost: false, ex: null, flee: [], done() {
      setMsg(L('missed'), nameOf('back'), '#b9c6ff', 'back', 99);
      msg.note = L('backMiss');
    } };
    sfx.wolf(); return;
  }
  if (mode !== 'play') return;
  if (sh.type !== 'normal') {
    // みのがした ちがいは オオカミの へんそう。小屋から 出てきて、ねていた 羊が にげる
    missed.push(sh.type); streak = 0;
    const first = !seen(sh.type), k = sh.type;
    bump(k, 1);
    const pen = first ? PEN_NEW : PEN_KNOWN, n = Math.min(pen, count);
    let ex = null;
    if (sheep) { const p = place(sheep); ex = { x: p.x, y: p.y, type: sheep.type, dir: sheep.dir }; sheep = null; bubble = null; }
    wfx = { kind: 'miss', t: 0, len: 1.95, cardAt: 0.95, pen, lost: false, ex,
      flee: Array.from({ length: Math.min(n, 8) }, (_, i) => ({ d: i * 0.07, h: Math.random() * 6 })),
      done() {
        if (first) {
          setMsg(L('newOne'), nameOf(k), '#9fe7c0', k, 99);
          msg.note = n ? L('ranFirst', n) : L('safe');
        } else {
          setMsg(L('missed'), nameOf(k), '#b9c6ff', k, 99);
          msg.note = n ? L('ran', n) : L('safe');
        }
      } };
    sfx.wolf();
  } else {
    count++; gain = 1;
    if (count >= GOAL) winPending = 0.8;
  }
}

// ---------- 更新 ----------
function update(dt) {
  t += dt;
  if (eye > 0) eye = Math.max(0, eye - dt * 1.1);
  if (shake > 0) shake = Math.max(0, shake - dt);
  if (gain > 0) gain = Math.max(0, gain - dt * 2.5);
  if (drop > 0 && !(msg && msg.hold) && !wfx) drop = Math.max(0, drop - dt * 0.9);
  if (msg) { msg.t -= dt; msg.age += dt; if (msg.t <= 0) msg = null; }
  if (bubble) { bubble.t -= dt; if (bubble.t <= 0) bubble = null; }
  poofs = poofs.filter(p => (p.t += dt) < 1.1);
  shoots = shoots.filter(o => (o.t += dt) < 1.0);
  if (mode === 'play' || mode === 'win') {
    while (bed.length < Math.min(count, GOAL)) bed.push({ t: 0, i: bed.length });
    let k = 0;
    while (bed.length > count) { const b = bed.pop(), [bx, by] = bedPos(b.i); runners.push({ x: bx, y: by, t: -0.07 * k++ }); }
  }
  bed.forEach(b => b.t += dt);
  runners = runners.filter(r => (r.t += dt) < 2.2);
  if (hutFx && (hutFx.t += dt) > 1.6) hutFx = null;
  if (startT > 0) startT = Math.max(0, startT - dt);

  if (mode === 'zukan') { zukanAge += dt; return; }
  if (mode === 'win') { winT += dt; zukanAge += dt; return; }
  if (mode === 'play') {
    if (count > peak) peak = count;
    const dz = Math.min(count / GOAL, 1);
    if (droop > 0) droop = Math.max(0, droop - dt);
    else if (dz > 0.15 && eye <= 0) { droopT -= dt; if (droopT <= 0) { droop = DROOP; droopT = 4.5 + Math.random() * 3; } }
  }
  // 練習の うとうと見本: ネクタイの カードを 閉じてから 本番スタートを 押すまで、本番より 短い 間(1秒)で くり返す
  if (mode === 'intro') {
    if (introStep >= 3 && !wfx && !msg) {
      if (droop > 0) droop = Math.max(0, droop - dt);
      else { droopT -= dt; if (droopT <= 0) { droop = DROOP; droopT = 1.0; } }
    } else { droop = 0; droopT = 0.4; }
  }
  if (mode === 'play') {
    playTime += dt;
    if (winPending > 0) {
      winPending -= dt;
      if (winPending <= 0) { mode = 'win'; winT = 0; sfx.win(); }
      return;
    }
  }

  if (wfx) {
    wfx.t += dt;
    if (wfx.kind === 'miss' && !wfx.lost && wfx.t >= 0.4) { wfx.lost = true; lose(wfx.pen); if (wfx.flee.length) sfx.flee(); else sfx.drop(); }
    if (wfx.done && wfx.t >= (wfx.cardAt || wfx.len)) { const f = wfx.done; wfx.done = null; f(); }
    if (wfx.t >= wfx.len) { wfx = null; nextIn = Math.max(nextIn, 0.6); }
    else if (wfx.kind !== 'peek') return;
  }
  if (msg && msg.hold) return;
  if (sheep) {
    const sh = sheep;
    const before = place(sh);
    let adv = true;
    if (sh.type === 'hover' && before.v >= 0.5 && sh.hoverT < 0.9) { sh.hoverT += dt; adv = false; }
    if (mode === 'intro' && introStep === 1 && before.v >= 0.42) { adv = false; introFrozen = true; }
    if (adv) sh.u += dt / sh.dur;
    sh.phase += dt * 14;
    const p = place(sh);
    if (p.x > -10 && p.x < W + 10 && visible(sh, p)) sh.vis = (sh.vis || 0) + dt;
    // ドアのまん中を過ぎたら 窓のタイマーが動きだす
    if (sh.dir > 0 && sh.doorT === undefined && p.x >= DL - 30) sh.doorT = 0;
    else if (sh.doorT !== undefined) sh.doorT += dt;
    const crossed = sh.type === 'walk' ? (p.a >= FX && !sh.said) : (p.v >= 0.5 && !sh.said);
    if (crossed) {
      sh.said = true;
      const moo = sh.type === 'moo', low = sh.type === 'lowmeh';
      bubble = { text: L(moo ? 'moo' : low ? 'lowmeh' : 'meh'), x: p.x, y: p.y - 78, t: 0.8, sh, low };
      if (hutFx) hutFx.noBubble = true;
      if (moo) sfx.moo(); else if (low) sfx.lowmeh(); else sfx.meh();
    }
    if (!before.air && p.air) sfx.jump();
    if (sh.u >= 1) {
      sheep = null;
      if (mode === 'intro') { introSeen++; if (introStep === 0 && introSeen >= 2) introStep = 1; else if (introStep === 3) introStep = 4; }
      grace = { sh, t: sh.doorT !== undefined ? Math.max(0.05, HUT_T - sh.doorT) : GRACE };
      nextIn = 0.5;
    }
  }
  if (grace) {
    grace.t -= dt; grace.sh.vis = (grace.sh.vis || 0) + dt;
    if (grace.t <= 0) { const g = grace.sh; grace = null; resolve(g); }
  }
  if (!sheep) {
    nextIn -= dt;
    if (nextIn <= 0) {
      if (winPending <= 0 && mode !== 'win' && !(mode === 'play' && grace && count >= GOAL - 1) && !(mode === 'intro' && grace)) spawn();
    }
  }
}

// ---------- 描画 ----------
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(s, x, y, size, col, weight, align, maxW) {
  ctx.font = `${weight || 700} ${size}px ${F}`;
  const mw = maxW || W - 20, tw = ctx.measureText(s).width;
  if (tw > mw) ctx.font = `${weight || 700} ${size * mw / tw}px ${F}`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = col;
  ctx.fillText(s, x, y);
}
function circ(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
function ell(x, y, rx, ry, rot) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); ctx.fill(); }

// ネクタイ と まるがり の 見た目(調整ページ look_tool で 決めた値)
const TIE = { shape: 'tie', x: 26, y: -20.5, len: 22, w: 7, ang: 0, col: '#e8463c', collar: true, back: true };
// すけすけ: parts = 部品ごとに すける(重なりが すけて見える) / whole = 羊ぜんたいを まとめて すかす / head = 頭だけ まとめて すかす
const FAINT = { mode: 'whole', a: 0.42 };
// オオカミの め: 位置(頭の まん中からの ずれ)・大きさ・まゆ
const WEYE = { x: 2.6, y: -1.1, rx: 4, ry: 3.2, px: 1, prx: 1.5, pry: 2.6, brow: '#cfcbd9' };   // オオカミ本体の 目と 同じ 大きさ
const FC = document.createElement('canvas'), fcx = FC.getContext('2d');
// まとめて すかす: 小さな 下書きに ふつうに 描いてから 1回で うすく 写す
function drawFaintGroup(x, y, face, sc, air, phase, only) {
  const m = ctx.getTransform(), k = Math.max(1, Math.hypot(m.a, m.b) * sc);
  const bw = 150, bh = 120, ox = 75, oy = 100;
  FC.width = Math.ceil(bw * k); FC.height = Math.ceil(bh * k);
  const main = ctx; ctx = fcx;
  ctx.setTransform(k, 0, 0, k, ox * k, oy * k);
  drawSheep(0, 0, 'faint', face, 1, air, phase, only);
  ctx = main;
  ctx.save(); ctx.globalAlpha *= FAINT.a;
  ctx.drawImage(FC, x - ox * sc, y - oy * sc, bw * sc, bh * sc);
  ctx.restore();
}
const SHV = { w: 24, h: 13, col: '#e2dcd6', tuft: false, tail: true, cuff: false, marks: false, goose: false };
// swing: 歩いている間の ゆれ(ラジアン)
function drawTie(swing) {
  ctx.save(); ctx.translate(TIE.x, TIE.y); ctx.rotate(TIE.ang * Math.PI / 180 + (swing || 0));
  const w = TIE.w, L = TIE.len;
  if (TIE.collar) { ctx.fillStyle = '#ffffff'; rr(-w * 0.9, -3.2, w * 1.8, 4, 2); ctx.fill(); }
  ctx.fillStyle = TIE.col;
  if (TIE.shape === 'bow') {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-w * 1.2, -w * 0.7); ctx.lineTo(-w * 1.2, w * 0.7); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 1.2, -w * 0.7); ctx.lineTo(w * 1.2, w * 0.7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ell(0, 0, w * 0.35, w * 0.45); ctx.fillStyle = TIE.col; ell(0, 0, w * 0.3, w * 0.4);
  } else {
    ctx.beginPath(); ctx.moveTo(-w * 0.32, 1); ctx.lineTo(w * 0.32, 1); ctx.lineTo(w * 0.55, L * 0.8); ctx.lineTo(0, L); ctx.lineTo(-w * 0.55, L * 0.8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; rr(-w * 0.42, -2.5, w * 0.84, 4.5, 1.5); ctx.fill();
    ctx.fillStyle = TIE.col; rr(-w * 0.36, -2.2, w * 0.72, 3.8, 1.5); ctx.fill();
  }
  ctx.restore();
}
function shavedCuffs(legs) {
  if (!SHV.cuff) return;
  ctx.fillStyle = '#f8f6ef';
  legs.forEach(lx => { circ(lx - 2, -14, 4); circ(lx + 2, -13, 3.6); });
}
function drawShavedBody() {
  const w = SHV.w, h = SHV.h, cy = -26;
  if (SHV.tail) { ctx.fillStyle = '#f8f6ef'; circ(-w - 2, cy - 4, 5.5); circ(-w + 1, cy - 8, 4); }
  ctx.fillStyle = SHV.col; ell(0, cy, w, h);
  ctx.fillStyle = 'rgba(160,60,60,0.12)'; ell(-w * 0.25, cy + h * 0.3, w * 0.42, h * 0.3);
  if (SHV.marks) {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * w * 0.32 - 3, cy - h * 0.7); ctx.quadraticCurveTo(i * w * 0.32 + 2, cy, i * w * 0.32 - 2, cy + h * 0.7); ctx.stroke(); }
  }
  if (SHV.goose) {
    ctx.strokeStyle = 'rgba(70,90,160,0.7)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    [[-w - 6, cy - 6], [-w - 9, cy + 1], [w * 0.2, cy - h - 6]].forEach(([x, y], i) => {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (i < 2 ? -5 : 0), y + (i < 2 ? 0 : -5)); ctx.stroke();
    });
  }
}
const WOOL = [[-20, -30, 12], [-8, -38, 13], [6, -38, 13], [17, -31, 11], [-14, -20, 11], [0, -19, 12], [13, -21, 11], [-2, -30, 14]];

// 羊1匹。足元が(x,y)、face=1で右向き
// 背中の チャック(着ぐるみ)
function drawZipper() {
  ctx.strokeStyle = '#8b8e9e'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-22, -40); ctx.quadraticCurveTo(-4, -52, 14, -47); ctx.stroke();
  ctx.lineWidth = 1.4;
  for (let i = 0; i <= 10; i++) {
    const u = i / 10, px = (1 - u) * (1 - u) * -22 + 2 * (1 - u) * u * -4 + u * u * 14, py = (1 - u) * (1 - u) * -40 + 2 * (1 - u) * u * -52 + u * u * -47;
    ctx.beginPath(); ctx.moveTo(px, py - 2.5); ctx.lineTo(px, py + 2.5); ctx.stroke();
  }
  ctx.fillStyle = '#c8cad6'; rr(-26, -42, 6, 9, 2); ctx.fill();
}
// 2本足で 立った 羊: たて長の 毛、2本の 足で 歩き、前足は 腕のように ふる
function drawUpright(x, y, face, sc, air, phase) {
  ctx.save(); ctx.translate(x, y); ctx.scale(face * sc * 0.92, sc * 0.92);
  ctx.lineCap = 'round'; ctx.strokeStyle = '#2b2b36';
  const sw = air ? 0 : Math.sin(phase * 0.8) * 7, bob = air ? 0 : Math.abs(Math.cos(phase * 0.8)) * 2.5;
  ctx.translate(0, -bob);
  ctx.lineWidth = 5;
  if (air) {
    ctx.beginPath(); ctx.moveTo(-5, -24); ctx.lineTo(-12, -10); ctx.lineTo(-6, -4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, -24); ctx.lineTo(10, -12); ctx.lineTo(16, -8); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-5, -24); ctx.lineTo(-5 - sw, -1 + bob); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, -24); ctx.lineTo(5 + sw, -1 + bob); ctx.stroke();
  }
  ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(-6, -54); ctx.lineTo(-14 + sw * 0.6, -38); ctx.stroke();
  const BW = [[0, -30, 12], [-8, -38, 11], [8, -38, 11], [-6, -50, 12], [6, -50, 12], [0, -60, 12], [-4, -42, 12], [4, -44, 12]];
  ctx.fillStyle = '#d9d3c4'; BW.forEach(c => circ(c[0], c[1] + 1.5, c[2] + 1.5));
  ctx.fillStyle = '#f8f6ef'; BW.forEach(c => circ(c[0], c[1], c[2]));
  ctx.fillStyle = '#ffffff'; circ(-4, -58, 5);
  ctx.beginPath(); ctx.moveTo(8, -54); ctx.lineTo(18 - sw * 0.6, air ? -64 : -40); ctx.stroke();
  const hx = 8, hy = -78;
  ctx.fillStyle = '#2b2b36'; ell(hx - 6, hy - 8, 5, 8, -0.9); ell(hx, hy, 11, 13, 0.15);
  ctx.fillStyle = '#f8f6ef'; circ(hx - 4, hy - 12, 6); circ(hx + 3, hy - 13, 5);
  ctx.fillStyle = '#ffffff'; circ(hx + 4, hy - 1, 2.6);
  ctx.restore();
}
// 影が オオカミ: オオカミの 黒い 形を 1回だけ 作り、地面に ななめに のばして 描く(k は 高さで 小さくなる 割合)
let WSH = null;
function wolfShadow(x, gy, k, a) {
  if (!WSH) {
    WSH = document.createElement('canvas'); WSH.width = 140; WSH.height = 90;
    const m = ctx; ctx = WSH.getContext('2d'); drawWolf(62, 84, 1, 1, 0, false); ctx = m;
    const w = WSH.getContext('2d'); w.globalCompositeOperation = 'source-in'; w.fillStyle = '#000'; w.fillRect(0, 0, 140, 90);
  }
  ctx.save(); ctx.globalAlpha *= a; ctx.transform(1, 0, 0.9 * k, -0.42 * k, x, gy); ctx.scale(k, k); ctx.drawImage(WSH, -62, -84); ctx.restore();
}
function shadowK(y) { return Math.max(0.35, 1 - (GY - y) / 220); }
function drawSheep(x, y, type, face, sc, air, phase, only) {
  if (type === 'upright') { drawUpright(x, y, face, sc, air, phase); return; }
  if (type === 'faint' && !only && FAINT.mode !== 'parts') {
    if (FAINT.mode === 'whole') drawFaintGroup(x, y, face, sc, air, phase, 'all');
    else { drawSheep(x, y, 'faint', face, sc, air, phase, 'nohead'); drawFaintGroup(x, y, face, sc, air, phase, 'head'); }
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face * sc, sc);
  ctx.lineWidth = 2;
  if (type === 'faint' && !only && FAINT.mode === 'parts') ctx.globalAlpha *= FAINT.a;
  if (type === 'tail') {
    // オオカミの しっぽが 毛の うしろから でている
    ctx.save(); ctx.translate(-26, -26); ctx.rotate(0.35);
    ctx.fillStyle = '#7d8296'; ell(-11, 0, 14, 6); ctx.fillStyle = '#ece9e2'; ell(-22, 0, 4.5, 4); ctx.restore();
  }

  if (type === 'cloud') {
    ctx.fillStyle = '#e9eefc';
    [[-18, -30, 13], [-4, -38, 15], [12, -34, 14], [24, -26, 10], [0, -24, 14], [-24, -22, 9]].forEach(c => circ(c[0], c[1], c[2]));
    ctx.fillStyle = '#c9d3f0';
    ell(0, -16, 26, 4);
    ctx.restore(); return;
  }
  if (type === 'cotton') {
    ctx.strokeStyle = '#c9a26b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -26); ctx.stroke();
    ctx.fillStyle = '#ffc6e0';
    [[-14, -38, 11], [-2, -46, 12], [11, -40, 11], [0, -34, 12], [-9, -28, 9], [9, -29, 9]].forEach(c => circ(c[0], c[1], c[2]));
    ctx.fillStyle = '#ffe3f0'; circ(-4, -44, 5);
    ctx.restore(); return;
  }

  // あし
  const legs = [-18, -8, 10, 19];
  const lift = type === 'longlegs' ? 16 : 0;
  const showBody = only !== 'head', showHead = only !== 'nohead';
  ctx.strokeStyle = '#2b2b36'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  if (showBody) legs.forEach((lx, i) => {
    const sw = air ? 0 : Math.sin(phase + i * 1.7) * 4;
    ctx.beginPath();
    ctx.moveTo(lx, -16 - lift);
    if (air) ctx.lineTo(lx + (i % 2 ? 6 : -6), -6 - lift * 0.3);
    else ctx.lineTo(lx + sw, -1);
    ctx.stroke();
  });

  if (type === 'shaved') shavedCuffs(legs);
  ctx.translate(0, -lift);
  // からだ
  if (!showBody) {}
  else if (type === 'shaved') drawShavedBody();
  else {
    ctx.fillStyle = '#d9d3c4';
    WOOL.forEach(c => circ(c[0], c[1] + 1.5, c[2] + 1.5));
    ctx.fillStyle = '#f8f6ef';
    WOOL.forEach(c => circ(c[0], c[1], c[2]));
    ctx.fillStyle = '#ffffff'; circ(-6, -40, 5);
  }

  const tieSwing = air ? -0.2 : Math.sin(phase * 0.5) * 0.2;
  if (type === 'zipper' && showBody) drawZipper();
  if (type === 'tie' && TIE.back) drawTie(tieSwing);
  // あたま
  const hx = 27, hy = -36;
  if (!showHead) { ctx.restore(); return; }
  ctx.fillStyle = type === 'whiteface' ? '#f8f6ef' : '#2b2b36';
  ell(hx - 6, hy - 9, 5, 8, -0.9);           // みみ
  ell(hx, hy, 11, 13, 0.15);
  if (type === 'whiteface') { ctx.strokeStyle = '#cfc8b8'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(hx, hy, 11, 13, 0.15, 0, 6.29); ctx.stroke(); }
  if (type !== 'shaved' || SHV.tuft) { ctx.fillStyle = '#f8f6ef'; circ(hx - 4, hy - 12, 6); circ(hx + 3, hy - 13, 5); }
  if (type === 'ears') {
    // オオカミの とがった みみが 毛から のぞく
    ctx.fillStyle = '#8a8fa3';
    ctx.beginPath(); ctx.moveTo(hx - 10, hy - 13); ctx.lineTo(hx - 7, hy - 28); ctx.lineTo(hx - 1, hy - 15); ctx.fill();
    ctx.beginPath(); ctx.moveTo(hx + 1, hy - 16); ctx.lineTo(hx + 6, hy - 29); ctx.lineTo(hx + 10, hy - 14); ctx.fill();
    ctx.fillStyle = '#e9a7b4';
    ctx.beginPath(); ctx.moveTo(hx - 7, hy - 16); ctx.lineTo(hx - 6.5, hy - 24); ctx.lineTo(hx - 3, hy - 16); ctx.fill();
  }
  // め
  const eyeCol = type === 'whiteface' ? '#2b2b36' : '#ffffff';
  if (type === 'wolfeyes') {
    // オオカミの め: オオカミ本体と 同じ 丸い 黄色い目に 丸い ひとみ。まゆは 黒い 顔でも 見える 明るい 灰色
    ctx.fillStyle = '#ffd23f'; ell(hx + WEYE.x, hy + WEYE.y, WEYE.rx, WEYE.ry);
    ctx.fillStyle = '#2b2b36'; ell(hx + WEYE.x + WEYE.px, hy + WEYE.y, WEYE.prx, WEYE.pry);
    ctx.strokeStyle = WEYE.brow; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hx + WEYE.x - 5, hy + WEYE.y - 6); ctx.lineTo(hx + WEYE.x + 5, hy + WEYE.y - 3); ctx.stroke();
  } else { ctx.fillStyle = eyeCol; circ(hx + 4, hy - 1, 2.6); }
  if (type === 'glasses') {
    ctx.fillStyle = '#111'; rr(hx - 3, hy - 5, 14, 7, 3); ctx.fill();
    ctx.strokeStyle = '#9fe7ff'; ctx.lineWidth = 1.6; rr(hx - 3, hy - 5, 14, 7, 3); ctx.stroke();
    ctx.fillStyle = '#9fe7ff'; ell(hx + 1, hy - 3, 2.5, 1);
  }
  if (type === 'mustache') {
    ctx.fillStyle = '#e8e4da';
    ell(hx + 3, hy + 6, 7, 3, 0.2); ell(hx + 10, hy + 7, 4, 2.2, -0.5);
    ctx.fillStyle = '#e8e4da'; rr(hx, hy - 6, 9, 3, 1.5); ctx.fill();   // まゆ
  }
  if (type === 'tie' && !TIE.back) drawTie(tieSwing);
  ctx.restore();
}

function drawActor(sh, x, y, air) {
  const face = sh.type === 'back' ? -sh.dir : sh.dir;
  let sc = 1;
  if (sh.type === 'tiny') sc = 0.55;
  if (sh.type === 'big') sc = 1.55;
  // かげ(すけすけは 影なし。オオカミの 影は 小屋で 切れないよう drawWorld で 先に 描く)
  if (sh.type !== 'noshadow' && sh.type !== 'faint' && sh.type !== 'wshadow') {
    const k = shadowK(y);
    ctx.fillStyle = 'rgba(6,14,30,0.5)';
    ell(x, GY + 3, 26 * sc * k, 5 * k);
  }
  if (sh.type === 'spin') {
    // 空中で 1回転(影は 地面の まま)
    const v = sh.u !== undefined ? place(sh).v : -1;
    ctx.save();
    if (v >= 0) { ctx.translate(x, y - 28); ctx.rotate(v * Math.PI * 2 * face); ctx.translate(-x, -(y - 28)); }
    drawSheep(x, y, 'normal', face, 1, air, sh.phase);
    ctx.restore();
  } else if (sh.type === 'stack') {
    drawSheep(x, y, 'normal', face, 1, air, sh.phase);
    drawSheep(x - 2 * face, y - 36, 'normal', face, 0.78, true, sh.phase + 1);
  } else {
    if (sh.type === 'noshadow') drawSheep(x, y, sh.type, face, sc, false, 0);
    else drawSheep(x, y, sh.type, face, sc, air, sh.phase);
  }
}

function lerpC(a, b, k) {
  const pa = a.match(/\w\w/g).map(h => parseInt(h, 16)), pb = b.match(/\w\w/g).map(h => parseInt(h, 16));
  return 'rgb(' + pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(',') + ')';
}
const MC = document.createElement('canvas'); MC.width = MC.height = 240; const mx = MC.getContext('2d');
// いつもの三日月: 影の円は 切り抜くので 星や空が すけて見える
function drawMoon(cx, cy, r) {
  const g = ctx.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 3.2);
  g.addColorStop(0, 'rgba(255,233,160,0.07)'); g.addColorStop(1, 'rgba(255,233,160,0)');
  ctx.fillStyle = g; circ(cx, cy, r * 3.2);
  mx.setTransform(3, 0, 0, 3, 0, 0); mx.clearRect(0, 0, 80, 80);
  mx.globalCompositeOperation = 'source-over'; mx.fillStyle = '#ffe9a0';
  mx.beginPath(); mx.arc(40, 40, r, 0, 6.29); mx.fill();
  mx.globalCompositeOperation = 'destination-out';
  mx.beginPath(); mx.arc(52, 32, r * 0.88, 0, 6.29); mx.fill();
  ctx.drawImage(MC, cx - 40, cy - 40, 80, 80);
}
// 本番の月: かぞえた数で 満ちる。p = 光っている割合
function drawPhaseMoon(cx, cy, r, p) {
  const g = ctx.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 3.2);
  g.addColorStop(0, `rgba(255,233,160,${0.05 + 0.13 * p})`); g.addColorStop(1, 'rgba(255,233,160,0)');
  ctx.fillStyle = g; circ(cx, cy, r * 3.2);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.45);
  ctx.fillStyle = '#ffe9a0'; ctx.beginPath();
  ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, true);
  ctx.ellipse(0, 0, Math.max(0.01, r * Math.abs(1 - 2 * p)), r, 0, Math.PI / 2, -Math.PI / 2, p >= 0.5);
  ctx.fill(); ctx.restore();
}
// dream: ①夢の深さ(0..1)  moon: ②月の満ち具合(0..1, -1 = いつもの三日月)
function drawScene(dream, day, moon) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (day) { g.addColorStop(0, '#6fb8ec'); g.addColorStop(0.55, '#b9e2f6'); g.addColorStop(1, '#e6f5ea'); }
  else {
    g.addColorStop(0, lerpC('#0b1233', '#3a2a6e', dream));
    g.addColorStop(0.55, lerpC('#26307a', '#9a7ad0', dream));
    g.addColorStop(1, lerpC('#1a2150', '#f2c4dc', dream));
  }
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (day) {
    // たいようと くも
    ctx.fillStyle = 'rgba(255,244,180,0.35)'; circ(300, 206, 48);
    ctx.fillStyle = '#fff3b8'; circ(300, 206, 30);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    [[40, 250, 1], [210, 290, 0.7], [330, 160, 0.85]].forEach(([cx, cy, sp]) => {
      const x = ((cx + t * 7 * sp) % 440) - 40;
      [[0, 0, 16], [18, -6, 19], [38, 0, 15], [19, 6, 15]].forEach(c => circ(x + c[0], cy + c[1], c[2]));
    });
  } else {
    stars.forEach(s => {
      ctx.globalAlpha = 0.45 + 0.45 * Math.sin(t * 1.6 + s.p);
      ctx.fillStyle = '#fff6d8'; circ(s.x, s.y, s.r);
    });
    if (dream > 0) {
      // 夢の きらきら
      for (let i = 0; i < 14; i++) {
        const x = (i * 71 + t * 9) % W, y = 80 + ((i * 131) % 260) - Math.sin(t + i) * 8;
        ctx.globalAlpha = dream * (0.4 + 0.4 * Math.sin(t * 2 + i)); ctx.fillStyle = '#fff0fa'; circ(x, y, 2);
      }
    }
    ctx.globalAlpha = 1;
    // れんぞくで 見やぶった ごほうびの ながれ星
    shoots.forEach(o => {
      if (o.t < 0) return;
      const k = o.t, hx = o.x - k * 170, hy = o.y + k * 90, a = Math.min(1, (1 - k) * 2.5);
      const g = ctx.createLinearGradient(hx, hy, hx + 60, hy - 32);
      g.addColorStop(0, `rgba(255,246,216,${a})`); g.addColorStop(1, 'rgba(255,246,216,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 60, hy - 32); ctx.stroke();
      ctx.globalAlpha = a; ctx.fillStyle = '#fff6d8'; circ(hx, hy, 2.6); ctx.globalAlpha = 1;
    });
    if (moon >= 0) drawPhaseMoon(300, 206, 28, moon >= 1 ? 1 : 0.06 + moon * 0.8);
    else drawMoon(300, 206, 28);
  }
  // おか: 色が すこしずつ 淡くなり、ふちが もこもこ ふくらんで 雲になる
  const l3 = (a, m, b) => dream < 0.5 ? lerpC(a, m, dream * 2) : lerpC(m, b, dream * 2 - 1);
  const hc = day ? ['#93cf86', '#6fba6c', '#5fa95f']
    : [l3('#25485a', '#4a4a92', '#c9b6e8'), l3('#2f6a5a', '#5f5aa8', '#efd8f0'), l3('#285b4e', '#5a549e', '#f8e8f4')];
  const quad = (x0, y0, cx, cy, x1, y1, n) => Array.from({ length: n }, (_, i) => { const q = i / (n - 1); return [(1 - q) * (1 - q) * x0 + 2 * (1 - q) * q * cx + q * q * x1, (1 - q) * (1 - q) * y0 + 2 * (1 - q) * q * cy + q * q * y1]; });
  const fluff = (pts, col, i0) => {
    if (dream <= 0.02) return;
    ctx.fillStyle = col;
    pts.forEach((p, i) => circ(p[0], p[1] + 4, dream * (13 + 7 * Math.sin(i * 2.3 + i0)) + Math.sin(t * 0.8 + i) * dream * 1.5));
  };
  ctx.fillStyle = hc[0];
  ctx.beginPath(); ctx.moveTo(0, 360); ctx.quadraticCurveTo(110, 320, 220, 350); ctx.quadraticCurveTo(300, 370, 360, 340); ctx.lineTo(360, H); ctx.lineTo(0, H); ctx.fill();
  fluff(quad(0, 360, 110, 320, 220, 350, 9).concat(quad(220, 350, 300, 370, 360, 340, 6)), hc[0], 0);
  ctx.fillStyle = hc[1];
  ctx.beginPath(); ctx.moveTo(0, 410); ctx.quadraticCurveTo(180, 385, 360, 410); ctx.lineTo(360, H); ctx.lineTo(0, H); ctx.fill();
  fluff(quad(0, 410, 180, 385, 360, 410, 13), hc[1], 1);
  ctx.fillStyle = hc[2]; ctx.fillRect(0, 470, W, H - 470);
  fluff(Array.from({ length: 12 }, (_, i) => [i * 32, 470]), hc[2], 2);
  // さく(夢では ふわっと浮く)
  ctx.save(); ctx.translate(0, -dream * (10 + Math.sin(t * 1.3) * 6));
  ctx.fillStyle = '#7a5434';
  rr(FX - 34, GY - 62, 9, 66, 3); ctx.fill();
  rr(FX + 25, GY - 62, 9, 66, 3); ctx.fill();
  ctx.fillStyle = '#a5754a';
  rr(FX - 42, GY - 54, 84, 9, 3); ctx.fill();
  rr(FX - 42, GY - 30, 84, 9, 3); ctx.fill();
  ctx.restore();
}

// ---------- オオカミ ----------
function tri(a, b, c, d, e, f) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.lineTo(e, f); ctx.closePath(); ctx.fill(); }
// オオカミ1匹。足元が(x,y)、face=1で右向き。expr: 'grin' にやり / 'shock' ばれた
function drawWolf(x, y, face, sc, phase, run, expr) {
  ctx.save(); ctx.translate(x, y); ctx.scale(face * sc, sc);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // しっぽ
  ctx.save(); ctx.translate(-22, -30); ctx.rotate(run ? 0.15 + Math.sin(phase * 0.5) * 0.25 : -0.7);
  ctx.fillStyle = '#7d8296'; ell(-12, 0, 15, 6.5); ctx.fillStyle = '#ece9e2'; ell(-23, 0, 5, 4.5); ctx.restore();
  // あし
  ctx.strokeStyle = '#4d5164'; ctx.lineWidth = 5;
  [-17, -7, 9, 18].forEach((lx, i) => {
    const sw = run ? Math.sin(phase + i * 1.7) * 7 : 0;
    ctx.beginPath(); ctx.moveTo(lx, -16); ctx.lineTo(lx + sw, -1); ctx.stroke();
  });
  // からだ
  ctx.fillStyle = '#8a8fa3'; ell(0, -26, 25, 13);
  ctx.fillStyle = '#c9c6d2'; ell(5, -18, 15, 5);
  // あたま
  const hx = 26, hy = -37;
  ctx.fillStyle = '#8a8fa3';
  tri(hx - 10, hy - 4, hx - 8, hy - 24, hx + 1, hy - 9);
  tri(hx - 2, hy - 8, hx + 3, hy - 26, hx + 9, hy - 7);
  ell(hx, hy, 12.5, 11.5);
  ctx.fillStyle = '#e9a7b4'; tri(hx - 7, hy - 9, hx - 7, hy - 19, hx - 2, hy - 10);
  ctx.fillStyle = '#9ea3b6'; ell(hx + 11, hy + 4, 11, 6.5, 0.12);
  ctx.fillStyle = '#ece9e2'; ell(hx + 10, hy + 8.5, 8, 3.5);
  ctx.fillStyle = '#2b2b36'; circ(hx + 21, hy + 2.5, 3.4);
  if (expr === 'shock') {
    ctx.fillStyle = '#ffd23f'; circ(hx + 3, hy - 3, 5); ctx.fillStyle = '#2b2b36'; ell(hx + 4, hy - 3, 1.5, 2.6);   // 目は いつも 黄色
    ctx.fillStyle = '#5a2430'; ell(hx + 12, hy + 9.5, 3.2, 3.8);
    ctx.fillStyle = '#9fe7ff'; ell(hx - 9, hy - 2, 2.2, 3.4);   // あせ
  } else {
    ctx.fillStyle = '#ffd23f'; ell(hx + 3, hy - 3, 4, 3.2);
    ctx.fillStyle = '#2b2b36'; ell(hx + 4, hy - 3, 1.5, 2.6);
    ctx.strokeStyle = '#2b2b36'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(hx - 2, hy - 9); ctx.lineTo(hx + 8, hy - 6); ctx.stroke();   // まゆ
    ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(hx + 3, hy + 7); ctx.quadraticCurveTo(hx + 11, hy + 12, hx + 20, hy + 6); ctx.stroke();
    ctx.fillStyle = '#fff'; tri(hx + 11, hy + 9.6, hx + 15, hy + 9.2, hx + 13.2, hy + 13.5);
  }
  ctx.restore();
}
// へんそうの 毛が はじけとぶ
function woolBits(x, y, tt) {
  if (tt < 0 || tt > 0.7) return;
  ctx.globalAlpha = 1 - tt / 0.7; ctx.fillStyle = '#f8f6ef';
  for (let i = 0; i < 8; i++) {
    const an = -Math.PI * (0.1 + 0.8 * i / 7);
    circ(x + Math.cos(an) * 130 * tt, y + Math.sin(an) * 150 * tt + 260 * tt * tt, 7 - i % 3);
  }
  ctx.globalAlpha = 1;
}
function wolfSay(s, x, y, a) {
  if (a <= 0) return;
  ctx.globalAlpha = a;
  ctx.font = `900 16px ${F}`; const w = ctx.measureText(s).width + 22;
  ctx.fillStyle = '#ffffff'; rr(x - w / 2, y - 15, w, 30, 14); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 4, y + 13); ctx.lineTo(x + 6, y + 13); ctx.lineTo(x, y + 22); ctx.fill();
  text(s, x, y, 16, '#4d2f6b', 900);
  ctx.globalAlpha = 1;
}
function drawSleeper(x, y, sc, age, i) {
  const q = Math.min(1, age / 0.35), pop = 0.55 + 0.45 * q + Math.sin(q * Math.PI) * 0.22;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * pop, sc * pop);
  ctx.fillStyle = 'rgba(6,14,30,0.3)'; ell(0, 2, 26, 4);
  ctx.scale(1, 1 + Math.sin(t * 2 + i) * 0.035);   // すうすう
  ctx.fillStyle = '#d9d3c4'; WOOL.forEach(c => circ(c[0], c[1] + 11.5, c[2] + 1.5));
  ctx.fillStyle = '#f8f6ef'; WOOL.forEach(c => circ(c[0], c[1] + 10, c[2]));
  // あたまを ふせて ねむる
  ctx.fillStyle = '#2b2b36'; ell(24, -6, 10, 8, 0.3); ell(17, -12, 4, 6.5, -1.2);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(27, -7, 2.8, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.restore();
  if (i % 4 === 1 && q >= 1) {
    const zt = (t * 0.5 + i * 0.37) % 1;
    ctx.globalAlpha = Math.sin(zt * Math.PI) * 0.8;
    text('z', x + 6 + zt * 6, y - 20 - zt * 14, 9 + zt * 3, '#e6e9ff', 900);
    ctx.globalAlpha = 1;
  }
}
function drawBed() {
  bed.forEach(b => { const [x, y] = bedPos(b.i); drawSleeper(x, y, 0.42, b.t, b.i); });
  runners.forEach(r => {
    if (r.t < 0) { drawSleeper(r.x, r.y, 0.42, 1, 0); return; }
    const up = r.t < 0.22, x = up ? r.x : r.x - (r.t - 0.22) * 330;
    if (x < -30) return;
    const y = r.y - (up ? Math.sin(r.t / 0.22 * Math.PI) * 10 : Math.abs(Math.sin(r.t * 17)) * 4);
    ctx.fillStyle = 'rgba(6,14,30,0.3)'; ell(x, r.y + 2, 12, 2.6);
    drawSheep(x, y, 'normal', -1, 0.42, false, r.t * 24);
    if (r.t < 0.55) text('！', x + 2, y - 30, 11, '#fff6d8', 900);
  });
}
function drawWolfFx() {
  if (!wfx) return;
  const w = wfx, tt = w.t, ez = q => q * q * (3 - 2 * q);
  ctx.save(); clipHut();
  if (w.kind === 'catch') {
    // 見やぶられた: へんそうが はじけて、あわてて 左へ にげる
    const f = Math.min(1, tt / 0.3), x = w.x - Math.max(0, tt - 0.3) * 460, y = w.y + (GY - w.y) * ez(f);
    const run = tt > 0.3;
    ctx.fillStyle = 'rgba(6,14,30,0.4)'; ell(x, GY + 3, 24, 4.5);
    drawWolf(x + (run ? 0 : Math.sin(tt * 70) * 1.5), y, run ? -1 : w.dir, 1, tt * 26, run, 'shock');
    woolBits(w.x, w.y - 30, tt);
    wolfSay(L('busted'), Math.max(50, Math.min(W - 50, x)), y - 82, Math.min(1, (tt - 0.22) / 0.1) * Math.min(1, (w.len - tt) / 0.25));
  } else {
    // 小屋の ドアから のっそり 出てくる → にやり → (本番は) 羊が にげて オオカミも 追いかける
    const out = ez(Math.min(1, tt / 0.28));
    const back = w.kind === 'peek' ? ez(Math.max(0, Math.min(1, (tt - 1.1) / 0.35))) : 0;
    const run = w.kind === 'miss' && tt > 1.0;
    const x0 = DC + 24 - 38 * out + 38 * back;
    const x = run ? x0 - (tt - 1.0) * 560 : x0;
    if (w.ex) {
      // つぎの 羊も びっくりして ひきかえす
      const s = Math.max(0, tt - 0.2), f = Math.min(1, s / 0.25);
      const ex = w.ex.x - s * 300, ey = w.ex.y + (GY - w.ex.y) * ez(f);
      if (ex > -60) {
        ctx.fillStyle = 'rgba(6,14,30,0.4)'; ell(ex, GY + 3, 24, 4.5);
        drawActor({ type: w.ex.type, dir: -1, phase: s * 18 }, ex, ey - (s > 0.25 ? Math.abs(Math.sin(s * 16)) * 6 : 0), ey < GY - 1);
      }
    }
    if (x > -80) {
      if (x < DL) { ctx.fillStyle = 'rgba(6,14,30,0.4)'; ell(x, GY + 3, 24, 4.5); }
      drawWolf(x, GY, -1, 1, tt * 26, run, 'grin');
    }
    woolBits(DC - 8, GY - 34, tt - 0.06);
    const sayEnd = w.kind === 'peek' ? 1.1 : 1.0;
    if (tt > 0.3 && tt < sayEnd + 0.2) wolfSay(L('heh'), DC - 70, GY - 92, Math.min(1, (tt - 0.3) / 0.12) * Math.min(1, (sayEnd + 0.2 - tt) / 0.2));
  }
  ctx.restore();
}

// ---------- ひつじ小屋 ----------
function drawHut() {
  ctx.fillStyle = '#6b4a34'; ctx.beginPath(); ctx.moveTo(HX - 12, GY - 118); ctx.lineTo(HX + 40, GY - 156); ctx.lineTo(HX + 92, GY - 118); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9a7050'; ctx.fillRect(HX, GY - 120, 80, 122);
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 6; i++) ctx.fillRect(HX, GY - 112 + i * 20, 80, 2);
  ctx.fillStyle = '#140f1c'; rr(DL, DT, DW, GY - DT + 2, 10); ctx.fill();
  ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 3; rr(DL, DT, DW, GY - DT + 2, 10); ctx.stroke();
}
// 羊は ドアの左か、ドアの中だけ 見える
function clipHut() { ctx.beginPath(); ctx.rect(-60, -60, DL + 60, H + 120); ctx.rect(DL, DT, DW, GY - DT + 12); ctx.clip(); }
function cloud(cx, cy, w, h, col) {
  ctx.fillStyle = col; ctx.beginPath();
  const n = Math.max(3, Math.round(w / 26));
  for (let i = 0; i < n; i++) {
    const x = cx - w / 2 + (i + 0.5) * w / n;
    [[x, cy - h * 0.22, h * 0.42], [x, cy + h * 0.2, h * 0.38]].forEach(c => { ctx.moveTo(c[0] + c[2], c[1]); ctx.arc(c[0], c[1], c[2], 0, 6.29); });
  }
  ctx.moveTo(cx + w / 2, cy); ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, 6.29);
  ctx.fill();
}
function fadeIO(tt, len, fin, fout) { return Math.max(0, Math.min(1, tt / fin, (len - tt) / fout)); }
function mark(x, y, r, ok) {
  ctx.fillStyle = ok ? '#4fc98a' : '#e06a6a'; circ(x, y, r);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.28; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
  if (ok) { ctx.moveTo(x - r * 0.45, y); ctx.lineTo(x - r * 0.1, y + r * 0.35); ctx.lineTo(x + r * 0.5, y - r * 0.35); }
  else { ctx.moveTo(x - r * 0.38, y - r * 0.38); ctx.lineTo(x + r * 0.38, y + r * 0.38); ctx.moveTo(x + r * 0.38, y - r * 0.38); ctx.lineTo(x - r * 0.38, y + r * 0.38); }
  ctx.stroke();
}
function ringTimer(x, y, r, f) {
  ctx.fillStyle = 'rgba(10,14,44,0.55)'; circ(x, y, r + 2);
  if (f > 0) {
    ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.moveTo(x, y);
    ctx.arc(x, y, r - 2, -Math.PI / 2, -Math.PI / 2 + Math.min(1, f) * Math.PI * 2); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,233,160,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + 1, 0, 6.29); ctx.stroke();
}
// 窓: 小屋の中の羊を 見ている間は 丸いタイマー、判定で 明かりと ✓、屋根の上に もこもこの吹き出し
function drawHutWindow(day) {
  const wx = DL + 1, wy = GY - 112, ww = 44, wh = 30, cx = wx + ww / 2, cy = wy + wh / 2;
  if (hutFx) {
    const vt = hutFx.t, ok = hutFx.ok, glow = Math.max(0, 1 - vt / 1.6);
    ctx.fillStyle = ok ? `rgba(255,226,122,${0.35 * glow})` : `rgba(255,140,140,${0.3 * glow})`; circ(cx, cy, 46);
    ctx.fillStyle = ok ? '#ffe27a' : '#ffb0b0'; rr(wx, wy, ww, wh, 5); ctx.fill();
    mark(cx, cy, 10 + (vt < 0.25 ? (0.25 - vt) * 16 : 0), ok);
    // 吹き出し(もこもこ)。小さな泡で 屋根と つなぐ
    const a = hutFx.noBubble ? 0 : fadeIO(vt, 1.6, 0.12, 0.4), bx = 232, by = mode === 'title' ? GY - 106 : GY - 166, tx = HX + 26, ty = GY - 150;
    const col = day ? (ok ? 'rgba(255,255,255,0.8)' : 'rgba(255,220,220,0.85)') : (ok ? 'rgba(230,233,255,0.22)' : 'rgba(255,170,170,0.24)');
    ctx.globalAlpha = a;
    cloud(bx, by, ok ? 136 : 156, 40, col);
    ctx.fillStyle = col;
    [0.35, 0.7].forEach((q, i) => circ(bx + 50 + (tx - bx - 50) * q, by + 22 + (ty - by - 22) * q, 4 - i * 1.5));
    text(L(ok ? 'usual' : 'wasWolf'), bx, by, 15, day ? (ok ? '#22306e' : '#b8322a') : (ok ? '#fff6d8' : '#ffd0d0'), 900);
    ctx.globalAlpha = 1;
  } else {
    ctx.fillStyle = '#241c34'; rr(wx, wy, ww, wh, 5); ctx.fill();
    let f = -1;
    if (grace) f = grace.t / (grace.sh.doorT !== undefined ? HUT_T : GRACE);
    else if (sheep && sheep.doorT !== undefined) f = 1 - sheep.doorT / HUT_T;
    if (f >= 0) ringTimer(cx, cy, 10, f);
  }
  ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 3; rr(wx, wy, ww, wh, 5); ctx.stroke();
}

// 下の 大きな ボタン(見やぶる・続ける・戻る)
const BX = 24, BY = 504, BW = 312, BH = 92;
function drawButton(label, sub, active) {
  if (mode === 'intro' && msg && msg.hold) return;   // 練習の カード中は「タップで 続ける」だけ 見せる
  const y = BY, pressed = eye > 0;
  ctx.fillStyle = '#11173f'; rr(BX, y + 6, BW, BH, BH / 2); ctx.fill();
  ctx.fillStyle = active ? '#ffe27a' : '#5a628f';
  rr(BX, y + (pressed ? 5 : 0), BW, BH, BH / 2); ctx.fill();
  // めのアイコン
  const cx = 86, cy = y + BH / 2 + (pressed ? 5 : 0);
  ctx.fillStyle = '#1b1f45';
  ctx.beginPath(); ctx.moveTo(cx - 20, cy); ctx.quadraticCurveTo(cx, cy - 18, cx + 20, cy); ctx.quadraticCurveTo(cx, cy + 18, cx - 20, cy); ctx.fill();
  ctx.fillStyle = active ? '#ffe27a' : '#5a628f'; circ(cx, cy, 7);
  ctx.fillStyle = '#1b1f45'; circ(cx, cy, 3.5);
  text(label, 200, cy - (sub ? 9 : 0), 27, '#1b1f45', 900, 'center', 210);
  if (sub) text(sub, 200, cy + 18, 14, '#1b1f45', 700, 'center', 210);
}

function drawHUD() {
  const k = drop > 0 ? 1 + drop * 0.25 : 1 + gain * 0.18;
  ctx.save(); ctx.translate(W / 2, 64); ctx.scale(k, k);
  text(String(count), 0, 0, 62, drop > 0 ? '#b9c6ff' : '#fff6d8', 900);
  ctx.restore();
  text(L('of', GOAL), W / 2, 108, 15, '#c9cff5', 700);
  if (drop > 0 && lastDrop > 0) { ctx.globalAlpha = drop; text(`-${lastDrop}`, W / 2 + 62, 52 - (1 - drop) * 14, 24, '#ff9a9a', 900); ctx.globalAlpha = 1; }
  if (wakes > 0) text(L('wakes', wakes), 16, 22, 13, '#9aa3d6', 700, 'left', 120);
}

function drawContinue() {
  const y = BY, ready = msg.age > 0.5;
  ctx.fillStyle = 'rgba(10,14,44,0.6)'; rr(BX, y, BW, BH, BH / 2); ctx.fill();
  ctx.globalAlpha = ready ? 0.7 + 0.3 * Math.sin(t * 4) : 0.35;
  ctx.strokeStyle = '#c9cff5'; ctx.lineWidth = 2.5; ctx.setLineDash([8, 6]); rr(BX, y, BW, BH, BH / 2); ctx.stroke(); ctx.setLineDash([]);
  text(L('tapCont'), W / 2, y + BH / 2, 24, '#fff6d8', 900);
  ctx.globalAlpha = 1;
}
function drawMsg() {
  if (!msg) return;
  const a = Math.min(1, msg.t / 0.4);
  ctx.globalAlpha = a;
  if (!msg.type) {
    ctx.fillStyle = 'rgba(10,14,44,0.72)'; rr(40, 150, 280, 86, 20); ctx.fill();
    text(msg.text, W / 2, 180, msg.text.length > 9 ? 22 : 28, msg.col, 900, 'center', 264);
    text(msg.sub, W / 2, 214, 16, '#e6e9ff', 700, 'center', 264);
  } else {
    ctx.fillStyle = 'rgba(10,14,44,0.84)'; rr(30, 136, 300, 252, 22); ctx.fill();
    ctx.strokeStyle = msg.col; ctx.lineWidth = 2; rr(30, 136, 300, 252, 22); ctx.stroke();
    text(msg.text, W / 2, 168, 28, msg.col, 900, 'center', 280);
    drawCard(msg.type, msg.age, 50, 190, 260, 118);
    text(msg.sub, W / 2, 330, 18, '#fff6d8', 900, 'center', 280);
    if (msg.note) text(msg.note, W / 2, 353, 13, '#9fe7c0', 700, 'center', 284);
  }
  ctx.globalAlpha = 1;
}

function drawPoofs() {
  poofs.forEach(p => {
    const k = p.t / 1.1;
    if (k < 0.35) drawFading(() => drawActor(new Sheepish(p), p.x, p.y + 30, false), 1 - k / 0.35);
    ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - k)})`;
    for (let i = 0; i < 8; i++) {
      const an = i / 8 * 6.28;
      circ(p.x + Math.cos(an) * k * 50, p.y + Math.sin(an) * k * 40, 10 * (1 - k) + 3);
    }
  });
}
function Sheepish(p) { this.type = p.type; this.dir = p.dir; this.phase = 0; }
// 消えていく 羊: 部品ごとに うすくすると 重なりが すけて 見えるので、下書きに ふつうに 描いてから 1回で うすく 写す
const GC = document.createElement('canvas'), gcx = GC.getContext('2d');
function drawFading(fn, a) {
  if (a <= 0) return;
  const main = ctx, m = main.getTransform();
  if (GC.width !== main.canvas.width || GC.height !== main.canvas.height) { GC.width = main.canvas.width; GC.height = main.canvas.height; }
  gcx.setTransform(1, 0, 0, 1, 0, 0); gcx.clearRect(0, 0, GC.width, GC.height); gcx.setTransform(m);
  ctx = gcx; fn(); ctx = main;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha *= a; ctx.drawImage(GC, 0, 0); ctx.restore();
}

function wrap(lines, x, y, size, col, lh) {
  lines.forEach((l, i) => text(l, x, y + i * lh, size, col, 700, 'center', 290));
}

// 言語の きりかえ(タイトルの 左上)と 音の オン/オフ(右上)
const LANG_BTN = { x: 12, y: 14, w: 132, h: 28 };
// タイトルの 下の 段: 音スイッチと 図鑑を 横に ならべる(図鑑は 変装に 出会ってから。無いときは 音だけ まん中)
const BOOK_PILL = { x: W / 2 + 68, y: 614, w: 120 };
const SND_SWITCH = { x: W / 2 - 66, y: 597, w: 132, h: 34 };
function titleLayout() { SND_SWITCH.x = ANOM.some(a => seen(a.k)) ? W / 2 - 140 : W / 2 - 66; }
const SND_PLAY = { x: W - 30, y: 66, r: 14 };
function drawLangToggle() {
  const b = LANG_BTN, hw = b.w / 2;
  ctx.fillStyle = 'rgba(20,26,70,0.85)'; rr(b.x, b.y, b.w, b.h, 14); ctx.fill();
  ctx.strokeStyle = '#8f99d8'; ctx.lineWidth = 1.5; rr(b.x, b.y, b.w, b.h, 14); ctx.stroke();
  ctx.fillStyle = '#ffe27a'; rr(lang === 'ja' ? b.x + 2 : b.x + hw, b.y + 2, hw - 2, b.h - 4, 12); ctx.fill();
  ctx.font = `900 12px ${F}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = lang === 'ja' ? '#1b1f45' : '#c9cff5'; ctx.fillText('日本語', b.x + hw / 2 + 1, b.y + b.h / 2 + 1);
  ctx.fillStyle = lang === 'en' ? '#1b1f45' : '#c9cff5'; ctx.fillText('English', b.x + hw + hw / 2 - 1, b.y + b.h / 2 + 1);
}
function drawSoundBtn(b) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,26,70,0.85)'; circ(b.x, b.y, b.r);
  ctx.strokeStyle = '#8f99d8'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.29); ctx.stroke();
  ctx.translate(b.x - 3, b.y); ctx.fillStyle = '#fff6d8';
  ctx.beginPath(); ctx.moveTo(-7, -3.5); ctx.lineTo(-3.5, -3.5); ctx.lineTo(1.5, -8); ctx.lineTo(1.5, 8); ctx.lineTo(-3.5, 3.5); ctx.lineTo(-7, 3.5); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#fff6d8'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  if (muted) { ctx.beginPath(); ctx.moveTo(5, -4); ctx.lineTo(11, 4); ctx.moveTo(11, -4); ctx.lineTo(5, 4); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(2, 0, 5, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(2, 0, 9.5, -0.9, 0.9); ctx.stroke(); }
  ctx.restore();
}
// タイトルの 音スイッチ: オン/オフが ひと目で わかる つまみ
function drawSoundSwitch() {
  const b = SND_SWITCH, on = !muted;
  ctx.save();
  ctx.fillStyle = 'rgba(20,26,70,0.85)'; rr(b.x, b.y, b.w, b.h, b.h / 2); ctx.fill();
  ctx.strokeStyle = '#8f99d8'; ctx.lineWidth = 1.5; rr(b.x, b.y, b.w, b.h, b.h / 2); ctx.stroke();
  // スピーカー
  ctx.save(); ctx.translate(b.x + 20, b.y + b.h / 2); ctx.fillStyle = on ? '#fff6d8' : '#8f99d8';
  ctx.beginPath(); ctx.moveTo(-6, -3); ctx.lineTo(-3, -3); ctx.lineTo(1.5, -7); ctx.lineTo(1.5, 7); ctx.lineTo(-3, 3); ctx.lineTo(-6, 3); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  if (on) { ctx.beginPath(); ctx.arc(2, 0, 4.5, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(2, 0, 8, -0.9, 0.9); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(5, -3.5); ctx.lineTo(11, 3.5); ctx.moveTo(11, -3.5); ctx.lineTo(5, 3.5); ctx.stroke(); }
  ctx.restore();
  text(L('sound'), b.x + 52, b.y + b.h / 2 + 1, 13, on ? '#fff6d8' : '#8f99d8', 900, 'center', 40);
  // つまみ
  const tw = 50, th = 24, tx = b.x + b.w - tw - 6, ty = b.y + (b.h - th) / 2;
  ctx.fillStyle = on ? '#4fc98a' : '#3a4270'; rr(tx, ty, tw, th, th / 2); ctx.fill();
  text(on ? 'ON' : 'OFF', on ? tx + 17 : tx + tw - 18, ty + th / 2 + 1, 10, on ? '#0d3a24' : '#9aa3d6', 900);
  ctx.fillStyle = '#fff'; circ(on ? tx + tw - th / 2 : tx + th / 2, ty + th / 2, th / 2 - 3);
  ctx.restore();
}
function switchTap(x, y) {
  const b = SND_SWITCH;
  if (x < b.x - 4 || x > b.x + b.w + 4 || y < b.y - 6 || y > b.y + b.h + 6) return false;
  setMuted(!muted); if (!muted) sfx.ok();
  return true;
}
function soundTap(b, x, y) {
  if (Math.hypot(x - b.x, y - b.y) > b.r + 8) return false;
  setMuted(!muted); if (!muted) sfx.ok();
  return true;
}
function langTap(x, y) {
  const b = LANG_BTN;
  if (x < b.x - 4 || x > b.x + b.w + 4 || y < b.y - 6 || y > b.y + b.h + 6) return false;
  setLang(x < b.x + b.w / 2 ? 'ja' : 'en');
  return true;
}
function drawTitle() {
  ctx.fillStyle = 'rgba(8,11,36,0.55)'; ctx.fillRect(0, 0, W, H);
  drawHutWindow(false);
  text(L('title1'), W / 2, 92, 30, '#c9cff5', 900);
  text(L('catch'), W / 2, 188, 18, '#ffe27a', 900);
  text(L('title2'), W / 2, 140, 54, '#fff6d8', 900);
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; rr(28, 438, 304, 146, 18); ctx.fill();
  wrap(L('rules', GOAL), W / 2, 469, 15, '#e6e9ff', 28);
  const a = 0.7 + 0.3 * Math.sin(t * 3);
  ctx.globalAlpha = a; text(L('tapStart'), W / 2, 284, 19, '#ffe27a', 900); ctx.globalAlpha = 1;
  titleLayout(); drawLangToggle(); drawSoundSwitch();
  if (ANOM.some(a => seen(a.k))) pill(L('book') + ' ' + nFound() + '/' + ANOM.length, BOOK_PILL.x, BOOK_PILL.y, BOOK_PILL.w);
}

function drawIntro() {
  // れんしゅうの印: 夕暮れ色と上のリボン
  ctx.fillStyle = '#f39a5b'; rr(-10, 14, 150, 30, 15); ctx.fill();
  text(L('practice'), 62, 29, 16, '#3b1c0c', 900);
  const box = (a, b2, c) => {
    ctx.fillStyle = 'rgba(10,14,44,0.78)'; rr(24, 56, 312, 96, 20); ctx.fill();
    text(a, W / 2, 86, 21, '#fff6d8', 900, 'center', 296);
    text(b2, W / 2, 118, 13, c || '#c9cff5', 700, 'center', 296);
  };
  if (introStep === 0 || (introStep === 1 && !introFrozen)) {
    box(L('p0a'), L('p0b'));
    text(L(introStep === 0 ? 'p0c' : 'p0d'), W / 2, 172, 14, '#22306e', 700);
    drawButton(L('btn'), L('btnSubP'), false);
  } else if (introStep === 1) {
    box(L('p1a'), L('p1b'), '#ffe27a');
    if (sheep) {
      const p = place(sheep), sp = HINT.tie;
      const pulse = 1 + Math.sin(t * 6) * 0.08;
      ctx.setLineDash([5, 4]); ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(p.x + sp[0], p.y + sp[1], (sp[2] + 9) * pulse, (sp[3] + 9) * pulse, 0, 0, 6.29); ctx.stroke(); ctx.setLineDash([]);
    }
    const bob = Math.sin(t * 6) * 5;
    ctx.fillStyle = '#ffe27a';
    ctx.beginPath(); ctx.moveTo(W / 2 - 14, 472 + bob); ctx.lineTo(W / 2 + 14, 472 + bob); ctx.lineTo(W / 2, 490 + bob); ctx.fill();
    drawButton(L('btn'), L('btnNow'), true);
  } else if (introStep === 2) {
    if (!msg && !wfx) box(L('p4a'), L('p4b'));
    drawButton(L('btn'), L('btnSubP'), !wfx);
  } else if (introStep === 3) {
    if (!msg && !wfx) box(L('p3a'), L('p3b'));
    drawButton(L('btn'), L('btnSubP'), false);
  } else if (!msg && !wfx) {
    box(L('p2a'), L('p2b'));
    text(L('p2c'), W / 2, 172, 14, '#22306e', 700, 'center', 300);
    drawStartButton();
  }
}
// 本番スタート: 画面の まん中に 大きな 月の まるを 出し、どこを タップしても はじまる
function drawStartButton() {
  const cx = W / 2, cy = 444, pulse = 1 + 0.04 * Math.sin(t * 3);
  // ひろがる 波紋
  for (let i = 0; i < 3; i++) {
    const k = (t * 0.55 + i / 3) % 1;
    ctx.strokeStyle = `rgba(255,226,122,${(1 - k) * 0.6})`; ctx.lineWidth = 4 * (1 - k) + 1;
    ctx.beginPath(); ctx.arc(cx, cy, 96 + k * 80, 0, 6.29); ctx.stroke();
  }
  ctx.fillStyle = `rgba(255,226,122,${0.18 + 0.12 * Math.sin(t * 3)})`; circ(cx, cy, 108 * pulse);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(pulse, pulse);
  ctx.fillStyle = '#1b2260'; circ(0, 0, 94);
  ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 94, 0, 6.29); ctx.stroke();
  ctx.fillStyle = '#ffe27a'; circ(0, -40, 20);
  ctx.fillStyle = '#1b2260'; circ(9, -46, 18);
  text(L('start1'), 0, 6, 30, '#fff6d8', 900, 'center', 150);
  text(L('start2'), 0, 42, 13, '#c9cff5', 700, 'center', 150);
  ctx.restore();
  ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 4);
  text(L('tapAnywhere'), cx, 580, 26, '#22306e', 900);
  const bob = Math.sin(t * 5) * 5;
  ctx.fillStyle = '#22306e';
  ctx.beginPath(); ctx.moveTo(cx - 12, 598 + bob); ctx.lineTo(cx + 12, 598 + bob); ctx.lineTo(cx, 614 + bob); ctx.fill();
  ctx.globalAlpha = 1;
}

function iconRow(list, y) {
  const per = 5, cw = 62;
  list.slice(0, 10).forEach((k, i) => {
    const col = i % per, row = Math.floor(i / per);
    const x = W / 2 - (Math.min(list.length, per) - 1) * cw / 2 + col * cw;
    const yy = y + row * 74;
    ctx.fillStyle = '#d7ddf6'; rr(x - 28, yy - 4, 56, 66, 12); ctx.fill();
    winIcons.push([x - 28, yy - 4, 56, 66, k]);
    drawType(k, x, yy + 36, 0.5, true);
    text(shortOf(k), x, yy + 52, 11, '#1b1f45', 900, 'center', 52);
  });
}

const HINT = {
  longlegs: [0, -10, 28, 14], zipper: [-4, -46, 22, 9], whiteface: [27, -38, 17], mustache: [30, -32, 16], glasses: [31, -38, 15],
  tie: [26, -10, 9, 15], noshadow: [0, 3, 32, 8], shaved: [0, -26, 30, 18],
  ears: [27, -60, 14, 10], tail: [-37, -23, 17, 11], wolfeyes: [31, -38, 12, 9],
};
function iconArrow(x0, x1, y) {
  const d = Math.sign(x1 - x0);
  ctx.strokeStyle = '#e0a400'; ctx.fillStyle = '#e0a400'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1 - d * 6, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x1 - d * 11, y - 7); ctx.lineTo(x1 - d * 11, y + 7); ctx.fill();
}
function iconFence(x, h) {
  ctx.fillStyle = '#8a6040'; rr(x - 18, -h, 6, h + 2, 2); ctx.fill(); rr(x + 12, -h, 6, h + 2, 2); ctx.fill();
  ctx.fillStyle = '#a5754a'; rr(x - 24, -h + 5, 48, 6, 2); ctx.fill(); rr(x - 24, -h * 0.45, 48, 6, 2); ctx.fill();
}
// icon = 図鑑や 結果画面の 小さな 絵(動きの 変装に 目じるしを つける)
function drawType(k, x, y, sc, icon) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  const face = (k === 'reverse' || k === 'back') ? -1 : 1;
  if (icon && k === 'high') {
    iconFence(0, 34);
    ctx.strokeStyle = 'rgba(74,82,144,0.6)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    [-14, 0, 14].forEach(x => { ctx.beginPath(); ctx.moveTo(x, -40); ctx.lineTo(x, -50); ctx.stroke(); });
    drawSheep(0, -50, 'normal', 1, 0.8, true, 0);
    ctx.restore(); return;
  }
  if (!['noshadow', 'cloud', 'cotton', 'faint', 'wshadow'].includes(k)) { ctx.fillStyle = 'rgba(6,14,30,0.35)'; ell(0, 3, k === 'tiny' ? 15 : k === 'big' ? 36 : 26, 5); }
  if (k === 'wshadow') wolfShadow(0, 3, 1, 0.45);
  if (k === 'spin') {
    ctx.save(); ctx.translate(0, -26); ctx.rotate(-0.9); ctx.translate(0, 26); drawSheep(0, -4, 'normal', 1, 0.95, true, 0); ctx.restore();
    if (icon) { ctx.strokeStyle = 'rgba(74,82,144,0.7)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -28, 46, 3.6, 5.6); ctx.stroke(); ctx.fillStyle = 'rgba(74,82,144,0.7)'; tri(38, -58, 47, -42, 30, -46); }
    ctx.restore(); return;
  }
  if (icon && k === 'noshadow') {
    ctx.strokeStyle = 'rgba(74,82,144,0.6)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    [[-6, -26], [-2, -14], [-8, -38]].forEach(([y0, yy]) => { ctx.beginPath(); ctx.moveTo(-34 + y0, yy); ctx.lineTo(-50 + y0, yy); ctx.stroke(); });
  }
  if (k === 'stack') { drawSheep(0, 0, 'normal', 1, 1, false, 0); drawSheep(0, -36, 'normal', 1, 0.78, false, 0); }
  else if (k === 'hover') {
    drawSheep(0, -14, k, face, 0.9, true, 0);
    ctx.strokeStyle = 'rgba(74,82,144,0.6)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    [-14, 0, 14].forEach(x => { ctx.beginPath(); ctx.moveTo(x, -6); ctx.lineTo(x, -1); ctx.stroke(); });
  }
  else drawSheep(0, 0, k, face, k === 'tiny' ? 0.6 : k === 'big' ? 1.3 : 1, false, 0);
  if (icon) {
    if (k === 'reverse') iconArrow(22, -22, -64);       // 左へ すすむ
    if (k === 'back') iconArrow(-22, 22, -64);          // うしろむきのまま 右へ
    if (k === 'walk') { ctx.globalAlpha *= 0.9; iconFence(6, 40); }
    if (k === 'moo') { ctx.fillStyle = '#fff'; rr(14, -76, 50, 28, 12); ctx.fill(); text(L('moo'), 39, -62, 21, '#2b2b36', 900); }
    if (k === 'lowmeh') { ctx.fillStyle = '#b9b3c9'; rr(8, -76, 64, 28, 12); ctx.fill(); text(L('lowmeh'), 40, -62, 17, '#3a2430', 900, 'center', 60); }
  }
  ctx.restore();
}
// カード: 見た目の ちがいは「いつも」と並べて、動きの ちがいは うすい「いつも」と重ねて再生
const MOTION = { reverse: 1, walk: 1, high: 1, hover: 1, spin: 1 };
function drawCard(k, age, px, py, pw, ph) {
  ctx.save();
  rr(px, py, pw, ph, 16); ctx.fillStyle = '#d7ddf6'; ctx.fill(); ctx.clip();
  const gy = py + ph - 20;
  ctx.fillStyle = '#b9cdbd'; ctx.fillRect(px, gy, pw, ph);
  if (MOTION[k]) drawMotion(k, age, px, py, pw, gy);
  else if (k === 'normal') {
    drawType('normal', px + pw / 2, gy, 0.85);
    say(L('meh'), px + pw / 2 + 30, gy - 62);
    text(L('cUsualSheep'), px + pw / 2, py + 14, 11, '#4a5290', 900);
  } else if (k === 'noshadow') drawSlide(age, px, py, pw, gy);
  else drawCompare(k, px, py, pw, gy);
  ctx.restore();
}
function say(s, x, y, low) {
  ctx.fillStyle = low ? '#b9b3c9' : '#fff'; rr(x - 24, y - 11, 48, 22, 10); ctx.fill();
  text(s, x, y, low ? 12 : 13, low ? '#3a2430' : '#2b2b36', 900, 'center', 44);
}
function drawCompare(k, px, py, pw, gy) {
  const xl = px + pw * 0.27, xr = px + pw * 0.73, sc = 0.72;
  ctx.strokeStyle = 'rgba(74,82,144,0.35)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(px + pw / 2, py + 8); ctx.lineTo(px + pw / 2, gy + 14); ctx.stroke(); ctx.setLineDash([]);
  text(L('cUsual'), xl, py + 14, 11, '#4a5290', 900);
  text(L('cThis'), xr, py + 14, 11, '#b8322a', 900);
  drawType('normal', xl, gy, sc);
  drawType(k, xr, gy, sc);
  if (k === 'moo') { say(L('meh'), xl + 26, gy - 54); say(L('moo'), xr + 26, gy - 54); }
  if (k === 'lowmeh') { say(L('meh'), xl + 26, gy - 54); say(L('lowmeh'), xr + 26, gy - 54, true); }
  if (k === 'back') {
    text(L('cGoes'), xl, gy + 11, 10, '#4a5290', 900);
    text(L('cGoes'), xr, gy + 11, 10, '#b8322a', 900);
  }
  const spot = k === 'wolfeyes' ? [27 + WEYE.x, -36 + WEYE.y - 2, 9, 8] : HINT[k];
  if (spot) {
    const face = k === 'back' ? -1 : 1;
    const s2 = sc * (k === 'tiny' ? 0.6 : k === 'big' ? 1.3 : 1);
    ctx.setLineDash([4, 3]); ctx.strokeStyle = '#e0a400'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(xr + spot[0] * s2 * face, gy + spot[1] * s2, spot[2] * s2 + 5, (spot[3] || spot[2]) * s2 + 5, 0, 0, 6.29); ctx.stroke();
    ctx.setLineDash([]);
  }
}
function drawSlide(age, px, py, pw, gy) {
  const xl = px + pw * 0.27, xr = px + pw * 0.73, sc = 0.72;
  ctx.strokeStyle = 'rgba(74,82,144,0.35)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(px + pw / 2, py + 8); ctx.lineTo(px + pw / 2, gy + 14); ctx.stroke(); ctx.setLineDash([]);
  text(L('cUsual'), xl, py + 14, 11, '#4a5290', 900);
  text(L('cThis'), xr, py + 14, 11, '#b8322a', 900);
  const off = ((age * 20) % 40) - 20;
  drawFading(() => {
    ctx.save(); ctx.translate(xl + off, gy); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(6,14,30,0.4)'; ell(0, 3, 26, 5);
    drawSheep(0, 0, 'normal', 1, 1, false, age * 14);
    ctx.restore();
    ctx.save(); ctx.translate(xr + off, gy); ctx.scale(sc, sc);
    drawSheep(0, 0, 'noshadow', 1, 1, false, 0);
    ctx.setLineDash([4, 3]); ctx.strokeStyle = '#e0a400'; ctx.lineWidth = 2.4 / sc;
    ctx.beginPath(); ctx.ellipse(0, 3, 34, 10, 0, 0, 6.29); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  }, Math.min(1, (20 - Math.abs(off)) / 5));
  text(L('cShadow'), xl, gy + 11, 9, '#4a5290', 900, 'center', 120);
  text(L('cNoShadow'), xr, gy + 11, 9, '#b8322a', 900, 'center', 120);
}
function drawMotion(k, age, px, py, pw, gy) {
  const cx = px + pw / 2;
  ctx.fillStyle = '#8a6040'; rr(cx - 20, gy - 37, 5, 40, 2); ctx.fill(); rr(cx + 15, gy - 37, 5, 40, 2); ctx.fill();
  ctx.fillStyle = '#a5754a'; rr(cx - 26, gy - 33, 52, 5, 2); ctx.fill(); rr(cx - 26, gy - 19, 52, 5, 2); ctx.fill();
  // 跳ぶ少し前から跳んだ少し後までだけを再生
  const RUN = 1.5, HOV = k === 'hover' ? 0.9 : 0, LOOP = RUN + HOV + 0.7;   // L は ことばの 関数なので 使わない
  const tt = age % LOOP;
  const ug = Math.min(tt / RUN, 1);
  let ua = ug;
  if (k === 'hover') ua = tt < RUN / 2 ? tt / RUN : (tt < RUN / 2 + HOV ? 0.5 : Math.min((tt - HOV) / RUN, 1));
  const pos = (u, dir, kind) => {
    const a = -105 + u * 210;
    const x = cx + a * dir;
    let y = gy, air = false, v = -1;
    if (Math.abs(a) < 46 && kind !== 'walk') { v = (a + 46) / 92; y = gy - (kind === 'high' ? 200 : 44) * Math.sin(Math.PI * v); air = true; }
    return { x, y, air, v };
  };
  const g = pos(ug, 1, 'normal');
  if (k === 'noshadow') { ctx.fillStyle = 'rgba(30,40,60,0.35)'; ell(g.x, gy + 2, 15, 3); }
  drawFading(() => drawSheep(g.x, g.y, 'normal', 1, 0.6, g.air, age * 14), 0.3);
  const dir = k === 'reverse' ? -1 : 1;
  const p = pos(ua, dir, k);
  if (k === 'hover' && tt >= RUN / 2 && tt < RUN / 2 + HOV) { p.x += Math.sin(age * 61) * 1.6; p.y += Math.cos(age * 47) * 1.6; }
  if (k === 'noshadow') drawSheep(p.x, p.y, k, dir, 0.6, false, 0);
  else if (k === 'spin') {
    ctx.fillStyle = 'rgba(30,40,60,0.35)'; ell(p.x, gy + 2, 15, 3);
    ctx.save(); if (p.v >= 0) { ctx.translate(p.x, p.y - 17); ctx.rotate(p.v * Math.PI * 2); ctx.translate(-p.x, -(p.y - 17)); }
    drawSheep(p.x, p.y, 'normal', 1, 0.6, p.air, age * 14); ctx.restore();
  }
  else { ctx.fillStyle = 'rgba(30,40,60,0.35)'; ell(p.x, gy + 2, 15, 3); drawSheep(p.x, p.y, k, dir, 0.6, p.air, age * 14); }
  text(L('cFaint'), px + 58, py + 14, 10, '#4a5290', 900);
}

function pill(label, x, y, w) {
  ctx.fillStyle = '#3a4382'; rr(x - w / 2, y - 15, w, 30, 15); ctx.fill();
  ctx.strokeStyle = '#8f99d8'; ctx.lineWidth = 1.5; rr(x - w / 2, y - 15, w, 30, 15); ctx.stroke();
  text(label, x, y, 14, '#fff6d8', 900, 'center', w - 14);
}
function inPill(px, py, x, y, w) { return px >= x - w / 2 - 6 && px <= x + w / 2 + 6 && py >= y - 20 && py <= y + 20; }

// ---------- ずかん ----------
function tileRect(i) { return [8 + (i % 5) * 69, 70 + Math.floor(i / 5) * 82, 66, 78]; }
function drawZukan() {
  ctx.fillStyle = '#0b1130'; ctx.fillRect(0, 0, W, H);
  text(L('book'), W / 2 - 34, 40, 26, '#fff6d8', 900);
  text(`${nFound()}/${ANOM.length}`, W / 2 + 46, 42, 16, '#ffe27a', 900);
  ANOM.forEach((an, i) => {
    const [x, y, w, h] = tileRect(i);
    if (seen(an.k)) {
      const st = stats[an.k];
      ctx.fillStyle = '#d7ddf6'; rr(x, y, w, h, 12); ctx.fill();
      drawType(an.k, x + w / 2, y + 42, 0.36, true);
      text(shortOf(an.k), x + w / 2, y + 55, 10, '#1b1f45', 900, 'center', 62);
      text(`✓${st[0]} ✕${st[1]}`, x + w / 2, y + 69, 10, '#4a5290', 900);
      if (st[0] > 0) { ctx.fillStyle = '#f2b400'; circ(x + w - 9, y + 9, 6.5); text('★', x + w - 9, y + 9.5, 8, '#fff', 900); }
    } else {
      ctx.fillStyle = '#1d2456'; rr(x, y, w, h, 12); ctx.fill();
      text('？', x + w / 2, y + 34, 26, '#4a5290', 900);
      text('？？？', x + w / 2, y + 62, 10, '#4a5290', 900);
    }
  });
  drawButton(L(zukanFrom === 'play' ? 'cont' : 'back'), '', true);
  if (zukanSel) drawDetail(zukanSel);
}
// ずかん・クリア画面で アイコンを タップしたときの くわしいカード
function drawDetail(k) {
  const an = AN[k], st = stats[k] || [0, 0];
  ctx.fillStyle = 'rgba(4,6,22,0.7)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#121a4a'; rr(30, 150, 300, 260, 22); ctx.fill();
  ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 2; rr(30, 150, 300, 260, 22); ctx.stroke();
  text(nameOf(k), W / 2, 184, 20, '#ffe27a', 900, 'center', 280);
  drawCard(k, zukanAge, 50, 206, 260, 118);
  text(L('detail', st[0], st[1]), W / 2, 350, 14, '#e6e9ff', 700);
  text(L('tapClose'), W / 2, 384, 12, '#9aa3d6', 700);
}

function uniq(a) { return [...new Set(a)]; }

function drawWin() {
  winIcons = [];
  ctx.fillStyle = `rgba(4,6,22,${Math.min(0.9, winT * 0.8)})`; ctx.fillRect(0, 0, W, H);
  if (winT < 0.6) return;
  text(L('slept'), W / 2, 62, 32, '#fff6d8', 900);
  const m = Math.floor(playTime / 60), s = Math.floor(playTime % 60);
  text(L('stat', `${m}:${String(s).padStart(2, '0')}`, wakes), W / 2, 100, 14, '#c9cff5', 700);
  if (rts.length) {
    text(L('fastest', Math.min(...rts).toFixed(2)), W / 2, 123, 13, '#ffe27a', 700);
  }
  const c = uniq(caught), ms = uniq(missed);
  text(L('wSpotted', c.length), W / 2, 146, 16, '#ffe27a', 900);
  if (c.length) iconRow(c, 162); else text(L('none'), W / 2, 190, 14, '#9aa3d6', 700);
  const y2 = c.length > 5 ? 310 : (c.length ? 256 : 226);
  text(L('wMissed', ms.length), W / 2, y2, 16, '#b9c6ff', 900);
  if (ms.length) {
    iconRow(ms, y2 + 16);
    drawWolf(W / 2 + 112, y2 + 10, -1, 0.42, 0, false, 'grin');
  } else {
    drawWolf(W / 2 - 78, y2 + 66, 1, 0.62, 0, false, 'shock');
    text(L('noneMissed'), W / 2 + 26, y2 + 34, 15, '#ffe27a', 900, 'center', 190);
    text(L('upset'), W / 2 + 26, y2 + 58, 12, '#9aa3d6', 700, 'center', 190);
  }
  pill(L('openBook') + ' ' + nFound() + '/' + ANOM.length, W / 2, 478, 170);
  drawButton(L('again'), '', true);
  if (winSel) drawDetail(winSel);
}

function drawWorld(dz, day, inPlay) {
  drawScene(inPlay ? dz : 0, day, inPlay ? dz : -1);
  drawHut();
  if (sheep) {
    const p = place(sheep);
    const jit = sheep.type === 'hover' && sheep.hoverT > 0 && sheep.hoverT < 0.9 ? 2.2 : 0;
    const jx = jit ? Math.sin(t * 61) * jit : 0, jy = jit ? Math.cos(t * 47) * jit : 0;
    if (sheep.type === 'wshadow') {
      // オオカミの 影: ドアの まん中より 右(小屋の 中)には 出さない
      ctx.save(); ctx.beginPath(); ctx.rect(-80, 0, DC + 80, H); ctx.clip();
      wolfShadow(p.x, GY + 3, shadowK(p.y), 0.55); ctx.restore();
    }
    ctx.save(); clipHut(); drawActor(sheep, p.x + jx, p.y + jy, p.air); ctx.restore();
  }
  drawWolfFx();
  drawBed();
  drawHutWindow(day);
  if (bubble) {
    const a = Math.min(1, bubble.t / 0.25);
    ctx.globalAlpha = a;
    // 低い 声は 吹き出しも 少し 暗く
    ctx.fillStyle = bubble.low ? '#b9b3c9' : '#ffffff'; rr(bubble.x - 28, bubble.y - 16, 56, 30, 14); ctx.fill();
    ctx.beginPath(); ctx.moveTo(bubble.x - 4, bubble.y + 13); ctx.lineTo(bubble.x + 6, bubble.y + 13); ctx.lineTo(bubble.x, bubble.y + 22); ctx.fill();
    text(bubble.text, bubble.x, bubble.y - 1, bubble.low ? 15 : 16, bubble.low ? '#3a2430' : '#2b2b36', 900, 'center', 50);
    ctx.globalAlpha = 1;
  }
  drawPoofs();
}
function draw() {
  ctx.setTransform(S * dpr, 0, 0, S * dpr, 0, 0);
  const dz = mode === 'play' ? Math.min(count / GOAL, 1) : mode === 'win' ? 1 : 0;
  // ③うとうと: ときどき 少し傾いて ぼやける(序盤は ほぼ揺れない)
  const demo = mode === 'intro' && introStep >= 3;   // 練習の 見本は 序盤でも しっかり 揺らす
  const nodRaw = (demo || mode === 'play' && eye <= 0 && dz > 0.15) && droop > 0 ? Math.sin((DROOP - droop) / DROOP * Math.PI) : 0;
  const nod = demo ? nodRaw * 0.8 : nodRaw * Math.max(0, dz - 0.15) / 0.85;
  const day = mode === 'intro' || (mode === 'play' && dayStart && START_T - startT < CLOSE_T);
  const inPlay = mode === 'play' || mode === 'win';
  if (nod > 0.01 && !lowFx) {
    // ゆれている間は 景色を 半分の 解像度で 描く(どうせ ぼかすので 見た目は 変わらず、描く量が 1/4 になる)
    const R = S * Math.min(dpr, 2) / 2;
    const sw = Math.ceil(W * R), sh = Math.ceil(H * R);
    if (SB.width !== sw || SB.height !== sh) {
      SB.width = sw; SB.height = sh;
      SS.width = Math.ceil(sw / 4); SS.height = Math.ceil(sh / 4);
    }
    const main = ctx; ctx = sbx;
    ctx.setTransform(R, 0, 0, R, 0, 0);
    drawWorld(dz, day, inPlay);
    ctx = main;
    // ぼかしは 小さい下書きの 上で 重ねておき、本体へは 1回だけ 写す
    ssx.drawImage(SB, 0, 0, SS.width, SS.height);
    sbx.setTransform(1, 0, 0, 1, 0, 0);
    sbx.globalAlpha = Math.min(1, nod * 1.2); sbx.drawImage(SS, 0, 0, SB.width, SB.height); sbx.globalAlpha = 1;
    ctx.fillStyle = '#0b1130'; ctx.fillRect(0, 0, W, H);
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - 0.5) * 8 * shake, (Math.random() - 0.5) * 8 * shake);
    ctx.translate(W / 2, H * 0.55); ctx.rotate(nod * 0.03); ctx.scale(1 + nod * 0.02, 1 + nod * 0.02); ctx.translate(-W / 2, -H * 0.55 + nod * 5);
    ctx.drawImage(SB, 0, 0, W, H);
    // 重い端末では ぼかしを やめる(ゆれている間の 1コマが 続けて 遅いとき)
    if (frameMs > 30) { if (++slowFrames > 12) lowFx = true; } else slowFrames = 0;
  } else {
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - 0.5) * 8 * shake, (Math.random() - 0.5) * 8 * shake);
    if (nod > 0.01) { ctx.translate(W / 2, H * 0.55); ctx.rotate(nod * 0.03); ctx.scale(1 + nod * 0.02, 1 + nod * 0.02); ctx.translate(-W / 2, -H * 0.55 + nod * 5); }
    drawWorld(dz, day, inPlay);
    if (nod > 0.01) { ctx.fillStyle = `rgba(200,190,255,${nod * 0.16})`; ctx.fillRect(-20, -20, W + 40, H + 40); }
  }
  if (mode === 'play') {
    if (eye > 0) { ctx.fillStyle = `rgba(255,255,240,${eye * 0.28})`; ctx.fillRect(-20, -20, W + 40, H + 40); }
    if (nod > 0.01) { ctx.fillStyle = `rgba(5,7,26,${nod * 0.2})`; ctx.fillRect(-20, -20, W + 40, H + 40); }
  }
  ctx.restore();

  if (nodRaw > 0.05 && !msg) {
    ctx.globalAlpha = Math.min(1, nodRaw * 1.6);
    if (mode === 'intro') text(L('drowsy'), W / 2 + Math.sin(t * 2) * 4, 198, 22, '#22306e', 900);   // 練習は 昼の空なので 濃い色。上の 段は 説明の 文
    else text(L('drowsy'), W / 2 + Math.sin(t * 2) * 4, 176, 22, '#e6e9ff', 900);
    ctx.globalAlpha = 1;
  }
  if (mode === 'title') drawTitle();
  else if (mode === 'intro') drawIntro();
  else if (mode === 'play' && startT < 0.6) { drawHUD(); pill(L('book'), ZX, ZY, ZW); drawSoundBtn(SND_PLAY); drawMsg(); if (msg && msg.hold) drawContinue(); else drawButton(L('btn'), L('btnSub'), winPending <= 0 && !wfx); }
  else if (mode === 'win') drawWin();
  else if (mode === 'zukan') drawZukan();
  if (mode === 'intro') { drawMsg(); if (msg && msg.hold) drawContinue(); }
  if (mode === 'play' && startT > 0) drawStart();
}
function drawEyeClose(k) {
  // 上下のまぶたが まんなかで とじる
  const cy = 330, b = 140 * (1 - k);
  const top = -30 + (cy + 32) * k, bot = H + 30 - (H + 30 - cy + 2) * k;
  ctx.fillStyle = `rgba(3,4,16,${k * 0.45})`; ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 18 * (1 - k);
  ctx.fillStyle = '#0a0b22';
  ctx.beginPath(); ctx.moveTo(-20, -40); ctx.lineTo(W + 20, -40); ctx.lineTo(W + 20, top - b); ctx.quadraticCurveTo(W / 2, top + b, -20, top - b); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-20, H + 40); ctx.lineTo(W + 20, H + 40); ctx.lineTo(W + 20, bot + b); ctx.quadraticCurveTo(W / 2, bot - b, -20, bot + b); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (k > 0.3) {
    // まつげ
    ctx.strokeStyle = '#0a0b22'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 1; i < 10; i++) {
      const q = i / 10, x = -20 + q * (W + 40);
      const y = (1 - q) * (1 - q) * (top - b) + 2 * (1 - q) * q * (top + b) + q * q * (top - b);
      const len = 8 + 6 * k;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (q - 0.5) * len * 1.2, y + len); ctx.stroke();
    }
  }
}
function drawStart() {
  const el = START_T - startT;
  if (el < CLOSE_T) {
    const x = el / CLOSE_T, k = x * x * (3 - 2 * x);
    drawEyeClose(k);
    return;
  }
  const e2 = el - CLOSE_T;
  const bg = startT < 0.6 ? startT / 0.6 : 1;
  const a = e2 < 0.5 ? e2 / 0.5 : startT < 0.6 ? startT / 0.6 : 1;
  ctx.fillStyle = `rgba(3,4,16,${bg})`; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = a;
  text(L('night1'), W / 2, 270, 30, '#fff6d8', 900);
  text(L('night2'), W / 2, 314, 16, '#c9cff5', 700);
  ['z', 'z', 'Z'].forEach((c, i) => text(c, W / 2 + 70 + i * 16, 230 - i * 18 - ((e2 * 20) % 12), 14 + i * 5, '#9aa3d6', 900));
  ctx.globalAlpha = 1;
}

// ---------- 入力 ----------
function inButton(x, y) { return x >= BX && x <= BX + BW && y >= BY - 8 && y <= BY + BH + 10; }
// 見やぶる は 地面より下なら どこでも(片手の 親指で 押しやすく)。キャンバスの 下の 余白も ここに 入る
function inSpot(x, y) { return y >= 440; }
function press(x, y, key) {
  ensureAudio();
  if (mode === 'zukan') {
    if (zukanSel) { zukanSel = null; return; }
    if (key || inButton(x, y)) { mode = zukanFrom; return; }
    ANOM.forEach((an, i) => { const [tx, ty, w, h] = tileRect(i); if (x >= tx && x <= tx + w && y >= ty && y <= ty + h && seen(an.k)) { zukanSel = an.k; zukanAge = 0; } });
    return;
  }
  if (mode === 'title') {
    titleLayout();
    if (!key && (langTap(x, y) || switchTap(x, y))) return;
    if (!key && ANOM.some(a => seen(a.k)) && inPill(x, y, BOOK_PILL.x, BOOK_PILL.y, BOOK_PILL.w)) { zukanFrom = 'title'; zukanSel = null; mode = 'zukan'; return; }
    wfx = null; mode = 'intro'; introSeen = 0; introStep = 0; introFrozen = false; sheep = null; grace = null; hutFx = null; bubble = null; poofs = []; nextIn = 0.4; spawned = 0;
  } else if (mode === 'intro') {
    if (msg && msg.hold) { if (msg.age > 0.5) { msg = null; nextIn = 0.9; } return; }
    if (wfx) return;
    if (introStep === 1 && (key || inSpot(x, y))) introCatch();
    else if (introStep === 2 && (key || inSpot(x, y))) introBack();
    else if (introStep === 4) resetPlay();   // どこを タップしても 本番へ
  } else if (mode === 'play') {
    if (!key && startT <= 0 && soundTap(SND_PLAY, x, y)) return;
    if (!wfx && !key && startT <= 0 && winPending <= 0 && inPill(x, y, ZX, ZY, ZW)) { zukanFrom = 'play'; zukanSel = null; mode = 'zukan'; return; }
    if (msg && msg.hold) { if (msg.age > 0.5) { msg = null; nextIn = 0.9; } return; }
    if (wfx) return;
    if (key || inSpot(x, y)) openEyes();
  } else if (mode === 'win') {
    if (winT < 1.2) return;
    if (winSel) { winSel = null; return; }
    if (!key) { const hit = winIcons.find(r => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]); if (hit) { winSel = hit[4]; zukanAge = 0; return; } }
    if (!key && inPill(x, y, W / 2, 478, 170)) { zukanFrom = 'win'; zukanSel = null; mode = 'zukan'; return; }
    if (key || inButton(x, y)) resetPlay();
  }
}
cv.addEventListener('pointerdown', e => {
  e.preventDefault();
  const r = cv.getBoundingClientRect();
  press((e.clientX - r.left) / S, (e.clientY - r.top) / S, false);
});
cv.addEventListener('pointerup', ensureAudio);
// 縦長の 画面で キャンバスの 下に できる 余白を タップしても 見やぶる
addEventListener('pointerdown', e => {
  if (e.target === cv) return;
  const r = cv.getBoundingClientRect();
  if (e.clientY < r.bottom) return;
  e.preventDefault();
  press(W / 2, H + 1, false);
});
addEventListener('keydown', e => {
  if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); press(0, 0, true); }
});

let last = performance.now();
// 1コマに かかった 時間(ならした値)。重い端末で うとうとの ぼかしを 切るのに 使う
let frameMs = 16, slowFrames = 0, lowFx = false;
let frozen = false;
function loop(now) {
  if (frozen) { requestAnimationFrame(loop); return; }
  frameMs = frameMs * 0.8 + Math.min(200, now - last) * 0.2;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}
setLang(lang);
requestAnimationFrame(loop);

}
