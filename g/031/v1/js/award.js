// がんばった所の記録と、クリアの時に ほめる言葉。画面なしでも動く（node で ふつうの数を計れる）
(function () {
  // par = ふつうに遊んだ時の数（dev/award_par.js で計った）。これを どれだけ超えたかで、ほめる順を決める
  const PAR = { haul: 370, close: 5, knight: 24, crowd: 8, wind: 13, hit: 100, chain: 7, spare: 3 };
  const make = () => ({ tries: [], haul: 0, close: 0, knight: 0, crowd: 1, wind: 0, hit: 0, chain: 0, spare: 0, go: 0, g0: 0, got: 0 });
  function ev(w, k, e, st) {
    if (k === 'take') w.haul = Math.max(w.haul, st.got - w.g0);
    else if (k === 'boost') { w.go++; w.crowd = Math.max(w.crowd, st.balls.length); }
    else if (k === 'item') w.crowd = Math.max(w.crowd, st.balls.length);
    else if (k === 'spring') w.wind++;
    else if (k === 'bomb') w.chain = Math.max(w.chain, e.n);
    else if (k === 'smash') w.knight++;
    else if (k === 'ram') { w.hit = Math.max(w.hit, e.n); w.g0 = st.got; }
    else if (k === 'break') { w.spare += st.fires; w.got += st.got; }
    else if (k === 'over') w.got += st.got;
  }
  // 発射の直前に呼ぶ。left=止まるまでの残り秒
  function shot(w, st, left) { w.g0 = st.got; if (!st.stage) w.tries[st.k] = (w.tries[st.k] || 0) + 1; else if (left < .5) w.close++; }
  // ほめる3つ。やったことが主役なので、かならず数や場所の名前を入れる
  function list(w, place, tool, best) {
    const n = w.tries.reduce((a, b) => a + (b || 0), 0), hard = w.tries.reduce((m, v, i) => (v || 0) > (w.tries[m] || 0) ? i : m, 0), t = w.tries[hard] || 0, out = [], P = PAR;
    if (n && w.tries.filter(v => v === 1).length === w.tries.length) out.push({ k: 'pure', s: 'いちども 止まらずに 全部 クリア！', d: 'かんぺきな 大そうじ', q: 9 });
    else if (t >= 3) out.push({ k: 'again', s: '「' + place(hard) + '」を ' + t + '回めで クリア！', d: 'あきらめなかったから できた', q: 8 });
    else out.push({ k: 'pure', s: w.tries.filter(v => v === 1).length + 'つの 場所を 1回で クリア！', d: 'ねらいが すごく 正確', q: 1.1 });
    const add = (k, v, s, d, min = 1) => { if (v >= min) out.push({ k, v, s, d, q: v / P[k] + (best && v > (best[k] || 0) ? .25 : 0), best: !!(best && best[k] && v > best[k]) }); };
    add('haul', w.haul, '1回で ' + w.haul + 'こ すいこんだ！', '目の さめる いっき取り', 20); add('close', w.close, '止まる 寸前に ' + w.close + '回 ' + tool, 'ぎりぎりまで ねばった 度胸', 2);
    add('knight', w.knight, 'ほこりナイトを ' + w.knight + '体 かたづけた！', 'かたくても にげなかった', 2); add('crowd', w.crowd, 'いちどに ' + w.crowd + '個で 大そうじ！', 'みんなで やれば はやい', 3);
    add('wind', w.wind, 'かざぐるまに ' + w.wind + '回 のった！', '風を 読むのが うまい', 2); add('hit', w.hit, '大王の よろいを ' + w.hit + 'こ はがした！', 'ためて ためて どっかーん', 20);
    add('chain', w.chain, w.chain + 'れんさの 大ばくはつ！', 'ならびを よく 見ていた', 3); add('spare', w.spare, 'ほうきを ' + w.spare + '本 のこして クリア！', 'むだの ない そうじ上手', 2);
    return out.sort((a, b) => b.q - a.q).slice(0, 3);
  }
  const root = typeof window === 'undefined' ? globalThis : window; root.AWARD = { make, ev, shot, list, PAR };
})();
