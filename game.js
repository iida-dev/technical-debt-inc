import {zones,tile,pathTo,ground,fresh,key,bells,restore,maxHp,maxMp,enemyAt,startFight,intent,heroMove,enemyMove,reward} from './adventure.js';
import {paint} from './paint.js';

const $=id=>document.getElementById(id);
const canvas=document.querySelector('canvas');
const dialog=document.querySelector('dialog');
const storageKey='suika-biyori-v1';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let s;
try { s=JSON.parse(localStorage.getItem(storageKey)); } catch {}
s ||= fresh();
let fight=null;
let effect=null;
let busy=false;
let facing=[0,-1];
let position={x:s.x,y:s.y,step:0};
let saved=true;

function persist(){
  try{localStorage.setItem(storageKey,JSON.stringify(s));}
  catch{saved=false;}
}

function say(who,text){
  $('speaker').textContent=who;
  $('message').textContent=text;
}

function hint(){
  if(s.won)return '完結　夏のごちそう';
  if(s.done.includes('B'))return '浜辺のすいかを調べよう';
  if(bells(s)===2)return '浜辺の大王を倒そう';
  return '林で風鈴を集めよう　'+bells(s)+' / 2';
}

function render(){
  $('place').textContent=zones[s.zone];
  $('goal').textContent=hint();
  $('world').hidden=!!fight;
  $('combat').hidden=!fight;
  $('stats').innerHTML='ナギ Lv.'+s.level+'　<b>HP '+s.hp+'/'+maxHp(s)+'</b><span>MP '+s.mp+'/'+maxMp(s)+'</span> EXP '+s.xp+'/'+s.level*10;
  $('item').textContent='白桃 ×'+s.items+'　回復';
  $('item').disabled=busy||s.won||!s.items||s.hp===maxHp(s);
  $('act').disabled=busy;
  $('act').textContent=s.won?'もう一度':'調べる';
  $('reset').disabled=busy;
  $('guide').disabled=busy;
  $('hint').textContent=fight?'大技には「見切り」で反撃。白桃を使うと敵も行動します。':
    '行き先や人物をタップ ｜ 矢印キーで移動・Enterで調べる'+(saved?' ｜ 自動保存':' ｜ 保存できません');
  if(fight){
    for(const node of $('combat').children){
      const move=node.dataset.move;
      node.disabled=busy||move==='wave'&&s.mp<4||move==='fruit'&&(!s.items||s.hp===maxHp(s));
      if(move==='slash')node.lastElementChild.textContent='攻撃 '+(7+s.level*2);
      if(move==='wave')node.lastElementChild.textContent='攻撃 '+(14+s.level*3)+'・MP 4';
      if(move==='fruit')node.lastElementChild.textContent='HP＋30・残り'+s.items;
    }
  }
  paint(s,position,fight,effect,performance.now());
}

function announce(){
  const next=intent(fight);
  say(fight.name,'次の行動　'+(next.heavy?'大技「灼熱突進」':'通常攻撃')+'  '+next.damage+'ダメージ');
}

function animation(kind,title,text,duration=680,previous={}){
  return new Promise(resolve=>{
    const start=performance.now();
    function tick(time){
      const progress=Math.min(1,(time-start)/(reduced.matches?280:duration));
      effect={kind,title,text,progress:reduced.matches ? .65 : progress};
      const waiting=effect.progress<.44;
      const hero=waiting && previous.hero ? {...s,hp:previous.hero} : s;
      const enemyHp=previous.holdEnemy ?? (waiting ? previous.enemy : fight.hp);
      const target={...fight,hp:enemyHp ?? fight.hp};
      paint(hero,position,target,effect,reduced.matches?0:time);
      if(progress<1)requestAnimationFrame(tick);
      else {
        effect=null;
        resolve();
      }
    }
    requestAnimationFrame(tick);
  });
}

async function turn(move){
  if(!fight||busy)return;
  const previous={hero:s.hp,enemy:fight.hp};
  const dmg=heroMove(s,fight,move);
  if(dmg===null)return;
  busy=true;
  render();
  paint({...s,hp:previous.hero},position,{...fight,hp:previous.enemy},null,0);
  const title={slash:'斬りこみ',wave:'水龍波',guard:'見切り',fruit:'白桃'}[move];
  say('ナギ',title+'！');
  await animation(move,title,dmg?'−'+dmg:move==='guard'?'防御':'回復',680,previous);
  if(fight.hp){
    const block=move==='guard';
    const heavy=intent(fight).heavy;
    const prior={hero:s.hp,enemy:fight.hp};
    const {loss,counter}=enemyMove(s,fight,block);
    const name=heavy?'灼熱突進':'体当たり';
    say(fight.name,name+'！');
    await animation(block?'block':'enemy',name,block?'防いだ！':'−'+loss,heavy?820:610,{hero:prior.hero,holdEnemy:prior.enemy});
    if(counter){
      say('ナギ','隙あり！');
      await animation('counter','返し斬り','−'+counter,680,prior);
    }
  }
  if(!s.hp){
    restore(s);
    s.zone=0;
    s.x=12;
    s.y=8;
    position={x:s.x,y:s.y,step:0};
    fight=null;
    say('風鈴の里','村人が助けてくれた。全回復して再出発！');
  }else if(!fight.hp){
    const old=s.level;
    reward(s,fight);
    await animation('win','勝利！','EXP ＋'+fight.xp);
    const drop=['b','d'].includes(fight.id)?' 風鈴を手に入れた！':'';
    say('勝利',fight.name+'を倒した。'+drop+(old!==s.level?' Lv.'+s.level+'に成長して全回復！':''));
    fight=null;
  }else announce();
  busy=false;
  if(!fight)persist();
  render();
}
for(const node of $('combat').children)node.onclick=()=>turn(node.dataset.move);

function interact(x,y){
  const ch=tile(s,x,y);
  if(enemyAt[ch]){
    if(ch==='B' && bells(s)<2)return say('日照り大王','林の風鈴を二つ鳴らさねば、わしには触れられぬぞ！');
    fight=startFight(ch);
    announce();
  }else if(ch==='>'||ch==='<'){
    s.zone+=ch==='>'?1:-1;
    s.x=ch==='>'?1:23;
    s.y=7;
    position={x:s.x,y:s.y,step:0};
    say(zones[s.zone],['おばあちゃんに話しかけると全回復できる。','北と南の橋の先、♪の魔物が風鈴を持っている。','大王を倒して浜辺のすいかを手に入れよう！'][s.zone]);
  }else if(ch==='g'){
    restore(s);
    say('おばあちゃん','冷たい麦茶でひと休み。浜辺のすいか、みんなで食べたいねえ。');
  }else if(ch==='n'){
    say('村人',s.zone===0?(x>12?'東の矢印から林へ。宝箱には白桃が入ってるよ。':'今日はすいか祭り！ 大王が浜辺を占領して困ったなあ。'):
      s.zone===1?'大技に合わせて見切ると反撃できるよ。':'大王は体力が半分を切るとパワーアップするぞ。');
  }else if(ch==='s')say('道しるべ','東 → せせらぎ林 → 夕凪の浜');
  else if(ch==='c'){
    s.items+=2;
    s.done.push(key(s,x,y));
    say('宝箱','白桃を2個手に入れた！ 1個でHPが30回復する。');
  }else if(ch==='w'){
    if(!s.done.includes('B'))return say('ナギ','日照り大王が見張っている。先に倒そう！');
    s.won=true;
    say('おばあちゃん','いただきます！ シャリッと甘い、最高の夏だね。　― おしまい ―');
  }else say('ナギ','ここには何もないみたいだ。');
}

function step(x,y){
  const from=position;
  const start=performance.now();
  facing=[x-s.x,y-s.y];
  s.x=x;
  s.y=y;
  return new Promise(resolve=>{
    function tick(time){
      const p=reduced.matches?1:Math.min(1,(time-start)/85);
      position={x:from.x+(x-from.x)*p,y:from.y+(y-from.y)*p,step:p<1?1:0};
      paint(s,position,null,null,reduced.matches?0:time);
      if(p<1)requestAnimationFrame(tick);
      else resolve();
    }
    requestAnimationFrame(tick);
  });
}

async function go(x,y){
  if(busy||fight||s.won||dialog.open)return;
  const ch=tile(s,x,y);
  if(ch==='T'||ch==='~'||ch==='H')return say('ナギ','そこは通れないよ。');
  const path=pathTo(s,x,y);
  if(!path)return say('ナギ','道がふさがっている。近くの魔物を倒そう。');
  busy=true;
  render();
  for(const [nx,ny] of path)await step(nx,ny);
  if(!ground(s,x,y)){
    facing=[x-s.x,y-s.y];
    interact(x,y);
  }
  busy=false;
  persist();
  render();
}

canvas.onclick=event=>{
  const r=canvas.getBoundingClientRect();
  go(Math.floor((event.clientX-r.left)*25/r.width),Math.floor((event.clientY-r.top)*15/r.height));
};
$('act').onclick=()=>{
  if(s.won)return $('reset').click();
  for(const [dx,dy] of [facing,[0,-1],[1,0],[0,1],[-1,0]]){
    const x=s.x+dx,y=s.y+dy;
    if(!ground(s,x,y)&&!'T~H'.includes(tile(s,x,y)))return go(x,y);
  }
  say('ナギ','人物や宝箱の隣で調べるか、直接タップしよう。');
};
$('item').onclick=()=>{
  s.items--;
  s.hp=Math.min(maxHp(s),s.hp+30);
  say('ナギ','白桃を食べて元気になった！');
  persist();
  render();
};
document.addEventListener('keydown',event=>{
  if(dialog.open||fight||s.won)return;
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[event.key];
  if(delta){
    event.preventDefault();
    go(s.x+delta[0],s.y+delta[1]);
  }else if(event.key==='Enter' && event.target===document.body)$('act').click();
});

function modal(title,text,confirm=false){
  dialog.querySelector('h2').textContent=title;
  dialog.querySelector('p').textContent=text;
  $('confirm').hidden=!confirm;
  dialog.returnValue='';
  dialog.showModal();
}
$('guide').onclick=()=>modal('冒険の手引き','村の東にある▶をタップして林へ。♪のついた魔物を2体倒し、夕凪の浜の大王に挑もう。最後にすいかを調べるとクリア！\n\n戦闘では敵の行動予告に注目。見切りで攻撃を防ぎ、MPを5回復。大技を防ぐと自動で反撃！\n\n村のおばあちゃんに話しかけると全回復。負けると村に戻ります。移動と戦闘終了時に自動保存します。');
$('reset').onclick=()=>modal('冒険をやり直す？','今の冒険の記録を消して、村から始めます。',true);
dialog.onclose=()=>{
  if(dialog.returnValue==='yes'){
    s=fresh();
    position={x:s.x,y:s.y,step:0};
    fight=null;
    persist();
    intro();
  }
};
function intro(){
  say('ナギ',s.won?'あの夏のすいか、また食べたいな。':s.done.length?hint():'すいか祭りの朝だ！ 東の▶から林に行って、風鈴を探そう。');
  render();
}
intro();
setInterval(()=>{
  if(!busy&&!reduced.matches&&!document.hidden)paint(s,position,fight,null,performance.now());
},100);
