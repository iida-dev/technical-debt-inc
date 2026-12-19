const canvas=document.querySelector('#ocean');
const ctx=canvas.getContext('2d');
const width=canvas.width, height=canvas.height;
function rect(x,y,w,h,color) {
  ctx.fillStyle=color;
  ctx.fillRect(Math.round(x),Math.round(y),w,h);
}
function oval(x,y,rx,ry,color) {
  for(let i=-ry;i<=ry;i++) {
    const r=Math.round(rx*Math.sqrt(1-(i/ry)**2));
    rect(x-r,y+i,2*r+1,1,color);
  }
}
function glow(x,y,size,color) {
  const gradient=ctx.createRadialGradient(x,y,0,x,y,size);
  gradient.addColorStop(0,color);
  gradient.addColorStop(1,'transparent');
  rect(x-size,y-size,size*2,size*2,gradient);
}
function bubble(x,y,r) {
  oval(x,y,r,r,'#7be9f866');
  oval(x,y,r-1,r-1,'#10385499');
  rect(x-1,y-r,2,1,'#c3ffff');
}

function submarine() {
  glow(0,0,44,'#ffc54f45');
  for(let i=0;i<65;i++) rect(21+i,-4-i/4,1,9+Math.floor(i/2),'#ffefad22');
  rect(-34,-9,4,19,'#234160');
  rect(-32,-4,10,9,'#081b36');
  rect(-35,-5,2,9,'#6a98a2');
  rect(-12,-19,14,8,'#11233d');
  rect(-10,-18,10,4,'#e59528');
  rect(-7,-25,3,7,'#142339');
  rect(-7,-26,9,3,'#ffbc36');
  rect(1,-26,2,3,'#fff4a0');
  oval(0,0,28,16,'#08192d');
  oval(0,-1,26,14,'#a34b23');
  oval(0,-3,25,12,'#e78321');
  oval(0,-5,24,9,'#ffbf36');
  rect(-14,-12,17,2,'#fff2a6');
  rect(-20,10,38,3,'#29415b');
  rect(-16,15,31,2,'#071c33');
  for(const x of [-15,-5]) {
    rect(x-1,12,3,4,'#081b36');
    oval(x,-3,4,4,'#5a351c');
    oval(x,-3,3,3,'#153c57');
    rect(x-2,-5,3,2,'#75e8ec');
  }
  oval(12,-2,11,11,'#693d27');
  oval(12,-2,10,10,'#0c2039');
  oval(12,-2,8,8,'#126488');
  oval(13,-4,7,6,'#28b8cb');
  rect(10,-9,6,2,'#deffff');
  rect(8,-7,3,3,'#adfcff');
  rect(-21,4,15,3,'#8c422a');
  rect(-23,4,15,2,'#ffe07a');
  rect(24,-5,4,7,'#fff6aa');
  glow(27,-2,16,'#fff7a390');
}

function creature(art,t,boss) {
  const dark='#210e38', ink='#502053';
  const main=boss?'#ed475f':'#a458da', light=boss?'#ff996b':'#eb94ff';
  const eye='#fff4a2';
  glow(0,0,53,boss?'#ff435555':'#bd54ff59');
  if(art==='fish') {
    for(let i=0;i<17;i++) rect(17+i,-4-i/2,2,8+i,i<14?ink:main);
    oval(0,0,27,19,dark);
    oval(0,-2,25,15,main);
    oval(1,-6,23,10,light);
    oval(-12,5,14,11,dark);
    for(let i=0;i<5;i++) {
      rect(-23+i*4,1,2,5,'#fff1cb');
      rect(-22+i*4,10,2,4,'#fff1cb');
    }
    for(let i=0;i<28;i++) rect(-3-i,-15-Math.sin(i/10)*15,2,3,light);
    glow(-31,-18,15,'#feff88aa');
    oval(-31,-18,4,4,eye);
    oval(-7,-9,5,5,dark);
    oval(-8,-9,2,2,eye);
    rect(8,-2,9,5,ink);
    return;
  }
  if(art==='crab') {
    for(const sign of [-1,1]) {
      for(let i=0;i<3;i++) {
        rect(sign*(14+i*6)-2,6+i*3,5,13,ink);
        rect(sign*(14+i*6)-2,6+i*3,5,4,main);
      }
      rect(sign*24-7,-1,14,6,ink);
      oval(sign*31,-6,10,11,main);
      rect(sign*31-2,-19,5,13,dark);
      rect(sign*31-8,-12,4,7,light);
    }
    oval(0,0,22,15,ink);
    oval(0,-3,21,12,main);
    rect(-14,-11,28,3,light);
    for(const x of [-9,9]) {
      rect(x-3,-19,7,13,dark);
      rect(x-2,-18,5,5,eye);
    }
    rect(-9,4,18,3,dark);
    return;
  }
  for(let i=-3;i<=3;i++) {
    const len=23+Math.abs(i%2)*7;
    for(let y=0;y<len;y++){
      const x=i*5+Math.sin(y*.22+i+t)*3;
      rect(x-2,y-2,4,2,ink);
      rect(x-1,y-2,2,1,y%6===0?light:main);
    }
  }
  const squid=art==='squid';
  const radius=squid?17:23;
  oval(0,-6,radius+1,squid?23:17,dark);
  oval(0,-7,radius,squid?21:15,main);
  oval(-3,-12,radius-6,squid?14:9,light);
  rect(-10,-17,8,3,'#fff3fa');
  if(squid) {
    rect(-23,-6,46,7,main);
    rect(-16,-31,3,11,light);
    rect(13,-31,3,11,light);
    rect(-2,-36,4,12,eye);
  } else {
    oval(0,1,24,6,ink);
    for(let i=-3;i<=3;i++) oval(i*6,4,3,3,light);
  }
  for(const x of [-8,7]) {
    oval(x,-3,5,5,dark);
    rect(x-3,-5,4,4,eye);
    rect(x-2,-5,1,2,'#fff');
  }
}

function background(area) {
  const sky=ctx.createLinearGradient(0,0,0,height);
  sky.addColorStop(0,['#127994','#315887','#462d73'][area]);
  sky.addColorStop(.6,['#0b395b','#162f5a','#23194b'][area]);
  sky.addColorStop(1,'#021124');
  rect(0,0,width,height,sky);
  for(let i=0;i<9;i++) {
    const left=15+i*51;
    for(let y=0;y<height;y++) rect(left-y*.55,y,6+(i*23)%29,1,'#79fffa0c');
  }
  for(let i=0;i<220;i++) rect((i*57)%width,(i*i*3+i)%height,1,1,'#9cffff48');
  for(let layer=0;layer<3;layer++){
    for(let x=0;x<width;x+=3) {
      const y=86+layer*16+Math.sin(x*.08+layer)*6+Math.cos(x*.2)*3-30*Math.pow(Math.abs(x-200)/200,4);
      rect(x,y,3,height,['#0a274666','#071d38aa','#041327'][layer]);
    }
  }
  for(const x of [0,7,19,39,66,137,145,199,229,255,340,369,383,395]){
    const h=12+(x*7)%22;
    const color=x%2?'#13627a':'#103954';
    const base=121-(x<30 || x>365?17:0);
    rect(x,base-h,4,h+15,color);
    for(let j=0;j<4;j++){
      const dx=j%2?7:-7;
      rect(x+Math.min(dx,0),base-j*5,10,3,color);
      rect(x+dx,base-j*5-6,3,8,color);
      rect(x+dx,base-j*5-7,3,2,j%2?'#3ee5cf':'#5ba5ca');
    }
  }
  rect(0,124,400,8,"#020e21");
  for(let i=0;i<35;i++){
    const x=(i*43)%400;
    oval(x,128-i%8,6+i%9,5+i%7,'#020e21');
  }
}

function landmark(phase,t) {
  const gold = '#ffc75f';
  const steel = '#346281';
  const cyan = '#69ffe4';
  if (phase==='shop' || phase==='camp') {
    glow(0,-6,44,'#55eece66');
    rect(-24,-9,48,23,'#091d37');
    rect(-25,-10,50,4,steel);
    rect(-18,-16,36,6,steel);
    rect(-14,-21,28,5,'#193754');
    for(let i=-2;i<=2;i++) rect(i*8-2,-5,4,5,cyan);
    rect(-26,5,52,5,steel);
    rect(-2,-30,3,11,steel);
    rect(-3,-31,5,4,gold);
    for(const x of [-18,14]) {
      rect(x,10,5,52,'#132c45');
      rect(x,10,2,52,steel);
    }
    if (phase==='camp') {
      rect(-6,-16,12,3,cyan);
      rect(-2,-20,4,11,cyan);
    }
  } else if (phase==='route') {
    glow(0,0,30,'#80eafa77');
    for(let i=-10;i<=10;i++) {
      rect(8-Math.abs(i),i,4,1,cyan);
      rect(-3-Math.abs(i),i,4,1,cyan);
    }
  } else if (phase!=='lost') {
    glow(0,-5,38,'#ffcb5655');
    rect(-17,-9,34,21,'#401d34');
    rect(-15,-8,30,17,'#b95235');
    rect(-15,-11,30,4,gold);
    rect(-17,-3,34,3,gold);
    for(const x of [-13,10]) rect(x,-10,3,20,gold);
    rect(-4,-5,8,8,gold);
    rect(-1,-3,2,4,'#38203a');
    for(let j=0;j<4;j++) {
      const x=j*8-12,y=-18+Math.round(Math.sin(j+t)*4);
      rect(x-2,y,5,1,gold);
      rect(x,y-2,1,5,gold);
    }
  }
}

let scene;
let startTime=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function paint(time) {
  if (time && time-startTime<65) return;
  startTime=time;
  const t=time/700;
  ctx.drawImage(scene.backdrop,0,0);
  for(let j=0;j<10;j++) bubble(26+(j*73)%349,107-((j*17+t*8)%88),j%2+1);
  ctx.save();
  ctx.translate(83,Math.round(64+Math.sin(t)*2));
  submarine();
  ctx.restore();
  ctx.save();
  ctx.translate(315,Math.round(60+Math.cos(t)*3));
  if(scene.boss) ctx.scale(1.3,1.3);
  if (scene.phase==='battle') creature(scene.art,t,scene.boss);
  else landmark(scene.phase,t);
  ctx.restore();
}

function frame(time) {
  if (!reduced.matches) requestAnimationFrame(frame);
  paint(time);
}
reduced.addEventListener('change',()=>{
  if (!reduced.matches && scene) requestAnimationFrame(frame);
});

export function ocean(state,area) {
  if (scene?.battle===state.b && scene.phase===state.phase) return;
  background(area);
  const backdrop=document.createElement('canvas');
  backdrop.width=width;
  backdrop.height=height;
  backdrop.getContext('2d').drawImage(canvas,0,0);
  const initial=!scene;
  scene={battle:state.b,phase:state.phase,art:state.b.art,boss:state.phase==='battle' && state.b.kind==='海域主',backdrop};
  paint(0);
  if (initial && !reduced.matches) requestAnimationFrame(frame);
}
