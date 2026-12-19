import {fresh,zone,zones,enemies,villagers,chests,melon,maxHp,maxMp,restore,bells,walkable,distance,reward} from './adventure.js';
import {hero,model,trees,draw,place,light,discard,pick} from './paint.js';

const $=id=>document.getElementById(id);
const dialog=document.querySelector('dialog');
const saveKey='suika-3d-v1';
let s;
try { s=JSON.parse(localStorage.getItem(saveKey)); } catch {}
if(!s || !walkable(s.x,s.z,trees)) s=fresh();

const keys=new Set();
const held=new Set();
const stick={x:0,z:0};
const cooldown={slash:0,wave:0,roll:0,fruit:0,talk:0};
let yaw=0,face=0,time=0,last=performance.now(),hurt=0,shake=0,messageTime=0;
let destination=null,dash=null,drag=null,walking=false;
let nextSave=0,saveFailed=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const effects=[];

function tag(style){
  const el=document.createElement('div');
  el.className='tag '+style;
  $('labels').append(el);
  return el;
}

function spawn(item){
  return {...item,obj:model(item),label:tag(''),hp:item.hp,home:item};
}
const mobs=enemies.map(spawn);
const props=[...villagers,...chests,melon].map(spawn);


function say(text,seconds=2){
  $('message').textContent=text;
  messageTime=seconds;
}

function save(){
  try {localStorage.setItem(saveKey,JSON.stringify(s));}
  catch {saveFailed=true;}
}
function clearInput(){
  keys.clear();
  held.clear();
  drag=null;
  destination=null;
  stick.x=stick.z=0;
  $('stick').firstElementChild.style.transform='';
}
function resetMobs(){
  for(const m of mobs){
    if(m.warning)discard(m.warning);
    Object.assign(m,{x:m.home.x,z:m.home.z,hp:m.home.hp,warning:null,timer:1,strikes:0,flash:0});
  }
}
function reset(){
  s=fresh();
  resetMobs();
  clearInput();
  nextSave=yaw=time=face=hurt=shake=0;
  dash=null;
  for(const key in cooldown)cooldown[key]=0;
  for(const v of effects) v.el?.remove() || (v.obj && discard(v.obj));
  effects.length=0;
  save();
  say('橋を渡って、森の魔物から風鈴を取り戻そう！');
}

function menu(mode='help'){
  clearInput();
  const won=mode==='won';
  const confirm=mode==='confirm';
  $('help').textContent=won?'すいか祭りに間に合った！\nナギとおばあちゃんは、浜辺で冷えたすいかを分け合いました。\n\n冒険完了　Lv.'+s.level+'　魔物 '+mobs.filter(m=>s.done.includes(m.id)).length+'体撃破':
    confirm?'この3D版の冒険記録を消して、村からやり直します。':
    '橋を渡って森の左右で風鈴を集め、浜辺の日照り大王を倒そう。最後にすいかの近くで「調べる」！\n\n左スティックかWASD・矢印で移動。地面をタップして移動、ドラッグで視点を回転。\n\nJ 斬撃 ／ K 水龍波（MP 4）\n移動方向＋Spaceで回避。赤い円は敵の攻撃範囲。光った瞬間も回避中なら無傷！\nQ 白桃でHP＋30 ／ E 調べる\n\nMPは自動回復。村のおばあちゃんは全回復してくれます。'+(saveFailed?'保存できません。':'位置と進行は自動保存されます。');
  $('resume').textContent=confirm?'戻る':won?'浜辺に戻る':'冒険に戻る';
  $('reset').textContent=confirm?'記録を消して開始':'最初から';
  $('reset').onclick=()=>{if(confirm){reset();dialog.close();}else menu('confirm');};
  if(!dialog.open)dialog.showModal();
}
$('resume').onclick=()=>dialog.close();
$('menu').onclick=()=>menu();
$('camera').onclick=()=>{yaw=0;};
window.addEventListener('blur',clearInput);
window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){save();menu();}
});

function target(){
  if(s.won)return null;
  if(s.z>6)return {x:0,z:5,name:'橋'};
  if(bells(s)<2)return mobs.filter(m=>m.bell&&!s.done.includes(m.id)).sort((a,b)=>distance(a,s)-distance(b,s))[0];
  if(!s.done.includes('B'))return mobs.find(m=>m.boss);
  return {...melon,name:'すいか'};
}
function move(p,dx,dz){
  if(walkable(p.x+dx,p.z,trees))p.x+=dx;
  if(walkable(p.x,p.z+dz,trees))p.z+=dz;
}
function nearest(list,range){
  let chosen=null;
  for(const item of list){
    const d=distance(s,item);
    if(d<range){chosen=item;range=d;}
  }
  return chosen;
}
function active(m){
  return !s.done.includes(m.id) && (!m.boss||bells(s)===2);
}
function interact(){
  const p=nearest(props.filter(p=>!s.done.includes(p.id)),2.6);
  if(!p)return say('村人や宝箱、すいかの近くで調べよう。');
  if(p.text){
    if(p.heal)restore(s);
    say(p.name+'「'+p.text+'」',5);
  }else if(p.id){
    s.done.push(p.id);
    s.items+=2;
    say('宝箱を開けた！ 白桃＋2');
  }else if(!s.done.includes('B'))return say('日照り大王を倒してからすいかを取ろう。');
  else {s.won=true;menu('won');}
  save();
}

function burst(p,color,n=12){
  for(let i=0;i<n;i++){
    const a=i*2.4;
    const obj=light('rock',color,.12);
    obj.position.set(p.x,1,p.z);
    effects.push({obj,life:.45,dx:Math.sin(a)*3,dz:Math.cos(a)*3,dy:2+Math.random()*4});
  }
}
function popup(p,text){
  const el=tag('hit');
  el.textContent=text;
  effects.push({el,life:.78,x:p.x,z:p.z});
}
function strike(m,power){
  if(m.hp<=0)return;
  m.hp=Math.max(0,m.hp-power);
  m.flash=.18;
  shake=.12;
  popup(m,'−'+power);
  burst(m,0xffdd55);
  if(m.hp)return;
  if(m.warning){discard(m.warning);m.warning=null;}
  const lvl=s.level;
  reward(s,m);
  say(m.name+'を倒した！ '+(m.bell?'風鈴を入手！ ':'')+(s.level>lvl?'Lv.'+s.level+'に成長・全回復':'EXP＋'+m.xp));
  save();
}

function input(){
  let x=stick.x+Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
  let z=stick.z+Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'));
  if(x||z){
    destination=null;
    const length=Math.max(1,Math.hypot(x,z));
    return [(x*Math.cos(yaw)+z*Math.sin(yaw))/length,(z*Math.cos(yaw)-x*Math.sin(yaw))/length];
  }
  if(destination){
    const d=distance(s,destination);
    if(d<.22)destination=null;
    else return [(destination.x-s.x)/d,(destination.z-s.z)/d];
  }
  return [0,0];
}
function action(key){
  if(dialog.open||cooldown[key]>0||dash)return;
  if(key==='talk'){interact();return;}
  if(key==='fruit'){
    if(!s.items||s.hp>=maxHp(s))return say(s.items?'HPは満タンです。':'白桃がありません。');
    s.items--;
    const amount=Math.min(30,maxHp(s)-s.hp);
    s.hp+=amount;
    cooldown.fruit=1;
    burst(s,0x78ffbe);
    popup(s,'＋'+amount);
    save();
    return;
  }
  if(key==='roll'){
    const [dx,dz]=input();
    if(dx||dz)face=Math.atan2(dx,dz);
    dash={x:Math.sin(face),z:Math.cos(face),left:.32};
    cooldown.roll=1.25;
    hurt=Math.max(hurt,.42);
    return;
  }
  const wave=key==='wave';
  if(wave&&s.mp<4)return say('MP回復中',.65);
  const enemy=nearest(mobs.filter(active),wave?11:3);
  if(enemy)face=Math.atan2(enemy.x-s.x,enemy.z-s.z);
  const dx=Math.sin(face),dz=Math.cos(face);
  if(wave){
    s.mp-=4;
    cooldown.wave=1.2;
    const obj=light('ball',0x64f6ff,.38);
    obj.position.set(s.x,1,s.z);
    effects.push({obj,life:.82,dx:dx*15,dz:dz*15,water:true});
  }else{
    cooldown.slash=.46;
    const obj=light('arc',0xffe783,2.4);
    obj.position.set(s.x,.9,s.z);
    obj.rotation.order='YXZ';
    obj.rotation.set(-Math.PI/2,face+Math.PI,.22);
    effects.push({obj,life:.23,slash:true});
    for(const m of mobs.filter(active)){
      if(distance(s,m)<(m.boss?3.35:2.7) && (m.x-s.x)*dx+(m.z-s.z)*dz>-.1)strike(m,7+s.level*2);
    }
  }
}

function animateEffects(dt){
  for(let i=effects.length-1;i>=0;i--){
    const e=effects[i];
    e.life-=dt;
    if(e.el)place(e.el,e.x,3-e.life,e.z);
    else if(e.slash)e.obj.material.opacity=Math.min(1,e.life*6);
    else{
      const v=e.obj.position;
      v.x+=e.dx*dt;
      v.z+=e.dz*dt;
      if(e.water){
        const m=mobs.find(m=>active(m)&&distance(v,m)<(m.boss?1.7:1.1));
        if(m){strike(m,14+s.level*3);burst(m,0x65faff);e.life=0;}
      }else{
        e.dy-=15*dt;
        v.y+=e.dy*dt;
        e.obj.scale.setScalar(e.life*.35);
      }
    }
    if(e.life<=0){
      if(e.obj)discard(e.obj);
      e.el?.remove();
      effects.splice(i,1);
    }
  }
}

function monster(m,dt){
  if(!active(m))return;
  const d=distance(s,m);
  const range=m.boss?3.5:2.2;
  m.timer-=dt;
  m.flash=Math.max(0,m.flash-dt);
  if(m.warning){
    m.warning.material.opacity=.3+Math.cos(m.timer*23)*.15;
    if(m.timer<=0){
      const hit=distance(m.warning.position,s)<m.radius;
      const loss=m.power*(m.heavy?2:1)+(m.boss&&m.hp<=80?3:0);
      burst(m.warning.position,0xff6237,20);
      discard(m.warning);
      m.warning=null;
      m.timer=m.boss?.75:1.1;
      if(hit&&hurt<=0){
        s.hp=Math.max(0,s.hp-loss);
        popup(s,'−'+loss);
        shake=.24;
        hurt=.78;
      }
    }
  }else if(d<(m.boss?10:6.5)&&distance(m,m.home)<8){
    m.obj.rotation.y=Math.atan2(s.x-m.x,s.z-m.z);
    if(d>range-.6){
      const step=(m.boss?3.3:2.25)*dt/d;
      move(m,(s.x-m.x)*step,(s.z-m.z)*step);
    }else if(m.timer<=0){
      m.strikes++;
      m.heavy=m.strikes%3===0;
      m.radius=range+(m.heavy?1.3:0);
      m.warning=light('disk',0xff2211,m.radius,.4);
      m.warning.rotation.x=-Math.PI/2;
      m.warning.position.set(m.x,.17,m.z);
      m.timer=m.heavy?1.12:.78;
    }
  }else{
    const home=distance(m,m.home);
    if(home>.1)move(m,dt*(m.home.x-m.x)*2/home,dt*(m.home.z-m.z)*2/home);
  }
}

function tick(dt){
  time+=dt;
  hurt=Math.max(0,hurt-dt);
  shake=Math.max(0,shake-dt);
  messageTime-=dt;
  if(messageTime<=0)$('message').textContent='';
  for(const k in cooldown)cooldown[k]=Math.max(0,cooldown[k]-dt);
  s.mp=Math.min(maxMp(s),s.mp+dt*1.1);
  const [x,z]=input();
  walking=!!(x||z);
  if(dash){
    const step=Math.min(dt,dash.left)*13;
    move(s,dash.x*step,dash.z*step);
    dash.left-=dt;
    if(dash.left<=0)dash=null;
  }else{
    if(walking && cooldown.slash<.27)face=Math.atan2(x,z);
    move(s,x*dt*5,z*dt*5);
    for(const key of held)action(key);
  }
  animateEffects(dt);
  for(const m of mobs)monster(m,dt);
  if(!s.hp){
    restore(s);
    s.x=0;s.z=21;
    resetMobs();
    clearInput();
    yaw=0;
    say('村に運ばれた。全回復して再出発！');
    save();
  }
  if(time>=nextSave){nextSave=time+2;save();}
}

function display(){
  const {legs,body,blade}=hero.userData;
  hero.position.set(s.x,walking?.05*Math.sin(time*17):0,s.z);
  hero.rotation.y=face;
  body.rotation.x=dash&&!reduced?-dash.left*19.63:0;
  blade.rotation.y=cooldown.slash>0?Math.sin(cooldown.slash/.46*Math.PI)*2.2-.4:-.4;
  hero.visible=!(hurt>0&&!reduced&&Math.sin(time*40)<-.55);
  legs[0].rotation.x=walking?Math.sin(time*14)*.65:0;
  legs[1].rotation.x=-legs[0].rotation.x;
  for(const p of props){
    p.obj.visible=!s.done.includes(p.id);
    if(p.name)p.obj.rotation.y=Math.atan2(s.x-p.x,s.z-p.z);
  }
  for(const m of mobs){
    m.obj.visible=!s.done.includes(m.id);
    m.obj.position.set(m.x,Math.sin(time*4)*.075+m.flash*1.6,m.z);
  }
  draw(s,yaw,reduced?0:shake*Math.sin(time*83));
  for(const p of props){
    if(p.obj.visible && distance(s,p)<6){
      p.label.textContent=p.name || (p.id?'宝箱':'すいか');
      place(p.label,p.x,p.name?2.3:1.8,p.z);
    }else p.label.hidden=true;
  }
  for(const m of mobs){
    if(!m.obj.visible||distance(m,s)>12){m.label.hidden=true;continue;}
    const alert=m.warning?(m.heavy?'大技！':'攻撃！'):m.name;
    m.label.className='tag'+(m.warning?' warn':'');
    m.label.innerHTML=(m.bell?'♪ ':'')+(active(m)?alert:'風鈴が必要')+'<i style="width:'+100*m.hp/m.home.hp+'%"></i>';
    place(m.label,m.x,m.boss?4.5:2.4,m.z);
  }
  const goal=target();
  let direction='';
  if(goal){
    const d=distance(s,goal);
    const angle=Math.atan2(goal.x-s.x,s.z-goal.z)+yaw;
    direction='↑↗→↘↓↙←↖'[Math.round(angle/Math.PI*4+16)%8];
    if(d>8)direction+=' '+Math.ceil(d)+'m';
  }
  $('quest').textContent=s.won?'祭りのすいかを食べた！':direction+' '+(bells(s)<2?'風鈴を集める '+bells(s)+'/2':s.done.includes('B')?'すいかを調べる':'大王を倒す');
  $('zone').textContent=zones[zone(s)];
  $('level').textContent='Lv.'+s.level;
  $('xp').textContent='EXP '+s.xp+'/'+s.level*10;
  $('hp').max=maxHp(s);
  $('hp').value=s.hp;
  $('mp').max=maxMp(s);
  $('mp').value=s.mp;
  $('health').textContent=s.hp+'/'+maxHp(s);
  $('magic').textContent=Math.floor(s.mp)+'/'+maxMp(s);
  $('fruit').querySelector('span').textContent=s.items;
  for(const [key,duration] of Object.entries({slash:.46,wave:1.2,roll:1.25,fruit:1})){
    $(key).style.setProperty('--cd',100*cooldown[key]/duration+'%');
  }
}

const bindings={KeyJ:'slash',KeyK:'wave',Space:'roll',KeyQ:'fruit',KeyE:'talk'};
document.addEventListener('keydown',event=>{
  if(dialog.open)return;
  if(event.code==='Escape'){menu();return;}
  if(event.code.startsWith('Arrow')||event.code==='Space')event.preventDefault();
  if(event.repeat)return;
  keys.add(event.code);
  const key=bindings[event.code];
  if(key==='slash')held.add(key);
  if(key)action(key);
});
document.addEventListener('keyup',event=>{
  keys.delete(event.code);
  if(event.code==='KeyJ')held.delete('slash');
});
for(const key of Object.keys(cooldown)){
  const btn=$(key);
  btn.onpointerdown=e=>{
    btn.setPointerCapture(e.pointerId);
    if(key==='slash')held.add(key);
    action(key);
  };
  btn.onlostpointercapture=()=>held.delete(key);
  btn.onclick=e=>{if(e.detail===0)action(key);};
}
const pad=$('stick');
function joystick(e){
  const rect=pad.getBoundingClientRect();
  const x=e.clientX-rect.left-rect.width/2;
  const z=e.clientY-rect.top-rect.height/2;
  const limit=rect.width*.29;
  const norm=Math.max(limit,Math.hypot(x,z));
  stick.x=x/norm;
  stick.z=z/norm;
  pad.firstElementChild.style.transform='translate('+stick.x*limit+'px,'+stick.z*limit+'px)';
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);joystick(e);};
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))joystick(e);};
pad.onlostpointercapture=()=>{
  stick.x=stick.z=0;
  pad.firstElementChild.style.transform='';
};

const canvas=$('view');
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,yaw,id:e.pointerId};
};
canvas.onpointermove=e=>{
  if(drag?.id===e.pointerId)yaw=drag.yaw-(e.clientX-drag.x)*.008;
};
canvas.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){
    const point=pick(e.clientX,e.clientY);
    if(point)destination=point;
  }
  drag=null;
};
canvas.onpointercancel=()=>drag=null;

function frame(now){
  const dt=Math.max(0,Math.min(.08,(now-last)/1000));
  last=now;
  if(!dialog.open){
    tick(dt);
    display();
  }
  requestAnimationFrame(frame);
}
resetMobs();
if(!s.done.length && s.z>6)say('北の橋を渡って、森の魔物から風鈴を取り戻そう！',5);
requestAnimationFrame(frame);
