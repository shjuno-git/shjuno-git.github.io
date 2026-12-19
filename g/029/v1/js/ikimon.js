// イキモンの描画（26.ikimon「ワシが決めた！」js/main.js の IKIMON をそのまま切り出し）
const IKIMON = (() => {
// =====================================================================
// 1) ベース定義：動物モックの「JSONコピー」をそのまま貼る + 色4つ + 動物ごとの決まり
// =====================================================================
function fromMockJSON(j){
  const cp = o => JSON.parse(JSON.stringify(o));
  const P = j.parts || {};
  const face = {};
  ['noseSize','nosePosX','nosePosY','mouthSize','mouthPosX','mouthPosY','mouthAngle','mouthLine','cheekPosX','cheekPosY','toothShow','toothWidth','toothLength','toothAngle','toothPosX','toothPosY','toothLineLength','toothLineWidth'].forEach(k => { if (k in P) face[k] = P[k]; });
  return {
    // 「標準」の耳は動物ごとに形が決まっている（モックの resolvedEarType と同じ）
    contour: cp(j.contour), ear: cp(j.ear), earType: j.ear.type === 'standard' ? ({ cat: 'triangle', dog: 'droop', rabbit: 'wide', squirrel: 'round', duck: 'none' }[j.animal] || 'triangle') : j.ear.type,
    itemP: { size: P.itemSize ?? 100, posX: P.itemPosX || 0, posY: P.itemPosY || 0, angle: P.itemAngle || 0 },
    body: cp(j.body), belly: j.belly ? cp(j.belly) : { size: 100, posX: 0, posY: 0 },
    feet: cp(j.feet), tail: j.tail ? cp(j.tail) : null, trunk: j.trunk ? cp(j.trunk) : null,
    hands: j.hands ? cp(j.hands) : null, collar: j.collar ? cp(j.collar) : null,
    eye: cp(P.eye), nose: P.nose, mouth: P.mouth, item: P.item || 'none',
    markings: cp(P.markings || []), whiskers: cp(P.whiskers || []), whiskerStyle: P.whiskerStyle === 'wave' ? 'wave' : 'line',
    wing: j.wing && j.wing.show ? cp(j.wing) : null,
    wool: j.wool && j.wool.show ? cp(j.wool) : null, bodyWool: j.bodyWool && j.bodyWool.show ? cp(j.bodyWool) : null,
    openMouth: P.openMouth ? cp(P.openMouth) : null, fangs: P.fangs ? cp(P.fangs) : null, face,
    beak: P.beak ? cp(P.beak) : null, markColor: P.markingColor === 'belly' ? 'belly' : 'dark',
    bill: j.bill ? cp(j.bill) : null, brows: P.brows && P.brows.show ? cp(P.brows) : null, sgColor: P.sgColor || '#ff3355',
  };
}
const RISU_JSON = {"animal":"squirrel","contour":{"width":70,"height":55,"topFlatten":0,"bottomFlatten":0,"cheekHeight":66,"roundness":100,"flip":false,"cheekPouch":50},"ear":{"type":"vOnigiri","angle":38,"len":60,"thick":65,"round":19,"posX":-13,"posY":24},"body":{"shape":"shizuku","width":61,"height":50,"topWidth":38,"bottomWidth":72,"roundness":96,"angle":0,"posX":0,"posY":2},"feet":{"posX":-3,"posY":-4,"size":93,"angle":25},"tail":{"size":83,"thick":60,"base":33,"curl":125,"angle":30,"posX":-14,"posY":-11,"curlPosX":12,"curlPosY":-11},"parts":{"eye":{"layers":[{"shape":"capsule","mode":"fill","size":100,"w":78,"h":89,"angle":0,"dx":0,"dy":2}],"spacing":100,"posY":0,"scale":100,"lashes":[{"dx":-5,"dy":-6,"angle":-73,"thick":77,"len":30},{"dx":1,"dy":-2,"angle":-32,"thick":77,"len":100}]},"nose":"triangle","mouth":"omega","item":"none","markings":[{"shape":"ellipse","dx":0,"dy":-46,"angle":0,"thick":200,"len":154},{"shape":"ellipse","dx":-26,"dy":-49,"angle":0,"thick":150,"len":126},{"shape":"ellipse","dx":26,"dy":-49,"angle":0,"thick":150,"len":126}],"noseSize":79,"nosePosX":0,"nosePosY":-6,"mouthSize":100,"mouthPosX":0,"mouthPosY":-11,"mouthAngle":0,"cheekPosX":10,"cheekPosY":-5,"toothShow":true,"toothWidth":150,"toothLength":150,"toothAngle":0,"toothPosX":0,"toothPosY":2,"toothLineLength":69,"toothLineWidth":78}};
const NEKO_JSON = {"animal":"cat","contour":{"width":94,"height":70,"topFlatten":8,"bottomFlatten":0,"cheekHeight":72,"roundness":63,"flip":false,"cheekPouch":18},"ear":{"type":"standard","angle":6,"len":67,"thick":86,"round":6,"posX":1,"posY":0},"body":{"shape":"shizuku","width":54,"height":80,"topWidth":45,"bottomWidth":114,"roundness":70,"angle":0,"posX":0,"posY":-4},"belly":{"size":97,"posX":0,"posY":18},"feet":{"posX":5,"posY":1,"size":107,"angle":22},"tail":{"size":94,"angle":-11,"posX":-10,"posY":2},"hands":{"type":"gyoza","size":47,"posX":2,"posY":1,"angle":4,"bulge":87,"claws":true,"clawSize":100,"spacing":4},"collar":{"show":true,"beltThick":150,"beltSize":100,"bellSize":89,"bellPosX":0,"bellPosY":-2,"posX":0,"posY":-6},"parts":{"eye":{"layers":[{"shape":"kamaboko","mode":"outline","size":200,"w":112,"h":126,"angle":4,"dx":0,"dy":3,"line":100},{"shape":"ellipse","mode":"fill","size":60,"w":144,"h":118,"angle":0,"dx":0,"dy":-4,"line":100}],"spacing":100,"posY":0,"scale":100,"lashes":[]},"nose":"triangle","mouth":"omega","item":"none","markings":[{"shape":"ellipse","dx":0,"dy":-77,"angle":0,"thick":101,"len":200},{"shape":"ellipse","dx":-22,"dy":-80,"angle":-10,"thick":101,"len":200},{"shape":"ellipse","dx":22,"dy":-80,"angle":10,"thick":101,"len":200}],"whiskers":[{"dx":52,"dy":-11,"angle":-8,"len":67,"thick":70},{"dx":53,"dy":-5,"angle":0,"len":67,"thick":70},{"dx":53,"dy":1,"angle":6,"len":67,"thick":70}],"openMouth":{"show":true,"w":41,"h":43,"posY":2,"tongue":true},"fangs":{"show":true,"len":141,"width":126,"spacing":131,"posY":0,"angle":0},"noseSize":100,"nosePosX":0,"nosePosY":-11,"mouthSize":136,"mouthPosX":0,"mouthPosY":-15,"mouthAngle":0,"cheekPosX":5,"cheekPosY":-8,"toothShow":false,"toothWidth":100,"toothLength":100,"toothAngle":0,"toothPosX":0,"toothPosY":0,"toothLineLength":75,"toothLineWidth":100}};
// tailKind：しっぽの描き方 / tailSwing：振り方（mirror＝基準角度〜反対側、around＝基準角度±amp）
// spikeStyle：トゲトゲの出し方（tail＝しっぽにトゲ、fangsClaws＝牙と爪）/ cautiousItem：とても慎重で付くもの
const RISU = {
  label: 'リス', word: 'カリカリ',
  colors: { fur: '#c97e3f', dark: '#9c5a24', belly: '#ffedd6', inner: '#f2c49b' },
  tailKind: 'squirrel', tailSwing: { mode: 'mirror' }, spikeStyle: 'tail', cautiousItem: 'acorn',
  params: fromMockJSON(RISU_JSON),
};
const NEKO = {
  label: 'ネコ', word: 'ニャーン',
  colors: { fur: '#f6a94c', dark: '#d9822b', belly: '#fff0d6', inner: '#f8a8b8' },
  tailKind: 'cat', tailSwing: { mode: 'around', amp: 20 }, spikeStyle: 'fangsClaws', cautiousItem: 'collar', mouthAnim: 'yawn',
  params: fromMockJSON(NEKO_JSON),
};
const USAGI_JSON = {"animal":"rabbit","contour":{"width":85,"height":66,"topFlatten":100,"bottomFlatten":0,"cheekHeight":51,"roundness":100,"flip":true,"cheekPouch":22},"ear":{"type":"standard","angle":-90,"len":132,"thick":105,"round":71,"posX":-8,"posY":-19},"body":{"shape":"maru","width":80,"height":65,"topWidth":83,"bottomWidth":96,"roundness":100,"angle":0,"posX":0,"posY":-2},"belly":{"size":100,"posX":0,"posY":10},"feet":{"posX":4,"posY":3,"size":149,"angle":44},"tail":{"size":101,"angle":0,"posX":-5,"posY":-15},"hands":{"type":"round","size":95,"posX":3,"posY":-1,"angle":-19,"bulge":59,"claws":false,"clawSize":100,"spacing":6,"pads":false},"collar":{"show":false,"beltThick":100,"beltSize":100,"bellSize":100,"bellPosX":0,"bellPosY":0,"posX":0,"posY":0},"parts":{"eye":{"layers":[{"shape":"ellipse","mode":"fill","size":100,"w":100,"h":100,"angle":0,"dx":0,"dy":0,"line":100}],"spacing":100,"posY":-1,"scale":103,"lashes":[]},"nose":"small","mouth":"omega","item":"carrot","itemSize":102,"itemPosX":-1,"itemPosY":5,"itemAngle":44,"markings":[],"whiskers":[],"openMouth":{"show":false,"w":100,"h":100,"posY":0,"tongue":true},"fangs":{"show":false,"len":100,"width":100,"spacing":100,"posY":0,"angle":0},"noseSize":100,"nosePosX":0,"nosePosY":-9,"mouthSize":100,"mouthPosX":0,"mouthPosY":-16,"mouthAngle":0,"cheekPosX":1,"cheekPosY":-5,"toothShow":true,"toothWidth":80,"toothLength":105,"toothAngle":0,"toothPosX":0,"toothPosY":0,"toothLineLength":40,"toothLineWidth":56}};
const USAGI = {
  label: 'ウサギ', word: 'ウサウサ',
  colors: { fur: '#ececf4', dark: '#b9b9cc', belly: '#ffffff', inner: '#f8a8c8', tip: '#8e8ea8' },
  noseColor: '#e56b8a', tailKind: 'pompom', spikeStyle: 'ears', cautiousItem: 'carrot', mouthAnim: 'chew',
  // 個性づけ（2026-11-22 採用）：赤い目（ハイライトは左右同じ位置）＋耳の先だけ濃い灰色
  params: (() => {
    const p = fromMockJSON(USAGI_JSON);
    p.eye.layers = [{ shape: 'ellipse', mode: 'fill', color: '#e2465c', size: 100, w: 100, h: 100, dx: 0, dy: 0 }, { shape: 'circle', mode: 'fillWhite', size: 38, w: 100, h: 100, dx: -2.5, dy: -4, noMirror: true }];
    p.earTip = { len: 0.18 };
    return p;
  })(),
};
const DORA_JSON = {"animal":"dragon","contour":{"width":94,"height":55,"topFlatten":0,"bottomFlatten":0,"cheekHeight":73,"roundness":100,"flip":true,"cheekPouch":8},"ear":{"type":"horn","angle":12,"len":107,"thick":77,"round":76,"posX":-11,"posY":9,"bend":-100,"stripes":true},"body":{"shape":"maru","width":80,"height":72,"topWidth":90,"bottomWidth":104,"roundness":92,"angle":0,"posX":0,"posY":0},"belly":{"size":126,"posX":0,"posY":9},"feet":{"posX":9,"posY":-2,"size":150,"angle":45},"tail":{"size":150,"angle":11,"posX":-5,"posY":-18,"thick":100,"bend":100,"flip":true},"hands":{"type":"gyoza","size":43,"posX":0,"posY":1,"angle":33,"bulge":100,"claws":true,"clawSize":200,"spacing":6,"pads":false},"collar":{"show":false,"beltThick":100,"beltSize":100,"bellSize":100,"bellPosX":0,"bellPosY":0,"posX":0,"posY":0},"wing":{"show":true,"size":190,"angle":15,"posX":0,"posY":-20,"bulge":100},"parts":{"eye":{"layers":[{"shape":"cateye","mode":"outline","size":145,"w":136,"h":200,"angle":18,"dx":0,"dy":1,"line":98},{"shape":"circle","mode":"fill","size":90,"w":88,"h":132,"angle":-32,"dx":6,"dy":6,"line":100}],"spacing":98,"posY":-2,"scale":90,"lashes":[]},"nose":"slit","mouth":"v","item":"orb","itemSize":114,"itemPosX":-20,"itemPosY":7,"itemAngle":-8,"markings":[{"shape":"triangle","dx":-13,"dy":-19,"angle":-40,"thick":300,"len":210},{"shape":"circle","dx":0,"dy":42,"angle":0,"thick":228,"len":135},{"shape":"triangle","dx":13,"dy":-19,"angle":40,"thick":300,"len":210}],"whiskers":[{"dx":9,"dy":-1,"angle":-22,"len":130,"thick":88},{"dx":9,"dy":-2,"angle":-7,"len":120,"thick":85}],"whiskerStyle":"wave","openMouth":{"show":false,"w":100,"h":100,"posY":0,"tongue":true},"fangs":{"show":true,"len":175,"width":151,"spacing":134,"posY":0,"angle":0},"noseSize":72,"nosePosX":0,"nosePosY":-6,"mouthSize":142,"mouthPosX":0,"mouthPosY":-12,"mouthAngle":0,"mouthLine":62,"cheekPosX":-25,"cheekPosY":-4,"toothShow":false,"toothWidth":100,"toothLength":100,"toothAngle":0,"toothPosX":0,"toothPosY":0,"toothLineLength":75,"toothLineWidth":100}};
// ドラゴン：牙と爪はもとから付いている。ツノは頭の角そのもの（ツノナガで伸びる）、トゲトゲは翼の上のふちにトゲ、とても慎重で水晶（持ち物）
const DORA = {
  label: 'ドラゴン', word: 'ガオガオ',
  colors: { fur: '#93dcb4', dark: '#3f9e6d', belly: '#fff3d6', inner: '#cdeeda', horn: '#fff3d6' },
  tailKind: 'dragon', tailSwing: { mode: 'around', amp: 20 }, spikeStyle: 'wings', hornStyle: 'grow',
  cautiousItem: 'orb', mouthAnim: 'yawn', yawnSpeed: 1.8, fireBreath: true, // 口を開けたとき ときどき火を噴く
  // ネコ（0.7）より素早く開け閉め
  hornNames: ['マルツノ', 'ミニツノ', 'ツノナガ', 'トゲトゲ'], // 耳ではなく角なので 呼び名を変える
  // 口：ネコと同じ「ときどき口を開ける」（開いた口の形もネコと同じ）
  params: (() => { const p = fromMockJSON(DORA_JSON); p.openMouth = { show: true, w: 41, h: 32, posY: 3, tongue: true }; return p; })(), // 開いた口はネコより浅く・少し下（V字の下だけに見える）
};
const ZOU_JSON = {"animal":"elephant","contour":{"width":118,"height":87,"topFlatten":55,"bottomFlatten":75,"cheekHeight":58,"roundness":70,"flip":false,"cheekPouch":0},"ear":{"type":"angel","angle":65,"len":230,"thick":178,"round":100,"posX":5,"posY":3,"bend":125,"stripes":false},"body":{"shape":"daikei","width":117,"height":82,"topWidth":106,"bottomWidth":118,"roundness":25,"angle":0,"posX":0,"posY":-10},"belly":{"size":150,"posX":0,"posY":10},"feet":{"posX":17,"posY":1,"size":200,"angle":4},"tail":{"size":115,"angle":5,"posX":0,"posY":1,"flip":true},"hands":{"type":"round","size":144,"posX":0,"posY":-2,"angle":16,"bulge":71,"claws":false,"clawSize":108,"spacing":27,"pads":true},"collar":{"show":false,"beltThick":100,"beltSize":100,"bellSize":100,"bellPosX":0,"bellPosY":0,"posX":0,"posY":0},"trunk":{"len":131,"thick":150,"curl":37,"lineWidth":78,"linePos":20,"posY":-10},"parts":{"eye":{"layers":[{"shape":"circle","mode":"fill","size":100,"w":100,"h":100,"angle":0,"dx":0,"dy":0,"line":100}],"spacing":96,"posY":0,"scale":95,"lashes":[{"dx":-8,"dy":-5,"angle":-55,"thick":90,"len":30}],"lashMirror":false},"nose":"none","mouth":"arc","item":"apple","itemSize":138,"itemPosX":0,"itemPosY":20,"itemAngle":16,"markings":[],"whiskers":[],"whiskerStyle":"line","openMouth":{"show":false,"w":107,"h":100,"posY":0,"tongue":true},"fangs":{"show":true,"len":182,"width":119,"spacing":68,"posY":-12,"angle":-30},"noseSize":100,"nosePosX":0,"nosePosY":0,"mouthSize":100,"mouthPosX":0,"mouthPosY":0,"mouthAngle":0,"mouthLine":100,"cheekPosX":0,"cheekPosY":0,"toothShow":false,"toothWidth":100,"toothLength":100,"toothAngle":0,"toothPosX":0,"toothPosY":0,"toothLineLength":75,"toothLineWidth":100}};
// ゾウ：鼻があるので鼻・口は描かない。牙（マンモスの牙）は ツノアリ・トゲトゲだけ、トゲトゲは頭のてっぺんにもトゲ。とても慎重で頭の上にリンゴ
const ZOU = {
  label: 'ゾウ', word: 'パオーン',
  colors: { fur: '#aebfd6', dark: '#7e93b3', belly: '#e9eff8', inner: '#f6c3d0', tip: '#6f84a6' },
  tailKind: 'elephant', spikeStyle: 'head', hornStyle: 'tusks', cautiousItem: 'apple', mouthAnim: 'none',
  footJump: 'stretch', noLashOnCut: true, // 足は丸いまま伸ばす / 即決の削り目では まつげを出さない
  hornNames: ['マルミミ', 'ツノナシ', 'キバアリ', 'トゲトゲ'], // ツノの代わりに牙が出るので
  appleStack: true, // リンゴはいつも頭の上（慎重ほど増える）
  timeScale: 0.6, // 動きは全部ゆっくり（重さのある感じ）
  params: (() => { const p = fromMockJSON(ZOU_JSON); p.itemP.size = 185; p.itemP.posY = 15; p.earSpots = true; p.trunkTip = true; p.spray = 'tip'; p.markings = [{ shape: 'circle', dx: 0, dy: -80, angle: 0, thick: 580, len: 120 }, { shape: 'circle', dx: 0, dy: -56, angle: 0, thick: 560, len: 105 }, { shape: 'circle', dx: 0, dy: -35, angle: 0, thick: 440, len: 85 }]; return p; })(), // リンゴは大きめ。個性づけ：耳の斑点＋鼻先の色＋鼻先だけ曲げて水しぶき＋おでこの しましま（横縞3本、下ほど短い）
};
const clone = o => JSON.parse(JSON.stringify(o));

// =====================================================================
// 2) 描画エンジン（動物モックの buildSVG を Canvas2D に移植）
//    座標はモックと同じ 320x320 の原画座標で描き、最後に拡大縮小する
// =====================================================================
const INK = '#2b2320';
const D2R = Math.PI / 180;
const C = (v, a, b) => v < a ? a : v > b ? b : v;
const L = (a, b, k) => a + (b - a) * k;

const HIYO_JSON = {"animal":"duck","contour":{"width":70,"height":55,"topFlatten":0,"bottomFlatten":31,"cheekHeight":48,"roundness":100,"flip":false,"cheekPouch":38},"ear":{"type":"standard","angle":0,"len":80,"thick":100,"round":80,"posX":0,"posY":0,"bend":100},"body":{"shape":"maru","width":82,"height":72,"topWidth":39,"bottomWidth":86,"roundness":95,"angle":0,"posX":0,"posY":-14},"belly":{"size":70,"posX":0,"posY":-16,"style":"plain"},"feet":{"posX":1,"posY":-4,"size":105,"angle":20},"tail":{"size":53,"angle":76,"posX":-11,"posY":12,"flip":false},"hands":{"type":"wing","size":64,"posX":2,"posY":18,"angle":-2,"bulge":30,"claws":false,"clawSize":123,"spacing":8,"pads":true},"collar":{"show":false,"beltThick":100,"beltSize":100,"bellSize":100,"bellPosX":0,"bellPosY":0,"posX":0,"posY":0},"bill":{"shape":"normal","w":115,"h":111,"point":100,"dome":112,"upPosX":0,"upPosY":4,"lowPosX":0,"lowPosY":-3},"parts":{"eye":{"layers":[{"shape":"spiral","mode":"fill","size":83,"w":100,"h":100,"angle":82,"dx":0,"dy":15,"line":100},{"shape":"circle","mode":"fillWhite","size":41,"w":79,"h":30,"angle":0,"dx":4,"dy":12,"line":100}],"spacing":100,"posY":0,"scale":100,"lashes":[],"lashMirror":true,"mirror":false,"base":"left"},"nose":"none","mouth":"arc","item":"sunglasses","itemSize":142,"itemPosX":0,"itemPosY":23,"itemAngle":0,"markings":[],"whiskers":[],"whiskerStyle":"line","openMouth":{"show":false,"w":115,"h":100,"posY":0,"tongue":true},"fangs":{"show":false,"len":100,"width":100,"spacing":100,"posY":0,"angle":0},"brows":{"show":true,"items":[{"dx":2,"dy":8,"angle":34,"w":46,"h":78,"thick":98}],"spacing":-3,"posY":7,"mirror":true},"sgColor":"#2e7ff2","noseSize":100,"nosePosX":0,"nosePosY":0,"mouthSize":100,"mouthPosX":0,"mouthPosY":0,"mouthAngle":0,"mouthLine":100,"cheekPosX":4,"cheekPosY":-3,"toothShow":false,"toothWidth":100,"toothLength":100,"toothAngle":0,"toothPosX":0,"toothPosY":0,"toothLineLength":75,"toothLineWidth":100}};
// ヒヨコ：耳なし、クチバシ（上下2枚）、ぐるぐる目（左右同じ向き）、マロ眉、頭にサングラス、あほ毛3本。
// サングラスはふだん手に持ち、ときどき目にかける（とても慎重は ずっとかけたまま）。マロ眉を見せるため頭には乗せない。トゲトゲ＝頭のまんなかにトゲ（モヒカン）。ときどきクチバシをパクッと開ける
const HIYO = {
  label: 'ヒヨコ', word: 'ピピッコ',
  colors: { fur: '#fff1a6', dark: '#e8bd45', belly: '#ffffff', inner: '#fff6cf', bill: '#f59a23', billLow: '#f28c13', foot: '#f2a03c' },
  shinyDl: -18, // ベースが薄い黄色なので、キンイロは濃い金色にして見分けやすく
  fixedColors: ['bill', 'billLow', 'foot'], // クチバシと足はオレンジのまま（モノクロだけ灰色に）
  faceKind: 'duck', tailKind: 'duck', spikeStyle: 'mohawk', cautiousItem: 'none', sgMode: 'hand', mouthAnim: 'quack',
  hornNames: ['マルマル', 'ツノナシ', 'ツノアリ', 'トゲトゲ'], // 耳がないので
  params: fromMockJSON(HIYO_JSON),
};
const FUKU_JSON = {"animal":"owl","contour":{"width":83,"height":55,"topFlatten":50,"bottomFlatten":48,"cheekHeight":59,"roundness":100,"flip":false,"cheekPouch":0},"ear":{"type":"triangle","angle":29,"len":60,"thick":60,"round":0,"posX":-23,"posY":4,"bend":29},"body":{"shape":"maru","width":84,"height":80,"topWidth":94,"bottomWidth":104,"roundness":92,"angle":0,"posX":0,"posY":-9},"belly":{"size":150,"w":131,"posX":0,"posY":-3,"triTop":3,"triMid":4,"triBot":3,"style":"plain"},"feet":{"posX":-4,"posY":-14,"size":188,"angle":45},"hands":{"type":"owlWing","size":174,"posX":0,"posY":-17,"angle":15,"bulge":100,"claws":false,"clawSize":100,"spacing":-60,"pads":true},"collar":{"show":false,"beltThick":100,"beltSize":100,"bellSize":100,"bellPosX":0,"bellPosY":0,"posX":0,"posY":0},"parts":{"eye":{"layers":[{"shape":"circle","mode":"outline","size":81,"w":150,"h":140,"angle":1,"dx":0,"dy":2,"line":125},{"shape":"circle","mode":"fill","size":67,"w":151,"h":135,"angle":0,"dx":2,"dy":0,"line":100}],"spacing":103,"posY":-1,"scale":148,"lashes":[],"lashMirror":true,"base":"left","mirror":true},"nose":"pick","mouth":"arc","item":"lanternHang","itemSize":100,"itemPosX":0,"itemPosY":11,"itemAngle":0,"markings":[{"shape":"circle","dx":-27,"dy":-3,"angle":0,"thick":330,"len":289},{"shape":"circle","dx":27,"dy":-3,"angle":0,"thick":330,"len":300},{"shape":"circle","dx":0,"dy":23,"angle":90,"thick":91,"len":377},{"shape":"ellipse","dx":0,"dy":-40,"angle":0,"thick":84,"len":80}],"whiskers":[],"whiskerStyle":"line","openMouth":{"show":false,"w":100,"h":100,"posY":0,"tongue":true},"fangs":{"show":false,"len":100,"width":100,"spacing":100,"posY":0,"angle":0},"brows":{"show":true,"items":[{"dx":9,"dy":-6,"angle":-1,"w":67,"h":44,"thick":100}],"spacing":0,"posY":0,"mirror":true},"sgColor":"#ff3355","noseSize":97,"nosePosX":0,"nosePosY":6,"mouthSize":100,"mouthPosX":0,"mouthPosY":2,"mouthAngle":0,"mouthLine":100,"cheekPosX":0,"cheekPosY":0,"toothShow":false,"toothWidth":100,"toothLength":100,"toothAngle":0,"toothPosX":0,"toothPosY":0,"toothLineLength":75,"toothLineWidth":100,"markingColor":"belly","beak":{"w":108,"len":57,"low":100,"posY":0}}};
// フクロウ：クチバシ（ピック形）からヒモでランタンを下げる（いつも）。とても慎重でランタンが明るく光る。
// 翼は胴の後ろで ときどきバサバサ、顔（頭まるごと）を ときどき左右にかしげる。トゲトゲ＝翼の上のふちにトゲ
const FUKU = {
  label: 'フクロウ', word: 'ホッホー',
  colors: { fur: '#a97c50', dark: '#5d4028', belly: '#f7ead2', inner: '#d9b98c', beak: '#f6a83b', foot: '#f2a03c' },
  fixedColors: ['beak', 'foot'], // クチバシと足はオレンジのまま（モノクロだけ灰色に）
  faceKind: 'owl', noMouth: true, headTilt: true, spikeStyle: 'owlWings', cautiousItem: 'none', alwaysItem: 'lanternHang', mouthAnim: 'none',
  params: fromMockJSON(FUKU_JSON),
};
const HITSUJI_JSON = {"animal":"sheep","contour":{"width":97,"height":86,"topFlatten":0,"bottomFlatten":100,"cheekHeight":30,"roundness":100,"flip":false,"cheekPouch":41},"ear":{"type":"spiral","angle":-98,"len":80,"thick":200,"round":75,"posX":22,"posY":40,"bend":101},"body":{"shape":"maru","width":78,"height":68,"topWidth":95,"bottomWidth":102,"roundness":96,"angle":0,"posX":0,"posY":-10},"belly":{"size":132,"w":50,"posX":0,"posY":-5,"triTop":0,"triMid":0,"triBot":0,"style":"plain"},"feet":{"posX":12,"posY":7,"size":167,"angle":31},"hands":{"type":"gyoza","size":45,"posX":0,"posY":21,"angle":45,"bulge":79,"claws":false,"clawSize":100,"spacing":25,"pads":true},"collar":{"show":false,"beltThick":100,"beltSize":100,"bellSize":100,"bellPosX":0,"bellPosY":0,"posX":0,"posY":0},"wool":{"show":true,"size":133,"thick":337,"bump":48,"posX":0,"posY":0,"frontShow":true,"frontSize":111,"frontThick":397,"frontBump":55,"frontPosX":0,"frontPosY":10},"bodyWool":{"show":true,"size":139,"bump":40,"posX":0,"posY":0},"parts":{"eye":{"layers":[{"shape":"capsule","mode":"outline","size":100,"w":120,"h":100,"angle":0,"dx":0,"dy":20,"line":131}],"spacing":100,"posY":2,"scale":100,"lashes":[{"dx":-8,"dy":19,"angle":-52,"thick":85,"len":85}],"lashMirror":true,"base":"left","mirror":true},"nose":"small","mouth":"omega","item":"yarn","itemSize":116,"itemPosX":40,"itemPosY":27,"itemAngle":-20,"markings":[],"whiskers":[],"whiskerStyle":"line","openMouth":{"show":false,"w":100,"h":100,"posY":0,"tongue":true},"fangs":{"show":false,"len":100,"width":100,"spacing":100,"posY":0,"angle":0},"brows":{"show":false,"items":[{"dx":0,"dy":0,"angle":0,"w":100,"h":100,"thick":100}],"spacing":0,"posY":0,"mirror":true},"sgColor":"#ff3355","noseSize":100,"nosePosX":0,"nosePosY":1,"mouthSize":123,"mouthPosX":0,"mouthPosY":-10,"mouthAngle":0,"mouthLine":50,"cheekPosX":2,"cheekPosY":0,"toothShow":false,"toothWidth":100,"toothLength":100,"toothAngle":0,"toothPosX":0,"toothPosY":0,"toothLineLength":75,"toothLineWidth":100}};
// ヒツジ：頭のまわりと体はモコモコの毛（白い円の集まり）、耳の代わりに うずまきのツノ。持ち物＝毛糸玉（いつも）。
// 毛糸玉は 右手と左手のあいだで 床にバウンドさせるドリブル。口はモグモグ。トゲトゲ＝頭の毛のまわりにトゲ
const HITSUJI = {
  label: 'ヒツジ', word: 'モコモコ',
  colors: { fur: '#f3e3c2', dark: '#b98d5f', belly: '#fdf6e3', inner: '#f6b8c1', horn: '#d9b48f', wool: '#ffffff' },
  shinyDl: -22, // 白い毛だと金色が薄く見分けにくいので、キンイロは濃い金色に
  sheepLayer: true, hornStyle: 'grow', spikeStyle: 'wool', cautiousItem: 'none', alwaysItem: 'yarn', mouthAnim: 'chew',
  hornNames: ['チビツノ', 'マキツノ', 'オオツノ', 'トゲトゲ'], // 耳ではなく うずまきのツノなので
  params: fromMockJSON(HITSUJI_JSON),
};
function headGeom(c, cx, cy){
  const D = 168, W = D * c.width / 100, H = D * c.height / 100;
  let tf = c.topFlatten, bf = c.bottomFlatten, ch = c.cheekHeight;
  if (c.flip){ const t = tf; tf = bf; bf = t; ch = 100 - ch; }
  const topH = H * ch / 100, botH = H - topH, a = W / 2;
  const nx = 2 + (100 - c.roundness) / 100 * 2.2, nt = 2 + tf / 100 * 3, nb = 2 + bf / 100 * 3;
  const pouch = (c.cheekPouch || 0) / 100, pts = [], N = 144;
  for (let i = 0; i < N; i++){
    const th = i / N * Math.PI * 2, co = Math.cos(th), si = Math.sin(th);
    let x = cx + a * Math.sign(co) * Math.pow(Math.abs(co), 2 / nx);
    const y = si < 0 ? cy - topH * Math.pow(Math.abs(si), 2 / nt) : cy + botH * Math.pow(Math.abs(si), 2 / nb);
    if (pouch > 0){
      const v = C((y - (cy - topH)) / H, 0, 1), dv = v - 0.76, gauss = Math.exp(-(dv * dv) / (2 * 0.135 * 0.135));
      const bulge = pouch * a * 0.30 * gauss * Math.pow(Math.abs(co), 1.15);
      if (co !== 0) x += Math.sign(co) * bulge;
    }
    pts.push([x, y]);
  }
  return { pts, W, H, top: cy - topH, bottom: cy + botH, cx, cy, topH, botH };
}
function bodyGeom(b, cx, cy){
  const BW = 118 * b.width / 100, BH = 92 * b.height / 100, a = BW / 2, n = 2 + (100 - b.roundness) / 100 * 2.4, pts = [];
  for (let i = 0; i < 56; i++){
    const th = i / 56 * Math.PI * 2, co = Math.cos(th), si = Math.sin(th);
    let tt = C((si + 0.45) / 0.9, 0, 1); tt = tt * tt * (3 - 2 * tt);
    const f = (b.topWidth * (1 - tt) + b.bottomWidth * tt) / 100;
    pts.push([cx + a * f * Math.sign(co) * Math.pow(Math.abs(co), 2 / n), si < 0 ? cy - BH / 2 * Math.pow(Math.abs(si), 2 / n) : cy + BH / 2 * Math.pow(Math.abs(si), 2 / n)]);
  }
  return { pts, W: BW, H: BH };
}
function poly(g, pts, keep){ if (!keep) g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); }
function smoothClosed(g, pts){
  const n = pts.length; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++){
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  g.closePath();
}
function spiral(g, cx, cy, maxR, turns){
  g.beginPath();
  for (let i = 0; i <= 90; i++){ const t = i / 90 * Math.PI * 2 * turns, r = maxR * i / 90; g.lineTo(cx + r * Math.cos(t - Math.PI / 2), cy + r * Math.sin(t - Math.PI / 2)); }
}
function fillStroke(g, fill, lw){ g.fillStyle = fill; g.fill(); if (lw){ g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); } }
function ell(g, x, y, rx, ry, rot){ g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); }

// ---- 耳（縦長おにぎり / 標準の三角系）----
function earPath(g, type, e, inner){
  const Ln = 54 * e.len / 100, T = 34 * e.thick / 100, r = e.round / 100;
  if (type === 'vOnigiri'){
    let ow = T * 1.08, oh = Ln * 1.48;
    if (inner){ const io = { w: ow * 0.54, h: oh * 0.66 }; const h = io.w / 2, tip = 4 - io.h, tr = 2 + r * 5, sh = -io.h * 0.52 + 2;
      g.beginPath(); g.moveTo(-h, 3); g.quadraticCurveTo(-h * 1.1, sh, -tr, tip); g.quadraticCurveTo(0, tip - tr * 0.55, tr, tip); g.quadraticCurveTo(h * 1.1, sh, h, 3); g.quadraticCurveTo(0, 6.5, -h, 3); g.closePath(); return; }
    const h = ow / 2, tip = -oh, tr = 3.5 + r * 9, sh = -oh * 0.52;
    g.beginPath(); g.moveTo(-h, 6); g.quadraticCurveTo(-h * 1.12, sh, -tr, tip); g.quadraticCurveTo(0, tip - tr * 0.55, tr, tip); g.quadraticCurveTo(h * 1.12, sh, h, 6); g.quadraticCurveTo(0, 11, -h, 6); g.closePath(); return;
  }
  if (type === 'angel'){ // 天使の羽の耳（ゾウ）：根元から上外へふくらみ、下のふちは3つのなみなみ
    const aw = Ln * 0.98, ah = T * 1.02;
    g.beginPath();
    if (inner){ const iw = aw * 0.58, ih = ah * 0.56, ix = aw * 0.17, iy = -ah * 0.10;
      g.moveTo(ix, iy + ih * 0.38); g.bezierCurveTo(ix, iy - ih * 0.30, ix + iw * 0.28, iy - ih * 0.60, ix + iw * 0.60, iy - ih * 0.54);
      g.bezierCurveTo(ix + iw * 0.92, iy - ih * 0.48, ix + iw * 1.03, iy - ih * 0.12, ix + iw * 0.92, iy + ih * 0.16); g.quadraticCurveTo(ix + iw * 0.42, iy + ih * 0.44, ix, iy + ih * 0.38); g.closePath(); return; }
    const sc = (0.10 + 0.13 * r) * ah;
    g.moveTo(0, 3); g.bezierCurveTo(-2, -ah * 0.52, aw * 0.22, -ah * 0.98, aw * 0.55, -ah * 0.94); g.bezierCurveTo(aw * 0.86, -ah * 0.90, aw * 1.03, -ah * 0.62, aw * 0.99, -ah * 0.30);
    g.quadraticCurveTo(aw * 0.835, -ah * 0.17 + sc, aw * 0.68, -ah * 0.04); g.quadraticCurveTo(aw * 0.53, ah * 0.01 + sc, aw * 0.38, ah * 0.06);
    g.quadraticCurveTo(aw * 0.23, ah * 0.08 + sc, aw * 0.08, ah * 0.10); g.quadraticCurveTo(aw * 0.02, ah * 0.02, 0, 3); g.closePath(); return;
  }
  if (type === 'wide'){ // 横長耳（ウサギ）：長い楕円。回転して縦に立てる
    const wl = Ln * 0.85, wt = T * 0.62;
    if (inner) ell(g, wl * 0.36, -wt * 0.3, wl * 0.58, wt * 0.5); else ell(g, wl * 0.32, -wt * 0.3, wl, wt);
    return;
  }
  const tipY = -Ln, sh = -(Ln * (0.35 + 0.3 * r)), tc = 4 + r * 16;
  if (inner){ g.beginPath(); g.moveTo(-T * 0.52, 2); g.quadraticCurveTo(-T * 0.5, sh * 0.8, 0, tipY * 0.68); g.quadraticCurveTo(T * 0.5, sh * 0.8, T * 0.52, 2); g.quadraticCurveTo(0, 8, -T * 0.52, 2); g.closePath(); return; }
  g.beginPath(); g.moveTo(-T, 6); g.quadraticCurveTo(-T * 1.02, sh, -tc, tipY); g.quadraticCurveTo(0, tipY - tc * 0.55, tc, tipY); g.quadraticCurveTo(T * 1.02, sh, T, 6); g.quadraticCurveTo(0, 16, -T, 6); g.closePath();
}
// 体が浮くほど 1 に近づく（ぴょんぴょんの山）。足・耳はこれに合わせて左右同時に動く
function jumpOf(t, seed){ return Math.pow(Math.max(0, -Math.sin(t * 2.2 + seed)), 1.5); }
function drawEars(g, s, head, A, t, seed, ext){
  if (s.earType === 'spiral') return; // ヒツジのうずまきツノは 頭のあと（drawSpiralHorns）
  if (s.earType === 'none') return; // 耳なし（ヒヨコ）
  const jumpK = jumpOf(t, seed);
  const e = s.ear, vert = s.earType === 'vOnigiri' || s.earType === 'vKamaboko';
  const baseY = head.top + head.H * (vert ? 0.20 : 0.16) + e.posY, bx = head.W * (vert ? 0.32 : 0.34) + e.posX;
  const outer = g.getTransform(), wide = s.earType === 'wide';
  for (const sd of [-1, 1]){
    if (s.earType === 'horn'){ // ドラゴンの角：耳のようには動かさない
      g.save(); g.translate(head.cx + sd * bx, baseY); g.rotate(sd * (14 + e.angle) * D2R); g.scale(sd, 1);
      drawDragonHorn(g, e, A.horn || A.belly, outer); g.restore(); continue;
    }
    // 耳：体が浮くとき 外向き → 上向き へ。立てた分だけ根元を中央へ寄せて、頭からはみ出さないようにする
    // 横長耳（ウサギ）はもともと立っているので、浮いたときに少し外へ開く
    const angel = s.earType === 'angel';
    const base = wide ? 6 + e.angle : vert ? 7 + e.angle * 0.45 : angel ? 10 + e.angle : 32 + e.angle;
    // 横長耳：浮いたときに大きく外へ開き、ふだんも速めにぴくぴく（左右同時）
    // 天使の羽の耳（ゾウ）：ゆっくり ぱたぱたあおぎ、浮くときに少し持ち上がる
    const ang = wide ? sd * (base + 26 * jumpK + 6 * Math.sin(t * 6 + seed)) : angel ? sd * (base + 7 * Math.sin(t * 3 + seed) - 14 * jumpK) : sd * base * (1 - 0.9 * jumpK);
    const halfW = 34 * e.thick / 100 * (vert ? 0.54 : 1), inward = wide || angel ? 0 : jumpK * 0.9 * halfW * Math.sin(Math.abs(base) * D2R), drop = inward * 0.55; // 中央へ寄せた分だけ少し下げて、耳の根元が頭の上に見えないように
    if (ext.earSpikes){ // トゲトゲ（ウサギ）：耳の外側のふちからトゲ（根元は耳に隠れる）
      g.save(); g.translate(head.cx + sd * bx, baseY); g.rotate(ang * D2R); g.scale(sd, 1);
      const wl = 54 * e.len / 100 * 0.85, wt = 34 * e.thick / 100 * 0.62, ecx = wl * 0.32, ecy = -wt * 0.3, len = 20 + 8 * ext.earSpikes;
      const foldAt = s.earFold && s.earFold.side === sd ? s.earFold.at : 1;
      for (const u of [0.05, 0.4, 0.75]){
        if ((u + 1) / 2 > foldAt - 0.05) continue;
        const x = ecx + u * wl, y = ecy + wt * Math.sqrt(1 - u * u), dx = 0.45, dy = 0.9;
        g.beginPath(); g.moveTo(x - 8, y - 4); g.lineTo(x + dx * len, y + dy * len); g.lineTo(x + 8, y - 4); g.closePath();
        g.lineJoin = 'round'; fillStroke(g, ext.hornCol, 4);
      }
      g.restore();
    }
    if (wide && (s.earFold || s.earTip)){ drawWideEarFancy(g, s, e, A, outer, head.cx + sd * bx, baseY, ang, sd, t, seed); continue; }
    g.save(); g.translate(head.cx + sd * (bx - inward), baseY + drop); g.rotate(ang * D2R); g.scale(sd, 1);
    // 形は耳の向きで作り、塗りは体と同じ座標で（ニジイロのグラデーションが頭とつながる）
    earPath(g, s.earType, e, false); g.setTransform(outer); fillStroke(g, A.fur, 5);
    g.restore(); g.save(); g.translate(head.cx + sd * (bx - inward), baseY + drop); g.rotate(ang * D2R); g.scale(sd, 1);
    earPath(g, s.earType, e, true); g.fillStyle = A.inner; g.fill();
    g.restore();
    if (s.earSpots && s.earType === 'angel'){ // 耳の模様（ゾウ案）：外側に濃い色の斑点。耳の形で切り抜き、輪郭線は上から引き直す
      const xf = () => { g.translate(head.cx + sd * bx, baseY); g.rotate(ang * D2R); g.scale(sd, 1); };
      const aw = 54 * e.len / 100 * 0.98, ah = 34 * e.thick / 100 * 1.02;
      g.save(); xf(); earPath(g, s.earType, e, false); g.clip(); g.fillStyle = A.dark;
      for (const [x, y, r] of [[0.84, -0.52, 0.20], [0.60, -0.84, 0.15], [0.97, -0.10, 0.15], [0.48, 0.02, 0.11]]){ ell(g, aw * x, ah * y, ah * r * 1.15, ah * r); g.fill(); }
      g.restore();
      g.save(); xf(); earPath(g, s.earType, e, false); g.setTransform(outer); g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke(); g.restore();
    }
  }
}
// ---- ドラゴンの角（モックの horn をそのまま移植。round が小さいほど先がとがる、stripes で横線）----
function drawDragonHorn(g, e, fill, outer){
  // bend：プラスで外反り、マイナスで内反り（−100 で外反りの標準とほぼ鏡像。モック「ドラゴン2」版）
  const L = 54 * e.len / 100, r = e.round / 100, bendV = e.bend ?? 100, hT = 34 * Math.pow(e.thick / 100, 1.5);
  let kTip, kQ1, kQ2, kC1, kC2, kBack, bt = 0;
  if (bendV >= 0){ const hb = bendV / 100 - 1; kTip = 0.34 + 0.50 * hb; kQ1 = 0.86 + 0.35 * hb; kQ2 = 0.80 + 0.35 * hb; kC1 = 0.74 + 0.30 * hb; kC2 = 0.94 + 0.20 * hb; kBack = 0.62 + 0.18 * hb; }
  else { bt = -bendV / 100; kTip = -0.16 - 0.18 * bt; kQ1 = 0.51 - 1.37 * bt; kQ2 = 0.45 - 1.25 * bt; kC1 = 0.44 - 1.18 * bt; kC2 = 0.74 - 1.68 * bt; kBack = 0.44 - 1.06 * bt; }
  const tipX = hT * kTip, q1x = hT * kQ1, q2x = hT * kQ2, c1x = hT * kC1, c2x = hT * kC2, backX = -hT * kBack;
  const e1x = tipX, e1y = -L * 0.97, e2x = q2x, e2y = -L * 0.52;
  let apx = q1x, apy = -L * 1.03, p1x = e1x, p1y = e1y, p2x = e2x, p2y = e2y;
  if (r < 1){
    const midX = (e1x + e2x) / 2, midY = (e1y + e2y) / 2, push = 0.55 * (1 - r), uu = 0.12 + 0.88 * r;
    apx = q1x + (q1x - midX) * push; apy = -L * 1.03 + (-L * 1.03 - midY) * push;
    p1x = apx + (e1x - apx) * uu; p1y = apy + (e1y - apy) * uu; p2x = apx + (e2x - apx) * uu; p2y = apy + (e2y - apy) * uu;
  }
  // 辺の制御点：内反りでは 外反りの鏡像へ向けて 前後の辺が入れ替わる
  let bc1x = -hT * 1.08, bc1y = -L * 0.30, bc2x = backX, bc2y = -L * 0.84, fc1x = c1x, fc1y = -L * 0.18, fc2x = c2x, fc2y = -L * 0.02, eBx = p1x, eBy = p1y, eFx = p2x, eFy = p2y;
  if (bendV < 0){
    const lp = (a, b) => a + (b - a) * bt;
    bc1x = hT * lp(-1.08, -0.94); bc1y = L * lp(-0.30, -0.02); bc2x = hT * lp(-0.44, -0.74); bc2y = L * lp(-0.84, -0.18);
    fc1x = hT * lp(0.44, 0.62); fc1y = L * lp(-0.18, -0.84); fc2x = hT * lp(0.74, 1.08); fc2y = L * lp(-0.02, -0.30);
    eBx = lp(p1x, p2x); eBy = lp(p1y, p2y); eFx = lp(p2x, p1x); eFy = lp(p2y, p1y);
  }
  g.beginPath(); g.moveTo(-hT, 6); g.bezierCurveTo(bc1x, bc1y, bc2x, bc2y, eBx, eBy); g.quadraticCurveTo(apx, apy, eFx, eFy);
  g.bezierCurveTo(fc1x, fc1y, fc2x, fc2y, hT, 6); g.quadraticCurveTo(0, 13, -hT, 6); g.closePath();
  const here = g.getTransform(); g.setTransform(outer); g.lineJoin = 'round'; fillStroke(g, fill, 5); g.setTransform(here);
  if (!e.stripes) return;
  const cub = (p0, p1, p2, p3, t) => { const u = 1 - t; return [u*u*u*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t*t*t*p3[0], u*u*u*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t*t*t*p3[1]]; };
  const quad = (p0, p1, p2, t) => { const u = 1 - t; return [u*u*p0[0] + 2*u*t*p1[0] + t*t*p2[0], u*u*p0[1] + 2*u*t*p1[1] + t*t*p2[1]]; };
  const backPt = t => cub([-hT, 6], [bc1x, bc1y], [bc2x, bc2y], [eBx, eBy], t);
  const frontPt = u => u <= 0.45 ? quad([eBx, eBy], [apx, apy], [eFx, eFy], u / 0.45) : cub([eFx, eFy], [fc1x, fc1y], [fc2x, fc2y], [hT, 6], (u - 0.45) / 0.55);
  g.strokeStyle = INK; g.lineWidth = 2.3; g.lineCap = 'round'; g.globalAlpha = 0.55;
  let pairs;
  if (bendV < 0){ // 内反りは途中がへこむので、同じ高さの点どうしを結ぶ（線が角の外に出ない）
    const bS = [], fS = []; let topY = 1e9;
    for (let i = 0; i <= 80; i++){ const b = backPt(i / 80), f = frontPt(i / 80); bS.push(b); fS.push(f); topY = Math.min(topY, b[1], f[1]); }
    const nearY = (arr, y) => arr.reduce((best, p) => Math.abs(p[1] - y) < Math.abs(best[1] - y) ? p : best, arr[0]);
    pairs = [0.34, 0.57, 0.79].map(f => { const y = 6 + (topY - 6) * f; return [nearY(bS, y), nearY(fS, y)]; });
  } else pairs = [0.34, 0.55, 0.76].map(sv => [backPt(sv), frontPt(1 - sv)]);
  for (const [bp, fp] of pairs){
    const mx = (bp[0] + fp[0]) / 2, my = (bp[1] + fp[1]) / 2;
    const x1 = bp[0] + (mx - bp[0]) * 0.14, y1 = bp[1] + (my - bp[1]) * 0.14, x2 = fp[0] + (mx - fp[0]) * 0.14, y2 = fp[1] + (my - fp[1]) * 0.14;
    g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(mx, my - Math.abs(y2 - y1) * 0.10 - L * 0.055, x2, y2); g.stroke();
  }
  g.globalAlpha = 1;
}
// 横長耳の飾り：earFold＝片耳だけ途中で外へ折れる（ジャンプのとき少し遅れてぴょこっと持ち上がる）
//               earTip＝耳の先だけ濃い色（colors.tip、なければ dark）
function drawWideEarFancy(g, s, e, A, outer, x, y, ang, sd, t, seed){
  const wl = 54 * e.len / 100 * 0.85, wt = 34 * e.thick / 100 * 0.62, ecx = wl * 0.32, ecy = -wt * 0.3;
  const fold = s.earFold && s.earFold.side === sd ? s.earFold : null;
  const fx = fold ? ecx - wl + 2 * wl * fold.at : 0;
  const tipX = s.earTip ? ecx + wl - 2 * wl * s.earTip.len : null;
  const rot = fold ? fold.angle - 30 * jumpOf(t - 0.2, seed) : 0;
  // 折り目の支点は耳の内側のふち：外へ曲げても内側がつながったまま、外側は根元に重なる
  const hh = fold ? wt * Math.sqrt(Math.max(0, 1 - ((fx - ecx) / wl) ** 2)) : 0, py = ecy - hh;
  const xf = () => { g.translate(x, y); g.rotate(ang * D2R); g.scale(sd, 1); };
  const piece = (from, to, inner, r) => {
    g.save(); xf();
    if (r){ g.translate(fx, py); g.rotate(r * D2R); g.translate(-fx, -py); }
    g.beginPath(); g.rect(from, -300, to - from, 600); g.clip();
    const here = g.getTransform();
    ell(g, ecx, ecy, wl, wt); g.setTransform(outer); g.fillStyle = A.fur; g.fill(); g.setTransform(here);
    if (inner){ ell(g, wl * 0.36, ecy, wl * 0.58, wt * 0.5); g.fillStyle = A.inner; g.fill(); }
    if (tipX !== null){ g.save(); ell(g, ecx, ecy, wl, wt); g.clip(); g.beginPath(); g.rect(tipX, -300, 600, 600); g.fillStyle = A.tip || A.dark; g.fill(); g.restore(); }
    ell(g, ecx, ecy, wl, wt); g.setTransform(outer); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
    g.restore();
  };
  if (!fold){ piece(-600, 600, true, 0); return; }
  piece(-600, fx, true, 0);
  piece(fx, 600, false, rot); // 折れた先は耳の裏側なので内側のピンクはなし
  // 折り目の線
  g.save(); xf(); g.translate(fx, py); g.rotate(rot * D2R); g.translate(-fx, -py);
  g.beginPath(); g.moveTo(fx, ecy - hh); g.lineTo(fx, ecy + hh); g.setTransform(outer); g.strokeStyle = INK; g.lineWidth = 5; g.lineCap = 'round'; g.stroke();
  g.restore();
}
// ---- 目（レイヤー重ね + まつげ）----
// 形ごとの外形：[半分の横幅, 上端, 下端]（レイヤー自身の座標）
const EYE_BOX = { spiral: [9.5, -9.5, 9.5], ellipse: [7.2, -12, 12], capsule: [7, -12.5, 12.5], kamaboko: [11.5, -5.5, 6], cateye: [13.5, -4.75, 4.75], circle: [9, -9, 9] };
// keep：beginPath せずに今のパスへ足す（目の全レイヤーをまとめた形を作るとき）
function eyePath(g, shape, mode, keep){
  if (!keep) g.beginPath();
  if (shape === 'ellipse'){ g.moveTo(7.2, 0); g.ellipse(0, 0, 7.2, 12, 0, 0, 6.283); }
  else if (shape === 'capsule') g.roundRect(-7, -12.5, 14, 25, 7);
  else if (shape === 'kamaboko'){ g.moveTo(-11.5, -5.5); g.lineTo(11.5, -5.5); g.ellipse(0, -5.5, 11.5, 11.5, 0, 0, Math.PI); g.closePath(); }
  else if (shape === 'cateye'){ g.moveTo(-13.5, 0); g.quadraticCurveTo(0, -9.5, 13.5, 0); g.quadraticCurveTo(0, 9.5, -13.5, 0); g.closePath(); }
  else if (shape === 'spiral'){ g.moveTo(9.5, 0); g.arc(0, 0, 9.5, 0, 6.283); } // ぐるぐる目の「形」（まぶた・切り抜き用）は丸
  else { const r = mode === 'outline' ? 9 : 8.8; g.moveTo(r, 0); g.arc(0, 0, r, 0, 6.283); }
}
// lw：輪郭線の太さ（レイヤーの拡大率で割り戻して、見た目の太さを一定に保つ）
function eyeShape(g, shape, mode, lw, color){
  if (shape === 'spiral'){ spiral(g, 0, 0, 9.5, 2.4); g.strokeStyle = mode === 'fillWhite' ? '#fff' : INK; g.lineWidth = mode === 'outline' ? lw / 2 : lw; g.lineCap = 'round'; g.stroke(); return; }
  eyePath(g, shape, mode);
  g.lineJoin = 'round';
  if (color && mode === 'fill'){ g.fillStyle = color; g.fill(); g.strokeStyle = INK; g.lineWidth = lw * 0.8; g.stroke(); return; } // 色つきの黒目（赤い目など）
  if (mode === 'outline'){ g.fillStyle = '#fff'; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); }
  else { g.fillStyle = mode === 'fillWhite' ? '#fff' : INK; g.fill(); }
}
function eyeLayerXf(g, Ly, cx, cy, m, gs){
  if (Ly.noMirror) m = 1; // ハイライトなど 左右の目で同じ位置に置くレイヤー
  const sz = (Ly.size || 100) / 100, sx = gs * sz * (Ly.w || 100) / 100, sy = gs * sz * (Ly.h || 100) / 100;
  g.translate(cx + (Ly.dx || 0) * m, cy + (Ly.dy || 0)); g.rotate((Ly.angle || 0) * m * D2R); g.scale(sx * m, sy);
  return { sx, sy };
}
function drawEye(g, eye, cx, cy, mirror, mod){
  const gs = (eye.scale || 100) / 100, sd = mirror ? -1 : 1, m = mirror && eye.mirror !== false ? -1 : 1; // m：目の形の向き / sd：左右（削りの向き）
  g.lineCap = 'round';
  // 目全体の外形（削り・まぶた・閉じ目の基準）
  let top = Infinity, bot = -Infinity, half = 0;
  for (const Ly of eye.layers){
    const b = EYE_BOX[Ly.shape] || EYE_BOX.circle, sz = (Ly.size || 100) / 100, sx = gs * sz * (Ly.w || 100) / 100, sy = gs * sz * (Ly.h || 100) / 100, y = cy + (Ly.dy || 0);
    top = Math.min(top, y + b[1] * sy); bot = Math.max(bot, y + b[2] * sy); half = Math.max(half, b[0] * sx);
  }
  if (mod.closed){ // まばたき・ねむり目（目の大きさに合わせた弧）
    const r = Math.max(7.5 * gs, half * 0.75), yc = (top + bot) / 2 - r * 0.35;
    g.strokeStyle = INK; g.lineWidth = 3.6; g.beginPath(); g.arc(cx, yc, r, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); return;
  }
  for (const Ls of mod.lid > 0 || mod.noLash ? [] : eye.lashes || []){ // まぶたが下りたら（noLashOnCut の動物は即決でも）まつげは出さない
    const lm = eye.lashMirror === false ? 1 : sd; // lashMirror:false＝右目も左目と同じ向き（ゾウ）
    const bx = cx + (Ls.dx || 0) * lm * gs, by = cy + (Ls.dy || 0) * gs, rad = (Ls.angle || 0) * lm * D2R;
    const dx = Math.sin(rad), dy = -Math.cos(rad), len = 11 * (Ls.len || 100) / 100 * gs, back = 2.5 * gs;
    g.strokeStyle = INK; g.lineWidth = 2.4 * (Ls.thick || 100) / 100;
    g.beginPath(); g.moveTo(bx - dx * back, by - dy * back); g.lineTo(bx + dx * len, by + dy * len); g.stroke();
  }
  // 即決：目の上側を斜めに削る（外側は少し、内側ほど深く）
  const h = bot - top, yo = top + h * 0.06 * mod.cut, yi = top + h * 0.42 * mod.cut;
  const slope = (yi - yo) / (2 * half), W = 40, yAt = x => yo + (x + half) * slope; // x：外側を -half とした座標
  g.save();
  if (mod.cut > 0){ g.beginPath(); g.moveTo(cx - sd * W, yAt(-W)); g.lineTo(cx + sd * W, yAt(W)); g.lineTo(cx + sd * W, bot + 30); g.lineTo(cx - sd * W, bot + 30); g.closePath(); g.clip(); }
  // 熟考：白目（輪郭あり）のある目は、まぶたに押されるように黒目も下へずらす（白目からははみ出さない）
  let whiteBot = -Infinity;
  for (const Ly of eye.layers) if (Ly.mode === 'outline'){ const b = EYE_BOX[Ly.shape] || EYE_BOX.circle, sy = gs * (Ly.size || 100) / 100 * (Ly.h || 100) / 100; whiteBot = Math.max(whiteBot, cy + (Ly.dy || 0) + b[2] * sy); }
  for (const Ly of eye.layers){
    let push = 0;
    if (mod.lid > 0 && whiteBot > -Infinity && Ly.mode !== 'outline'){
      const b = EYE_BOX[Ly.shape] || EYE_BOX.circle, sy = gs * (Ly.size || 100) / 100 * (Ly.h || 100) / 100, pb = cy + (Ly.dy || 0) + b[2] * sy;
      push = Math.max(0, Math.min(mod.lid * (bot - top) * 0.5, whiteBot - pb - 2));
    }
    g.save(); g.translate(0, push); const { sx, sy } = eyeLayerXf(g, Ly, cx, cy, m, gs);
    eyeShape(g, Ly.shape, Ly.mode, 3.4 * (Ly.line ?? 100) / 100 / (Math.sqrt(Math.abs(sx * sy)) || 1), Ly.color); g.restore();
  }
  g.restore();
  if (mod.cut > 0){ // 白目（輪郭あり）の削り口にも輪郭線を引く
    for (const Ly of eye.layers){
      if (Ly.mode !== 'outline') continue;
      const outer = g.getTransform();
      g.save(); eyeLayerXf(g, Ly, cx, cy, m, gs); eyePath(g, Ly.shape, Ly.mode); g.setTransform(outer); g.clip();
      g.beginPath(); g.moveTo(cx - sd * W, yAt(-W)); g.lineTo(cx + sd * W, yAt(W)); g.strokeStyle = INK; g.lineWidth = 3.4 * (Ly.line ?? 100) / 100; g.stroke();
      g.restore();
    }
  }
  if (mod.lid > 0){ // 熟考：まぶたが下りてくる
    // まぶたは「目の形の中だけ」を塗る（頭の輪郭や模様には触れない）。
    // 白目（輪郭あり）があればその形、なければ黒目の形を使う。回転した目（ドラゴンのつり目）も形そのものなので はみ出さない
    const outl = eye.layers.filter(Ly => Ly.mode === 'outline'), shapes = outl.length ? outl : eye.layers.filter(Ly => Ly.mode !== 'fillWhite');
    const outer = g.getTransform();
    const eyeArea = () => { g.beginPath(); for (const Ly of shapes){ g.save(); eyeLayerXf(g, Ly, cx, cy, m, gs); eyePath(g, Ly.shape, Ly.mode, true); g.restore(); } };
    // 下りる位置は 回転後の形の上端〜下端で決める
    let rt = Infinity, rb = -Infinity;
    for (const Ly of shapes){
      const b = EYE_BOX[Ly.shape] || EYE_BOX.circle, sz = (Ly.size || 100) / 100, sx = gs * sz * (Ly.w || 100) / 100, sy = gs * sz * (Ly.h || 100) / 100;
      const a = (Ly.angle || 0) * D2R, co = Math.cos(a), si = Math.sin(a);
      for (const [px, py] of [[-b[0], b[1]], [b[0], b[1]], [-b[0], b[2]], [b[0], b[2]]]){ const y = px * sx * si + py * sy * co + cy + (Ly.dy || 0); rt = Math.min(rt, y); rb = Math.max(rb, y); }
    }
    const ly = rt + (rb - rt) * mod.lid;
    const edge = Math.max(0, ...shapes.map(Ly => Ly.mode === 'outline' ? 3.4 * (Ly.line ?? 100) / 100 : 0)) + 2; // 目の輪郭線を隠す太さ
    g.save(); g.setTransform(outer); g.beginPath(); g.rect(cx - 80, rt - 40, 160, ly - rt + 40); g.clip();
    eyeArea(); g.fillStyle = mod.lidColor; g.fill(); g.strokeStyle = mod.lidColor; g.lineWidth = edge; g.lineJoin = 'round'; g.stroke();
    g.restore();
    // まぶたの線：目の形で切り抜くので、下がるほど 目の幅に合わせて横に伸びる
    // 白目のない黒目だけの目（リス・ウサギ）は 線が黒目に溶けるので、これまでどおり目の幅より少し長い線にする
    if (!outl.length){ g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - half - 1, ly); g.lineTo(cx + half + 1, ly); g.stroke(); }
    else { g.save(); eyeArea(); g.setTransform(outer); g.clip(); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 60, ly); g.lineTo(cx + 60, ly); g.stroke(); g.restore(); }
  }
}
function drawNose(g, type, x, y, col, ns, bk){
  if (type === 'none') return;
  if (type === 'pick'){ // ピック形のクチバシ（フクロウ）：上が丸く広く、下がやわらかくとがる
    const b = bk || {}, hw = 10.5 * (b.w ?? 100) / 100, by = y + (b.posY || 0), topY = by - 7.5, botY = by + 11 * (b.len ?? 100) / 100, ctr = (topY + botY) / 2, lowF = (b.low ?? 100) / 100;
    const lowY = v => v <= ctr ? v : ctr + (v - ctr) * lowF;
    g.beginPath(); g.moveTo(x - hw, topY + 1.5); g.quadraticCurveTo(x, topY - 3.5, x + hw, topY + 1.5);
    g.quadraticCurveTo(x + hw * 0.66, lowY(by + 3), x, lowY(botY)); g.quadraticCurveTo(x - hw * 0.66, lowY(by + 3), x - hw, topY + 1.5); g.closePath();
    g.lineJoin = 'round'; fillStroke(g, col || '#f6a83b', 3); return;
  }
  col = col || INK;
  if (type === 'slit'){ // 斜め線2本（下ですぼまる鼻の孔）。線の太さは大きさの√でだけ太る
    g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 1.8 / Math.sqrt(ns || 1);
    g.beginPath(); g.moveTo(x - 4, y + 3.5); g.lineTo(x - 9.5, y - 3.5); g.moveTo(x + 4, y + 3.5); g.lineTo(x + 9.5, y - 3.5); g.stroke(); return;
  }
  g.beginPath();
  if (type === 'triangle'){ g.moveTo(x - 9, y - 5); g.quadraticCurveTo(x, y - 8, x + 9, y - 5); g.quadraticCurveTo(x + 8, y + 6, x, y + 7.5); g.quadraticCurveTo(x - 8, y + 6, x - 9, y - 5); g.closePath(); }
  else if (type === 'ellipse') g.ellipse(x, y, 10.5, 7, 0, 0, 6.283);
  else g.arc(x, y, 5.4, 0, 6.283);
  g.fillStyle = type === 'ellipse' ? INK : col; g.fill();
}
// style 'wave'：黒ふち＋白の「〜」ヒゲ（ドラゴン）。t で波がゆっくり先へ流れる
function drawWhiskers(g, list, head, noseY, style, t){
  const spread = head.W * 0.13, baseY = noseY + 5;
  g.strokeStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const Wk of list) for (const sd of [-1, 1]){
    const rx = head.cx + sd * (spread + (Wk.dx || 0)), ry = baseY + (Wk.dy || 0), a = (Wk.angle || 0) * D2R;
    const dx = sd * Math.cos(a), dy = Math.sin(a), len = 30 * (Wk.len || 100) / 100, sw = 1.9 * (Wk.thick || 100) / 100;
    if (style !== 'wave'){ g.strokeStyle = INK; g.lineWidth = sw; g.beginPath(); g.moveTo(rx - dx * 3, ry - dy * 3); g.lineTo(rx + dx * len, ry + dy * len); g.stroke(); continue; }
    const px = -dy, py = dx, amp = Math.max(1.6, len * 0.16 * (Wk.thick || 100) / 100);
    g.beginPath();
    for (let i = 0; i <= 18; i++){
      const u = i / 18, off = Math.sin(u * Math.PI * 3 - (t || 0) * 3) * amp * (0.35 + 0.65 * u);
      g.lineTo(rx - dx * 3 + dx * (len + 3) * u + px * off, ry - dy * 3 + dy * (len + 3) * u + py * off);
    }
    g.strokeStyle = INK; g.lineWidth = sw * 2.5; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = sw * 1.45; g.stroke();
  }
}
function omegaPath(g, x, y, oy){
  g.moveTo(x - 15, y - 2 - oy); g.quadraticCurveTo(x - 7.5, y + 8 - oy, x, y - 2 - oy); g.quadraticCurveTo(x + 7.5, y + 8 - oy, x + 15, y - 2 - oy);
}
function mouthXform(g, f, cx, my){ g.translate(f.mouthPosX || 0, f.mouthPosY || 0); g.translate(cx, my); g.rotate((f.mouthAngle || 0) * D2R); g.scale((f.mouthSize || 100) / 100 * (f.chewX || 1), (f.mouthSize || 100) / 100 * (f.chewY || 1)); g.translate(-cx, -my); }
// 口の線より下だけを見せる切り抜き（歯・牙がω線の上にはみ出さない）。呼んだ側で save/restore する
function clipBelowMouth(g, s, cx, my){
  const outer = g.getTransform();
  mouthXform(g, s.face, cx, my);
  const oy = 1.9 * (s.face.mouthLine ?? 100) / 100; // 口の線の上ふち
  g.beginPath(); g.moveTo(cx - 420, my - 2 - oy);
  if (s.mouth === 'omega'){ g.lineTo(cx - 15, my - 2 - oy); omegaPath(g, cx, my, oy); g.lineTo(cx + 420, my - 2 - oy); }
  else if (s.mouth === 'v'){ g.lineTo(cx - 420, my - 3 - oy); vPath(g, cx, my - oy); g.lineTo(cx + 420, my - 3 - oy); }
  else g.lineTo(cx + 420, my - 2 - oy);
  g.lineTo(cx + 420, my + 420); g.lineTo(cx - 420, my + 420); g.closePath(); g.clip();
  g.setTransform(outer);
}
function vPath(g, x, y){ g.lineTo(x - 13, y - 3); g.lineTo(x - 2, y + 3.6); g.quadraticCurveTo(x, y + 5.4, x + 2, y + 3.6); g.lineTo(x + 13, y - 3); }
function drawMouthParts(g, s, cx, my){
  const f = s.face, om = s.openMouth, fg = s.fangs;
  // 開いた口の中（いちばん下）
  // open：あくびの開き具合（指定がなければ全開）。ほぼ閉じているときは描かない
  const op = om ? (om.open ?? 1) : 0;
  if (om && om.show && op > 0.04){
    const rw = 13 * (om.w ?? 100) / 100 * (0.75 + 0.25 * op), rh = Math.max(0.4, 11 * (om.h ?? 100) / 100 * op), oy = my - 1 + rh + (om.posY || 0);
    g.save(); if (s.mouth === 'v') clipBelowMouth(g, s, cx, my); // V字の口は 線より上に はみ出さない
    mouthXform(g, f, cx, my);
    ell(g, cx, oy, rw, rh); fillStroke(g, '#7a2e2e', 3);
    if (om.tongue){ g.save(); ell(g, cx, oy, rw, rh); g.clip(); ell(g, cx, oy + rh * 0.52, rw * 0.58, rh * 0.52); g.fillStyle = '#f28ba0'; g.fill(); g.restore(); }
    g.restore();
  }
  // 牙
  if (fg && fg.show){
    g.save(); clipBelowMouth(g, s, cx, my);
    const ay = my - 2.5, len = 11 * (fg.len ?? 100) / 100, wid = 7.5 * (fg.width ?? 100) / 100, off = 8.5 * (fg.spacing ?? 100) / 100;
    g.translate(f.mouthPosX || 0, (f.mouthPosY || 0) + (fg.posY || 0) + (f.toothChewDy || 0));
    for (const sd of [-1, 1]){
      const fx = cx + sd * off;
      g.save(); g.translate(fx, ay); g.rotate(sd * (fg.angle || 0) * D2R); g.translate(-fx, -ay);
      g.beginPath(); g.moveTo(fx - wid / 2, ay); g.quadraticCurveTo(fx - wid * 0.3, ay + len * 0.62, fx, ay + len); g.quadraticCurveTo(fx + wid * 0.3, ay + len * 0.62, fx + wid / 2, ay); g.closePath();
      g.lineJoin = 'round'; fillStroke(g, '#fff', 2.2); g.restore();
    }
    g.restore();
  }
  // 前歯
  if (f.toothShow){
    g.save(); clipBelowMouth(g, s, cx, my);
    const ax = cx, ay = my - 2.5, top = ay, bot = ay + 10.5;
    g.translate((f.mouthPosX || 0) + (f.toothPosX || 0), (f.mouthPosY || 0) + (f.toothPosY || 0) + (f.toothChewDy || 0));
    g.translate(ax, ay); g.rotate((f.toothAngle || 0) * D2R); g.scale((f.toothWidth || 100) / 100, (f.toothLength || 100) / 100); g.translate(-ax, -ay);
    g.beginPath(); g.moveTo(ax - 4.6, top); g.lineTo(ax + 4.6, top); g.lineTo(ax + 4.6, bot - 3.2); g.quadraticCurveTo(ax + 4.6, bot, ax + 1.8, bot); g.lineTo(ax - 1.8, bot); g.quadraticCurveTo(ax - 4.6, bot, ax - 4.6, bot - 3.2); g.closePath();
    g.lineJoin = 'round'; fillStroke(g, '#fff', 2.6);
    const lf = (f.toothLineLength ?? 75) / 100;
    if (lf > 0){ const yb = bot - 0.8, yt = yb - lf * ((bot - top) - 1.6); g.globalAlpha = 0.45; g.strokeStyle = INK; g.lineWidth = 1.1 * (f.toothLineWidth ?? 100) / 100; g.lineCap = 'round'; g.beginPath(); g.moveTo(ax, yt); g.lineTo(ax, yb); g.stroke(); g.globalAlpha = 1; }
    g.restore();
  }
  // 口の線（いちばん上）
  g.save(); mouthXform(g, f, cx, my);
  g.strokeStyle = INK; g.lineWidth = 3.8 * (f.mouthLine ?? 100) / 100; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
  if (s.mouth === 'omega') omegaPath(g, cx, my, 0); else if (s.mouth === 'v'){ g.moveTo(cx - 13, my - 3); vPath(g, cx, my); } else { g.moveTo(cx - 12, my - 2); g.quadraticCurveTo(cx, my + 9, cx + 12, my - 2); }
  g.stroke(); g.restore();
}
// ---- リスのしっぽ（巻いた塊 + 渦）----
function tailPts(basePct){
  const b = (basePct ?? 40) / 100, nh = 67.5 * b, sc = 14 + nh, bc = 69, mix = (a, c, t) => a + (c - a) * t;
  const sl = [[26, sc - 3, nh + 8], [12, sc, nh + 1], [-12, sc, nh + 1], [-32, mix(sc, bc, 0.25), mix(nh, 62, 0.5)], [-56, mix(sc, bc, 0.66), 60], [-86, bc, 67.5], [-112, 68, 57], [-130, 64, 33], [-139, 60, 8]];
  const pts = []; sl.forEach(([y, cx, hw]) => pts.push([cx - hw, y])); for (let i = sl.length - 1; i >= 0; i--) pts.push([sl[i][1] + sl[i][2], sl[i][0]]);
  return { pts, stemCx: sc };
}
// angle：今の角度。spikes>0 で外側にトゲ
function drawSquirrelTail(g, T, bodyCx, bodyCy, A, angle, spikes, spikeCol){
  const tp = tailPts(T.base), sz = (T.size || 100) / 100, sx = sz * (T.thick || 100) / 100, sy = sz;
  const px = tp.stemCx * sx, py = 22 * sy, cf = (T.curl ?? 70) / 100;
  const cr = cf <= 1 ? 12 + cf * 18 : 30 + (cf - 1) * 6, ct = cf <= 1 ? 0.9 + cf * 2.0 : 2.9 + (cf - 1) * 2.2;
  g.save(); g.translate(bodyCx + (T.posX || 0), bodyCy + (T.posY || 0));
  g.translate(px, py); g.rotate(angle * D2R); g.translate(-px, -py); g.scale(sx, sy);
  g.lineJoin = 'round';
  if (spikes > 0){ // トゲはしっぽの塊の外側から生やす（根元はしっぽに隠れる）
    const len = 26 + 12 * spikes;
    for (const i of [7, 9, 11, 12, 13]){
      const [x, y] = tp.pts[i]; let dx = x - 72, dy = y + 78; const d = Math.hypot(dx, dy); dx /= d; dy /= d;
      const bx = x - dx * 6, by = y - dy * 6;
      g.beginPath(); g.moveTo(bx - dy * 10, by + dx * 10); g.lineTo(bx + dx * len, by + dy * len); g.lineTo(bx + dy * 10, by - dx * 10); g.closePath();
      fillStroke(g, spikeCol, 5);
    }
  }
  smoothClosed(g, tp.pts); fillStroke(g, A.dark, 5);
  spiral(g, 80 + (T.curlPosX || 0), -80 + (T.curlPosY || 0), cr, ct); g.strokeStyle = A.fur; g.lineWidth = 5; g.lineCap = 'round'; g.stroke();
  g.restore();
}
// ---- ネコのしっぽ（根元を支点に回る、線2本重ね）----
// モックの曲線（左へ出て上へ曲がる）を小さな節のつながりで作り直し、曲がり具合を動かす。
// bend>0：先っぽがくるんと曲がる / bend<0：まっすぐ伸びる / 0：モックの形
function drawCatTail(g, T, bodyCx, bodyCy, A, angle, bend){
  const s = (T.size ?? 100) / 100, bx = bodyCx - 20, by = bodyCy + 20, fig = g.getTransform();
  const N = 16, segL = 62 / N, k0 = 93 / N, straight = Math.max(0, -bend), curl = Math.max(0, bend) * 150;
  g.save(); g.translate(T.posX || 0, T.posY || 0); g.translate(bx, by); g.rotate(angle * D2R); g.scale(s, s); g.translate(-bx, -by);
  g.beginPath(); g.moveTo(bx, by);
  let x = bx, y = by, a = 183;
  for (let i = 0; i < N; i++){
    const u = (i + 0.5) / N, tip = C((u - 0.55) / 0.45, 0, 1), da = k0 * (1 - 0.75 * straight) + curl / N * 2.2 * tip * tip;
    a += da / 2; x += Math.cos(a * D2R) * segL; y += Math.sin(a * D2R) * segL; a += da / 2;
    g.lineTo(x, y);
  }
  g.setTransform(fig); // 線の色は体と同じ座標で（ニジイロ対策）。太さは しっぽの大きさに合わせる
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 12 * s / LWK + 8; g.stroke(); g.strokeStyle = A.fur; g.lineWidth = 12 * s / LWK; g.stroke(); // しっぽ自体の太さは変えず、ふちだけ太く
  g.restore();
}
function drawMarkings(g, marks, head, A){
  if (!marks.length) return;
  g.save(); poly(g, head.pts); g.clip(); g.fillStyle = marks.color === 'belly' ? A.belly : A.dark;
  for (const M of marks){
    g.save(); g.translate(head.cx + (M.dx || 0), head.cy + (M.dy || 0)); g.rotate((M.angle || 0) * D2R); g.scale((M.thick || 100) / 100, (M.len || 100) / 100);
    g.beginPath();
    if (M.shape === 'ellipse') g.ellipse(0, 0, 8, 14, 0, 0, 6.283);
    else if (M.shape === 'circle') g.arc(0, 0, 11, 0, 6.283);
    else if (M.shape === 'triangle'){ g.moveTo(-11, -12.5); g.quadraticCurveTo(0, -15.5, 11, -12.5); g.lineTo(3.2, 13); g.quadraticCurveTo(0, 16.5, -3.2, 13); g.closePath(); }
    else g.roundRect(-6, -16, 12, 32, 6);
    g.fill(); g.restore();
  }
  g.restore();
}
// ---- ギョーザ型の手（招き猫ふうに体の両わきで上げる）。hy(sd)：手ごとの上下ゆれ ----
function drawGyozaHands(g, H, body, bodyCx, bodyCy, A, hy){
  const hS = (H.size ?? 100) / 100, hAng = H.angle || 0, gb = (H.bulge ?? 100) / 100, hSp = (H.spacing || 0) / hS;
  const gDomeRy = 21 * gb, gLobeK = 0.8 + 0.2 * gb, gSw = 1 + 0.15 * (gb - 1), gNw = 1 - 0.25 * (gb - 1), gNotchTop = 4.5 - 2.5 * (gb - 1), gNotchCtl = 8 - 1.5 * (gb - 1);
  const gBaseY = bodyCy + body.H * 0.30, fig = g.getTransform();
  g.save(); g.translate(H.posX || 0, H.posY || 0); g.translate(bodyCx, bodyCy); g.scale(hS, hS); g.translate(-bodyCx, -bodyCy);
  for (const sd of [-1, 1]){
    const gCx = bodyCx + sd * (body.W / 2 + 10 + hSp), gCy = gBaseY - 24, wob = hy(sd) / hS;
    const Q = (c1x, c1y, x, y) => g.quadraticCurveTo(gCx + c1x, gCy + c1y, gCx + x, gCy + y);
    g.save(); g.translate(0, wob);
    g.translate(gCx, gCy + 1.75); g.rotate((sd * hAng + hy(sd) * 1.5) * D2R); g.translate(-gCx, -(gCy + 1.75));
    g.translate(gCx, gBaseY); g.rotate(sd * 7 * D2R); g.translate(-gCx, -gBaseY);
    g.beginPath(); g.moveTo(gCx - 25, gCy); g.ellipse(gCx, gCy, 25, gDomeRy, 0, Math.PI, Math.PI * 2);
    Q(26.5 * gSw, 4, 25.8 * gSw, 8); Q(25.8 * gSw, 11, 25.5 * gSw, 13);
    Q(24 * gSw, 22.5 * gLobeK, 17 * gSw, 22.5 * gLobeK); Q(10 * gSw, 22.5 * gLobeK, 9 * gNw, 14);
    Q(7.8 * gNw, gNotchCtl, 9.5 * gNw, gNotchTop); Q(11.2 * gNw, gNotchCtl, 10.5 * gNw, 14);
    Q(10 * gSw, 23.5 * gLobeK, 0, 24.5 * gLobeK); Q(-10 * gSw, 23.5 * gLobeK, -10.5 * gNw, 14);
    Q(-11.2 * gNw, gNotchCtl, -9.5 * gNw, gNotchTop); Q(-7.8 * gNw, gNotchCtl, -9 * gNw, 14);
    Q(-10 * gSw, 22.5 * gLobeK, -17 * gSw, 22.5 * gLobeK); Q(-24 * gSw, 22.5 * gLobeK, -25.5 * gSw, 13);
    Q(-25.8 * gSw, 11, -25.8 * gSw, 8); Q(-26.5 * gSw, 4, -25, 0); g.closePath();
    { const here = g.getTransform(); g.setTransform(fig); g.lineJoin = 'round'; fillStroke(g, A.fur, 4); g.setTransform(here); } // 塗りは体と同じ座標で
    if (H.claws){
      const cs = (H.clawSize ?? 100) / 100;
      for (const [lx, ly] of [[-17 * gSw, 20 * gLobeK], [0, 22.5 * gLobeK], [17 * gSw, 20 * gLobeK]]){
        g.save(); g.translate(gCx + lx, gCy + ly); g.scale(cs, cs);
        g.beginPath(); g.moveTo(-2.8, 0); g.lineTo(2.8, 0); g.lineTo(0, 7); g.closePath(); fillStroke(g, '#fff', 1.8 / hS / cs); g.restore();
      }
    }
    g.restore();
  }
  g.restore();
}
// ---- 丸い手（胸の前で両手。pads で肉球、claws で爪）。hy(sd)：手ごとの上下ゆれ ----
function drawRoundHands(g, H, body, bodyCx, bodyCy, A, hy){
  const hS = (H.size ?? 100) / 100, hAng = H.angle || 0, b = (H.bulge ?? 100) / 100, hSp = (H.spacing || 0) / hS, fig = g.getTransform();
  const rx = 11 * (1 + 0.05 * (1 - b)), ry = 11 * (0.35 + 0.65 * b), hcy = bodyCy + body.H * 0.10;
  g.save(); g.translate(H.posX || 0, H.posY || 0); g.translate(bodyCx, bodyCy); g.scale(hS, hS); g.translate(-bodyCx, -bodyCy);
  for (const sd of [-1, 1]){
    const hx = bodyCx + sd * (14 + hSp);
    g.save(); g.translate(0, hy(sd) / hS); g.translate(hx, hcy); g.rotate((sd * hAng + hy(sd) * 1.5) * D2R); g.translate(-hx, -hcy);
    ell(g, hx, hcy, rx, ry);
    { const here = g.getTransform(); g.setTransform(fig); fillStroke(g, A.fur, 4); g.setTransform(here); }
    g.translate(hx, hcy); g.scale(rx / 11, ry / 11); g.translate(-hx, -hcy);
    if (H.pads !== false){
      g.beginPath(); g.moveTo(hx - 5.4, hcy + 1); g.quadraticCurveTo(hx, hcy - 1.2, hx + 5.4, hcy + 1); g.quadraticCurveTo(hx + 6, hcy + 4.6, hx + 3.7, hcy + 6.7); g.quadraticCurveTo(hx, hcy + 8.4, hx - 3.7, hcy + 6.7); g.quadraticCurveTo(hx - 6, hcy + 4.6, hx - 5.4, hcy + 1); g.closePath();
      g.fillStyle = '#f28ba0'; g.fill();
      for (const deg of [-52, 0, 52]){ const r = deg * D2R; ell(g, hx + 6.3 * Math.sin(r), hcy - 6.3 * Math.cos(r), 1.5, 2.4, r); g.fill(); }
    }
    if (H.claws){
      const cs = (H.clawSize ?? 100) / 100;
      for (const deg of [-52, 0, 52]){
        const r = deg * D2R; g.save(); g.translate(hx + 10.4 * Math.sin(r), hcy - 10.4 * Math.cos(r)); g.rotate(r); g.scale(cs, cs);
        g.beginPath(); g.moveTo(-2.4, 2); g.lineTo(2.4, 2); g.lineTo(0, -4.8); g.closePath(); g.lineJoin = 'round'; fillStroke(g, '#fff', 1.7 / hS / cs); g.restore();
      }
    }
    g.restore();
  }
  g.restore();
}
// ---- 持ち物（モックの持ち物の大きさ・位置・角度つき）----
function drawItem(g, kind, P, cx, cy){
  g.save(); g.translate(P.posX || 0, P.posY || 0); g.translate(cx, cy); g.rotate((P.angle || 0) * D2R); g.scale((P.size ?? 100) / 100, (P.size ?? 100) / 100); g.translate(-cx, -cy);
  g.lineJoin = 'round'; g.lineCap = 'round';
  if (kind === 'carrot'){
    g.beginPath(); g.moveTo(cx - 1.5, cy - 11); g.quadraticCurveTo(cx - 12, cy - 22, cx - 8, cy - 27); g.quadraticCurveTo(cx - 1, cy - 21, cx - 0.5, cy - 12); g.closePath(); fillStroke(g, '#57a83e', 3);
    g.beginPath(); g.moveTo(cx - 1, cy - 12); g.quadraticCurveTo(cx - 1.5, cy - 25, cx + 0.5, cy - 29); g.quadraticCurveTo(cx + 3.5, cy - 21, cx + 1.5, cy - 12); g.closePath(); fillStroke(g, '#57a83e', 3);
    g.beginPath(); g.moveTo(cx + 1.5, cy - 11); g.quadraticCurveTo(cx + 11, cy - 21, cx + 8.5, cy - 26); g.quadraticCurveTo(cx + 2, cy - 20, cx + 0.5, cy - 12); g.closePath(); fillStroke(g, '#57a83e', 3);
    g.beginPath(); g.moveTo(cx - 8.5, cy - 10.5); g.quadraticCurveTo(cx, cy - 14.5, cx + 8.5, cy - 10.5); g.quadraticCurveTo(cx + 6.8, cy + 3, cx, cy + 17); g.quadraticCurveTo(cx - 6.8, cy + 3, cx - 8.5, cy - 10.5); g.closePath(); fillStroke(g, '#f28c28', 3.2);
    g.beginPath(); g.moveTo(cx - 4.6, cy - 2.5); g.lineTo(cx + 0.6, cy - 2.5); g.moveTo(cx - 0.8, cy + 4.5); g.lineTo(cx + 4.2, cy + 4.5); g.moveTo(cx - 3.4, cy + 10.5); g.lineTo(cx + 0.8, cy + 10.5); g.strokeStyle = '#d96f16'; g.lineWidth = 2; g.stroke();
  } else if (kind === 'orb'){ // 水晶：水色の玉＋うず線＋ハイライト
    const oy = cy + 1;
    g.beginPath(); g.arc(cx, oy, 11.5, 0, 6.283); fillStroke(g, '#bfeaff', 3.2);
    g.beginPath(); g.moveTo(cx - 5, oy + 3); g.quadraticCurveTo(cx, oy - 4, cx + 5, oy + 2); g.strokeStyle = '#7cc4ea'; g.lineWidth = 2.2; g.stroke();
    g.save(); g.translate(cx, oy); g.rotate(-24 * D2R); g.translate(-cx, -oy); g.globalAlpha = 0.85; ell(g, cx - 4, oy - 4.5, 3.4, 2.2); g.fillStyle = '#fff'; g.fill(); g.restore();
  } else if (kind === 'apple'){ // リンゴ：頭のてっぺんに乗せる（中心から +12 が下端）
    g.beginPath(); g.moveTo(cx + 2.5, cy - 12.5); g.quadraticCurveTo(cx + 12.5, cy - 19.5, cx + 15.5, cy - 9.5); g.quadraticCurveTo(cx + 7.5, cy - 6.5, cx + 2.5, cy - 12.5); g.closePath(); fillStroke(g, '#57a83e', 2.6);
    g.beginPath(); g.moveTo(cx, cy - 9); g.quadraticCurveTo(cx - 3, cy - 12, cx - 7, cy - 10); g.quadraticCurveTo(cx - 14, cy - 6, cx - 12.5, cy + 2); g.quadraticCurveTo(cx - 11, cy + 11, cx, cy + 12);
    g.quadraticCurveTo(cx + 11, cy + 11, cx + 12.5, cy + 2); g.quadraticCurveTo(cx + 14, cy - 6, cx + 7, cy - 10); g.quadraticCurveTo(cx + 3, cy - 12, cx, cy - 9); g.closePath(); fillStroke(g, '#e23b3b', 3.4);
    g.beginPath(); g.moveTo(cx, cy - 9.5); g.quadraticCurveTo(cx + 0.8, cy - 14.5, cx + 3.8, cy - 17.5); g.strokeStyle = '#8a5a24'; g.lineWidth = 3.2; g.stroke();
    g.save(); g.translate(cx, cy); g.rotate(-18 * D2R); g.translate(-cx, -cy); g.globalAlpha = 0.38; ell(g, cx - 5.5, cy - 2, 3.2, 5); g.fillStyle = '#fff'; g.fill(); g.restore();
  } else if (kind === 'acorn') drawAcorn(g, cx, cy - 4);
  g.restore();
}
// ---- ドラゴンのしっぽ（太いヘビ形の筒＋先のスペード。1本の輪郭）----
// bendPct：曲がり（動かす）、flip：下向き。spikes>0 で背中側（外側のふち）にトゲ
function drawDragonTail(g, T, bodyCx, bodyCy, A, angle, bendPct, spikes, spikeCol){
  const S = (T.size ?? 100) / 100, bx = bodyCx - 20, by = bodyCy + 20, fig = g.getTransform();
  const thF = (T.thick ?? 100) / 100, bd = bendPct / 100 - 1, fy = T.flip ? -1 : 1;
  const Cp = { x: -38 - 14 * bd, y: (-4 - 12 * bd) * fy }, Tp = { x: -34 - 8 * bd, y: (-42 - 10 * bd) * fy };
  const q = t => { const u = 1 - t; return { x: 2 * u * t * Cp.x + t * t * Tp.x, y: 2 * u * t * Cp.y + t * t * Tp.y }; };
  const qd = t => ({ x: 2 * (1 - t) * Cp.x + 2 * t * (Tp.x - Cp.x), y: 2 * (1 - t) * Cp.y + 2 * t * (Tp.y - Cp.y) });
  const rB = 11 * thF, rT = 3.4 * thF, N = 9, left = [], right = [];
  for (let i = 0; i <= N; i++){
    const t = i / N, p = q(t), d = qd(t), dl = Math.hypot(d.x, d.y) || 1, nx = -d.y / dl, ny = d.x / dl, r = rB + (rT - rB) * Math.pow(t, 0.8);
    left.push([p.x + nx * r, p.y + ny * r]); right.push([p.x - nx * r, p.y - ny * r]);
  }
  const tan = qd(1), tl = Math.hypot(tan.x, tan.y) || 1, tx = tan.x / tl, ty = tan.y / tl, tnx = -ty, tny = tx;
  const spade = [[Tp.x + tnx * 8.5, Tp.y + tny * 8.5], [Tp.x + tx * 13, Tp.y + ty * 13], [Tp.x - tnx * 8.5, Tp.y - tny * 8.5]];
  g.save(); g.translate(T.posX || 0, T.posY || 0); g.translate(bx, by); g.rotate(angle * D2R); g.scale(S, S);
  g.lineJoin = 'round';
  if (spikes > 0){ // 背中側のトゲ：弧の外側（根元と先を結ぶ線から遠い側）に生やす。根元は しっぽに隠れる
    const Mx = Tp.x / 2, My = Tp.y / 2;
    for (const [t, k] of [[0.42, 1], [0.6, 0.9], [0.77, 0.75]]){ // 胴と翼に隠れない 先寄りに3本
      const p = q(t), d = qd(t), dl = Math.hypot(d.x, d.y) || 1; let nx = -d.y / dl, ny = d.x / dl;
      if (nx * (Mx - p.x) + ny * (My - p.y) > 0){ nx = -nx; ny = -ny; }
      const r = rB + (rT - rB) * Math.pow(t, 0.8), len = (10 + 6 * spikes) * k, w = 5.5 * k, ux = d.x / dl, uy = d.y / dl;
      const b0x = p.x + nx * (r - 4), b0y = p.y + ny * (r - 4);
      g.beginPath(); g.moveTo(b0x - ux * w, b0y - uy * w); g.lineTo(p.x + nx * (r + len) + ux * 2, p.y + ny * (r + len) + uy * 2); g.lineTo(b0x + ux * w, b0y + uy * w); g.closePath();
      const here = g.getTransform(); g.setTransform(fig); fillStroke(g, spikeCol, 4); g.setTransform(here);
    }
  }
  smoothClosed(g, left.concat(spade).concat(right.reverse()));
  g.setTransform(fig); fillStroke(g, A.fur, 4); // 塗りは体と同じ座標で（ニジイロ対策）、線は足と同じ太さ
  g.restore();
}
// ---- ドラゴンの翼（胴の上のわきから。ジャンプで打ち下ろし、ふだんは小さくぱたぱた）----
// spikes>0：トゲトゲ。翼の上のふち（骨の通る前縁）から外へトゲ（根元は翼に隠れる）
function drawWings(g, W, body, bodyCx, bodyCy, A, t, seed, spikes, spikeCol){
  const S = (W.size ?? 100) / 100, bu = (W.bulge ?? 100) / 100, b = v => v * bu;
  const ang = (W.angle || 0) + 7 * Math.sin(t * 7 + seed) + 22 * jumpOf(t, seed);
  for (const sd of [-1, 1]){
    g.save(); g.translate(bodyCx + sd * (body.W * 0.44 + (W.posX || 0)), bodyCy + body.H * 0.04 + (W.posY || 0)); g.rotate(sd * ang * D2R); g.scale(sd * S, S);
    if (spikes > 0){
      for (const [u, k] of [[0.48, 0.85], [0.7, 1], [0.9, 0.9]]){ // 頭に隠れない外側寄りに3本
        const v = 1 - u, px = 2 * v * u * 18 + u * u * 38, py = 2 * v * u * -22 + u * u * -27;
        const dx = 2 * v * 18 + 2 * u * 20, dy = 2 * v * -22 + 2 * u * -5, dl = Math.hypot(dx, dy), tx = dx / dl, ty = dy / dl, nx = ty, ny = -tx;
        const len = (10 + 5 * spikes) * k, w = 5.5 * k, bx = px - nx * 2, by = py - ny * 2;
        g.beginPath(); g.moveTo(bx - tx * w, by - ty * w); g.lineTo(px + nx * len + tx * 1.5, py + ny * len + ty * 1.5); g.lineTo(bx + tx * w, by + ty * w); g.closePath();
        g.lineJoin = 'round'; fillStroke(g, spikeCol, 4 / S);
      }
    }
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(18, -22, 38, -27); g.quadraticCurveTo(30, b(-15), 33, b(-6)); g.quadraticCurveTo(24, b(-10), 20, b(1)); g.quadraticCurveTo(11, b(-6), 5, b(6)); g.quadraticCurveTo(2, b(1), 0, 0); g.closePath();
    g.lineJoin = 'round'; fillStroke(g, A.dark, 5.6 / S); // 輪郭は頭（5）より少し太いくらい（翼の拡大率で割り戻す）
    g.beginPath(); g.moveTo(1, -1); g.quadraticCurveTo(18, -19, 36, -25); g.strokeStyle = INK; g.lineWidth = 3.2 / S; g.lineCap = 'round'; g.stroke();
    g.restore();
  }
}
// ---- ウサギのしっぽ（白いぽんぽん。胴の右下の後ろ）----
function drawPompomTail(g, T, body, bodyCx, bodyCy, t, seed){
  // ぴこぴこ：上下と左右に小刻みにゆれて、ふくらんだり縮んだりする
  const r = 13 * (T.size ?? 100) / 100, w = t * 9 + seed;
  const x = bodyCx + body.W * 0.46 + (T.posX || 0) + Math.cos(w * 0.5) * 2, y = bodyCy + body.H * 0.30 + (T.posY || 0) + Math.sin(w) * 3;
  g.beginPath(); g.ellipse(x, y, r * (1 + 0.1 * Math.sin(w + 1)), r * (1 - 0.08 * Math.sin(w + 1)), 0, 0, 6.283); fillStroke(g, '#ffffff', 5);
}
// ---- ゾウの鼻（トランク）：付け根から下へ垂れ、curl で先が横へ曲がる。シワ線3本は鼻の形で切り抜く ----
function drawTrunk(g, TR, cx, noseY, A, curlPct, rot, tipCol, hook){
  const thF = (TR.thick ?? 100) / 100, lenF = (TR.len ?? 100) / 100, cf = curlPct / 100;
  const w = 19 * thF, len = 56 * lenF, ry = noseY - 2 + (TR.posY || 0);
  // hook（0〜1）：鼻先だけ 外上へくるっと曲げる（付け根側は動かさない）
  const hk = hook || 0, hD = hk * 20, hL = hk * len * 0.45;
  const drift = cf * 17, lift = Math.abs(cf) * len * 0.10, off = t => drift * t * t + hD * t ** 4, liftAt = t => lift * t * t + hL * t ** 4;
  const tipX = cx + 7 * thF + off(1), tipY = ry + len - liftAt(1);
  // 先の丸いふたは 鼻先の向きに合わせて回す（まっすぐ垂れているときは今までと同じ形）
  const p8x = cx + off(0.82), p8y = ry + len * 0.82 - liftAt(0.82), tdl = Math.hypot(tipX - p8x, tipY - p8y) || 1, tdx = (tipX - p8x) / tdl, tdy = (tipY - p8y) / tdl;
  const td = hk > 0 ? [tdx, tdy] : [0, 1], nx = td[1], ny = -td[0];
  g.save(); if (rot){ g.translate(cx, ry); g.rotate(rot * D2R); g.translate(-cx, -ry); } // 水しぶき：付け根を支点に鼻を横へ振り上げる（顔にかぶらない向き）
  const path = () => {
    g.beginPath(); g.moveTo(cx - w / 2, ry);
    g.bezierCurveTo(cx - w / 2 + off(0.42), ry + len * 0.42 - liftAt(0.42), cx - w * 0.30 + off(0.82), ry + len * 0.82 - liftAt(0.82), tipX - nx * w * 0.42, tipY - ny * w * 0.42);
    g.quadraticCurveTo(tipX + td[0] * 7 * thF, tipY + td[1] * 7 * thF, tipX + nx * w * 0.42, tipY + ny * w * 0.42);
    g.bezierCurveTo(cx + w * 0.34 + off(0.80), ry + len * 0.80 - liftAt(0.80), cx + w / 2 + off(0.40), ry + len * 0.40 - liftAt(0.40), cx + w / 2, ry);
    g.quadraticCurveTo(cx, ry - 6, cx - w / 2, ry); g.closePath();
  };
  path(); g.fillStyle = A.fur; g.fill();
  if (tipCol){ g.save(); path(); g.clip(); g.fillStyle = tipCol; const bx = cx + off(0.8) + (tipX - cx) * 0, by = ry + len * 0.8 - liftAt(0.8), dd = hk > 0 ? td : [0, 1]; g.beginPath(); g.moveTo(bx - dd[1] * 90, by + dd[0] * 90); g.lineTo(bx + dd[1] * 90, by - dd[0] * 90); g.lineTo(bx + dd[1] * 90 + dd[0] * 150, by - dd[0] * 90 + dd[1] * 150); g.lineTo(bx - dd[1] * 90 + dd[0] * 150, by + dd[0] * 90 + dd[1] * 150); g.closePath(); g.fill(); g.restore(); } // 鼻先の色（ゾウ案）
  g.save(); path(); g.clip();
  const lwF = (TR.lineWidth ?? 70) / 100, lp = TR.linePos || 0;
  g.strokeStyle = INK; g.lineWidth = 2.2; g.lineCap = 'round'; g.globalAlpha = 0.45;
  for (const f0 of [0.40, 0.58, 0.76]){
    const t = C(f0 + lp * 0.004, 0.12, 0.92), ccx = cx + (tipX - cx) * Math.pow(t, 1.25), cyy = ry + len * t - liftAt(t), lw = w * (1 - 0.16 * t) * lwF;
    g.beginPath(); g.moveTo(ccx - lw / 2, cyy); g.quadraticCurveTo(ccx, cyy + len * 0.045, ccx + lw / 2, cyy); g.stroke();
  }
  g.restore();
  path(); g.strokeStyle = INK; g.lineWidth = 4.5; g.lineJoin = 'round'; g.stroke();
  g.restore();
  // 鼻先の位置と向き（回したあと）を返す：水しぶきの出どころ
  const a = (rot || 0) * D2R, rx = (x, y) => [cx + (x - cx) * Math.cos(a) - (y - ry) * Math.sin(a), ry + (x - cx) * Math.sin(a) + (y - ry) * Math.cos(a)];
  const tip = rx(tipX + td[0] * 4, tipY + td[1] * 4), mid = hk > 0 ? rx(p8x, p8y) : rx(cx + off(0.6), ry + len * 0.6);
  return { tip, dir: [tip[0] - mid[0], tip[1] - mid[1]] };
}
// ---- 水しぶき（ゾウ案）：振り上げた鼻先から 水色の粒が外へ飛ぶ ----
function drawSpray(g, tr, t, k){
  const [tx, ty] = tr.tip, dl = Math.hypot(tr.dir[0], tr.dir[1]) || 1, ux = tr.dir[0] / dl, uy = tr.dir[1] / dl;
  for (let i = 0; i < 8; i++){
    const age = (t * 2.6 + i / 8) % 1, sp = (i - 3.5) * 0.16, ca = Math.cos(sp), sa = Math.sin(sp), dx = ux * ca - uy * sa, dy = ux * sa + uy * ca;
    const d = 6 + age * 52, x = tx + dx * d, y = ty + dy * d + age * age * 22, r = (5.2 - age * 2.2) * k;
    if (r <= 0.3) continue;
    g.globalAlpha = Math.min(1, (1 - age) * 1.6) * k; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fillStyle = '#9fdcff'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke();
  }
  g.globalAlpha = 1;
}
// ---- マンモスの牙（ゾウの fangs）：口の両わきから下へ出て、外へ曲がって先が上を向く ----
function drawTusks(g, fg, f, cx, mouthY){
  const L = 30 * (fg.len ?? 100) / 100, W = 9 * (fg.width ?? 100) / 100, off = 11 * (fg.spacing ?? 100) / 100;
  const baseY = mouthY + (f.mouthPosY || 0) + (fg.posY || 0), bx0 = cx + (f.mouthPosX || 0);
  const P0 = { x: 0, y: 0 }, P1 = { x: W * 0.18, y: L * 0.52 }, P2 = { x: L * 0.34, y: L * 0.88 }, P3 = { x: L * 0.56, y: L * 0.50 };
  const cub = t => { const u = 1 - t; return { x: u*u*u*P0.x + 3*u*u*t*P1.x + 3*u*t*t*P2.x + t*t*t*P3.x, y: u*u*u*P0.y + 3*u*u*t*P1.y + 3*u*t*t*P2.y + t*t*t*P3.y }; };
  const cubD = t => { const u = 1 - t; return { x: 3*u*u*(P1.x - P0.x) + 6*u*t*(P2.x - P1.x) + 3*t*t*(P3.x - P2.x), y: 3*u*u*(P1.y - P0.y) + 6*u*t*(P2.y - P1.y) + 3*t*t*(P3.y - P2.y) }; };
  const left = [], right = [];
  for (let i = 0; i <= 10; i++){
    const t = i / 10, p = cub(t), d = cubD(t), dl = Math.hypot(d.x, d.y) || 1, nx = -d.y / dl, ny = d.x / dl, r = W / 2 * Math.pow(1 - t, 0.65) + 0.6;
    left.push([p.x + nx * r, p.y + ny * r]); right.push([p.x - nx * r, p.y - ny * r]);
  }
  const tan = cubD(1), tl = Math.hypot(tan.x, tan.y) || 1, tip = [P3.x + tan.x / tl * 3, P3.y + tan.y / tl * 3];
  const pts = left.concat([tip]).concat(right.reverse());
  for (const sd of [-1, 1]){
    g.save(); g.translate(bx0 + sd * off, baseY); g.rotate(sd * (fg.angle || 0) * D2R); g.scale(sd, 1);
    smoothClosed(g, pts); g.lineJoin = 'round'; fillStroke(g, '#fff', 3); g.restore();
  }
}
// ---- ゾウのしっぽ：付け根は太く、細いひもから先の房へふくらむ1本の輪郭。房は おなかの色 ----
function drawElephantTail(g, T, body, bodyCx, bodyCy, A, angle){
  const S = (T.size ?? 100) / 100, fig = g.getTransform();
  const B = { x: bodyCx + body.W * 0.30, y: bodyCy + body.H * 0.30 }, Cc = { x: bodyCx + body.W * 0.66, y: bodyCy + body.H * 0.42 }, Tt = { x: bodyCx + body.W * 0.62, y: bodyCy + body.H * 0.72 };
  const q = t => { const u = 1 - t; return { x: u*u*B.x + 2*u*t*Cc.x + t*t*Tt.x, y: u*u*B.y + 2*u*t*Cc.y + t*t*Tt.y }; };
  const qd = t => ({ x: 2*(1 - t)*(Cc.x - B.x) + 2*t*(Tt.x - Cc.x), y: 2*(1 - t)*(Cc.y - B.y) + 2*t*(Tt.y - Cc.y) });
  const radius = t => { if (t < 0.45){ const u = t / 0.45; return 5.2 + (2.6 - 5.2) * (u * u * (3 - 2 * u)); } if (t < 0.75) return 2.6; const v = (t - 0.75) / 0.25; return 2.6 + (7.8 - 2.6) * (v * v * (3 - 2 * v)); };
  const side = (t0, n, pad) => { const l = [], r = []; for (let i = 0; i <= n; i++){ const t = t0 + (1 - t0) * i / n, p = q(t), d = qd(t), dl = Math.hypot(d.x, d.y) || 1, nx = -d.y / dl, ny = d.x / dl, rr = radius(t) + pad; l.push([p.x + nx * rr, p.y + ny * rr]); r.push([p.x - nx * rr, p.y - ny * rr]); } return [l, r]; };
  const tan = qd(1), tll = Math.hypot(tan.x, tan.y) || 1, tx = tan.x / tll, ty = tan.y / tll, tnx = -ty, tny = tx, rT = radius(1);
  const [l1, r1] = side(0, 14, 0);
  const cap = [[0.98, 0.45], [0.72, 0.95], [0, 1.30], [-0.72, 0.95], [-0.98, 0.45]].map(([a, b]) => [Tt.x + tnx * rT * a + tx * rT * b, Tt.y + tny * rT * a + ty * rT * b]);
  const outline = l1.concat(cap).concat(r1.reverse());
  const [l2, r2] = side(0.77, 5, 2.5);
  const tipCap = [[Tt.x + tnx * (rT + 2.5) * 0.72 + tx * (rT + 4) * 0.8, Tt.y + tny * (rT + 2.5) * 0.72 + ty * (rT + 4) * 0.8], [Tt.x + tx * (rT + 4.5), Tt.y + ty * (rT + 4.5)], [Tt.x - tnx * (rT + 2.5) * 0.72 + tx * (rT + 4) * 0.8, Tt.y - tny * (rT + 2.5) * 0.72 + ty * (rT + 4) * 0.8]];
  const px = bodyCx + body.W * 0.44, py = B.y;
  g.save(); g.translate(T.posX || 0, T.posY || 0); g.translate(px, py); g.rotate(angle * D2R); g.scale(S, T.flip ? -S : S); g.translate(-px, -py);
  const here = g.getTransform();
  smoothClosed(g, outline); g.setTransform(fig); g.fillStyle = A.fur; g.fill(); g.setTransform(here);
  g.save(); smoothClosed(g, outline); g.clip(); smoothClosed(g, l2.concat(tipCap).concat(r2.reverse())); g.fillStyle = A.belly; g.fill(); g.restore();
  smoothClosed(g, outline); g.setTransform(fig); g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke();
  g.restore();
}
// ---- トゲトゲ（ゾウ）：頭のてっぺんのふちから外向きにトゲ3本 ----
function drawHeadSpikes(g, head, k, col, list){
  for (const [fx, sc] of list || [[-0.34, 0.8], [-0.18, 1], [0.18, 1], [0.34, 0.8]]){ // まんなかはリンゴがあるので空ける
    const tx = head.cx + head.W * fx; let best = null;
    for (const p of head.pts) if (p[1] < head.cy && (!best || Math.abs(p[0] - tx) < Math.abs(best[0] - tx))) best = p;
    let dx = best[0] - head.cx, dy = best[1] - (head.cy + head.H * 0.2); const d = Math.hypot(dx, dy); dx /= d; dy /= d;
    const len = (22 + 12 * k) * sc, w = 10 * sc, bx = best[0] - dx * 8, by = best[1] - dy * 8;
    g.beginPath(); g.moveTo(bx - dy * w, by + dx * w); g.lineTo(best[0] + dx * len, best[1] + dy * len); g.lineTo(bx + dy * w, by - dx * w); g.closePath();
    g.lineJoin = 'round'; fillStroke(g, col, 4);
  }
}
// ---- 首輪と鈴（頭と胴の輪郭で切り抜く）----
function drawCollar(g, CO, head, body, bodyCx, bodyCy, bodyAngle){
  const cThick = 9 * (CO.beltThick ?? 100) / 100, cSizeF = (CO.beltSize ?? 100) / 100, cBellR = 9 * (CO.bellSize ?? 100) / 100;
  const cCx = head.cx + (CO.posX || 0), cCy = head.bottom + 3 + (CO.posY || 0) + (cSizeF - 1) * 6, hw = body.W * 0.62 * cSizeF, sag = 6;
  g.save();
  g.beginPath(); poly(g, head.pts, true);
  g.save(); g.translate(bodyCx, bodyCy); g.rotate(bodyAngle * D2R); g.translate(-bodyCx, -bodyCy); poly(g, body.pts, true); g.restore();
  g.clip();
  g.beginPath(); g.moveTo(cCx - hw, cCy); g.quadraticCurveTo(cCx, cCy + sag, cCx + hw, cCy); g.quadraticCurveTo(cCx, cCy + sag + cThick, cCx - hw, cCy); g.closePath();
  g.lineJoin = 'round'; fillStroke(g, '#e23b3b', 2.4);
  g.restore();
  const bx = cCx + (CO.bellPosX || 0), by = cCy + (sag + cThick) / 2 + cBellR * 0.82 + (CO.bellPosY || 0);
  g.beginPath(); g.arc(bx, by - cBellR * 0.95, cBellR * 0.30, 0, 6.283); fillStroke(g, '#f5a623', 2.2);
  g.beginPath(); g.arc(bx, by, cBellR, 0, 6.283); fillStroke(g, '#f7b731', 3);
  g.beginPath(); g.moveTo(bx - cBellR * 0.88, by + cBellR * 0.26); g.quadraticCurveTo(bx, by + cBellR * 0.5, bx + cBellR * 0.88, by + cBellR * 0.26); g.strokeStyle = INK; g.lineWidth = 2.4; g.lineCap = 'round'; g.stroke();
  g.beginPath(); g.arc(bx, by + cBellR * 0.6, cBellR * 0.15, 0, 6.283); g.fillStyle = INK; g.fill();
  g.save(); g.translate(bx, by); g.rotate(-24 * D2R); g.translate(-bx, -by); g.globalAlpha = 0.55; ell(g, bx - cBellR * 0.38, by - cBellR * 0.42, cBellR * 0.2, cBellR * 0.12); g.fillStyle = '#fff'; g.fill(); g.restore();
}

// ---- 診断で付く小物（どの動物でも「頭のてっぺん」などの基準点で付ける）----
function drawHorn(g, x, by, hl, lean, col){
  const w = 7;
  g.beginPath(); g.moveTo(x - w, by + 4); g.quadraticCurveTo(x - w * 0.6 + lean * hl * 0.2, by - hl * 0.6, x + lean * hl * 0.45, by - hl); g.quadraticCurveTo(x + w * 0.7 + lean * hl * 0.2, by - hl * 0.5, x + w, by + 4); g.closePath();
  g.lineJoin = 'round'; fillStroke(g, col, 4);
}
function drawAcorn(g, x, y){
  ell(g, x, y + 4, 9, 12); fillStroke(g, '#8a4f1d', 3.4);
  g.beginPath(); g.moveTo(x - 9.5, y + 1); g.quadraticCurveTo(x, y - 7, x + 9.5, y + 1); g.quadraticCurveTo(x, y - 1, x - 9.5, y + 1); g.closePath(); fillStroke(g, '#5e3613', 2.6);
  g.strokeStyle = INK; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x + 1.5, y - 9); g.stroke();
}

// ---- 1匹ぶんの描画（原画座標）----
// ---- ヒツジのパーツ ----
// モコモコの毛：だ円にそって白い円を並べた集まり。box は {cx, top, W, H}（頭 or 体）
function woolGeom(box, w){
  const sF = (w.size ?? 100) / 100, tF = (w.thick ?? 100) / 100, bF = (w.bump ?? 100) / 100;
  const cx = box.cx + (w.posX || 0), cy = box.top + box.H * 0.46 + (w.posY || 0);
  const rxO = box.W * 0.58 * sF, ryO = box.H * 0.60 * sF, r = Math.max(6, (15 + 11 * tF) * sF * bF);
  const rxM = Math.max(20, rxO - r), ryM = Math.max(12, ryO - r), M = 360, sx = [], sy = [], cum = [0];
  for (let i = 0; i <= M; i++){ const th = -Math.PI / 2 + i / M * Math.PI * 2, px = cx + rxM * Math.cos(th), py = cy + ryM * Math.sin(th); if (i) cum.push(cum[i - 1] + Math.hypot(px - sx[i - 1], py - sy[i - 1])); sx.push(px); sy.push(py); }
  const Ptot = cum[M], N = Math.max(7, Math.round(Ptot / (1.5 * r))), centers = [];
  for (let k = 0; k < N; k++){ const tg = k * Ptot / N; let j = 0; while (j < M && cum[j + 1] < tg) j++; const f = (tg - cum[j]) / ((cum[j + 1] - cum[j]) || 1), X = sx[j] + (sx[j + 1] - sx[j]) * f, Y = sy[j] + (sy[j + 1] - sy[j]) * f; centers.push({ x: X, y: Y, ang: Math.atan2((Y - cy) / ryM, (X - cx) / rxM) * 180 / Math.PI }); }
  const topDiff = a => { let d = a + 90; while (d > 180) d -= 360; while (d < -180) d += 360; return d; };
  const front = centers.filter(c => Math.abs(topDiff(c.ang)) <= 68).sort((a, b) => topDiff(a.ang) - topDiff(b.ang));
  return { cx, cy, r, centers, front, rxO, ryO };
}
function woolPair(c0, c1, r, gx, gy){
  const dx = c1.x - c0.x, dy = c1.y - c0.y, d = Math.hypot(dx, dy) || 0.001, mx = (c0.x + c1.x) / 2, my = (c0.y + c1.y) / 2, h = Math.sqrt(Math.max(0, r * r - d * d / 4)), ux = -dy / d, uy = dx / d;
  const pA = { x: mx + h * ux, y: my + h * uy }, pB = { x: mx - h * ux, y: my - h * uy };
  return (pA.x - gx) ** 2 + (pA.y - gy) ** 2 >= (pB.x - gx) ** 2 + (pB.y - gy) ** 2 ? { outer: pA, inner: pB } : { outer: pB, inner: pA };
}
function woolArc(g, cx, cy, r, from, to, mid){ // from → to を mid を通る向きで まわる円弧
  const T = Math.PI * 2, norm = a => { a %= T; return a < 0 ? a + T : a; };
  const a0 = Math.atan2(from.y - cy, from.x - cx), a1 = Math.atan2(to.y - cy, to.x - cx), am = Math.atan2(mid.y - cy, mid.x - cx);
  g.arc(cx, cy, r, a0, a1, !(norm(am - a0) <= norm(a1 - a0)));
}
const woolOut = (c, r, gx, gy) => { const dx = c.x - gx, dy = c.y - gy, d = Math.hypot(dx, dy) || 1; return { x: c.x + r * dx / d, y: c.y + r * dy / d }; };
const woolIn = (c, r, gx, gy) => { const dx = c.x - gx, dy = c.y - gy, d = Math.hypot(dx, dy) || 1; return { x: c.x - r * dx / d, y: c.y - r * dy / d }; };
function woolRingPath(g, G, inner){
  const cs = G.centers, N = cs.length, r = G.r, pairs = cs.map((c, i) => woolPair(c, cs[(i + 1) % N], r, G.cx, G.cy)), k = inner ? 'inner' : 'outer';
  g.beginPath(); g.moveTo(pairs[N - 1][k].x, pairs[N - 1][k].y);
  for (let i = 0; i < N; i++) woolArc(g, cs[i].x, cs[i].y, r, pairs[(i + N - 1) % N][k], pairs[i][k], (inner ? woolIn : woolOut)(cs[i], r, G.cx, G.cy));
  g.closePath();
}
function woolCirclesPath(g, list, r){ g.beginPath(); for (const c of list){ g.moveTo(c.x + r, c.y); g.arc(c.x, c.y, r, 0, 6.283); } }
// 後ろの毛（頭のまわりの輪 / 体そのもの）。inner:false で内側の線を引かない（体）
function drawWoolBack(g, box, w, col, inner, glint){
  const G = woolGeom(box, w);
  woolCirclesPath(g, G.centers, G.r); g.fillStyle = col; g.fill();
  if (glint != null){ // キンイロ：毛のふくらみに 白い光の点と ちらちら光る星
    G.centers.forEach((c, i) => { const ox = c.x + (G.cx - c.x) * 0.25, oy = c.y + (G.cy - c.y) * 0.25 - G.r * 0.25; g.fillStyle = 'rgba(255,255,240,.55)'; ell(g, ox, oy, G.r * 0.32, G.r * 0.2, -0.5); g.fill();
      if (i % 3 === 0){ const k = Math.max(0, Math.sin(glint * 4 + i * 1.9)), R = G.r * 0.45 * k; if (R > 0.5){ g.fillStyle = `rgba(255,255,255,${0.95 * k})`; g.beginPath(); for (let j = 0; j < 8; j++){ const a = j / 8 * 6.283, rr = j % 2 ? R * 0.28 : R; g.lineTo(ox + Math.cos(a) * rr, oy + Math.sin(a) * rr); } g.closePath(); g.fill(); } } });
  }
  g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = 'round';
  woolRingPath(g, G, false); g.stroke();
  if (inner){ woolRingPath(g, G, true); g.stroke(); }
  return G;
}
// おでこの前髪：上の円の列を上下反転して 下向きのモコモコに。後ろの毛の外形で切り抜く
function drawWoolFront(g, head, w, col){
  const fObj = { size: w.frontSize ?? w.size, thick: w.frontThick ?? w.thick, bump: w.frontBump ?? w.bump, posX: (w.posX || 0) + (w.frontPosX || 0), posY: (w.posY || 0) + (w.frontPosY || 0) };
  const G = woolGeom(head, fObj), cs = G.front, K = cs.length, r = G.r;
  if (K < 2) return;
  const axisY = (cs[0].y + cs[K - 1].y) / 2, fc = cs.map(c => ({ x: c.x, y: 2 * axisY - c.y })), gx = G.cx, gy = 2 * axisY - G.cy;
  let maxD = 0; for (let j = 0; j < K; j++) maxD = Math.max(maxD, Math.abs(fc[j].y - cs[j].y));
  const rows = Math.max(1, Math.ceil(maxD / (1.2 * r))), fill = [];
  for (let t = 0; t <= rows; t++) for (let j = 0; j < K; j++) fill.push({ x: cs[j].x, y: cs[j].y + (fc[j].y - cs[j].y) * t / rows });
  g.save(); woolRingPath(g, woolGeom(head, w), false); g.clip();
  woolCirclesPath(g, fill, r + 0.8); g.fillStyle = col; g.fill(); // 少し大きめに塗って 下の線のすき間の点を消す
  const pairs = []; for (let j = 0; j < K - 1; j++) pairs.push(woolPair(fc[j], fc[j + 1], r, gx, gy));
  const p0 = woolOut(fc[0], r, gx, gy), pN = woolOut(fc[K - 1], r, gx, gy);
  g.beginPath(); g.moveTo(p0.x, p0.y);
  woolArc(g, fc[0].x, fc[0].y, r, p0, pairs[0].outer, { x: fc[0].x, y: fc[0].y + r });
  for (let j = 1; j < K - 1; j++) woolArc(g, fc[j].x, fc[j].y, r, pairs[j - 1].outer, pairs[j].outer, woolOut(fc[j], r, gx, gy));
  woolArc(g, fc[K - 1].x, fc[K - 1].y, r, pairs[K - 2].outer, pN, { x: fc[K - 1].x, y: fc[K - 1].y + r });
  g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke();
  g.restore();
}
// トゲトゲ（ヒツジ）：頭の毛の外側の上半分からトゲ（根元は毛に隠れる → 毛より先に描く）
function drawWoolSpikes(g, head, w, k, col){
  const G = woolGeom(head, w);
  for (const [deg, sc] of [[-150, 0.8], [-120, 1], [-90, 1.15], [-60, 1], [-30, 0.8]]){
    const a = deg * D2R, ex = G.cx + G.rxO * Math.cos(a), ey = G.cy + G.ryO * Math.sin(a);
    let nx = Math.cos(a) / G.rxO, ny = Math.sin(a) / G.ryO; const d = Math.hypot(nx, ny); nx /= d; ny /= d;
    const len = (20 + 12 * k) * sc, wd = 10 * sc, bx = ex - nx * 12, by = ey - ny * 12;
    g.beginPath(); g.moveTo(bx - ny * wd, by + nx * wd); g.lineTo(ex + nx * len, ey + ny * len); g.lineTo(bx + ny * wd, by - nx * wd); g.closePath();
    g.lineJoin = 'round'; fillStroke(g, col, 4);
  }
}
// うずまきのツノ：外側が太く 中心へ細くなる帯を3回まき。輪郭も外が太く中が細い
function spiralBand(cx, cy, R, turns){
  const steps = 180, TH = turns * Math.PI * 2, P = 1.7, rCore = R * 0.015, rSpan = R * 0.80 - rCore;
  const radius = t => rCore + rSpan * Math.pow(t, P), drdt = t => t <= 0 ? 0 : rSpan * P * Math.pow(t, P - 1), hw = t => Math.max(drdt(t) / turns * 0.5 * 0.92, R * 0.008);
  const side = (t, sg) => { const a = -Math.PI / 2 + t * TH, r = radius(t), c = { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }, h = hw(t), k = drdt(t) / TH;
    let tx = k * Math.cos(a) - r * Math.sin(a), ty = k * Math.sin(a) + r * Math.cos(a); const d = Math.hypot(tx, ty) || 1; tx /= d; ty /= d;
    return { x: 2 * cx - (c.x + sg * h * -ty), y: c.y + sg * h * tx, tx: -tx, ty, c: { x: 2 * cx - c.x, y: c.y }, hw: h }; }; // 巻く向きを反転（モックの flip）
  const L = [], Rt = []; for (let i = 0; i <= steps; i++){ L.push(side(i / steps, 1)); Rt.push(side(i / steps, -1)); }
  return { L, Rt, steps };
}
function drawSpiralHorns(g, s, head, col){
  const e = s.ear, Ln = 54 * e.len / 100, T = 34 * e.thick / 100, sR = Math.max(10, Ln * 0.42 + T * 0.30), scx = sR * 0.52, scy = -sR * 0.30;
  const baseY = head.top + head.H * 0.34 + e.posY, bx = head.W * 0.42 + e.posX, outer = g.getTransform();
  const B = spiralBand(scx, scy, sR, 3), { L, Rt, steps } = B, sw = t => 5 * (0.20 + 0.80 * Math.pow(t, 1.5));
  for (const sd of [-1, 1]){
    g.save(); g.translate(head.cx + sd * bx, baseY); g.rotate(sd * (6 + e.angle) * D2R); g.scale(sd, 1);
    const eB = L[steps], tB = Rt[0];
    g.beginPath(); g.moveTo(L[0].x, L[0].y); for (let i = 1; i <= steps; i++) g.lineTo(L[i].x, L[i].y);
    g.quadraticCurveTo(eB.c.x + eB.tx * eB.hw * 1.5, eB.c.y + eB.ty * eB.hw * 1.5, Rt[steps].x, Rt[steps].y);
    for (let i = steps - 1; i >= 0; i--) g.lineTo(Rt[i].x, Rt[i].y);
    g.quadraticCurveTo(tB.c.x - tB.tx * tB.hw * 2.2, tB.c.y - tB.ty * tB.hw * 2.2, L[0].x, L[0].y); g.closePath();
    { const here = g.getTransform(); g.setTransform(outer); g.fillStyle = col; g.fill(); g.setTransform(here); }
    g.strokeStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round';
    const seg = (pts, tm) => { g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (let q = 1; q < pts.length; q++) g.lineTo(pts[q].x, pts[q].y); g.lineWidth = sw(tm); g.stroke(); };
    for (let i = 0; i < steps; i += 9){ const j2 = Math.min(steps, i + 9), pts = []; for (let j = i ? i - 1 : 0; j <= j2; j++) pts.push(L[j]); seg(pts, (i + j2) / 2 / steps); }
    g.beginPath(); g.moveTo(eB.x, eB.y); g.quadraticCurveTo(eB.c.x + eB.tx * eB.hw * 1.5, eB.c.y + eB.ty * eB.hw * 1.5, Rt[steps].x, Rt[steps].y); g.lineWidth = 5; g.stroke();
    for (let i = steps; i > 0; i -= 9){ const j3 = Math.max(0, i - 9), pts = []; for (let k = i === steps ? steps : i + 1; k >= j3; k--) pts.push(Rt[k]); seg(pts, (i + j3) / 2 / steps); }
    g.beginPath(); g.moveTo(tB.x, tB.y); g.quadraticCurveTo(tB.c.x - tB.tx * tB.hw * 2.2, tB.c.y - tB.ty * tB.hw * 2.2, L[0].x, L[0].y); g.lineWidth = sw(0); g.stroke();
    g.restore();
  }
}
// ドリブルの進み具合：p＝0 左手〜1 右手、fl＝0 手もと〜1 床（まんなかで床にバウンド）
function dribblePhase(t, seed){ const u = (t * 1.15 + seed) % 2, p = u < 1 ? u : 2 - u; return { p, fl: 1 - Math.abs(2 * p - 1) }; }
// 毛糸玉（中心 x, y・大きさ k・回転 rot）
function drawYarn(g, x, y, k, rot){
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  g.lineCap = 'round'; g.strokeStyle = '#df5f92'; g.lineWidth = 2.4;
  g.beginPath(); g.moveTo(8, 7); g.bezierCurveTo(17, 13, 26, 11, 27.5, 16.5); g.bezierCurveTo(28.6, 21, 24.2, 23.4, 22.2, 20.4); g.bezierCurveTo(20.6, 18, 22.4, 15.6, 24.3, 16.6); g.stroke();
  g.beginPath(); g.arc(0, 0, 13, 0, 6.283); fillStroke(g, '#f79ec1', 3.2);
  g.save(); g.beginPath(); g.arc(0, 0, 13, 0, 6.283); g.clip(); g.strokeStyle = '#df5f92'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(-14, -5); g.quadraticCurveTo(-2, -12.5, 14, -6); g.moveTo(-14, 3); g.quadraticCurveTo(0, -4, 14, 2); g.moveTo(-3.5, -14); g.quadraticCurveTo(-12, 1, -3, 14); g.stroke();
  g.restore(); g.restore();
}
// ---- フクロウのパーツ ----
// 翼（胴の後ろ）：上のふちはなめらかな山、下のふちは根元が小さく先ほど大きい羽のなみなみ。flap で根元を支点にバサバサ
function drawOwlWings(g, H, body, bodyCx, bodyCy, A, flap, spikes, spikeCol){
  const hS = (H.size ?? 100) / 100, hAng = H.angle || 0, ob = (H.bulge ?? 100) / 100, hSp = (H.spacing || 0) / hS, outer = g.getTransform();
  const st = [[41, 10.5], [34, 11], [27.5, 10.4], [21, 9.3], [15, 8.1], [9.5, 6.7], [4, 5.3]];
  for (const sd of [-1, 1]){
    const xf = () => { g.translate(H.posX || 0, H.posY || 0); g.translate(bodyCx, bodyCy); g.scale(hS, hS); g.translate(-bodyCx, -bodyCy);
      g.translate(bodyCx + sd * (body.W / 2 + 1 + hSp), bodyCy - body.H * 0.02); g.rotate(sd * (hAng - flap) * D2R); g.scale(sd, 1); };
    if (spikes){ // トゲトゲ：翼の上のふちからトゲ（根元は翼に隠れる）
      g.save(); xf(); const len = 9 + 5 * spikes;
      for (const [x, y, a] of [[18, -13.5, -0.35], [30, -14.3, 0.05], [41, -10.5, 0.55]]){
        const dx = Math.sin(a), dy = -Math.cos(a);
        g.beginPath(); g.moveTo(x - 4.5, y + 3); g.lineTo(x + dx * len, y + dy * len); g.lineTo(x + 4.5, y + 3); g.closePath();
        g.setTransform(outer); g.lineJoin = 'round'; fillStroke(g, spikeCol, 3.5); g.restore(); g.save(); xf();
      }
      g.restore();
    }
    g.save(); xf();
    g.beginPath(); g.moveTo(0, 1); g.bezierCurveTo(3, -9, 16, -15.5, 29, -14.5); g.bezierCurveTo(39, -13.8, 46, -7, 46.5, 0.5); g.bezierCurveTo(46.8, 5.5, 44.5, 9, 41, 10.5);
    for (let i = 0; i < st.length - 1; i++){ const p0 = st[i], p1 = st[i + 1], mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2, dep = (1.2 + 7.4 * (mx / 46)) * (0.45 + 0.55 * ob); g.quadraticCurveTo(mx, my + dep, p1[0], p1[1]); }
    g.quadraticCurveTo(1.8, 4.2, 0, 1); g.closePath();
    g.setTransform(outer); g.lineJoin = 'round'; fillStroke(g, A.fur, 4); g.restore();
  }
}
// ランタン（ぶら下げ）：(x, y) が 輪っかのてっぺん（ヒモの先）。ang で そこを支点に揺れる。glow で まわりがぼんやり光る
function drawLantern(g, x, y, k, ang, glow){
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(k, k); g.translate(0, 23.2); // ここから先は ランタンの中心が原点
  if (glow > 0){ const gr = g.createRadialGradient(0, 3, 6, 0, 3, 42); gr.addColorStop(0, `rgba(255,214,110,${0.95 * glow})`); gr.addColorStop(1, 'rgba(255,214,110,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 3, 42, 0, 6.283); g.fill(); }
  g.lineJoin = 'round'; g.lineCap = 'round';
  g.beginPath(); g.arc(0, -19, 4.2, 0, 6.283); g.strokeStyle = INK; g.lineWidth = 2.8; g.stroke();
  g.beginPath(); g.moveTo(0, -15); g.lineTo(0, -12); g.stroke();
  g.beginPath(); g.moveTo(-9, -8); g.lineTo(9, -8); g.lineTo(6.5, -12.5); g.lineTo(-6.5, -12.5); g.closePath(); fillStroke(g, '#37424e', 2.8);
  g.beginPath(); g.arc(0, 3, 13.5, 0, 6.283); fillStroke(g, '#ffdf9e', 3.2);
  ell(g, 0, 3, 7.5, 9.5); g.fillStyle = glow > 0 ? '#ffb347' : '#ffc46b'; g.fill(); ell(g, 0, 3, 3.6, 5.2); g.fillStyle = '#fff3c4'; g.fill();
  g.strokeStyle = '#37424e'; g.lineWidth = 2.2;
  g.beginPath(); g.moveTo(-6.8, -9); g.quadraticCurveTo(-10, 3, -6.8, 15); g.moveTo(6.8, -9); g.quadraticCurveTo(10, 3, 6.8, 15); g.stroke();
  g.beginPath(); g.moveTo(-7.5, 13.5); g.lineTo(7.5, 13.5); g.lineTo(5.5, 18); g.lineTo(-5.5, 18); g.closePath(); fillStroke(g, '#37424e', 2.8);
  g.restore();
}
// ---- ヒヨコのパーツ ----
// しっぽ：体の後ろ側から ぴょこっと立つ房（根元が支点）
function drawDuckTail(g, T, body, bodyCx, bodyCy, A, angle){
  const S = (T.size ?? 100) / 100, outer = g.getTransform();
  g.save(); g.translate(T.posX || 0, T.posY || 0); g.translate(bodyCx + body.W * 0.46, bodyCy + body.H * 0.05); g.rotate(angle * D2R); g.scale(S, T.flip ? -S : S);
  g.beginPath(); g.moveTo(-3, 3); g.quadraticCurveTo(-16, -4, -19, -24); g.quadraticCurveTo(-7, -16, -4, -32); g.quadraticCurveTo(4, -17, 11, -22); g.quadraticCurveTo(13, -6, 6, 3); g.closePath();
  g.setTransform(outer); g.lineJoin = 'round'; fillStroke(g, A.fur, 4.5 * S); g.restore();
}
// 手：天使の羽の形の小さな翼（体の横から内側へ）。ぱたぱた動く
function drawWingHands(g, H, body, bodyCx, bodyCy, A, hy, up){
  const hS = (H.size ?? 100) / 100, hAng = H.angle || 0, gb = (H.bulge ?? 100) / 100, hSp = (H.spacing || 0) / hS, outer = g.getTransform();
  const wL = 38, wH = 27 + 7 * gb, wSc = (0.10 + 0.13 * gb) * wH;
  for (const sd of [-1, 1]){
    g.save(); g.translate(H.posX || 0, H.posY || 0); g.translate(bodyCx, bodyCy); g.scale(hS, hS); g.translate(-bodyCx, -bodyCy);
    g.translate(bodyCx + sd * (body.W / 2 + 1 + hSp), bodyCy - body.H * 0.02); g.rotate(sd * (hAng - hy(sd) * 5 * (1 - (up || 0)) + 55 * (up || 0)) * D2R); g.scale(-sd, 1);
    g.beginPath(); g.moveTo(0, 3);
    g.bezierCurveTo(-2, -wH * 0.52, wL * 0.22, -wH * 0.98, wL * 0.55, -wH * 0.94);
    g.bezierCurveTo(wL * 0.86, -wH * 0.90, wL * 1.03, -wH * 0.62, wL * 0.99, -wH * 0.30);
    g.quadraticCurveTo(wL * 0.835, -wH * 0.17 + wSc, wL * 0.68, -wH * 0.04);
    g.quadraticCurveTo(wL * 0.53, wH * 0.01 + wSc, wL * 0.38, wH * 0.06);
    g.quadraticCurveTo(wL * 0.23, wH * 0.08 + wSc, wL * 0.08, wH * 0.10);
    g.quadraticCurveTo(wL * 0.02, wH * 0.02, 0, 3); g.closePath();
    g.setTransform(outer); g.lineJoin = 'round'; fillStroke(g, A.fur, 4); g.restore();
  }
}
// マロ眉：目の中心から決まった高さ。反対側は左右対称（mirror）
function drawBrows(g, bw, lx, rx, eyeY, dAng){
  const sp = bw.spacing || 0, flip = bw.mirror === false ? 1 : -1;
  g.fillStyle = INK;
  for (const it of bw.items || []){
    const rxB = 11 * (it.w ?? 100) / 100, ryB = 4.6 * (it.h ?? 100) / 100 * (it.thick ?? 100) / 100, by = eyeY - 16 + (bw.posY || 0) + (it.dy || 0), a = (it.angle || 0) + dAng;
    ell(g, lx - sp + (it.dx || 0), by, rxB, ryB, a * D2R); g.fill();
    ell(g, rx + sp + (it.dx || 0) * flip, by, rxB, ryB, a * flip * D2R); g.fill();
  }
}
// クチバシ（ふつう＝上下2枚）：下を先に、上を重ねる。open で下のクチバシが下がり、上が少し持ち上がる
function drawBill(g, B, cx, noseY, A, open){
  const wF = (B.w ?? 100) / 100, hF = (B.h ?? 100) / 100, pt = (B.point ?? 50) / 100, domeF = (B.dome || 0) / 100;
  g.lineJoin = 'round';
  g.save(); g.translate(B.lowPosX || 0, (B.lowPosY || 0) + 5 * open);
  ell(g, cx, noseY + 8 * hF, 15 * wF, 6.5 * hF * (1 + 0.15 * open)); fillStroke(g, A.billLow || '#f28c13', 3.2); g.restore();
  const uhw = 22 * wF, uTY = noseY - 7 * hF, uSideY = noseY + 0.5 * hF;
  g.save(); g.translate(B.upPosX || 0, (B.upPosY || 0) - 1.5 * open);
  g.beginPath(); g.moveTo(cx - uhw, uSideY);
  g.quadraticCurveTo(cx - uhw, uTY, cx - uhw * 0.55, uTY);
  g.quadraticCurveTo(cx, noseY - (9 + 5 * domeF) * hF, cx + uhw * 0.55, uTY);
  g.quadraticCurveTo(cx + uhw, uTY, cx + uhw, uSideY);
  g.quadraticCurveTo(cx, noseY + (3.5 + 3 * pt) * hF, cx - uhw, uSideY); g.closePath();
  fillStroke(g, A.bill || '#f59a23', 3.4); g.restore();
}
// あほ毛3本（ゆらゆら）
// dx・sc：ツノがあるときは ツノの右へずらして小さく（根元は その位置の頭のてっぺんに合わせる）
function drawCowlick(g, cx, top, t, head, dx, sc){
  dx = dx || 0; sc = sc || 1;
  if (dx && head){ const tx = cx + dx + 4 * sc; let best = null; for (const p of head.pts) if (p[1] < head.cy && (!best || Math.abs(p[0] - tx) < Math.abs(best[0] - tx))) best = p; top = best[1]; }
  g.strokeStyle = INK; g.lineWidth = 3 * Math.sqrt(sc); g.lineCap = 'round';
  const hairs = [[-4, 7, -10, -9, -2, -16], [3, 6, 3, -10, 10, -15], [9, 8, 15, -4, 18, -11]];
  hairs.forEach(([x0, y0, qx, qy, x1, y1], i) => {
    const sw = 2.2 * Math.sin(t * 3 + i * 1.3), X = v => cx + dx + v * sc, Y = v => top + (v - 2) * sc + 2;
    g.beginPath(); g.moveTo(X(x0), Y(y0)); g.quadraticCurveTo(X(qx + sw * 0.5), Y(qy), X(x1 + sw), Y(y1)); g.stroke();
  });
}
// サングラス（星形レンズ）：頭のてっぺんに乗せる。down で目にかける
function drawSunglasses(g, P, head, frame){
  const cx = head.cx, cy = head.top - 1, k = (P.size ?? 100) / 100;
  g.save(); g.translate(P.posX || 0, P.posY || 0); g.translate(cx, cy); g.rotate((P.angle || 0) * D2R); g.scale(k, k); g.translate(-cx, -cy);
  g.lineCap = 'round'; g.lineJoin = 'round';
  const star = (x, y, R, r, rot) => { g.beginPath(); for (let i = 0; i < 10; i++){ const a = (rot - 90 + i * 36) * D2R, rr = i % 2 ? r : R; g.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); } g.closePath(); };
  g.strokeStyle = INK; g.lineWidth = 4;
  g.beginPath(); g.moveTo(cx - 29, cy - 5); g.lineTo(cx - 40, cy + 8); g.moveTo(cx + 29, cy - 5); g.lineTo(cx + 40, cy + 8); g.stroke();
  const bridge = () => { g.beginPath(); g.moveTo(cx - 6, cy - 6); g.quadraticCurveTo(cx, cy - 10.5, cx + 6, cy - 6); };
  bridge(); g.lineWidth = 7; g.stroke(); bridge(); g.strokeStyle = frame; g.lineWidth = 4; g.stroke();
  const lx = cx - 17, rx = cx + 17, ly = cy - 1;
  star(lx, ly, 17, 10.5, -12); fillStroke(g, frame, 3.4); star(rx, ly, 17, 10.5, 12); fillStroke(g, frame, 3.4);
  g.fillStyle = '#262b33'; star(lx, ly, 11.5, 7, -12); g.fill(); star(rx, ly, 11.5, 7, 12); g.fill();
  g.globalAlpha = 0.85; g.fillStyle = '#fff'; for (const x of [lx, rx]){ g.beginPath(); g.arc(x - 3.5, ly - 4.5, 2.4, 0, 6.283); g.fill(); }
  g.globalAlpha = 0.5; g.strokeStyle = '#fff'; g.lineWidth = 2; for (const x of [lx, rx]){ g.beginPath(); g.moveTo(x + 1, ly + 5); g.lineTo(x + 5.5, ly - 1); g.stroke(); }
  g.restore();
}
function drawFigure(g, def, s, A, ext, t, seed){
  const cx = 160, headCy = 148;
  // モグモグ：ときどき数秒、口・歯・ほっぺが一緒に動く（chew>0 で口が横に伸び、ほっぺはすぼまる）
  // あくび（mouthAnim:'yawn'）：ときどき口をゆっくり開けて閉じる。yawn 0＝閉じている〜1＝いちばん開く
  const yawnMode = def.mouthAnim === 'yawn';
  const chewOn = yawnMode || def.mouthAnim === 'none' ? 0 : C(Math.sin(t * 0.8 + seed) * 3, 0, 1), chew = Math.sin(t * 13) * chewOn;
  const yawn = yawnMode ? Math.pow(Math.max(0, Math.sin(t * (def.yawnSpeed || 0.7) + seed)), def.yawnSpeed ? 4 : 3) : 0;
  // ほっぺは もとのふくらみが最大。モグモグ中・あくび中だけ すぼめる方向へ（0〜1）
  const squeeze = yawnMode ? yawn * 0.5 : (chewOn + chew) / 2;
  s.contour.cheekPouch = C((s.contour.cheekPouch || 0) - 12 * squeeze, 0, 100);
  const head = headGeom(s.contour, cx, headCy);
  const bodyCx = cx + s.body.posX, bodyCy = head.bottom - 14 + 92 * s.body.height / 100 / 2 + s.body.posY;
  const body = bodyGeom(s.body, bodyCx, bodyCy);
  g.lineJoin = 'round'; g.lineCap = 'round';
  // しっぽ：mirror＝基準角度〜反対側まで ぶんぶん / around＝基準角度のまわりで ゆらゆら
  if (s.tail){
    const sw = def.tailSwing || { mode: 'mirror' };
    if (def.tailKind === 'pompom') drawPompomTail(g, s.tail, body, bodyCx, bodyCy, t, seed);
    else if (def.tailKind === 'duck') drawDuckTail(g, s.tail, body, bodyCx, bodyCy, A, (s.tail.angle || 0) + 9 * Math.sin(t * 4.2 + seed)); // ヒヨコ：ぴこぴこ小刻みに
    // ドラゴン：曲がりは変えず（外へ伸ばさない）、根元を支点に角度だけ大きく素早く振る（少し体の下側寄り）
    else if (def.tailKind === 'elephant') drawElephantTail(g, s.tail, body, bodyCx, bodyCy, A, (s.tail.angle || 0) + 12 * Math.sin(t * 2 + seed));
    else if (def.tailKind === 'dragon') drawDragonTail(g, s.tail, bodyCx, bodyCy, A, (s.tail.angle || 0) - 18 + (sw.amp || 20) * Math.sin(t * 2.8 + seed), s.tail.bend ?? 100, ext.spikes, ext.hornCol);
    else if (def.tailKind === 'cat') drawCatTail(g, s.tail, bodyCx, bodyCy, A, (s.tail.angle || 0) + (sw.amp || 20) * 0.4 * Math.cos(t * 1.3 + seed), Math.sin(t * 1.7 + seed));
    else drawSquirrelTail(g, s.tail, bodyCx, bodyCy, A, (s.tail.angle || 0) * Math.cos(t * 3.4 + seed), ext.spikes, ext.hornCol);
  }
  if (s.wing) drawWings(g, s.wing, body, bodyCx, bodyCy, A, t, seed, ext.wingSpikes || 0, ext.hornCol); // 翼は胴の後ろ
  // 首かしげ（フクロウ）：ときどき 顔（頭まるごと）を左右にかしげて止まる。首もと（頭の下のまんなか）が支点
  let tilt = 0;
  if (def.headTilt){ const ph = (t * 0.13 + seed * 0.23) % 1, ss = v => { v = C(v, 0, 1); return v * v * (3 - 2 * v); };
    tilt = 15 * D2R * (ss((ph - 0.05) / 0.06) - ss((ph - 0.3) / 0.06) - ss((ph - 0.55) / 0.06) + ss((ph - 0.8) / 0.06)); }
  const tpx = cx, tpy = head.bottom - 6;
  const tiltOn = () => { g.save(); if (tilt){ g.translate(tpx, tpy); g.rotate(tilt); g.translate(-tpx, -tpy); } };
  tiltOn();
  drawEars(g, s, head, A, t, seed, ext);
  // ツノは耳より前、頭の後ろから生やす（根元が頭に隠れる）
  if (ext.horns === 1) drawHorn(g, cx, head.top + 10, 28 + 10 * ext.hornK, 0.15, ext.hornCol);
  if (ext.horns === 2){ drawHorn(g, cx - 17, head.top + 12, 24 + 10 * ext.hornK, -0.5, ext.hornCol); drawHorn(g, cx + 17, head.top + 12, 24 + 10 * ext.hornK, 0.5, ext.hornCol); }
  if (ext.headSpikes) drawHeadSpikes(g, head, ext.headSpikes, ext.hornCol, def.spikeStyle === 'mohawk' ? [[-0.14, 1.15], [0, 1.5], [0.14, 1.15]] : null); // 頭のトゲ（根元は頭に隠れる）。ヒヨコは まんなかに寄せてモヒカン
  g.restore();
  // フクロウの翼：胴の下の層。ふだんは小さく ゆらゆら、ときどき数秒 バサバサ（速く大きく）
  if (s.hands && s.hands.type === 'owlWing'){
    const env = C(Math.sin(t * 0.7 + seed * 1.7) * 4 - 3, 0, 1), flap = 4 * Math.sin(t * 2 + seed) + env * 26 * (0.5 + 0.5 * Math.sin(t * 17));
    drawOwlWings(g, s.hands, body, bodyCx, bodyCy, A, flap, ext.wingSpikes || 0, ext.hornCol);
  }
  // 足（胴の下から覗く）。体が浮くとき つま先が ハの字 → 真下 へ
  const F = s.feet, sp = body.W * 0.24 + (F.posX || 0), fy = bodyCy + body.H / 2 + 1 + (F.posY || 0), fs = (F.size || 100) / 100;
  // footJump:'stretch'（ゾウ）：足は回さず丸いまま、浮くときに少し下へ出て小さくなる（足を伸ばした感じ）
  const stretch = def.footJump === 'stretch', jk = jumpOf(t, seed);
  const fa = stretch ? (F.angle || 0) : (F.angle || 0) + (72 - (F.angle || 0)) * jk;
  const fyD = stretch ? fy + 5 * jk : fy, fsD = stretch ? fs * (1 - 0.14 * jk) : fs;
  for (const sd of [-1, 1]){
    if (s.feetClaws){ // 足の爪：つま先の下側から3本（根元は足に隠れる）
      g.save(); g.translate(bodyCx + sd * sp, fy); g.rotate(sd * fa * D2R);
      for (const lx of [-6, 0, 6]){ g.beginPath(); g.moveTo((lx - 2.8) * fs, 4.5 * fs); g.lineTo((lx + 2.8) * fs, 4.5 * fs); g.lineTo((lx + sd * 1.2) * fs, 14 * fs); g.closePath(); g.lineJoin = 'round'; fillStroke(g, '#fff', 1.8); }
      g.restore();
    }
    ell(g, bodyCx + sd * sp, fyD, 12 * fsD, 6.5 * fsD, sd * fa * D2R); fillStroke(g, A.foot || A.fur, 4);
  }
  // 胴：塗り → おなか（胴で切り抜き） → 輪郭線
  const BL = s.belly || {};
  g.save(); g.translate(bodyCx, bodyCy); g.rotate(s.body.angle * D2R); g.translate(-bodyCx, -bodyCy);
  if (s.bodyWool) drawWoolBack(g, { cx: bodyCx, top: bodyCy - body.H / 2, W: body.W, H: body.H }, { size: s.bodyWool.size, thick: 100, bump: s.bodyWool.bump, posX: s.bodyWool.posX, posY: s.bodyWool.posY }, A.wool || '#fff', false, ext.sparkle ? t + 0.5 : null); // ヒツジ：体そのものがモコモコ
  else { poly(g, body.pts); g.fillStyle = A.fur; g.fill(); }
  g.save(); poly(g, body.pts); g.clip();
  const bS = (BL.size ?? 100) / 100, brx = body.W * 0.20 * bS * (BL.w ?? 100) / 100, bry = body.H * 0.26 * bS, bCx = bodyCx + (BL.posX || 0), bCy = bodyCy + body.H * 0.16 + (BL.posY || 0);
  ell(g, bCx, bCy, brx, bry); g.fillStyle = A.belly; g.fill();
  // おなかの ▲ 羽模様（フクロウ）：上・中・下の3段、各段の数は triTop / triMid / triBot
  const rows = [BL.triTop || 0, BL.triMid || 0, BL.triBot || 0];
  if (rows[0] + rows[1] + rows[2] > 0){
    g.globalAlpha = 0.3; g.fillStyle = A.dark;
    rows.forEach((n, r) => { for (let i = 0; i < n; i++){ const x = bCx + (i - (n - 1) / 2) * brx * 0.34, y = bCy + (r - 1) * bry * 0.45; g.beginPath(); g.moveTo(x - 5.5, y - 3.5); g.lineTo(x + 5.5, y - 3.5); g.lineTo(x, y + 4); g.closePath(); g.fill(); } });
    g.globalAlpha = 1;
  }
  g.restore();
  if (!s.bodyWool){ poly(g, body.pts); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); }
  g.restore();
  // 手：左右ばらばらに上下（どんぐりを持つときは小さく揺らし、どんぐりも一緒に動かす）
  // サングラス（ヒヨコ）：sgHold＝ふだん手に持つ / sgHead＝ふだん頭の上（とても慎重）。どちらも ときどき目にかける（sgUp 0＝ふだんの位置〜1＝目）
  let sgUp = 0;
  if (s.sgHold || s.sgHead){ const ph = (t * 0.12 + seed * 0.31 + (s.sgHead ? 0.5 : 0)) % 1, u = ph < 0.07 ? ph / 0.07 : ph < 0.32 ? 1 : ph < 0.39 ? 1 - (ph - 0.32) / 0.07 : 0; sgUp = u * u * (3 - 2 * u); }
  const sgPose = k => { // ふだんの位置と目の位置（レンズが目に重なる）をなめらかにつなぐ
    const eY = head.cy - head.H * 0.10 + (s.eye.posY || 0) + 13, eS = head.W * 0.235 * (s.eye.spacing || 100) / 100 / 17;
    const eye = { size: eS * 100, posX: 0, posY: eY - (head.top - 1) + eS, angle: 0 };
    if (s.sgHead){ const P = s.itemP || {}; return { size: L(P.size ?? 100, eye.size, k), posX: L(P.posX || 0, 0, k), posY: L(P.posY || 0, eye.posY, k), angle: L(P.angle || 0, 0, k) }; } // 頭の上から すとんと下りる
    const hX = bodyCx, hY = bodyCy + 16, hS = 0.9, sc = L(hS, eS, k), x = L(hX, head.cx, k), y = L(hY, eY, k) - 10 * Math.sin(k * Math.PI);
    return { size: sc * 100, posX: x - head.cx, posY: y - (head.top - 1) + sc, angle: L(-10, 0, k) };
  };
  const hold = s.item && s.item !== 'none' && s.item !== 'apple' && s.item !== 'sunglasses' && s.item !== 'lanternHang' && s.item !== 'yarn', amp = hold ? 1.2 : 2.6; // リンゴは手で持たず頭の上
  const hy = sd => Math.sin(t * (sd > 0 ? 3.1 : 2.3) + seed + (sd > 0 ? 0.8 : 2.4)) * amp;
  if (hold) drawItem(g, s.item, s.itemP || {}, bodyCx, bodyCy + 4 + (hy(-1) + hy(1)) / 2); // 持ち物は手より下（手で持って見える）
  if (s.item === 'sunglasses' && s.sgHold && sgUp === 0) drawSunglasses(g, sgPose(sgUp), head, s.sgColor || '#ff3355'); // 手に持っている間は 翼の下
  if (def.sheepLayer){} // ヒツジの手と毛糸玉は 頭の毛のあと（下）
  else if (s.hands && s.hands.type === 'gyoza') drawGyozaHands(g, s.hands, body, bodyCx, bodyCy, A, hy);
  else if (s.hands && s.hands.type === 'round') drawRoundHands(g, s.hands, body, bodyCx, bodyCy, A, hy);
  else if (s.hands && s.hands.type === 'wing') drawWingHands(g, s.hands, body, bodyCx, bodyCy, A, hy, s.sgHold ? Math.sin(sgUp * Math.PI) : 0);
  else if (!(s.hands && s.hands.type === 'owlWing')) for (const sd of [1, -1]){ ell(g, bodyCx + sd * 10.5, bodyCy + 5 + hy(sd), 6.8, 5.8, sd * (18 + hy(sd) * 2) * D2R); fillStroke(g, A.fur, 3.2); }
  // ヒツジ：頭のまわりの毛（輪）→ 毛糸玉 → 手。毛糸玉は 右手と左手のあいだで 床にバウンドさせてドリブル
  if (def.sheepLayer){
    if (s.wool && ext.woolSpikes) drawWoolSpikes(g, head, s.wool, ext.woolSpikes, ext.hornCol);
    if (s.wool) drawWoolBack(g, head, s.wool, A.wool || '#fff', true, ext.sparkle ? t : null);
    let handDy = () => 0, lift = 0;
    if (s.item === 'yarn'){
      const P = s.itemP || {}, k = (P.size ?? 100) / 100, r = 13 * k, Hh = s.hands || {}, hS = (Hh.size ?? 100) / 100;
      lift = 14; // ドリブル中は 手を少し上げる（ボールの上半分に 手がかぶる）
      const handX = (body.W / 2 + 10 + (Hh.spacing || 0) / hS) * hS - 2, gb = (Hh.bulge ?? 100) / 100;
      const handBot = bodyCy + (body.H * 0.30 - 24 + 24.5 * (0.8 + 0.2 * gb)) * hS + (Hh.posY || 0) - lift;
      const yTop = handBot + 7 + r * 0.3, yFloor = fy + 6.5 * fs - r + 5; // 手のひら（押し下げた位置）〜 床（足もとの影にかかる）
      const { p, fl } = dribblePhase(t, seed);
      const bx = bodyCx + L(-handX, handX, p), by = yTop + (yFloor - yTop) * fl * fl;
      handDy = sd => { const d = sd < 0 ? p : 1 - p; return 7 * Math.exp(-Math.pow(d / 0.12, 2)) - 7 * Math.exp(-Math.pow((d - 0.32) / 0.16, 2)); }; // ボールが来る前に手を上げ、触れたらグッと押し下げる
      drawYarn(g, bx, by, k, (bx - bodyCx) / 14 + (P.angle || 0) * D2R);
    }
    if (s.hands && s.hands.type === 'gyoza') drawGyozaHands(g, Object.assign({}, s.hands, { posY: (s.hands.posY || 0) - lift }), body, bodyCx, bodyCy, A, sd => lift ? handDy(sd) : hy(sd));
  }
  // 頭：塗り → 模様（頭で切り抜き） → 輪郭線（首かしげは ここから ほっぺまで）
  tiltOn();
  poly(g, head.pts); g.fillStyle = A.fur; g.fill();
  if (s.markColor === 'belly') s.markings.color = 'belly';
  drawMarkings(g, s.markings, head, A);
  poly(g, head.pts); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
  if (def.faceKind === 'duck' && !ext.headSpikes) drawCowlick(g, cx, head.top, t + seed, head, ext.horns === 1 ? 18 : ext.horns === 2 ? 27 : 0, ext.horns ? 0.62 : 1); // あほ毛（モヒカンのときは出さない）。ツノがあるときは ツノの右へ小さく
  // 顔（ヒヨコは目が高め、クチバシは目から決まった距離）
  const duckFace = def.faceKind === 'duck';
  const eyeY = duckFace ? head.cy - head.H * 0.10 + (s.eye.posY || 0) : head.bottom - head.H * 0.46 + (s.eye.posY || 0), noseY = duckFace ? eyeY + 30 : head.bottom - head.H * 0.27, mouthY = duckFace ? noseY + 8 : head.bottom - head.H * 0.13;
  const nDX = head.W * 0.235 * (s.eye.spacing || 100) / 100;
  const blink = Math.sin(t * 1.1 + seed * 7) > 0.992;
  const emod = { noLash: def.noLashOnCut && (ext.cut || 0) > 0, cut: ext.cut || 0, lid: ext.lid || 0, lidColor: A.furSolid, closed: blink || (ext.lid || 0) > 0.85 };
  drawEye(g, s.eye, cx - nDX, eyeY, false, emod); drawEye(g, s.eye, cx + nDX, eyeY, true, emod);
  if (s.brows) drawBrows(g, s.brows, cx - nDX, cx + nDX, eyeY, ext.browTilt || 0);
  if (s.whiskers.length) drawWhiskers(g, s.whiskers, head, noseY, s.whiskerStyle, t + seed);
  const f = s.face, ns = (f.noseSize || 100) / 100;
  if (s.trunk){ // ゾウ：鼻（トランク）が鼻と口の代わり。牙は鼻の後ろから
    if (s.fangs && s.fangs.show) drawTusks(g, s.fangs, f, cx, mouthY);
    // 水しぶき（spray）：ときどき鼻を振り上げて しぶきを飛ばす（攻撃っぽい動き）。それ以外は先がゆっくり揺れる
    const tipOnly = s.spray === 'tip', hookAmt = s.sprayHook || 1; // 'tip'：鼻先だけ曲げて しぶき（鼻全体は振り上げない）
    const sp = s.spray ? (t * 0.3 + seed * 0.37) % 1 : 1, up = sp < 0.07 ? sp / 0.07 : sp < 0.2 ? 1 : sp < 0.27 ? 1 - (sp - 0.2) / 0.07 : 0, upK = up * up * (3 - 2 * up);
    const tr = drawTrunk(g, s.trunk, cx, noseY, A, (s.trunk.curl || 0) + 35 * Math.sin(t * 1.4 + seed) * (1 - upK) + (tipOnly ? 0 : 95 * upK), tipOnly ? 0 : -72 * upK, s.trunkTip ? (A.tip || A.dark) : null, tipOnly ? upK * hookAmt : 0);
    if (upK > 0.6) drawSpray(g, tr, t, (upK - 0.6) / 0.4);
  } else if (duckFace && s.bill){ // ヒヨコ：クチバシが鼻と口の代わり。ときどきパクッと開ける
    const qk = def.mouthAnim === 'quack' ? Math.pow(Math.max(0, Math.sin(t * 1.3 + seed)), 10) * (0.6 + 0.4 * Math.sin(t * 22)) : 0;
    g.save(); g.translate(f.nosePosX || 0, f.nosePosY || 0); g.translate(cx, noseY); g.scale(ns, ns); g.translate(-cx, -noseY); drawBill(g, s.bill, cx, noseY, A, Math.max(0, qk)); g.restore();
  } else {
  g.save(); g.translate(f.nosePosX || 0, f.nosePosY || 0); g.translate(cx, noseY); g.scale(ns, ns); g.translate(-cx, -noseY); drawNose(g, s.nose, cx, noseY, A.beak || def.noseColor, ns, s.beak); g.restore();
  // 口は横に伸びると縦に縮む。歯・牙は大きさを変えず、上に引っ込む
  if (yawnMode){ f.chewX = 1 + 0.08 * yawn; f.chewY = 1 + 0.14 * yawn; f.toothChewDy = 0; if (s.openMouth) s.openMouth.open = yawn; }
  else { f.chewX = 1 + 0.14 * chew; f.chewY = 1 - 0.2 * chew; f.toothChewDy = -4 * Math.max(0, chew) + 1 * Math.max(0, -chew); }
  if (!def.noMouth) drawMouthParts(g, s, cx, mouthY); // フクロウはクチバシだけ（口の線なし）
  if (def.fireBreath && yawnMode && Math.sin(t * (def.yawnSpeed || 0.7) * 0.5 + seed * 0.5 + 0.8) > 0){ // ドラゴン：2回に1回 口を開けたときに 火を噴く
    const fk = C((yawn - 0.3) / 0.6, 0, 1);
    if (fk > 0){
      const mx = cx + (f.mouthPosX || 0), my = mouthY + (f.mouthPosY || 0) + 6;
      const fireLen = Math.max(20, bodyCy + body.H * 0.12 - my); // 火は真下へ、お腹のあたりまで
      const blobs = []; for (let i = 0; i <= 11; i++){ const q = i / 11, w = 0.85 + 0.15 * Math.sin(t * 31 + i * 2.3); blobs.push({ x: mx + Math.sin(t * 22 + i * 1.7) * 3 * q, y: my + 2 + q * fireLen * (0.4 + 0.6 * fk), r: (3.5 + 11 * q) * fk * w, a: 1 - Math.pow(q, 3) * 0.55 }); }
      for (const [col, kr] of [['#ff4a1c', 1.3], ['#ff9a1f', 0.95], ['#fff1a0', 0.5]]){ g.fillStyle = col; for (const b of blobs){ g.globalAlpha = b.a; ell(g, b.x, b.y, b.r * kr, b.r * kr * 0.85); g.fill(); } }
      g.globalAlpha = 1;
    }
  }
  }
  const chX = head.W * 0.335 + (f.cheekPosX || 0), chY = noseY + 7 + (f.cheekPosY || 0);
  g.fillStyle = 'rgba(242,139,160,.55)'; { const crx = 11 * (1 - 0.08 * squeeze), cry = 6.5, cdx = chX - 1 * squeeze; ell(g, cx - cdx, chY, crx, cry); g.fill(); ell(g, cx + cdx, chY, crx, cry); g.fill(); }
  if (s.wool && s.wool.frontShow !== false) drawWoolFront(g, head, s.wool, A.wool || '#fff'); // ヒツジの前髪（顔のパーツの上）
  if (s.earType === 'spiral') drawSpiralHorns(g, s, head, A.horn || '#d9b48f'); // うずまきツノは 前髪より上
  g.restore();
  // ランタン（フクロウ）：クチバシの先からヒモで下げる。ヒモの先を支点に ゆらゆら（首かしげ・バサバサで少し大きく）
  if (s.item === 'lanternHang'){
    const b = s.beak || {}, by = noseY + (b.posY || 0), topY = by - 7.5, botY = by + 11 * (b.len ?? 100) / 100, ctr = (topY + botY) / 2, tipY0 = botY <= ctr ? botY : ctr + (botY - ctr) * (b.low ?? 100) / 100;
    let sx = cx + (f.nosePosX || 0), sy = (f.nosePosY || 0) + noseY + (tipY0 - noseY) * ns;
    if (tilt){ const dx = sx - tpx, dy = sy - tpy, co = Math.cos(tilt), si = Math.sin(tilt); sx = tpx + dx * co - dy * si; sy = tpy + dx * si + dy * co; }
    const IP = s.itemP || {}, k = (IP.size ?? 100) / 100, rx0 = bodyCx + (IP.posX || 0), ry0 = bodyCy + 5 - 23.2 * k + (IP.posY || 0);
    const len = Math.hypot(rx0 - sx, ry0 - sy), swing = (7 + 5 * Math.abs(Math.sin(t * 0.7 + seed * 1.7))) * D2R * Math.sin(t * 2.3 + seed) - tilt * 0.5;
    const rx = sx + Math.sin(swing) * len, ry = sy + Math.cos(swing) * len;
    const mx = (sx + rx) / 2 + Math.cos(swing) * Math.min(3, len * 0.05), my = (sy + ry) / 2 - Math.sin(swing) * Math.min(3, len * 0.05);
    g.strokeStyle = INK; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, rx, ry); g.stroke();
    drawLantern(g, rx, ry, k, -swing, s.lanternGlow ? 0.75 + 0.25 * Math.sin(t * 3 + seed) : 0);
  }
  if (s.collar && s.collar.show) drawCollar(g, s.collar, head, body, bodyCx, bodyCy, s.body.angle);
  if (s.item === 'apple'){ // リンゴは いちばん上に描く（頭のてっぺんに乗る）。appleCount で 2個＝横並び、3個＝2個の上に1個
    const P = s.itemP || {}, k = (P.size ?? 100) / 100, n = s.appleCount || 1;
    const spots = n === 1 ? [[0, 0, 0]] : n === 2 ? [[-12, 1, -10], [12, 1, 10]] : [[-12, 1, -10], [12, 1, 10], [0, -19, 4]];
    const roll = 4.5 * Math.sin(t * 1.7 + seed); // 頭の上で 左右に少し転がる（転がった分だけ回る）。上に乗った3個目は 下と逆へ
    spots.forEach(([dx, dy, da], i) => { const o = i === 2 ? -0.7 * roll : roll; drawItem(g, 'apple', Object.assign({}, P, { posX: (P.posX || 0) + (dx + o) * k, posY: (P.posY || 0) + dy * k, angle: (P.angle || 0) + da - (n > 1 ? 16 : 0) + o / 12 * 57.3 }), head.cx, head.top - 8); });
  }
  if (s.item === 'sunglasses'){ // 目に近づいたら いちばん上（顔の上）に描く。モックそのまま（raw）は頭の上
    if (!s.sgHold && !s.sgHead) drawSunglasses(g, s.itemP || {}, head, s.sgColor || '#ff3355');
    else if (s.sgHead || sgUp > 0) drawSunglasses(g, sgPose(sgUp), head, s.sgColor || '#ff3355');
  }
  return { ground: fy + 6.5 * fs, head };
}

// =====================================================================
// 3) 診断の4軸 → ベースへの差分（ゲームの drawCreature と同じ引数）
//    ax = [きっちり0↔のびのび1, 慎重0↔大胆1, 実用0↔ロマン1, 即決0↔熟考1]
// =====================================================================
const q4 = v => v < 0.2 ? 0 : v < 0.5 ? 1 : v < 0.8 ? 2 : 3;
function hexToHsl(hex){
  const n = parseInt(hex.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let h = 0, s = 0;
  if (d){ s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s * 100, l * 100];
}
const hsl = (h, s, l) => `hsl(${h.toFixed(0)},${C(s, 0, 100).toFixed(0)}%,${C(l, 4, 97).toFixed(0)}%)`;
function hueLerp(a, b, k){ const d = ((b - a + 540) % 360) - 180; return (a + d * k + 360) % 360; }
// 色：手で決めた4色の「明るさの関係」を保ったまま段階ごとに変える
function recolor(base, tier, shiny, shinyDl){
  const out = {};
  for (const k in base){
    const [h, s, l] = hexToHsl(base[k]);
    if (shiny) out[k] = hsl(46, Math.max(s, 78), l + (shinyDl ?? 4));
    else if (tier === 0) out[k] = hsl(h, 0, 30 + l * 0.5);                       // モノクロ：はっきり灰色（白も灰色に寄せる）
    else if (tier === 1) out[k] = hsl(h, s * 1.15 + 4, l);                       // ビビッド：手で決めた色を少し鮮やかに
    else if (tier === 2) out[k] = hsl(hueLerp(h, 340, 0.85), 70, 55 + l * 0.4);   // パステル：全体をピンク寄りに
    else out[k] = hsl(hueLerp(h, 285, 0.55), s * 0.7, l + (90 - l) * 0.25);       // ニジイロの土台
  }
  out.furSolid = out.fur;
  return out;
}

function applyPersonality(def, ax, shiny){
  const s = clone(def.params);
  const [a0, a1, a2, a3] = ax;
  const neg = v => C((0.5 - v) * 2, 0, 1), pos = v => C((v - 0.5) * 2, 0, 1);
  // きっちり ↔ のびのび：角ばり / ふくらみ
  s.contour.roundness = s.contour.roundness - 45 * neg(a0);
  s.body.roundness = s.body.roundness - 45 * neg(a0);
  s.contour.width += 6 * pos(a0);
  s.contour.cheekPouch = C(s.contour.cheekPouch + 30 * pos(a0), 0, 100);
  s.body.width += 7 * pos(a0); s.body.bottomWidth += 10 * pos(a0);
  s.feet.angle = s.feet.angle - 20 * neg(a0) + 8 * pos(a0);
  // 慎重 ↔ 大胆：耳の向き・しっぽの大きさ・耳の丸み
  s.ear.angle += 22 * neg(a1) - 16 * pos(a1);
  s.ear.len += 14 * pos(a1) - 6 * neg(a1);
  if (s.tail){ s.tail.size += 12 * pos(a1) - 8 * neg(a1); }
  const hornTier = q4(a1);
  if (hornTier === 0){ s.ear.round = 85; s.ear.len -= 6; }       // マルミミ
  // ドラゴン（hornStyle:'grow'）：角そのものが ツノアリで伸びる・マルミミで ずんぐり短く。翼は大胆ほど大きく、慎重ほど小さく垂れる
  if (def.hornStyle === 'grow'){
    if (hornTier === 0) s.ear.len *= 0.75;
    if (hornTier === 2){ const k = C((a1 - 0.5) / 0.3, 0, 1); s.ear.len *= 1.15 + 0.15 * k; s.ear.thick *= 1.08; s.ear.round = Math.min(s.ear.round, 45); }
  }
  if (s.wing){ s.wing.size *= 1 + 0.15 * pos(a1) - 0.12 * neg(a1); s.wing.angle += 14 * neg(a1); }
  // 持ち物（リスはどんぐり、ネコは鈴の首輪…）は いつも付ける。種族の決め手になった荷物と結果をつなげるため
  //（以前は「とても慎重」のときだけ付けていた。careful は ランタンの光り方・サングラスの位置に使う）
  const careful = a1 < 0.25;
  if (def.cautiousItem !== 'collar') s.item = def.cautiousItem || 'none';
  // appleStack（ゾウ）：リンゴはいつも1個。慎重ほど増える（慎重で2個、とても慎重で3個）
  if (def.appleStack){ s.item = 'apple'; s.appleCount = a1 < 0.25 ? 3 : a1 < 0.5 ? 2 : 1; }
  if (s.collar) s.collar.show = def.cautiousItem === 'collar';
  // sgMode:'hand'（ヒヨコ）：サングラスはふだん手に持ち ときどき目にかける。とても慎重は ずっとかけたまま
  if (def.alwaysItem){ s.item = def.alwaysItem; s.lanternGlow = careful; } // フクロウ：ランタンはいつも。とても慎重で明るく光る
  if (def.sgMode === 'hand'){ s.item = 'sunglasses'; s.sgHead = careful; s.sgHold = !careful; }
  // トゲトゲ：リスはしっぽにトゲ、ネコは牙と爪（それ以外では出さない）
  const spiky = hornTier === 3, spikeK = spiky ? C((a1 - 0.8) / 0.2, 0, 1) + 0.01 : 0;
  // 牙・爪を診断で出し入れするのは ネコだけ（ドラゴンは もとから付いている）
  if (def.spikeStyle === 'fangsClaws'){ if (s.fangs) s.fangs.show = spiky; if (s.hands) s.hands.claws = spiky; }
  // ゾウ（hornStyle:'tusks'）：ツノの代わりに牙。ツノアリ・トゲトゲだけ出し、大胆ほど長く
  if (def.hornStyle === 'tusks' && s.fangs){ s.fangs.show = hornTier >= 2; s.fangs.len *= 0.85 + 0.35 * C((a1 - 0.5) / 0.5, 0, 1); }
  if (def.spikeStyle === 'fangsClaws' && spiky){ // トゲトゲ感が出るよう 牙・爪は大きめ、足にも爪
    if (s.fangs){ s.fangs.len *= 1.5; s.fangs.width *= 1.15; }
    if (s.hands) s.hands.clawSize = (s.hands.clawSize ?? 100) * 1.7;
    s.feetClaws = true;
  }
  // 即決 ↔ 熟考：目つき
  const sharp = C((0.4 - a3) / 0.4, 0, 1), sleepy = C((a3 - 0.6) / 0.35, 0, 1);
  const tier = q4(a2), A = recolor(def.colors, tier, shiny, def.shinyDl);
  if (def.fixedColors && (shiny || tier !== 0)) for (const kc of def.fixedColors) A[kc] = def.colors[kc];
  const [bh] = hexToHsl(def.colors.fur);
  const ext = {
    cut: sharp, lid: sleepy * 0.75 + (sleepy > 0.85 ? 0.3 : 0),
    horns: hornTier === 2 && !def.hornStyle ? (a1 >= 0.65 ? 2 : 1) : 0, hornK: C((a1 - 0.5) / 0.3, 0, 1),
    spikes: def.spikeStyle === 'tail' ? spikeK : 0, wingSpikes: def.spikeStyle === 'wings' || def.spikeStyle === 'owlWings' ? spikeK : 0, woolSpikes: def.spikeStyle === 'wool' ? spikeK : 0, earSpikes: def.spikeStyle === 'ears' ? spikeK : 0, headSpikes: def.spikeStyle === 'head' || def.spikeStyle === 'mohawk' ? spikeK : 0,
    hornCol: shiny ? '#fff2b0' : A.horn ? A.horn : spiky ? hsl((bh + 160) % 360, 45, 74) : 'hsl(45,55%,90%)',
    sparkle: shiny, dots: a3 > 0.8, browTilt: 12 * sharp - 16 * sleepy, // 眉：即決で つり上がり、熟考で下がる
    squish: pos(a0), rainbow: tier === 3 && !shiny,
  };
  return { s, A, ext };
}

// 大きさそろえ：頭のてっぺん〜足もとの高さをリスにそろえる。耳が長い動物は 耳の先までが リスの1.12倍に収まるよう さらに縮める
function figureHeight(s){
  const head = headGeom(s.contour, 160, 148), e = s.ear, vert = s.earType === 'vOnigiri' || s.earType === 'vKamaboko', wide = s.earType === 'wide', horn = s.earType === 'horn';
  const baseY = head.top + head.H * (vert ? 0.20 : 0.16) + e.posY, Ln = 54 * e.len / 100;
  const h = s.earType === 'angel' || s.earType === 'none' || s.earType === 'spiral' ? 0 : wide ? Ln * 0.85 * 1.32 : Ln * (vert ? 1.48 : horn ? 1.03 : 1); // 天使の羽の耳は横へ広がるので高さに入れない
  const ang = (wide ? 90 - Math.abs(6 + e.angle) : vert ? 7 + e.angle * 0.45 : horn ? 14 + e.angle : 32 + e.angle) * D2R;
  const bodyCy = head.bottom - 14 + 92 * s.body.height / 200 + s.body.posY, body = bodyGeom(s.body, 160, bodyCy);
  const ground = bodyCy + body.H / 2 + 1 + (s.feet.posY || 0) + 6.5 * (s.feet.size || 100) / 100;
  let top = Math.min(head.top, baseY - h * Math.cos(ang));
  if (s.wool){ const sF = (s.wool.size ?? 100) / 100; top = Math.min(top, head.top + head.H * 0.46 + (s.wool.posY || 0) - head.H * 0.60 * sF); } // 頭のモコモコも高さに入れる
  return { body: ground - head.top, total: ground - top };
}
let LWK = 1; // 線の太さの倍率（drawIkimon の間だけ 1 以外）
function fitScale(def){
  if (!def._fit){ const r = figureHeight(RISU.params), d = figureHeight(def.params); def._fit = Math.min(1, r.body / d.body, 1.12 * r.total / d.total); }
  return def._fit;
}
// ゲームの drawCreature と同じ形：(g, 種族, 中心x, 中心y, R, 4軸, 色違い, 時間)。opt.raw でベースそのまま
function drawIkimon(g, def, cx, cy, R, ax, shiny, t, opt){
  const raw = opt && opt.raw, seed = (opt && opt.seed) || 0;
  t *= def.timeScale || 1; // 動物ごとの動きの速さ（ゾウはゆっくり）
  const v = raw ? { s: clone(def.params), A: Object.assign({ furSolid: def.colors.fur }, def.colors), ext: { cut: 0, lid: 0, horns: 0, spikes: 0, sparkle: false, dots: false, squish: 0 } } : applyPersonality(def, ax, shiny);
  const fit = fitScale(def), k = R / 58 * fit;
  // 線の太さそろえ：縮めた動物（ネコ・ウサギ）は 線を 1/縮小率 倍にして、画面上の輪郭の太さをリスと同じにする
  LWK = 1 / fit;
  const lwDesc = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'lineWidth');
  if (LWK !== 1) Object.defineProperty(g, 'lineWidth', { configurable: true, get(){ return lwDesc.get.call(g) / LWK; }, set(v){ lwDesc.set.call(g, v * LWK); } });
  let res;
  try {
  g.save();
  g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.ellipse(cx, cy + R * 1.02, R * 0.85, R * 0.13, 0, 0, 6.283); g.fill();
  const dp = v.s.item === 'yarn' && def.sheepLayer ? dribblePhase(t, seed) : null; // ヒツジ：ボールが床に行くとき 体も沈む（ドリブルと一体で上下）
  const bob = dp ? (dp.fl * dp.fl - 0.5) * R * 0.09 : Math.sin(t * 2.2 + seed) * R * 0.045, sq = 1 + v.ext.squish * 0.045 * Math.sin(t * 3.2 + seed);
  g.translate(cx, cy + R * 1.0 + bob); g.scale(k / Math.sqrt(sq), k * sq);
  // 先に地面の位置だけ測って、足もとを影に合わせる
  const head = headGeom(v.s.contour, 160, 148), bodyCy = head.bottom - 14 + 92 * v.s.body.height / 200 + v.s.body.posY, body = bodyGeom(v.s.body, 160, bodyCy);
  const ground = bodyCy + body.H / 2 + 1 + (v.s.feet.posY || 0) + 6.5 * (v.s.feet.size || 100) / 100;
  g.translate(-160, -ground);
  if (v.ext.rainbow){
    const gr = g.createLinearGradient(80, 60, 250, 230);
    for (let i = 0; i <= 6; i++) gr.addColorStop(i / 6, `hsl(${i * 55},75%,74%)`);
    v.A.fur = gr; v.A.furSolid = 'hsl(300,55%,82%)'; v.A.dark = 'hsl(275,45%,64%)'; v.A.belly = 'rgba(255,255,255,.8)';
  }
  res = drawFigure(g, def, v.s, v.A, v.ext, t, seed);
  g.restore();
  } finally { delete g.lineWidth; LWK = 1; }
  // 熟考の「…」とキラキラ（画面座標）
  if (v.ext.dots){
    g.fillStyle = 'rgba(80,60,90,.6)'; const kk = (t * 1.5) % 3;
    for (let i = 0; i < 3; i++) if (i < kk){ g.beginPath(); g.arc(cx + R * (0.95 + i * 0.17), cy - R * (1.1 + i * 0.13), R * 0.05, 0, 6.283); g.fill(); }
  }
  if (v.ext.sparkle){
    const n = shiny ? 8 : 4;
    for (let i = 0; i < n; i++){
      const a = t * 0.6 + i / n * 6.283, rr = R * (1.5 + 0.1 * Math.sin(t * 3 + i)), x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.8, kk = 0.5 + 0.5 * Math.sin(t * 5 + i * 2);
      g.fillStyle = shiny ? `rgba(255,215,80,${kk})` : `rgba(255,255,255,${kk * 0.9})`;
      g.beginPath(); for (let j = 0; j < 8; j++){ const aa = j / 8 * 6.283, r2 = (j % 2 ? 0.38 : 1) * R * (0.05 + 0.08 * kk); g.lineTo(x + Math.cos(aa) * r2, y + Math.sin(aa) * r2); } g.closePath(); g.fill();
    }
  }
  return res;
}
  return { defs: { squirrel: RISU, cat: NEKO, rabbit: USAGI, dragon: DORA, elephant: ZOU, duck: HIYO, owl: FUKU, sheep: HITSUJI }, draw: drawIkimon };
})();
