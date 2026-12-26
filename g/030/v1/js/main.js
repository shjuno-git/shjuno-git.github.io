// よけて寝（Dodge & Doze）。ふりーむ版の決まり: 外のURLを書かない。1本にまとめた版は _kit/release.py が dev/yoketene_single.html に作る
const cv=document.getElementById('c'),g=cv.getContext('2d');
const off=document.createElement('canvas'),og=off.getContext('2d');
const W=360;let H=640,sc=1,ox=0;
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const TX={ja:{title:'よけて寝',logo:[[['よけて',58,'#fff6e0'],['寝',88,'#9fdcff',.13]]],story:['イノシシどうしを ごっつんさせて、寝かしつけ。','落ちた星を、空へ返しにいこう'],steps:['さそって','ドラッグでよけて','ぶつけて寝かせる'],start:'はじめる',surv:'サバイバル',again:'もう一度',home:'タイトルへ',score:'スコア',best:'ベスト',near:'ギリギリ！',lang:'English',
 news:{1:'★の岩には星のかけら。2回ぶつけて壊そう',2:'キノコ：突進が当たると爆発',3:'丸太：突進が当たると転がる',4:'しま模様：2回続けて突進'}},
en:{title:'Dodge & Doze',logo:[[['Dodge &',46,'#fff6e0']],[['Doze',66,'#9fdcff',.07]]],story:['Make the boars bonk, and off to sleep they go','Then take the fallen star back to the sky'],steps:['Lure a charge','Drag to dodge','Bump = asleep'],start:'Start',surv:'Survival',again:'Retry',home:'Title',score:'Score',best:'Best',near:'Close!',lang:'日本語',
 news:{1:'★ rocks hold star shards. Charge twice',2:'Mushroom: explodes when charged',3:'Log: rolls when charged',4:'Striped: charges twice'}}};
// 言語と音：選んだものを覚えておく。言語は初回だけブラウザの設定に合わせる
let ja,T,NEW,mute=store.get('bait-mute')==='1';
function setLang(l){ja=l==='ja';T=TX[l];NEW=T.news;document.documentElement.lang=l;document.title=T.title}
setLang(TX[store.get('bait-lang')]?store.get('bait-lang'):(navigator.language||'ja').startsWith('ja')?'ja':'en');
function resize(){const d=Math.min(devicePixelRatio||1,2),w=innerWidth,h=innerHeight;cv.width=w*d;cv.height=h*d;
 sc=Math.min(w/W,h/560);H=h/sc;ox=(w-W*sc)/2;g.setTransform(d*sc,0,0,d*sc,d*ox,0);off.width=off.height=Math.ceil(160*d*sc);og.k=d*sc}
addEventListener('resize',resize);resize();
let slept=0,state='title',shrooms=[],logs=[],booms=[],ponds=[],items=[],tg={x:0,y:0},speed=130,rocks=[],banner=null,p,foes,pops,score,best=0,wave,inv,hp,shake=0,overT=0;
// サバイバルはレベル10をクリアすると選べる。ベストは別に残す
let survival=false,bestS=+store.get('bait-best-survival')||0,cleared=store.get('bait-cleared')==='1',unlocked=false;best=+store.get('bait-best')||0;
function record(){if(survival){if(score>bestS)store.set('bait-best-survival',bestS=score)}else if(score>best)store.set('bait-best',best=score)}
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const LOCK=.45,GOAL=10;
let ac=null,out=null,vol=null;const lastS={};
function tone(at,f,d,v,type='sine',to,atk=.005){const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(v,t+atk);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.02)}
function noise(at,d,v,freq,type='lowpass',to,atk=.005){const t=ac.currentTime+at,b=ac.createBuffer(1,Math.ceil(ac.sampleRate*d),ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;fl.type=type;fl.frequency.setValueAtTime(freq,t);if(to)fl.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(v,t+atk);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl).connect(g).connect(out);s.start(t)}
const wood=(at,f,d=.16,v=.14)=>{tone(at,f,d,v,'sine',null,.002);tone(at,f*4,d*.25,v*.3);noise(at,.02,v*.4,f*3,'bandpass')};
const bell=(at,f,d=.6,v=.08)=>{tone(at,f,d,v);tone(at,f*3,d*.4,v*.25);tone(at,f*5.4,d*.15,v*.1)};
const hz=m=>440*2**((m-69)/12);
const SFX={
 aim:()=>wood(0,440,.1,.07),
 lock:()=>{wood(0,880,.09,.1);wood(.09,880,.09,.1)},
 dash:()=>noise(0,.22,.12,900,'bandpass',2600,.05),
 sleep:c=>{[523,659,784].forEach((f,i)=>wood(i*.08,f*(1+.12*(Math.min(c,6)-1)),.22,.13))},
 thud:()=>{wood(0,165,.14,.18);noise(0,.05,.1,600)},
 roll:()=>[0,1,2,3].forEach(i=>wood(i*.07,240-i*12,.09,.13)),
 boom:()=>{tone(0,300,.22,.14,'sine',900);noise(.16,.18,.14,1200,'lowpass',200)},
 item:()=>[784,988,1175,1568].forEach((f,i)=>wood(i*.06,f,.2,.11)),
 hurt:()=>{wood(0,294,.14,.15);wood(.11,220,.22,.15)},
 bounce:()=>wood(0,520,.1,.1),
 jingle:()=>{const B=.26;for(const [b,m,l] of [[0,76,1],[1,79,1],[2,84,2],[4,81,1],[5,79,1],[6,77,1],[7,76,1],[8,74,1],[9,76,2],[11,72,4],[0,60,3],[3,65,3],[6,67,3],[9,60,5]])bell(b*B,hz(m),Math.max(.25,l*B*1.6),.08)}};
function sfx(n,a){if(!ac)return;const t=ac.currentTime;if(n!=='jingle'&&t-(lastS[n]??-1)<.07)return;lastS[n]=t;if(!out){out=ac.createDynamicsCompressor();out.threshold.value=-20;out.ratio.value=12;vol=ac.createGain();vol.gain.value=mute?0:1;out.connect(vol).connect(ac.destination)}SFX[n](a)}
function aim(f,t){f.s='aim';f.t=t;f.dur=t+LOCK}
function reset(sv=false){survival=sv;p={x:W/2,y:H*.7,r:13};foes=[];rocks=[];ponds=[];shrooms=[];logs=[];booms=[];items=[];speed=sv?180:130;tg={x:p.x,y:p.y};banner=null;pops=[];score=0;slept=0;wave=sv?GOAL:0;hp=3;inv=0;spawnWave();if(sv)banner={s:ja?'サバイバル：どこまで寝かせられる？':'Survival: how many can you lull?',t:2.6};state='play'}
function mkFoe(x,y,type,t){const boss=type==='boss',big=boss||type==='big',hp=boss?8:big?2:1;
 return{x,y,r:boss?42:big?27:18,big,boss,type,used:false,hp,max:hp,s:'spawn',t,a:Math.PI/2,hit:new Set(),chain:0,near:false,dead:0,guard:0}}
function freeSpot(rad){let x,y,k=0;do{x=rnd(45,W-45);y=rnd(110,H-70)}while(k++<150&&(Math.hypot(x-p.x,y-p.y)<150||[...rocks,...ponds,...shrooms,...logs,...foes].some(q=>Math.hypot(x-q.x,y-q.y)<q.r+rad+12)));return[x,y]}
let refill=0;
function bossWave(){banner={s:ja?'眠れないヌシだ！ 何でもぶつけて寝かせよう':'The restless boss! Lull it with anything',t:3.5};refill=0;
 rocks=[{x:70,y:H*.38,r:22,hp:2},{x:W-70,y:H*.52,r:22,hp:2},{x:90,y:H*.78,r:22,hp:2}];ponds=[];booms=[];
 shrooms=[{x:W-80,y:H*.8,r:15}];logs=[{x:W/2,y:H*.5,r:19,roll:0,v:0}];foes=[mkFoe(W/2,150,'boss',1.2)];
 for(let i=0;i<2;i++)foes.push(mkFoe(...freeSpot(18),'normal',1+i*.3))}
// 壊していない★の岩と、拾っていないアイテムは、次のウェーブの★の岩として持ち越す
function spawnWave(){const carry=Math.min(3,rocks.filter(q=>q.gift).length+items.length);items=[];layoutWave();
 for(let i=0;i<carry;i++){let q=rocks.find(q=>!q.gift);if(!q){const [x,y]=freeSpot(22);q={x,y,r:22,hp:2};rocks.push(q)}q.gift=true}}
function layoutWave(){wave++;if(wave%5===0){bossWave();return}const n=Math.min(1+wave,7);banner=NEW[wave]?{s:NEW[wave],t:2.4}:null;
 rocks=[];ponds=[];shrooms=[];logs=[];booms=[];
 const place=(list,rad)=>{let x,y,k=0;do{x=rnd(55,W-55);y=rnd(140,H-90);k++}while(k<200&&(Math.hypot(x-p.x,y-p.y)<rad+55||[...rocks,...ponds,...shrooms,...logs].some(q=>Math.hypot(x-q.x,y-q.y)<rad+q.r+40)));if(k<200)list.push({x,y,r:rad,hp:2})};
 if(wave>=2)for(let i=0;i<(wave>=4?2:1);i++)place(ponds,38);
 for(let i=0;i<(wave<3?2:3);i++)place(rocks,22);if(wave%2&&rocks[0])rocks[0].gift=true;
 if(wave>=2)for(let i=0;i<(wave>=5?2:1);i++)place(shrooms,15);if(wave>=3)place(logs,19);for(const l of logs){l.roll=0;l.v=0}
 for(let i=0;i<n;i++){const big=wave>=3&&i%4==0,type=big?'big':wave>=4&&i%4==2?'twice':wave>=2&&i%4==1?'bounce':'normal';let x,y,k=0;
  do{x=rnd(40,W-40);y=rnd(90,H-60)}while(k++<120&&(Math.hypot(x-p.x,y-p.y)<170||[...rocks,...ponds,...shrooms,...logs].some(q=>Math.hypot(x-q.x,y-q.y)<q.r+30)));
  foes.push(mkFoe(x,y,type,.7+i*.25))}}
function pop(x,y,s,c){pops.push({x,y,s,c,t:.9})}
function hurtFoe(f,n=1){if(f.boss){if(f.guard>0)return;f.guard=.3}f.hp-=n;
 if(f.hp<=0){slept++;f.s='dead';f.dead=f.boss?1.8:1.2;if(f.boss){score+=1000;pop(f.x,f.y-20,'+1000','#ffe066');shake=.5;for(const o of foes)if(o!==f&&o.s!=='dead'){slept++;o.s='dead';o.dead=1.2}}}
 else if(!f.boss){f.s='dizzy';f.t=1.1}else if(f.s!=='dash'){f.s='dizzy';f.t=.8}}
function pushOut(a,q){const t=Math.atan2(a.y-q.y,a.x-q.x),m=q.r+a.r+1;a.x=q.x+Math.cos(t)*m;a.y=q.y+Math.sin(t)*m}
function hurtSheep(){if(inv)return;sfx('hurt');hp--;inv=1.5;shake=.3;if(hp<=0){state='over';overT=0;record()}}
function explode(m){shrooms.splice(shrooms.indexOf(m),1);booms.push({x:m.x,y:m.y,t:.4});shake=.35;sfx('boom');
 let n=0;for(const o of foes){if(o.s==='dead'||o.s==='spawn'||Math.hypot(o.x-m.x,o.y-m.y)>BLAST+o.r*.5)continue;n++;score+=100*n;pop(o.x,o.y,'+'+100*n,'#ffe066');hurtFoe(o,o.boss?2:1)}
 if(Math.hypot(p.x-m.x,p.y-m.y)<BLAST)hurtSheep()}
function rollLogs(dt){for(const l of logs){if(!l.v)continue;const n=Math.ceil(l.v*dt/6);
 for(let i=0;i<n&&l.v;i++){l.x+=Math.cos(l.a)*l.v*dt/n;l.y+=Math.sin(l.a)*l.v*dt/n;l.roll+=l.v*dt/n;
  for(const o of foes){if(o.s==='dead'||o.s==='spawn'||l.hit.has(o)||Math.hypot(o.x-l.x,o.y-l.y)>o.r+l.r)continue;l.hit.add(o);const pts=100*l.hit.size;score+=pts;pop(o.x,o.y,'+'+pts,'#ffe066');sfx('sleep',1);hurtFoe(o,o.boss?2:1)}
  if(Math.hypot(p.x-l.x,p.y-l.y)<p.r+l.r-3)hurtSheep();
  const m=[...shrooms].find(q=>Math.hypot(q.x-l.x,q.y-l.y)<q.r+l.r);if(m)explode(m);
  if(rocks.some(q=>Math.hypot(q.x-l.x,q.y-l.y)<q.r+l.r)||l.x<l.r||l.x>W-l.r||l.y<54+l.r||l.y>H-l.r){l.x=clamp(l.x-Math.cos(l.a)*3,l.r,W-l.r);l.y=clamp(l.y-Math.sin(l.a)*3,54+l.r,H-l.r);l.v=0}}}}
const BLAST=80;
function movePlayer(dt){const dx=tg.x-p.x,dy=tg.y-p.y,d=Math.hypot(dx,dy);if(d<.5)return;const m=Math.min(d,speed*dt);p.x+=dx/d*m;p.y+=dy/d*m;
 for(const q of [...rocks,...ponds,...shrooms,...logs.filter(l=>!l.v)])if(Math.hypot(p.x-q.x,p.y-q.y)<q.r+p.r)pushOut(p,q);p.x=clamp(p.x,p.r,W-p.r);p.y=clamp(p.y,54+p.r,H-p.r)}
function stop(f){shake=.15;sfx('thud');
 if(!f.boss&&foes.filter(o=>o.s!=='dead').length===1){score+=30;pop(f.x,f.y,'+30','#fff');hurtFoe(f)}else{f.s='dizzy';f.t=1.1}}
function update(dt){
 if(state!=='play'){overT+=dt;shake=Math.max(0,shake-dt);return}
 inv=Math.max(0,inv-dt);movePlayer(dt);rollLogs(dt);booms=booms.filter(b=>(b.t-=dt)>0);
 for(const it of items)if(Math.hypot(it.x-p.x,it.y-p.y)<p.r+14){it.got=true;if(it.k==='speed')speed=Math.min(205,speed+25);else hp=Math.min(3,hp+1);
  pop(p.x,p.y-24,{speed:ja?'速度UP！':'Speed UP!',heart:ja?'HP回復！':'HP +1!'}[it.k],'#fff');sfx('item')}
 items=items.filter(i=>!i.got);shake=Math.max(0,shake-dt);if(banner&&(banner.t-=dt)<0)banner=null;
 const winding=foes.filter(f=>f.s==='aim'||f.s==='lock'||f.s==='dash').length,max=wave<3?1:wave<6?2:3;
 let busy=winding;
 for(const f of foes){
  if(f.s==='dead'){f.dead-=dt;continue}
  f.t-=dt;f.guard=Math.max(0,f.guard-dt);
  const dx=p.x-f.x,dy=p.y-f.y,d=Math.hypot(dx,dy)||1;
  if(f.s==='spawn'){if(f.t<=0){f.s='walk';f.t=rnd(.4,1.6)}}
  else if(f.s==='walk'){f.a=Math.atan2(dy,dx);const v=(f.boss?.6:1)*(d>150?48:d<100?-30:0);f.x+=dx/d*v*dt;f.y+=dy/d*v*dt;
   if(f.t<=0&&busy<max){aim(f,(f.boss?1.3:f.big?1.1:.8)*Math.max(.65,1-Math.max(0,wave-GOAL)*.03));busy++;f.used=false;sfx('aim')}}
  else if(f.s==='aim'){f.a=Math.atan2(dy,dx);if(f.t<=0){f.s='lock';f.t=LOCK;sfx('lock')}}
  else if(f.s==='lock'){if(f.t<=0){f.s='dash';f.hit=new Set();f.chain=0;f.near=false;f.min=999;sfx('dash')}}
  else if(f.s==='dash'){const v=f.boss?430:f.big?400:480,n=Math.ceil(v*dt/8);
   for(let i=0;i<n&&f.s==='dash';i++){f.x+=Math.cos(f.a)*v*dt/n;f.y+=Math.sin(f.a)*v*dt/n;
    for(const o of foes){if(o===f||o.s==='dead'||o.s==='spawn'||f.hit.has(o))continue;
     if(Math.hypot(o.x-f.x,o.y-f.y)<o.r+f.r){f.hit.add(o);f.chain++;const pts=100*2**(f.chain-1);score+=pts;pop(o.x,o.y,'+'+pts,'#ffe066');sfx('sleep',f.chain);shake=.18;hurtFoe(o)}}
    const pd=Math.hypot(p.x-f.x,p.y-f.y)-p.r-f.r;f.min=Math.min(f.min,pd);
    if(pd<-3){f.min=-99;hurtSheep()}
    else if(!f.near&&f.min>=0&&f.min<16&&pd>f.min+6&&!inv){f.near=true;score+=50;pop(p.x,p.y-24,T.near+' +50','#9ff0ff')}
    const m=shrooms.find(q=>Math.hypot(q.x-f.x,q.y-f.y)<q.r+f.r);if(m){explode(m);if(f.s!=='dash')break}
    const lg=logs.find(q=>!q.v&&Math.hypot(q.x-f.x,q.y-f.y)<q.r+f.r);if(lg&&!f.hit.has(lg)){f.hit.add(lg);lg.a=f.a;lg.v=330;lg.hit=new Set([f]);sfx('roll')}
    const rock=rocks.find(q=>Math.hypot(q.x-f.x,q.y-f.y)<q.r+f.r);
    if(rock){rock.hp-=f.big?2:1;shake=.2;sfx('thud');
     if(rock.hp<=0){rocks.splice(rocks.indexOf(rock),1);if(rock.gift){const k=hp<3&&(speed>=205||Math.random()<.5)?'heart':speed<205?'speed':null;if(k)items.push({x:rock.x,y:rock.y,k});else{score+=200;pop(rock.x,rock.y,'+200','#ffe066')}}}
     if(f.boss){pushOut(f,rock);stop(f);hurtFoe(f)}else if(!f.big){pushOut(f,rock);stop(f)}if(f.s!=='dash')break}
    const wx=f.x<f.r||f.x>W-f.r,wy=f.y<54+f.r||f.y>H-f.r;
    if(wx||wy){f.x=clamp(f.x,f.r,W-f.r);f.y=clamp(f.y,54+f.r,H-f.r);
     if(f.type==='bounce'&&!f.used){f.used=true;if(wx)f.a=Math.PI-f.a;if(wy)f.a=-f.a;f.hit=new Set();sfx('bounce')}
     else if(f.type==='twice'&&!f.used){f.used=true;shake=.15;aim(f,.35)}
     else stop(f)}
   }}
  else if(f.s==='dizzy'){if(f.t<=0){f.s='walk';f.t=rnd(.5,1.2)}}
  if(f.s!=='dash'&&f.s!=='dead'){
   for(const q of [...rocks,...ponds,...shrooms,...logs]){const x=f.x-q.x,y=f.y-q.y,l=Math.hypot(x,y)||1,m=f.r+q.r+2;if(l<m){f.x=q.x+x/l*m;f.y=q.y+y/l*m}}
   for(const o of foes){if(o===f||o.s==='dead'||o.s==='dash')continue;const x=f.x-o.x,y=f.y-o.y,l=Math.hypot(x,y)||1,m=f.r+o.r+4;
    if(l<m){f.x+=x/l*(m-l)*.5;f.y+=y/l*(m-l)*.5}}
   f.x=clamp(f.x,f.r,W-f.r);f.y=clamp(f.y,54+f.r,H-f.r)}
 }
 foes=foes.filter(f=>f.s!=='dead'||f.dead>0);
 pops=pops.filter(q=>(q.t-=dt)>0);
 if(foes.some(f=>f.boss&&f.s!=='dead')&&foes.length===1){if((refill+=dt)>2){refill=0;for(let i=0;i<2;i++)foes.push(mkFoe(...freeSpot(18),'normal',.9+i*.3));if(!shrooms.length){const [x,y]=freeSpot(15);shrooms.push({x,y,r:15})}if(rocks.length<2){const [x,y]=freeSpot(22);rocks.push({x,y,r:22,hp:2})}}}
 if(state==='play'&&!foes.length&&wave%5===0){state='clear';overT=0;unlocked=false;if(wave===GOAL&&!cleared){cleared=unlocked=true;store.set('bait-cleared','1')}pops=[];booms=[];banner=null;inv=0;last=null;tg={x:p.x,y:p.y};
  record()
  sfx('jingle')}
 else if(state==='play'&&!foes.length){if(hp<3&&wave%3==0)hp++;spawnWave()}
}
// ちぎり紙：形ごとに固定の乱数でふちをがたつかせる（毎フレーム形が変わらないように）
function seeded(n){let v=(Math.abs(Math.floor(n))%2147483646)+1;return()=>(v=v*16807%2147483647)/2147483647}
const grainCv=document.createElement('canvas');grainCv.width=grainCv.height=96;
{const q=grainCv.getContext('2d'),R=seeded(99);for(let i=0;i<700;i++){q.fillStyle=R()<.5?'rgba(255,255,255,.2)':'rgba(60,30,10,.13)';q.fillRect(R()*96,R()*96,1+R()*2,1)}}
let grain=null;
function paper(c,pts,col,sh=true){const trace=(dx,dy)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0]+dx,p[1]+dy):c.moveTo(p[0]+dx,p[1]+dy));c.closePath()};
 if(sh){trace(2,3);c.fillStyle='rgba(45,28,10,.3)';c.fill()}trace(0,0);c.fillStyle=col;c.fill();grain=grain||g.createPattern(grainCv,'repeat');c.fillStyle=grain;c.fill()}
function el(c,x,y,rx,ry,col){if(col.startsWith('rgba')){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();return}
 const R=seeded(rx*977+ry*613+x*31+y*17+5000),n=rx<5?8:rx<14?11:16,w=Math.min(5,Math.max(1,rx*.14)),pts=[];
 for(let i=0;i<n;i++){const a=i/n*6.283;pts.push([x+Math.cos(a)*(rx+(R()-.5)*w),y+Math.sin(a)*(ry+(R()-.5)*w)])}paper(c,pts,col,rx>=5)}
function card(c,x,y,w,h,col){const R=seeded(w*13+h*7),pts=[],edge=(ax,ay,bx,by)=>{const n=Math.max(2,Math.round(Math.hypot(bx-ax,by-ay)/14));for(let i=0;i<n;i++)pts.push([ax+(bx-ax)*i/n+(R()-.5)*3,ay+(by-ay)*i/n+(R()-.5)*3])};
 edge(x,y,x+w,y);edge(x+w,y,x+w,y+h);edge(x+w,y+h,x,y+h);edge(x,y+h,x,y);paper(c,pts,col)}
const ground=document.createElement('canvas');
const SKY=[['#6f5238','#7f9a55'],['#6a3f35','#a68a4c'],['#2a2b45','#496a68']];
function glow(c,lv){const n=clamp(lv||1,1,GOAL)/GOAL,l=document.createElement('canvas');l.width=W*2;l.height=Math.round(H*2);const q=l.getContext('2d');q.scale(2,2);
 q.translate(W/2,58);for(let i=0;i<9;i++){const a=.25+i*.33,len=90+n*330;paper(q,[[0,0],[Math.cos(a-.07)*len,Math.sin(a-.07)*len],[Math.cos(a+.07)*len,Math.sin(a+.07)*len]],'#ffe9a0',false)}
 star(q,0,8,12+n*22,'#ffe27a',0,false);c.save();c.beginPath();c.rect(4,58,W-8,H-64);c.clip();c.globalAlpha=.12+n*.2;c.drawImage(l,0,0,W,H);c.restore()}
function stage(){return Math.floor(((wave||1)-1)/5)%SKY.length}
function field(){const th=stage(),[edge,grass]=SKY[th]; // 背景は一度だけ描いて使い回す
 const k=2;if(ground.width===W*k&&ground.height===Math.round(H*k)&&ground.th===th&&ground.lv===wave)return;ground.th=th;ground.lv=wave;ground.width=W*k;ground.height=Math.round(H*k);const c=ground.getContext('2d');c.scale(k,k);const R=seeded(3);
 c.fillStyle=edge;c.fillRect(0,0,W,H);card(c,4,56,W-8,H-60,grass);
 for(let i=0;i<5000;i++){c.fillStyle=R()<.5?'rgba(30,50,10,.12)':'rgba(220,240,170,.1)';c.fillRect(8+R()*(W-16),60+R()*(H-68),2,1.5)}
 for(let i=0;i<34;i++){const x=20+R()*(W-40),y=80+R()*(H-105);paper(c,[[x-7,y-6],[x-2,y-2],[x,y-11],[x+3,y-2],[x+8,y-7],[x+3,y+2],[x-3,y+2]],i%2?'#a8bd6a':'#5f7c3c',false)}
 if(wave<=GOAL)glow(c,wave)}
// まとめて透明度を下げる：別キャンバスに1枚の絵として描いてから重ねる
function faded(x,y,a,draw){og.setTransform(1,0,0,1,0,0);og.clearRect(0,0,off.width,off.height);og.setTransform(og.k,0,0,og.k,80*og.k,80*og.k);draw(og);
 g.globalAlpha=a;g.drawImage(off,x-80,y-80,off.width/og.k,off.height/og.k);g.globalAlpha=1}
function zz(c,x,y,n){const t=performance.now()/1000;c.font='bold 13px sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=3;c.lineJoin='round';
 for(let i=0;i<n;i++){const k=(t*.8+i/n)%1,zx=x+k*14,zy=y-k*20;c.strokeStyle='#4a3b36';c.strokeText('z',zx,zy);c.fillStyle='#fff6e0';c.fillText('z',zx,zy)}}
function star(c,x,y,R,col,rot=0,sh=true){const p=[];for(let i=0;i<10;i++){const a=rot-Math.PI/2+i*Math.PI/5,d=i%2?R*.45:R;p.push([x+Math.cos(a)*d,y+Math.sin(a)*d])}paper(c,p,col,sh)}
function boar(c,f){const r=f.r,flip=Math.cos(f.a)<0?-1:1,shk=f.s==='lock'?rnd(-2,2):0;c.save();c.translate(shk,0);
 el(c,0,r*.75,r*.95,r*.35,'rgba(0,0,0,.25)');c.scale(flip,1);
 const body=(f.type==='normal'||f.big)&&(f.s==='lock'||f.s==='dash')?'#b4472f':f.big?'#66462f':f.type==='bounce'?'#8a5578':f.type==='twice'?'#46718c':'#99653c';
 el(c,-r*.45,r*.65,r*.2,r*.3,'#3c2a20');el(c,r*.4,r*.65,r*.2,r*.3,'#3c2a20');
 el(c,0,0,r,r*.82,body);el(c,r*.28,-r*.72,r*.22,r*.3,body);el(c,r*.72,r*.18,r*.42,r*.34,'#d9a58a');
 if(f.type==='bounce'){c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();for(let a=0;a<13;a+=.3){const q=a/13*r*.5,x=-r*.3+Math.cos(a)*q,y=Math.sin(a)*q;a?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}
 if(f.type==='twice'){c.strokeStyle='#fff';c.lineWidth=r*.17;for(const x of [-.5,-.12]){c.beginPath();c.moveTo(r*x,-r*.65);c.lineTo(r*x,r*.55);c.stroke()}}
 el(c,r*.82,r*.14,r*.06,r*.1,'#5a3326');el(c,r*.57,r*.45,r*.09,r*.2,'#fff');
 if(f.s==='dizzy'){c.strokeStyle='#201510';c.lineWidth=2.2;c.beginPath();c.moveTo(r*.34,-r*.36);c.lineTo(r*.56,-r*.2);c.lineTo(r*.34,-r*.04);c.stroke()}
 else if(f.s==='dead'){c.strokeStyle='#201510';c.lineWidth=2;c.beginPath();c.moveTo(r*.3,-r*.22);c.quadraticCurveTo(r*.46,-r*.02,r*.62,-r*.22);c.stroke()}
 else el(c,r*.45,-r*.2,r*.1,r*.13,'#201510');
 c.restore();
 if(f.s==='dead')zz(c,r*.3*flip,-r*.9,3);
 if(f.s==='dizzy'){const t=performance.now()/160;for(let i=0;i<3;i++){const a=t+i*2.094;el(c,r*.3*flip+Math.cos(a)*r*.55,-r*1.05+Math.sin(a)*r*.18,3.5,3.5,'#f4ead2')}}
 if(f.big&&!f.boss&&f.hp<2){c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(-8,-r);c.lineTo(0,-r*.55);c.lineTo(-4,-r*.2);c.stroke()}}
function sheep(c){el(c,0,11,13,5,'rgba(0,0,0,.25)');el(c,-5,10,3,5,'#333');el(c,5,10,3,5,'#333');
 const w=[];for(let i=0;i<32;i++){const a=i/32*6.283,k=i%4===0?.8:i%4===2?1.08:1;w.push([Math.cos(a)*15*k,Math.sin(a)*13.5*k])}paper(c,w,'#f6efdc');
 el(c,0,2,7,7,'#4a3b36');el(c,-3,0,1.6,2,'#fff');el(c,3,0,1.6,2,'#fff')}
// 道すじ。先端まで伸びきった瞬間に突進する
function path(f){let x=f.x,y=f.y,c=Math.cos(f.a),sn=Math.sin(f.a),b=f.type==='bounce'?1:0;const pts=[[x,y]];
 for(let i=0;i<900;i++){x+=c*4;y+=sn*4;if(((!f.big||f.boss)&&rocks.some(q=>Math.hypot(q.x-x,q.y-y)<q.r+f.r)))break;
  const wx=x<f.r||x>W-f.r,wy=y<54+f.r||y>H-f.r;if(wx||wy){x=clamp(x,f.r,W-f.r);y=clamp(y,54+f.r,H-f.r);pts.push([x,y]);if(!b)return pts;b--;if(wx)c=-c;if(wy)sn=-sn}}
 pts.push([x,y]);return pts}
function walk(pts,step,len,fn){let d=step*.9;for(let i=1;i<pts.length;i++){const [ax,ay]=pts[i-1],[bx,by]=pts[i],l=Math.hypot(bx-ax,by-ay),a=Math.atan2(by-ay,bx-ax);
 for(;d<=l;d+=step,len-=step){if(len<step*.9)return;fn(ax+Math.cos(a)*d,ay+Math.sin(a)*d,a)}d-=l}}
function chevron(x,y,a,h,col,edge){g.save();g.translate(x,y);g.rotate(a);const p=[[-12,-h],[1,-h*.9],[14,0],[0,h*.95],[-13,h],[1,0]];
 paper(g,p,col);if(edge){g.strokeStyle='#fff6e0';g.lineWidth=2.5;g.stroke()}g.restore()}
function line(f){const pts=path(f),lock=f.s==='lock',k=clamp(1-(f.t+(lock?0:LOCK))/f.dur,0,1),h=f.r*.95;let total=0;
 for(let i=1;i<pts.length;i++)total+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
 walk(pts,28,total,(x,y)=>el(g,x,y,3.5,3.5,lock?'#c8432c':'#f3dc8a'));
 walk(pts,28,total*k,(x,y,a)=>chevron(x,y,a,h,lock?'#cf4a30':'#e9bd4e',lock))}
const INK={'#fff':'#3b2c22','#ffe066':'#9a5806','#9ff0ff':'#175f75','#ff5040':'#b92d1b','#cfe3b8':'#46642a','#f4ead2':'#f4ead2','#ff7a8a':'#c8324f'};
function text(s,y,z,col,x=W/2,al='center',bare=false){g.font=`bold ${z}px "Hiragino Maru Gothic ProN",sans-serif`;g.textAlign=al;g.textBaseline='middle';
 if(!bare){const w=g.measureText(s).width+14,l=al==='left'?x-7:al==='right'?x-w+7:x-w/2;card(g,Math.round(l),y-z*.75,Math.round(w),z*1.5,'#f4ead2')}
 g.fillStyle=INK[col]||col;g.fillText(s,x,y+1)}
function near(c,a,b,d){const x=b[0]-a[0],y=b[1]-a[1],t=clamp(((c.x-a[0])*x+(c.y-a[1])*y)/(x*x+y*y||1),0,1);return Math.hypot(c.x-a[0]-x*t,c.y-a[1]-y*t)<d}
function heart(x,y,full){const P=[[0,7],[-8,-1],[-7,-6],[-3,-7],[0,-3],[3,-7],[7,-6],[8,-1]].map(([a,b])=>[x+a,y+b]);paper(g,P,full?'#d8344f':'#f4ead2')}
function foeHp(f){const n=f.max;for(let i=0;i<n;i++){const x=f.x+(i-(n-1)/2)*15,y=Math.min(H-10,f.y+f.r+8);el(g,x,y,7,7,'#f4ead2');if(i<f.hp)el(g,x,y,4.5,4.5,'#d8344f')}}
function logShape(c,a,roll){c.save();c.rotate(a);card(c,-15,-27,30,54,'#a97a45');el(c,0,-27,15,7,'#d9b27a');el(c,0,-27,7,3,'#a97a45');
 c.strokeStyle='#6f4a26';c.lineWidth=2.5;for(let i=0;i<3;i++){const y=((roll+i*16)%46)-18;c.beginPath();c.moveTo(-9,y);c.lineTo(8,y+3);c.stroke()}c.restore()}
// 突進が丸太に当たる向き
function hitAngle(f,l){const v=path(f);for(let i=1;i<v.length;i++)if(near(l,v[i-1],v[i],f.r+l.r))return Math.atan2(v[i][1]-v[i-1][1],v[i][0]-v[i-1][0]);return null}
function rollEnd(l,a){let x=l.x,y=l.y;for(let i=0;i<300;i++){const nx=x+Math.cos(a)*4,ny=y+Math.sin(a)*4;if(rocks.some(q=>Math.hypot(q.x-nx,q.y-ny)<q.r+l.r)||nx<l.r||nx>W-l.r||ny<54+l.r||ny>H-l.r)break;x=nx;y=ny}return[x,y]}
function logPreview(){for(const l of logs){if(l.v)continue;for(const f of foes){if(f.s!=='aim'&&f.s!=='lock')continue;const a=hitAngle(f,l);if(a===null)continue;const [x,y]=rollEnd(l,a);
 g.setLineDash([12,9]);g.strokeStyle='#fff6e0';g.lineWidth=3;for(const k of [-27,27]){const dx=-Math.sin(a)*k,dy=Math.cos(a)*k;g.beginPath();g.moveTo(l.x+dx,l.y+dy);g.lineTo(x+dx,y+dy);g.stroke()}g.setLineDash([]);
 faded(x,y,.5,c=>logShape(c,a,0))}}}
// お祝い用：紙ふぶき・光の筋・王冠の羊
function confetti(t,n){const R=seeded(11);for(let i=0;i<n;i++){const x=R()*W,v=26+R()*44,y=54+(R()*H+t*v)%(H-60);star(g,x+Math.sin(t*1.5+i)*12,y,4+R()*5,['#ffd84a','#f4ead2','#ffe9a0','#9fd0e4'][i%4],Math.sin(t+i),false)}}
function rays(x,y,t,len){g.save();g.beginPath();g.rect(4,58,W-8,H-64);g.clip();g.translate(x,y);g.rotate(t*.25);for(let i=0;i<12;i++){g.rotate(Math.PI/6);paper(g,[[0,0],[len,-len*.11],[len,len*.11]],i%2?'#f3d77a':'#f8ecbf',false)}g.restore()}
function champion(x,y,k,t){const hop=Math.abs(Math.sin(t*3.2))*26;el(g,x,y+13*k,17*k,5*k,'rgba(0,0,0,.25)');g.save();g.translate(x,y-hop);g.scale(k,k);sheep(g);
 paper(g,[[-10,-11],[-12,-24],[-5,-18],[0,-27],[5,-18],[12,-24],[10,-11]],'#f0c23c');g.restore()}
function stars(x,y,t,dx){for(const [i,a] of [[0,-1],[1,1]])text('★',y+Math.sin(t*4+i*2)*4,26,'#ffe066',x+a*dx,'center',true)}
// 寝ている子
function sleeper(x,y,r,flip,boss){const b=Math.sin(performance.now()/600+x);g.save();g.translate(x,y);g.scale(1+b*.02,1-b*.04);boar(g,{r,a:flip<0?Math.PI:0,type:boss?'big':'normal',s:'dead',big:!!boss,boss,hp:1});g.restore()}
function nightSky(){g.fillStyle='#232744';g.fillRect(-ox/sc,0,W+2*ox/sc,H);const R=seeded(21);for(let i=0;i<40;i++)star(g,R()*W,R()*H*.62,2+R()*3+Math.sin(overT*2+i)*.8,'#f6efdc',0,false);
 el(g,W*.2,H+10,190,H*.26,'#2f4a46');el(g,W*.85,H+20,200,H*.24,'#3b5a4c')}
function drawWin(){const t=overT,k=Math.min(1,t/2.6),e=1-(1-k)**3,sx=W/2,sy=H*.62+(H*.17-H*.62)*e;nightSky();
 if(k<1)for(let i=1;i<9;i++)star(g,sx+Math.sin(i*2+t*9)*6,sy+i*20*(1-k*.5),9-i*.8,'#ffe9a0',i,false);
 else{rays(sx,sy,t,150);confetti(t-2.6,46)}
 star(g,sx,sy,30+(k>=1?Math.sin(t*3)*3:8),'#ffd84a',k<1?t*5:0);
 const hop=H*.68;champion(W/2,hop,2,k<1?0:t);sleeper(70,H*.73,27,1);sleeper(W-70,H*.73,27,-1);sleeper(W/2+78,H*.775,17,-1);
 if(t<2.2)return;
 card(g,30,H*.3,W-60,112,'#f4ead2');text(ja?'星が空にかえった！':'The star is home!',H*.3+32,27,'#b92d1b',W/2,'center',true);
 text(ja?'森はぐっすり。ゲームクリア！':'The forest sleeps. You win!',H*.3+66,17,'#ffe066',W/2,'center',true);
 text(`${T.score} ${score}　${ja?`寝かせた ${slept}匹`:`Lulled ${slept}`}`,H*.3+93,15,'#fff',W/2,'center',true);
 if(unlocked)text(ja?'サバイバルが あそべるようになった！':'Survival unlocked!',H*.3-20,15,'#ff5040');
 if(t>3)text(ja?'タップでタイトルへ':'Tap to go to the title',H*.87,17,'#9ff0ff')}
function drawWinResult(){const t=overT,m=H*.4;nightSky();rays(W/2,m-92,t,120);star(g,W/2,m-92,28+Math.sin(t*3)*3,'#ffd84a');confetti(t,50);
 card(g,28,m-44,W-56,246,'#efe2c4');
 text(ja?'寝かしつけ名人！':'Doze master!',m-12,27,'#b92d1b',W/2,'center',true);
 text(ja?'星は空で光っています':'The star shines above',m+22,15,'#ffe066',W/2,'center',true);
 text(ja?`夜ふかしの子の相手は レベル${wave-GOAL}まで`:`Survival level ${wave-GOAL}`,m+58,16,'#cfe3b8',W/2,'center',true);
 text(ja?`寝かせた数 ${slept}匹`:`Lulled ${slept}`,m+86,16,'#cfe3b8',W/2,'center',true);
 text(`${T.score} ${score}`,m+120,25,'#fff',W/2,'center',true);
 text(score>=bestS?(ja?'ベスト更新！':'New best!'):`${T.best} ${bestS}`,m+142,15,score>=bestS?'#ff5040':'#fff',W/2,'center',true);
 overButtons(m+177);champion(W/2,H*.86,1.6,t);sleeper(80,H*.87,22,1);sleeper(W-80,H*.87,22,-1)}
function drawClear(){if(wave===GOAL){drawWin();return}
 const t=overT,m=H*.34;confetti(t,18);
 card(g,34,m-44,W-68,150,'#efe2c4');
 text(ja?'ヌシはぐっすり':'The boss is asleep',m-6,27,'#9a5806',W/2,'center',true);
 text(`${T.score} ${score}`,m+38,20,'#fff',W/2,'center',true);
 text(ja?'ひと休み… ♥ぜんぶ回復':'Take a rest… ♥ restored',m+76,15,'#cfe3b8',W/2,'center',true);
 const sy=H*.66,b=Math.sin(t*2.2);el(g,W/2+20,sy+34,110,18,'#5f7c3c');sleeper(W/2+52,sy,44,-1,true);
 g.save();g.translate(W/2-48,sy+6);g.scale(2.1+b*.04,2.1-b*.05);sheep(g);g.strokeStyle='#f6efdc';g.lineWidth=1.3;for(const x of [-3,3]){el(g,x,2,2,2.5,'#4a3b36');g.beginPath();g.moveTo(x-2,2);g.quadraticCurveTo(x,4,x+2,2);g.stroke()}g.restore();
 zz(g,W/2-20,sy-25,3);
 text(wave>GOAL?(ja?`夜の見回り、レベル${wave-GOAL}まで完了！`:`Night watch: level ${wave-GOAL} done!`):(ja?'星の光は、まだ奥から…':'The starlight is still deeper in…'),H*.77,15,'#ffe066');
 if(t>1.2)text(wave>GOAL?(ja?'タップで見回りを続ける':'Tap to keep watch'):(ja?'タップで奥へ':'Tap to go deeper'),H*.85,17,'#9ff0ff')}
function big(b,z){card(g,-b.w/2,-b.h/2,b.w,b.h,b.col);text(b.s,0,z,'#3b2c22',0,'center',true)}
const inside=(b,x,y)=>Math.abs(x-b.x)<b.w/2+4&&Math.abs(y-b.y)<b.h/2+4;
const homeBtn=()=>({x:W/2+68,y:H*.4+(wave>GOAL?177:122),w:124,h:36,s:T.home,col:'#d8cdb4'});
function overButtons(y){for(const b of [{x:W/2-68,y,w:124,h:36,s:T.again,col:'#f0c23c'},homeBtn()]){g.save();g.translate(b.x,b.y);big(b,16);g.restore()}}
// 右上のボタン：音はいつでも、言語はタイトルと結果の画面だけ
function buttons(){const b=[{k:'snd',x:W-48,w:40}];if(state==='title'||state==='over')b.push({k:'lang',x:W-122,w:68});return b}
function drawButtons(){for(const b of buttons()){card(g,b.x,8,b.w,38,'#f4ead2');
 if(b.k==='lang'){text(T.lang,27,14,'#fff',b.x+b.w/2,'center',true);continue}
 const x=b.x+17,y=27;paper(g,[[x-10,y-4],[x-5,y-4],[x+2,y-10],[x+2,y+10],[x-5,y+4],[x-10,y+4]],mute?'#8d8171':'#3b2c22',false);g.lineCap='round';g.lineWidth=2.5;g.beginPath();
 if(mute){g.strokeStyle='#b92d1b';g.moveTo(x+6,y-5);g.lineTo(x+15,y+5);g.moveTo(x+15,y-5);g.lineTo(x+6,y+5)}
 else{g.strokeStyle='#3b2c22';g.arc(x+3,y,5,-.9,.9);g.moveTo(x+3+10*Math.cos(.9),y-10*Math.sin(.9));g.arc(x+3,y,10,-.9,.9)}
 g.stroke();g.lineCap='butt'}}
function press(k){if(k==='lang'){const l=ja?'en':'ja';store.set('bait-lang',l);setLang(l);sfx('aim')}
 else{mute=!mute;store.set('bait-mute',mute?'1':'0');if(vol)vol.gain.value=mute?0:1;if(!mute)sfx('item')}}
// 題字：1文字ずつ少し傾けた切り紙
// 題字の1行。parts は [文字, 大きさ, 色, 傾き]。最後の字の右上に出す Zzz の位置を返す
function logo(y,parts){const f=z=>`bold ${z}px "Hiragino Maru Gothic ProN","M PLUS Rounded 1c",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 const cs=parts.flatMap(([s,z,col,tilt])=>[...s].map(c=>{g.font=f(z);return{c,z,col,tilt,w:g.measureText(c).width}})),all=cs.reduce((a,q)=>a+q.w,0),end=W/2+all/2;
 for(const pass of [0,1]){let x=W/2-all/2;const Q=seeded(cs.length*7+cs[0].z);for(const {c,z,col,tilt,w} of cs){const a=(Q()-.5)*.14,dy=(Q()-.5)*z*.1;g.save();g.translate(x+w/2,y+(tilt?0:dy));g.rotate(tilt||a);g.font=f(z);
  if(!pass){g.strokeStyle='#141730';g.lineWidth=z*.2;g.strokeText(c,1,3)}else{g.fillStyle=col;g.fillText(c,0,0);g.fillStyle=grain||col;g.fillText(c,0,0)}g.restore();x+=w}}
 return[end,y-cs[cs.length-1].z*.42]}
// 遊び方の実演：さそう→よける→ぶつけて寝かせる、をくり返す
const AIM=1.6,GO=AIM+LOCK,HIT=GO+.34,END=GO+.55;
function demo(y0,h){const t=overT%5.4,y=y0+h*.62,bx=250,base={y,r:18,type:'normal',hp:1,max:1,a:0};card(g,10,y0,W-20,h,'#7f9a55');
 const R=seeded(8);for(let i=0;i<9;i++){const x=28+R()*(W-56),v=y0+16+R()*(h-26);paper(g,[[x-7,v-6],[x-2,v-2],[x,v-11],[x+3,v-2],[x+8,v-7],[x+3,v+2],[x-3,v+2]],i%2?'#a8bd6a':'#5f7c3c',false)}
 const k=clamp((t-AIM)/.35,0,1),sy=y-h*.36*k*k*(3-2*k);
 const f={...base,x:t<GO?50:Math.min(314,50+(t-GO)*480),s:t<AIM?'aim':t<GO?'lock':t<END?'dash':'dizzy',t:t<AIM?AIM-t:GO-t,dur:AIM+LOCK};
 if(t<GO)line(f);
 const o={...base,x:bx,a:Math.PI,s:t<HIT?'walk':'dead'};
 for(const q of [o,f]){g.save();g.translate(q.x,q.y);boar(g,q);g.restore()}
 if(t>AIM-.25&&t<AIM+.8){g.strokeStyle='#fff6e0';g.lineWidth=3;g.setLineDash([5,5]);g.beginPath();g.arc(160,sy,23,0,7);g.stroke();g.setLineDash([])}
 g.save();g.translate(160,sy);sheep(g);g.restore();
 if(t<GO)text('!',y-34,16,t<AIM?'#ffe066':'#ff5040',50);
 if(t>HIT&&t<HIT+1)text('+100',y-38-(t-HIT)*12,16,'#ffe066',bx);
 return t<AIM?0:t<GO+.1?1:2}
function steps(y,on){g.font='bold 13px "Hiragino Maru Gothic ProN",sans-serif';const ws=T.steps.map(s=>Math.round(g.measureText(s).width)+16),gap=6;let x=W/2-(ws.reduce((a,b)=>a+b,0)+gap*2)/2;
 T.steps.forEach((s,i)=>{card(g,x,y-14,ws[i],28,i===on?'#f0c23c':'#d8cdb4');text(s,y,13,i===on?'#3b2c22':'#5d5040',x+ws[i]/2,'center',true);x+=ws[i]+gap})}
// クリア前は「はじめる」だけ、クリア後は「サバイバル」と並べる
function startButtons(){const e=H-560,y=208+e*.3+112+Math.min(30,e*.12)+78+e*.1,h=56;
 return cleared||DEV?[{x:W/2-82,y,w:156,h,z:23,s:T.start,col:'#f0c23c',best},{x:W/2+82,y,w:156,h,z:20,s:T.surv,col:'#9fd0e4',best:bestS,sv:true}]:[{x:W/2,y,w:200,h,z:25,s:T.start,col:'#f0c23c',best}]}
function drawTitle(){const e=H-560,t=overT,l=-ox/sc,w=W-2*l;g.fillStyle='#232744';g.fillRect(l,0,w,H);
 const R=seeded(21),n=Math.min(150,Math.round(w/W*36));for(let i=0;i<n;i++){const x=l+R()*w,y=R()*H*.8,r=2+R()*3;if(Math.abs(x-W/2)<160&&y>50&&y<200+e*.3)continue;star(g,x,y,r+Math.sin(t*2+i)*.8,'#f6efdc',0,false)} // 題字と文の後ろは空けておく
 for(let i=0,x=l;x<l+w+200;i++,x+=170)el(g,x,H+16,150,92+e*.3+(i%2)*14,i%2?'#3b5a4c':'#2f4a46');
 const y1=(ja?112:77)+e*.16,sx=ja?44:62,sy=ja?y1-50:y1+50;for(let i=7;i>0;i--)star(g,sx-i*7,sy-i*13,9-i,'#ffe9a0',i,false);star(g,sx,sy,17+Math.sin(t*3)*1.5,'#ffd84a',.2);
 let z;T.logo.forEach((l,i)=>z=logo(y1+i*53,l));
 for(let i=0;i<3;i++)text(i?'z':'Z',z[1]+8-i*9+Math.sin(t*2-i)*2,21-i*4,'#ffe08a',z[0]+8+i*12,'center',true);
 const y2=172+e*.22;T.story.forEach((s,i)=>text(s,y2+i*20,14,'#f4ead2',W/2,'center',true));
 const y3=208+e*.3,h=112+Math.min(30,e*.12),on=demo(y3,h);steps(y3+h+22,on);
 for(const b of startButtons()){const k=1+Math.sin(t*3)*.02;g.save();g.translate(b.x,b.y);if(!b.sv)g.scale(k,k);big(b,b.z);g.restore();if(b.best)text(`${T.best} ${b.best}`,b.y+44,14,'#f4ead2',b.x,'center',true)}
 const y5=H-34-e*.06;sleeper(56,y5,20,1);sleeper(W-56,y5,20,-1);
 if(DEV){text('ボス戦',H-20,13,'#ff5040',W/2-45);text('レベル10',H-20,13,'#ff5040',W/2+45)}}
const DEV=/[?&#]dev\b/.test(location.search+location.hash); // 開発用：?dev か #dev のときだけ近道を出す
function draw(){if(state==='title')drawTitle();else drawGame();drawButtons()}
function drawGame(){
 field();g.fillStyle=SKY[stage()][0];g.fillRect(-ox/sc,0,W+2*ox/sc,H);g.save();if(shake>0)g.translate(rnd(-3,3),rnd(-3,3));
 g.drawImage(ground,0,0,W,H);
 if(state==='clear'){drawClear()}
 else{
  for(const f of foes)if(f.s==='aim'||f.s==='lock')line(f);
  for(const q of ponds){el(g,q.x,q.y,q.r+4,q.r+4,'#d9cfa0');el(g,q.x,q.y,q.r,q.r,'#3d7c99');g.strokeStyle='#bfe3f2';g.lineWidth=2;for(const [a,b] of [[-12,-8],[8,10]]){g.beginPath();g.arc(q.x+a,q.y+b,9,.2,2.9);g.stroke()}}
  for(const m of shrooms){if(foes.some(f=>(f.s==='aim'||f.s==='lock')&&path(f).some((a,i,v)=>i&&near(m,v[i-1],a,f.r+m.r)))){g.setLineDash([9,8]);g.strokeStyle='#fff6e0';g.lineWidth=3;g.beginPath();g.arc(m.x,m.y,BLAST,0,7);g.stroke();g.setLineDash([])}
   el(g,m.x,m.y+8,7,11,'#f1e3c4');el(g,m.x,m.y-5,19,12,'#c23b2a');el(g,m.x-8,m.y-7,4,3,'#fff6e0');el(g,m.x+5,m.y-10,5,3,'#fff6e0');el(g,m.x+9,m.y-1,3,2,'#fff6e0')}
  logPreview();
  for(const l of logs){g.save();g.translate(l.x,l.y);logShape(g,l.v?l.a:0,l.roll);g.restore()}
  for(const q of rocks){el(g,q.x,q.y+14,24,9,'rgba(0,0,0,.25)');el(g,q.x,q.y,q.r,q.r*.9,'#99928a');el(g,q.x-6,q.y-7,9,6,'#b9beb8');if(q.gift)star(g,q.x,q.y-3,15+Math.sin(performance.now()/300),'#ffd84a',.25);if(q.hp<2){g.strokeStyle='#333';g.lineWidth=2.5;g.beginPath();g.moveTo(q.x+3,q.y-19);g.lineTo(q.x-3,q.y-4);g.lineTo(q.x+7,q.y+3);g.lineTo(q.x+1,q.y+17);g.stroke()}}
  for(const it of items){el(g,it.x,it.y,15,15,'#fff6c8');text({speed:'≫',heart:'♥'}[it.k],it.y,20,{speed:'#2a7de0',heart:'#e8435a'}[it.k],it.x,'center',true)}
  for(const f of foes){
   if(f.s==='spawn')faded(f.x,f.y,.35,c=>boar(c,f));
   else if(f.s==='dead')faded(f.x,f.y,Math.min(1,Math.max(0,f.dead/.6)),c=>boar(c,f));
   else{g.save();g.translate(f.x,f.y);const q=f.s==='dash'&&ponds.find(q=>Math.hypot(q.x-f.x,q.y-f.y)<q.r+10);if(q){el(g,0,f.r*.75,f.r*.8,f.r*.3,'rgba(0,0,0,.3)');g.translate(0,-22*Math.max(0,1-(Math.hypot(q.x-f.x,q.y-f.y)/(q.r+10))**2))}boar(g,f);g.restore();
    if(f.s==='aim'||f.s==='lock')text(f.type==='twice'&&!f.used?'!!':f.type==='bounce'&&!f.used?'↩!':'!',f.y-f.r-16,16,f.s==='lock'?'#ff5040':'#ffe066',f.x)}}
  for(const f of foes)if(f.s!=='dead'&&f.s!=='spawn')foeHp(f);
  for(const b of booms){const k=1-b.t/.4;for(let i=0;i<12;i++){const a=i*.524,d=BLAST*(.3+.7*k);el(g,b.x+Math.cos(a)*d,b.y+Math.sin(a)*d,13*(1-k)+4,13*(1-k)+4,i%2?'#f2a93b':'#f6e3a0')}}
  if(inv>0&&Math.floor(inv*10)%2)faded(p.x,p.y,.35,sheep);else{g.save();g.translate(p.x,p.y);sheep(g);g.restore()}
  for(let i=0;i<3;i++)heart(clamp(p.x,30,W-30)+(i-1)*18,p.y-29,i<hp);
  if(banner)text(banner.s,82,16,'#fff');
  for(const q of pops)text(q.s,q.y-(1-q.t)*30,16,q.c,clamp(q.x,50,W-50));
 }
 g.restore();
 {text(`${T.score} ${score}`,27,18,'#fff',12,'left');text(wave>GOAL?`${ja?'サバイバル':'Survival'} ${wave-GOAL}`:`${ja?'レベル':'Level'} ${wave}/${GOAL}`,27,14,'#cfe3b8')}
 if(state==='over'&&wave>GOAL)drawWinResult();
 else if(state==='over'){const m=H*.4;card(g,28,m-36,W-56,184,'#efe2c4');
  text(ja?'おやすみ・・・':'Good night…',m,26,'#fff',W/2,'center',true);
  text(`${ja?'到達レベル':'Reached level'} ${wave}`,m+34,18,'#cfe3b8',W/2,'center',true);text(`${T.score} ${score}`,m+62,20,'#ffe066',W/2,'center',true);text(`${T.best} ${best}`,m+90,15,'#fff',W/2,'center',true);
  overButtons(m+122)}
}
let last=null;
cv.addEventListener('pointerdown',e=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(_){}
 const bx=(e.clientX-ox)/sc,by=e.clientY/sc,b=by<50&&buttons().find(b=>bx>b.x-3&&bx<b.x+b.w+6);
 if(b){press(b.k);return}if(state==='title'&&by<54)return;
 if(state==='clear'){if(overT<(wave===GOAL?3:1.2))return;if(wave===GOAL){state='title';overT=0;return}state='play';hp=3;spawnWave();tg={x:p.x,y:p.y}}
 else if(DEV&&state==='title'&&by>H-34){reset();wave=bx<W/2?4:9;spawnWave()}else if(state==='title')reset(startButtons().some(b=>b.sv&&inside(b,bx,by)));
 else if(state==='over'){if(overT<.6)return;if(inside(homeBtn(),bx,by)){state='title';overT=0;return}reset(survival)}tg={x:p?p.x:0,y:p?p.y:0};last={id:e.pointerId,x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!last||e.pointerId!==last.id||state!=='play')return;
 let dx=tg.x-p.x+(e.clientX-last.x)/sc*1.15,dy=tg.y-p.y+(e.clientY-last.y)/sc*1.15;const k=Math.min(1,45/(Math.hypot(dx,dy)||1));tg.x=p.x+dx*k;tg.y=p.y+dy*k;last.x=e.clientX;last.y=e.clientY});
const end=e=>{if(last&&e.pointerId===last.id){last=null;if(p)tg={x:p.x,y:p.y}}};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
let prev=0;function loop(t){const dt=Math.min(.033,(t-prev)/1000||0);prev=t;update(dt);draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
