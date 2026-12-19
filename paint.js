import {maps,tile,enemyAt,maxHp,enemies} from './adventure.js';

const ctx=document.querySelector('canvas').getContext('2d');
const ink='#24243e',cream='#fff2cc',red='#f75247',gold='#ffbe39',mint='#62ffcf';
function rect(x,y,w,h,color){
  ctx.fillStyle=color;
  ctx.fillRect(Math.round(x),Math.round(y),w,h);
}
function oval(x,y,w,h,color){
  for(let i=-h;i<=h;i++){
    const span=Math.round(w*Math.sqrt(1-(i/h)**2));
    rect(x-span,y+i,span*2+1,1,color);
  }
}
function line(x,y,a,b,color,width=1){
  const steps=Math.max(1,Math.ceil(Math.hypot(a-x,b-y)));
  for(let i=0;i<=steps;i++) rect(x+(a-x)*i/steps,y+(b-y)*i/steps,width,width,color);
}
function label(text,x,y,color=cream,size=11){
  ctx.font='bold '+size+'px sans-serif';
  ctx.textAlign='center';
  ctx.fillStyle=ink;
  ctx.fillText(text,x+1,y+1);
  ctx.fillStyle=color;
  ctx.fillText(text,x,y);
}
function sprite(x,y,scale,fn){
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  ctx.scale(scale,scale);
  fn();
  ctx.restore();
}
function sparkle(x,y,c,r=3){
  rect(x-r,y,r*2+1,1,c);
  rect(x,y-r,1,r*2+1,c);
  rect(x,y,1,1,'white');
}
function tree(x,y,variant){
  oval(x,y+4,10,4,'#246c53');
  rect(x-3,y-4,7,10,'#523443');
  rect(x-2,y-4,3,9,'#a36944');
  oval(x,y-8,11,10,'#15494a');
  oval(x,y-11,10,9,'#147257');
  oval(x,y-14,8,7,variant?'#33a85d':'#40b653');
  oval(x-4,y-16,5,4,'#86d348');
  rect(x-6,y-18,4,2,'#c5ed60');
  rect(x+3,y-11,4,2,'#8dd94b');
  rect(x-8,y-8,4,2,'#3eaa58');
  if(variant) rect(x+5,y-6,2,2,gold);
}
function house(x,y,blue){
  oval(x,y+18,39,9,'#4b9b4e');
  rect(x-34,y-4,68,25,'#573e41');
  rect(x-31,y,62,18,'#ffdf9c');
  rect(x-30,y,60,5,'#d18e5f');
  rect(x-6,y+3,13,18,'#643645');
  rect(x-4,y+6,9,15,'#874643');
  rect(x+2,y+13,2,2,gold);
  for(const side of [-21,13]){
    rect(x+side,y+5,11,10,'#724348');
    rect(x+side+1,y+6,9,7,'#4a86a2');
    rect(x+side+5,y+6,1,8,cream);
    rect(x+side,y+10,10,1,cream);
  }
  rect(x+17,y-30,8,17,'#774242');
  rect(x+16,y-31,10,3,'#f4cd96');
  for(let i=0;i<6;i++){
    const w=24+i*3;
    rect(x-w-1,y-24+i*4,2*w+2,6,'#553849');
    rect(x-w,y-24+i*4,2*w,4,blue?'#3378ab':'#d65344');
    rect(x-w,y-24+i*4,2*w,1,blue?'#80ddda':'#ff9653');
    for(let j=0;j<w*2;j+=8) rect(x-w+j,y-23+i*4,1,3,'#27294240');
  }
  rect(x-8,y+21,16,3,'#e0ae77');
}

function person(hero,step=0){
  oval(0,7,7,2,'#1b434962');
  rect(-5,-4,10,10,ink);
  rect(-4,5,3,3-step,ink);
  rect(1,5,3,3+step,ink);
  rect(-4,0,8,5,hero?'#3670a7':'#974e9d');
  rect(-2,1,3,3,hero?'#79d2e7':'#eba6d6');
  rect(-6,1,2,3,'#ffb479');
  rect(4,1,2,3,'#ffb479');
  rect(-6,-11,12,10,ink);
  rect(-5,-8,10,7,'#ffd39c');
  rect(-4,-5,2,2,ink);
  rect(2,-5,2,2,ink);
  rect(-5,-2,10,2,hero?red:cream);
  if(hero){
    rect(-9,-1,5,2,red);
    rect(-11,0,4,2,'#c13943');
    rect(-9,-10,18,3,ink);
    rect(-8,-11,16,3,gold);
    rect(-6,-15,12,5,'#d98232');
    rect(-5,-16,10,4,'#ffdc67');
    rect(-5,-12,11,2,red);
    rect(-6,-10,6,1,cream);
  }else{
    rect(-6,-12,12,4,'#754453');
    rect(-4,-13,8,2,'#a5625c');
    sparkle(4,-10,cream,2);
  }
}

function melon(){
  oval(0,0,8,8,ink);
  oval(0,0,7,7,'#48c651');
  for(const i of [-4,0,4]) for(let j=-5;j<=5;j++) rect(i+Math.sin(j*1.25),j,2,1,'#0e7248');
  rect(-4,-5,3,2,'#dbff80');
  rect(0,-10,2,4,'#305831');
  rect(1,-11,3,2,'#79cd41');
}

function monster(type,t){
  const boss=type==='boss';
  if(type==='hornet'){
    for(const sign of [-1,1]){
      oval(sign*6,-6+Math.round(Math.sin(t*6)*2),5,4,'#beffff');
      rect(sign*6-2,-8,4,2,'white');
    }
    oval(0,1,8,8,ink);
    oval(0,1,7,7,gold);
    rect(-6,4,13,2,ink);
    rect(-3,8,7,1,ink);
  }else if(type==='crab'){
    for(const x of [-9,9]){
      rect(x-2,0,5,6,'#b93752');
      oval(x,-2,4,5,red);
      rect(x-1,-8,2,6,ink);
      rect(x-2,5,3,3,ink);
    }
    oval(0,3,8,6,ink);
    oval(0,2,7,5,'#ff7649');
  }else if(type==='mushroom'){
    oval(0,3,6,6,ink);
    oval(0,3,5,5,cream);
    oval(0,-6,10,7,ink);
    oval(0,-6,9,6,'#cd477e');
    rect(-8,-2,17,2,'#9b335f');
    oval(-3,-9,3,2,cream);
    oval(5,-5,2,2,cream);
  }else if(boss){
    for(let j=0;j<12;j++){
      const a=t*.3+j*Math.PI/6;
      line(9*Math.cos(a),9*Math.sin(a),14*Math.cos(a),14*Math.sin(a),gold,2);
    }
    oval(0,0,11,11,'#792e45');
    oval(0,0,10,10,'#ed502e');
    oval(0,-2,8,7,'#ff952b');
    for(const x of [-7,4]) rect(x,-10,4,6,cream);
    line(-6,-4,-1,-2,ink,2);
    line(5,-4,1,-2,ink,2);
    rect(-3,5,7,2,ink);
    rect(-2,5,1,2,cream);
    rect(2,5,1,2,cream);
  }else{
    oval(0,2,9,7,ink);
    oval(0,1,8,6,'#398bc4');
    oval(0,-1,7,5,'#4ce3ec');
    rect(-4,-5,4,2,'white');
    rect(-1,-9,3,4,'#4ce3ec');
  }
  for(const x of [-4,2]) rect(x,type==='mushroom'?2:0,2,3,ink);
}

function field(s,t,position){
  const map=maps[s.zone];
  const beach=s.zone===2;
  const grass=beach?'#f6d683':s.zone===1?'#71bf63':'#99d969';
  rect(0,0,400,240,grass);
  map.forEach((row,j)=>[...row].forEach((ch,i)=>{
    const x=i*16,y=j*16;
    const seed=(i*47+j*19+i*j)%13;
    if(ch==='~'|| (ch==='=' && s.zone===1 && i>=11 && i<=13)){
      rect(x,y,16,16,beach?'#17b8be':'#399fca');
      rect(x+seed/2,y+3+Math.sin(t+i),7,1,'#8ae8ee');
      rect(x+2,y+12+Math.cos(j+t),4,1,'#72d4ee');
      if(ch==='='){
        rect(x,y-2,16,20,'#7f4642');
        for(let k=0;k<4;k++) rect(x+k*4,y,3,16,'#db9452');
        rect(x,y-2,16,2,'#ffcd72');
        rect(x,y+15,16,2,'#ffcd72');
      } else if(beach && row[i-1]!=='~') rect(x,y,2,16,'#e1fff3');
    }else if('=<>'.includes(ch)||enemyAt[ch]){
      rect(x,y,16,16,beach?'#eebd71':'#edc07a');
      rect(x+seed,y+8,3,2,'#cf9c66');
      rect(x+4,y+seed,3,1,'#ffe192');
    }else{
      rect(x+seed,y+6,2,2,beach?'#e6b563':'#499a54');
      rect(x+seed+2,y+4,1,3,beach?'#ffe7a3':'#6bac53');
      rect(x+1,y+seed,2,1,beach?cream:'#d1ee84');
    }
    if(ch==='f') for(const [dx,dy] of [[4,4],[12,8],[6,13]]) sparkle(x+dx,y+dy,dy===8?red:cream,2);
  }));
  map.forEach((row,j)=>[...row].forEach((_,i)=>{
    const x=i*16+8,y=j*16+8;
    const ch=tile(s,i,j);
    if(ch==='T') tree(x,y+4,(i+j)%3===0);
    if(ch==='H') house(x,y,i===18);
    if(ch==='n'||ch==='g'){
      sprite(x,y,1,()=>person(false));
      if(ch==='g') label('！',x,y-16,'#fff88d',14);
    }
    if(ch==='s'){
      rect(x-1,y,3,9,'#703d35');
      rect(x-7,y-4,14,8,'#865336');
      label('→',x,y+3);
    }
    if(ch==='c'||ch==='o'){
      rect(x-6,y-4,13,10,'#713c36');
      rect(x-5,y-3,11,6,'#bd5335');
      rect(x-6,y-1,13,2,gold);
      rect(x-1,y-2,3,4,cream);
      if(ch==='o') rect(x-6,y-5,13,6,ink);
      else sparkle(x+6,y-6+Math.sin(t)*2,'#fff',2);
    }
    if(ch==='w') sprite(x,y,1,melon);

    if(enemyAt[ch]){
      oval(x,y+6,9,3,'#16435755');
      sprite(x,y-2+Math.sin(t*2)*2,ch==='B'?1.2:1,()=>monster(enemyAt[ch],t));
      if(ch==='b'||ch==='d') label('♪',x,y-17,gold,14);
    }
  }));
  for(const x of [0,24]){
    const ch=tile(s,x,7);
    if(ch!=='>' && ch!=='<')continue;
    const center=x*16+8;
    rect(center-8,111,16,18,ink);
    rect(center-7,112,14,16,'#ac4c31');
    for(let i=-5;i<=5;i++){
      const w=9-Math.abs(i)*1.6;
      rect(ch==='>'?center-4:center+4-w,120+i,w,1,'#ffffa7');
    }
  }
  sprite(position.x*16+8,position.y*16+8,1,()=>person(true,position.step));
}

function sky(zone,t){
  const sunset=zone===2;
  rect(0,0,400,240,sunset?'#ffac72':'#73cef0');
  oval(300,48,29,29,'#fff3af');
  for(let i=0;i<6;i++){
    const x=(i*93+t*2)%520-60,y=22+i%3*18;
    oval(x,y,25,5,cream);
    oval(x-8,y-5,11,7,cream);
  }
  rect(0,79,400,80,sunset?'#c07786':'#3ba4bd');
  for(let i=0;i<65;i++) rect((i*47)%400,82+(i*23)%46+Math.sin(t+i),4+i%8,1,cream);
  if(!sunset)for(let i=0;i<22;i++) sprite(i*20,117,2+i%2,()=>tree(0,0,i%2));
  rect(0,130,400,110,sunset?'#f4c57f':'#93d464');
  for(let i=0;i<94;i++) rect(i*57%400,132+i*31%105,5,2,sunset?'#dfa166':'#78be57');
  for(const x of [94,302]) oval(x,168,57,12,'#44274555');
}

function ring(x,y,r,color){
  ctx.beginPath();
  ctx.strokeStyle=color;
  ctx.lineWidth=3;
  ctx.arc(x,y,r,0,Math.PI*2);
  ctx.stroke();
}
function impact(x,y,p,color){
  if(p<0||p>1)return;
  ctx.save();
  ctx.globalAlpha=1-p;
  ring(x,y,12+p*55,color);
  for(let i=0;i<22;i++){
    const a=i*2.4,dist=p*(46+i%5*11);
    const dx=Math.cos(a),dy=Math.sin(a);
    line(x+dx*dist,y+dy*dist,x+dx*(dist+10),y+dy*(dist+10),i%2?color:'white',3);
  }
  ctx.restore();
}

function battle(s,f,t,fx){
  const p=fx?.progress??1;
  const kind=fx?.kind;
  const enemy=kind==='enemy'||kind==='block';
  const attack=kind==='slash'||kind==='wave'||kind==='counter';
  const x=enemy?94:302;
  const hit=(p-.44)/.56;
  const shake=hit>=0 && (enemy||attack)?Math.sin(hit*28)*(1-hit)*6:0;
  const leap=Math.sin(Math.PI*p);
  ctx.save();
  ctx.translate(Math.round(shake),0);
  sky(s.zone,t);
  const heroX=94+(kind==='slash'?leap*133:0);
  const enemyX=302-(enemy?leap*127:0);
  sprite(heroX-(enemy?shake:0),142+Math.sin(t)*2,3,()=>{
    person(true);
    ctx.save();
    ctx.translate(5,3);
    ctx.rotate(kind==='slash'||kind==='counter'?1.85*leap-0.8:0);
    line(0,0,9,-10,ink,3);
    line(1,0,10,-10,'#81c7e6',2);
    line(1,0,10,-10,'white');
    line(0,-3,4,1,gold,2);
    ctx.restore();
  });
  sprite(enemyX+(attack?shake:0),133+Math.sin(t*2)*3,f.id==='B'?4:3,()=>monster(enemyAt[f.id],t));
  if(kind==='slash'||enemy||kind==='counter'){
    if(p>.21 && p<.67){
      for(let i=0;i<3;i++){
        const offset=i*10;
        line(x-44+offset,167,x+33+offset,88,enemy?red:gold,5);
        line(x-44+offset,166,x+33+offset,87,'#fff',2);
      }
    }
  }
  if(kind==='wave'){
    for(let i=0;i<38;i++){
      const k=p*2.2-i*.015;
      if(k<0||k>1) continue;
      const y=130+Math.sin(k*12)*12;
      oval(105+k*199,y,9,8,'#1b94f6');
      sparkle(105+k*199,y,mint,5);
    }
  }
  if(kind==='guard'||kind==='block'){
    ring(94,132,43+Math.sin(p*4)*6,mint);
    ring(94,132,48+Math.sin(p*4)*6,'white');
  }
  if(kind==='fruit'||kind==='win')for(let i=0;i<15;i++){
    sparkle(55+i*37%80,165-(p*100+i*17)%96,kind==='win'?gold:mint,4);
  }
  if(attack||enemy) impact(x,132,hit,kind==='wave'||kind==='block'?mint:enemy?red:gold);
  if(fx && p>.36) label(fx.text,attack?300:94,96-p*36,kind==='enemy'?'#ffb39e':'#fff8ac',21);
  ctx.restore();
  rect(0,0,400,35,'#172539ed');
  label('Lv.'+s.level+'  ナギ   HP '+s.hp+'/'+maxHp(s)+'   MP '+s.mp,95,15);
  label(f.name+'   HP '+f.hp,303,15);
  for(const [left,ratio,color] of [[14,s.hp/maxHp(s),mint],[220,f.hp/enemies[enemyAt[f.id]].hp,red]]){
    rect(left,22,166,5,ink);
    rect(left,22,166*ratio,5,color);
  }
  if(fx)label(fx.title,200,217,cream,16);
}
export function paint(s,position,f,fx,time){
  const t=time/440;
  if(f) battle(s,f,t,fx);
  else if(s.won){
    sky(2,t);
    sprite(130,146,3,()=>person(true));
    sprite(270,146,3,()=>person(false));
    sprite(200,135,3,melon);
    for(let i=0;i<27;i++) sparkle(i*57%400,(i*39+t*14)%220,cream,3);
    label('ひと夏のごちそう',200,50,cream,21);
  }else field(s,t,position);
}
