// 言葉と題名。画面の文は日本語で書き、英語の時だけ FELT.text に渡る直前に置きかえる（幅は日本語の時の枠に合わせて縮める）
(function () {
  const LANG = {
    en: false,
    title: { ja: ['ひっぱり！', 'ゴミばこーん'], en: ['Pull!', 'Trash Cannon'] },                 // 題名は ここだけ直す（タイトル画面のロゴ）
    sub: { ja: 'ゴミ箱を 飛ばして まるごと 大そうじ', en: 'Launch the bin. Suck up the mess.' },
  };
  const PLACE = { 'つくえ': 'Desk', 'へや': 'Room', 'まち': 'Town', 'しま': 'Island', 'うちゅう': 'Space', 'ごみ大王': 'Trash King' };
  const EN = {
    'われる！': 'Breaks!', '引っぱって はなすと 反対へ 飛ぶ': 'Pull back and let go to launch', '引いた 方へ はなすと 飛ぶ': 'Drag that way and let go', '引っぱって はなすと 反対へ 飛ぶ！': 'Pull back and let go to launch!', '引いた 方へ はなすと 飛ぶ！': 'Drag that way and let go!',
    'ほうきは つかいきった': 'No brooms left', 'ごっそり！': 'Nice haul!', 'どっさり！！': 'Huge haul!!', 'ハチャメチャ！！！': 'Bonkers!!!', 'とまらない！！！！': 'Unstoppable!!!!', 'さいごの パシッ！': 'Last whack!',
    'かざぐるまで 加速！': 'Pinwheel boost!', 'よろいが 1まい とれた！ ほうき +1': 'A layer came off! Broom +1', 'よろいが ぜんぶ とれた！ ほうき +1': 'Armor all gone! Broom +1', 'ごみを ためてから ぶつかろう！': 'Collect trash first!', 'みんな ×3！！': 'All ×3!!', 'ぶんれつ ×3！': 'Split ×3!', 'ほうき +1！': 'Broom +1!', 'すいこみ！': 'Suction!', 'きょだい化！！': 'Giant!!',
    'シュポッ！': 'SHLUP!', 'シュゴゴ！！': 'SHWOOO!!', 'ズゴゴゴーッ！！！': 'VROOOOM!!!', 'ごみ大王を すいこんだ！！': 'Trash King sucked up!!', 'ピッカピカ！': 'Squeaky clean!',
    'はじめから あそぶ': 'Play again', 'おまけ: おわらない宇宙へ': 'Bonus: Endless Space', 'クリア！！': 'CLEAR!!', '銀河が かがやきを とりもどした！': 'The galaxy shines again!', 'ぜんぶ ポイ！！': 'All binned!!', 'ありがとう！': 'Thank you!', 'さいこう！': 'You rock!', '宇宙一の おそうじ王！': 'Cleanest in the Cosmos!', '新きろく！': 'New best!', 'タップで すすむ': 'Tap to continue', 'ごみ大王 あらわる！': 'Trash King appears!',
    '3つに ふえる': 'Split into 3', 'もう1回 飛べる': '1 more launch', '大きく なる': 'Get bigger', 'まとめて 吸う': 'Big suction', '加速！': 'Speed up!', '中に ×3！': '×3 inside!', 'ぶつけろ！': 'Ram it!', 'こわせる！': 'Breakable!', 'とれる！': 'Got it!', 'ねらいめ！': 'Aim here!',
    'あたらしい！ かざぐるま': 'New! Pinwheel', '通ると 加速して まわりも 吸う': 'Speeds you up and sucks nearby', 'あたらしい！ 花火玉': 'New! Firework', 'れんさして ナイトも ボロボロに': 'Chains and wrecks Dust Knights', 'あたらしい！ きょだい化': 'New! Giant', 'からだも 吸う はばも 大きく': 'Bigger body, wider suction', 'さいごの 相手！ ごみ大王': 'Final foe: the Trash King!', 'ごみをためて 体当たり！': 'Collect trash, then ram him!', 'あたらしい！ 無重力': 'New! Zero gravity', '少しだけ 遠くまで すべる': 'You slide a little farther',
    'からっぽ': 'Empty', 'これで すいこめる！': 'This will do it!', 'これで 満タン！': 'This fills it!', 'いけるよ！': 'You can!', '飛ぶ 向き': 'Launch', '指と 反対': 'Slingshot', '指と 同じ': 'Same way', '満タン！': 'FULL!', '満タン！！': 'FULL!!', 'これで 最後！！': 'FINAL SHOT!!', '引っぱって 大発射！': 'Pull for a mega launch!', 'とまりそう…': 'Slowing...', 'ねむ…': 'Sleepy...', 'ここで とまる': 'Stops here',
    '画面の どこを さわっても OK': 'Touch anywhere on the screen', '止まりそう！ 引っぱって もう一度 パシッ！': 'Slowing down! Pull again to whack!', 'ごみを ためて 大王の よろいを はがそう！': 'Collect trash and ram his armor off!', '引っぱって パシッ！': 'Pull to whack!', 'くり返すほど 吸う はばが 広がる！': 'Each whack widens your suction!', '引っぱって とばす': 'Pull to launch',
    '止まっちゃった… ごみ大王を': 'It stopped... Trash King', '止まっちゃった… 満タンまで': 'It stopped... Filled', '×3を 取ると ぐっと 楽になる！': 'Grab ×3, it helps a lot!', 'タップで もう1投': 'Tap to try again', 'もう一度 タップで はじめから': 'Tap again to restart', 'おわりにする（はじめから）': 'Finish (start over)',
    'いきおい': 'SPEED', 'ギリギリ！': 'Just in time!', 'あそびかた': 'How to play', '通った所の ごみを 吸って': 'Suck up the trash you pass.', '満タンに したら クリア！': 'Fill the bin to clear!', '光る物を ねらおう！': 'Aim for the glowing things!', '×3を 取ると ゴミ箱が 3つに！': '×3 splits your bin into three!', '「ねらいめ！」が おすすめの印': '"Aim here!" marks the best one', '止まる前に もう一度 パシッ！': 'Whack again before it stops!', '下の ほうきの 数だけ': 'You can relaunch mid-slide,', 'とちゅうで 飛び直せる': 'once for each broom below', '勢いが なくなると ねむくなる': 'Slow bins get sleepy', 'うとうと したら ほうきで パシッ！': 'Dozing off? Whack it!', 'ねむったら そこで おしまい': "If it falls asleep, it's over", 'ほこりナイトは かたい！': 'Dust Knights are tough!', '2回め、3回めと くり返すほど': 'Each whack hits harder', '強く当たって そうびが はがれる': 'and knocks their gear off', 'はじめる！': "Let's go!", 'つぎへ': 'Next', '説明を とばす': 'Skip',
    'いちども 止まらずに 全部 クリア！': 'Cleared all without stopping!', 'かんぺきな 大そうじ': 'A perfect cleanup', 'あきらめなかったから できた': 'You never gave up', 'ねらいが すごく 正確': 'What an aim', '目の さめる いっき取り': 'One breathtaking sweep', 'ぎりぎりまで ねばった 度胸': 'Nerves of steel', 'かたくても にげなかった': 'Tough foes, no fear', 'みんなで やれば はやい': 'Many bins make light work', '風を 読むのが うまい': 'You read the wind', 'ためて ためて どっかーん': 'Saved it all up, then boom', 'ならびを よく 見ていた': 'You saw the pattern', 'むだの ない そうじ上手': 'Not a whack wasted',
    'ばこーん！': 'KA-BIN!', 'パシッ！': 'WHACK!', 'ひっぱって…': 'Pull back...', '通った所の ごみを 吸う！': 'Suck up what you pass!', '止まる前に もう一度！': 'Again before it stops!', '×3で いっきに おそうじ！': '×3 for a big cleanup!', '満タンで クリア！': 'Fill it up to clear!', '満タンまで': 'Fill the bin',
    'スタート': 'Start', '音 あり': 'Sound on', '音 なし': 'Sound off', 'おわらない宇宙': 'Endless Space',
  };
  const P = s => PLACE[s] || s.replace(/^おわらない宇宙 (\d+)$/, 'Endless Space $1');
  const RULE = [
    [/^かたさ (\d+)$/, 'Tough $1'], [/^(\d+)こ$/, '$1'], [/^(\d+)回$/, '$1'], [/^(\d+)回め$/, 'Hit $1'], [/^(\d+)れんぱつ！$/, '$1 in a row!'], [/^(\d+)れんさ！$/, '$1 chain!'], [/^(\d+)こ はがした！$/, '$1 knocked off!'], [/^(\d+)こ どっかーん！$/, '$1 KABOOM!'],
    [/^ごみ (\d+)こ$/, '$1 pieces'], [/^6つの 場所を (\d+)投で そうじ　じこベスト！$/, '6 places in $1 launches. New best!'], [/^6つの 場所を (\d+)投で そうじ　さいこう (\d+)投$/, '6 places in $1 launches (best $2)'], [/^ためた (\d+)$/, 'Load $1'], [/^あと (\d+)$/, '$1 left'], [/^あと (\d+) → (\d+)$/, '$1 → $2 left'], [/^あと (\d+)こで 満タン$/, '$1 more to fill'], [/^(\d+)こ はがせる$/, 'Takes off $1'], [/^(\d+)こ とれる$/, 'Gets $1'],
    [/^大王の よろい あと (\d+) → (\d+)$/, "King's armor $1 → $2"], [/^大王の よろい あと (\d+)$/, "King's armor $1"], [/^あと (\d+)こで すいこめた！$/, '$1 more to go!'], [/^あと (\d+)こで 満タンだった！$/, '$1 more to fill it!'], [/^ほうきが (\d+)本 のこってた！$/, 'Brooms left: $1'], [/^れんぞく (\d+)$/, 'Streak $1'], [/^れんぞく (\d+) か所$/, 'Streak: $1'], [/^さいこう れんぞく (\d+)　いちばん遠く (.+)$/, (m, a, b) => 'Best streak ' + a + ' / Farthest: ' + P(b)], [/^さいこう (\d+)投$/, 'Best: $1 launches'],
    [/^(.+)　れんぞく (\d+)$/, (m, a, b) => P(a) + '  Streak ' + b], [/^「(.+)」を (\d+)回めで クリア！$/, (m, a, b) => P(a) + ' cleared on try ' + b + '!'], [/^(\d+)つの 場所を 1回で クリア！$/, 'First-try clears: $1!'], [/^1回で (\d+)こ すいこんだ！$/, '$1 pieces in one launch!'], [/^止まる 寸前に (\d+)回 パシッ！$/, '$1 last-second whacks!'], [/^ほこりナイトを (\d+)体 かたづけた！$/, '$1 Dust Knights tidied up!'], [/^いちどに (\d+)個で 大そうじ！$/, '$1 bins at once!'], [/^かざぐるまに (\d+)回 のった！$/, 'Rode $1 pinwheels!'], [/^大王の よろいを (\d+)こ はがした！$/, "$1 off the King's armor!"], [/^(\d+)れんさの 大ばくはつ！$/, 'A $1-firework chain!'], [/^ほうきを (\d+)本 のこして クリア！$/, 'Cleared with $1 brooms left!'],
    [/^(.+)へ！$/, (m, a) => 'To ' + (/つくえ|へや|まち|しま/.test(a) ? 'the ' : '') + P(a) + '!'],
  ];
  const tr = LANG.tr = v => { const s = String(v); if (!LANG.en) return s; if (EN[s] !== undefined) return EN[s]; if (P(s) !== s) return P(s); for (const [re, to] of RULE) if (re.test(s)) return s.replace(re, to); return s; };
  const raw = FELT.text, wide = (c, s, z) => { c.font = `900 ${z}px PoiMaru,sans-serif`; return c.measureText(s).width; };
  FELT.text = (c, s, x, y, z, ...o) => { const e = tr(s); if (e !== String(s)) { const a = wide(c, String(s), z), b = wide(c, e, z); z *= Math.min(1.04, Math.max(a * 1.2, z * 4.2) / b); } raw(c, e, x, y, z, ...o); };
  try { const v = localStorage.getItem('poi_lang'); LANG.en = v ? v === 'en' : !/^ja/i.test(navigator.language || 'ja'); } catch (_) { }
  LANG.set = en => { LANG.en = en; document.documentElement.lang = en ? 'en' : 'ja'; document.title = LANG.title[en ? 'en' : 'ja'].join(en ? ' ' : ''); try { localStorage.setItem('poi_lang', en ? 'en' : 'ja'); } catch (_) { } };
  window.LANG = LANG;
})();
