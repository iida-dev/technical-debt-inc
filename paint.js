import {stage,profiles} from './guild.mjs'
// The stage is drawn on a fixed pixel grid. All sprites share a dark outline.
const ink='#211b39',cream='#fff2be',gold='#ffbc46',ice='#8cfff0'
let c
function box(x,y,w,h,color){
 c.fillStyle=color
 c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}
function disk(x,y,r,h,color){
 for(let i=-h;i<=h;i++){
  const dx=Math.round(r*Math.sqrt(1-(i/h)**2))
  box(x-dx,y+i,dx*2+1,1,color)
 }
}
function star(x,y,r,col=cream){
 box(x-r,y,r*2+1,1,col);box(x,y-r,1,r*2+1,col)
 box(x,y,1,1,'#fff')
}
function sprite(rows,palette,x,y,k=1){
 rows.forEach((row,i)=>[...row].forEach((key,j)=>{
  if(palette[key])box(x+j*k,y+i*k,k,k,palette[key])
 }))
}
const jackets=['#9b66ce','#ea5264','#28ab9d','#e99b29','#478ace','#db6496','#6273c3','#4097ba']
const hair=['#d2d2e5','#ff9464','#5ca4df','#efaa4d','#995349','#9bbe54','#bba1ef','#d8c079']
const head=[
 '.....#####.....',
 '...##hhhhl#....',
 '..#hhlllhhh#...',
 '.#hhlhhhhhhh#..',
 '.#hhhhhshhsh#..',
 '.#hhssfsshff#..',
 '.#hsffefffef#..',
 '..#sffefofef#..',
 '..#hfoffffof#..',
 '...##fffff##...']
const suit=[
 '...##clllc##...',
 '..#lcclglccl#..',
 '..#ccdlgldcc#..',
 '.#cccdlgldccc#.',
 '.#ffsddgddffs#.',
 '..##cdgggdc##..',
 '...#cdllldcc#..',
 '..#cccdgddccc#.',
 '..############.',
 '....#bb##bb#...',
 '....#######....']
function person(id,x,y,t,k=1,action=false){
 const pal={'#':ink,h:hair[id],s:'#c77c68',l:cream,e:ink,f:'#ffe0ac',o:'#f19482',g:"#df4568",c:jackets[id],b:'#90523f',d:'#504169'}
 c.save()
 c.translate(Math.round(x)-7*k,Math.round(y)-21*k)
 c.scale(k,k)
 const bob=Math.sin(t*4+id*3)>0?0:1
 sprite(suit,pal,0,10)
 sprite(head,pal,0,bob)
 if(id===0||id===2||id===6){
   box(4,5+bob,9,1,ink)
   for(const u of [4,9]){box(u,6+bob,4,3,ink);box(u+1,6+bob,2,2,'#caf4ff')}
 }
 if(id===1||id===7){box(0,3,2,6,ink);box(1,1,3,2,ink);box(0,6,3,4,jackets[id]);box(2,10,4,1,ink)}
 if(id===2||id===5){box(1,3+bob,3,2,gold);box(2,2+bob,1,4,cream)}
 if(id===3||id===4){disk(2,3+bob,2,2,ink);disk(2,3+bob,1,1,jackets[id]);box(3,3+bob,2,1,cream)}
 if(Math.sin(t*2.3+id)>.978||action){
   for(const u of [6,10]){box(u,6+bob,1,2,pal.f);box(u-1,7+bob,2,1,ink)}
 }
 if(action){
   box(12,11,4,3,ink);box(13,11,3,2,pal.f)
   box(10,14,10,2,ink);box(16,9,5,6,ink);box(17,9,4,5,ice);box(18,11,1,1,cream)
 }
 c.restore()
}
export function portrait(canvas,id){
 c=canvas.getContext('2d')
 person(id,13,25,0)
}
function office(){
 for(let i=0;i<12;i++)box(0,i*8,384,8,['#5069c0','#5c84d8','#6e9ae2','#8fbded','#aecefa','#ffc8bc','#ffd5ae','#ffdeb3','#ffefbe','#ffe6bf','#f8ccc8','#f0b5c5'][i])
 disk(267,37,15,15,'#fff6ba')
 for(let i=0;i<13;i++){
  const x=i*77%384,y=i*7%39+7
  box(x,y,42,2,'#ffe5d4');box(x+5,y-3,15,3,'#ffe5d4')
 }
 for(let i=0;i<24;i++){
  const x=i*17,y=37+(13*i)%31
  box(x,y,16,58,'#948dc6');box(x+4,y-3,8,4,'#948dc6')
  for(let j=0;j<6;j++)box(x+2,y+3+j*5,12,2,j%3?'#e9abaf':'#ffe4a9')
 }
 for(let i=0;i<12;i++){
  const x=i*34-8,y=33+(21*i)%36
  box(x,y,29,74,'#425586');box(x+2,y+2,22,70,'#596da1')
  box(x+8,y-6,12,6,'#495582');box(x+10,y-12,1,7,ink)
  for(let j=0;j<10;j++)for(let n=0;n<4;n++)box(x+3+n*6,y+4+j*6,4,3,(j+n+i)%3?'#91aee0':cream)
 }
 for(let x=0;x<385;x+=48){
  box(x,0,5,98,ink);box(x+1,0,2,98,'#444979')
  for(let i=0;i<35;i++)box(x+7+i,i+9,5,1,'#ffffff22')
 }
 box(0,0,384,8,ink);box(0,6,384,3,'#485581')
 box(0,89,384,8,ink);box(0,89,384,2,'#b2cffa')
 for(let i=0;i<6;i++){
  box(i*68+12,7,46,6,ink);box(i*68+14,8,42,3,'#f8faff')
 }
 box(0,96,384,55,'#6a769f')
 for(let j=0;j<4;j++)for(let i=0;i<15;i++)box(i*30-j%2*15,96+j*14,29,13,(i+j)%2?'#8c99be':'#9ca8ca')
 // Server racks and a glass meeting room.
 for(const x of [5,27]){
  box(x,55,21,46,ink);box(x+1,56,19,44,'#383654')
  for(let i=0;i<6;i++){
   box(x+3,58+i*7,15,5,ink);box(x+4,59+i*7,8,2,'#616583');box(x+15,59+i*7,2,2,i%2?ice:gold)
  }
 }
 box(65,45,98,41,ink);box(67,47,94,37,'#d6edf4')
 for(let i=0;i<7;i++){
  box(75+i*6,75-i*3,4,3+i*3,i>4?'#22ab92':'#6686c7')
  box(123+i%3*10,54+Math.floor(i/3)*9,7,7,i%2?gold:'#ff8686')
 }
 box(79,19,70,20,ink);box(80,20,68,18,'#273a6b')
 c.font='bold 11px monospace';c.textAlign='center';c.fillStyle=ice;c.fillText('DEV / 01',114,33)
 for(const x of [56,181,372]){
  box(x-6,88,13,13,ink);box(x-5,90,11,9,'#ffad72')
  for(let i=-2;i<=2;i++)disk(x+i*4,73+i*i*2,4,10,i%2?'#269080':'#6ac873')
 }
 box(197,60,23,42,ink);box(199,62,19,38,'#c5cde3')
 box(201,64,15,12,'#59aff1');box(202,78,12,12,ink);box(205,83,6,6,cream)
}
function desk(x,y,job,t){
 box(x-18,y,37,14,ink);box(x-16,y+2,33,11,'#8d5770')
 box(x-19,y-2,39,5,'#ffc887');box(x-19,y+2,39,2,'#d37c59')
 box(x+2,y-13,16,12,ink);box(x+3,y-12,14,9,'#2c3961')
 for(let i=0;i<3;i++)box(x+4,y-11+i*3,4+(Math.floor(t*7)+i*3)%8,1,['#e5a5ff',ice,gold][job])
 box(x+8,y-1,4,2,ink);box(x-10,y-1,11,2,'#505272')
 box(x-8,y-3+Math.sin(t*15),4,3,'#ffe2be');box(x-2,y-3+Math.cos(t*15),4,3,'#ffe2be')
 box(x-16,y-6,5,6,cream);box(x-16,y-6,5,1,'#894b3d')
}
function monster(m,x,y,t,hp,pulse=0){
 c.save()
 c.translate(Math.round(x),Math.round(y))
 const id=m.id,n=stage(m,hp)
 const zoom=([.53,.96,1.22,1.52][n]+.11*Math.min(1,hp/m.max)+pulse)*(id===0?1.14:1)
 c.scale(zoom,zoom)
 const bob=Math.round(Math.sin(t*3)*2)
 disk(0,0,32,5,'#243754')
 if(n>=2){
  // Cable tentacles, a ghost trail, vines, piston arms or burning wings.
  for(const sign of [-1,1])for(let j=0;j<n-1;j++){
   const color=['#1789ed','#bf88ee','#49b082','#b59189','#ee5060'][id]
   for(let i=0;i<=13;i++){
    const xx=sign*(15+i*2+j*3+Math.sin(t*3+i/3)*3)
    const yy=-9-j*15-i*(1.6+id*.22)+Math.cos(i*.4+t*4)*4
    if(id===3){box(xx-4,yy-4,9,9,ink);box(xx-3,yy-3,7,7,gold)}
    else if(id!==1||i%3===0){disk(xx,yy,5,5,ink);disk(xx,yy,4,4,color)}
    if(i===13)star(xx,yy,3)
   }
  }
 }
 if(n===3)for(let i=0;i<14;i++)star(38*Math.sin(i*3),-((t*32+i*7)%68),2,'#ff6539')
 function eyes(x,y){
  for(const s of [-1,1]){
   disk(x+s*8,y,2,4,ink);box(x+s*8-1,y-3,2,2,'white')
   box(x+s*14-2,y+4,5,2,'#ff8294')
  }
  box(x-3,y+4,6,2,ink);box(x-2,y+6,4,1,cream)
 }
 function crown(x,y){
  sprite(['#...#...#','gg.#g#.gg','gfggrggfg','.ggggggg.','.fffffff.'],{'#':ink,g:gold,r:'#e44961',f:cream},x-9,y-10,2)
 }
 if(id===0){
  disk(0,-18+bob,30,20,ink);disk(0,-21+bob,24,24,ink)
  disk(0,-18+bob,28,18,'#1762bc');disk(0,-21+bob,22,22,'#279def')
  disk(-1,-24+bob,21,17,'#49dbff')
  disk(-12,-34+bob,5,3,cream);disk(-19,-29+bob,2,2,cream)
  eyes(-4,-20+bob);if(n)crown(3,-41+bob)
 }else if(id===1){
  for(let i=0;i<5;i++)disk(i*9-18,-16+bob+Math.sin(t*4+i)*3,6,8,'#a880ff')
  disk(0,-34+bob,25,25,ink);disk(0,-34+bob,23,23,'#b19afa')
  disk(-4,-31+bob,17,15,'#4a306d')
  for(const s of [-1,1])disk(-5+s*8,-33+bob,3,5,ice)
  if(n)star(0,-53+bob,4)
 }else if(id===3){
  for(const s of [-1,1]){
   box(s*14-9,-28,18,28,ink);box(s*14-7,-26,14,24,'#86778b')
   box(s*30-10,-43+bob,20,33,ink);box(s*30-8,-41+bob,16,27,'#b99889')
   box(s*30-8,-27+bob,16,4,gold)
  }
  box(-23,-52+bob,46,38,ink);box(-21,-50+bob,42,34,'#82758a')
  box(-16,-61+bob,32,26,ink);box(-14,-59+bob,28,22,'#cfa986')
  box(-15,-52+bob,25,8,ink)
  for(const x of [-11,1])box(x,-50+bob,6,4,'#ff6949')
  if(n)star(-2,-25+bob,6,ice)
 }else{
  const dragon=id===4,col=dragon?'#dd4a65':'#52c684'
  if(dragon&&n)for(const s of [-1,1]){
   for(let i=0;i<25;i++){
    const v=15+i
    const h=22+Math.round(Math.sin(i*.35)*4)
    box(s*v,-41-i+bob,3,h+5,ink);box(s*v,-39-i+bob,2,h,'#a23266')
   }
  }
  disk(0,-17,26,18,ink);disk(0,-17,23,16,col);disk(-3,-14,13,11,'#ffcf72')
  for(const j of dragon||!n?[0]:[-1,1,0]){
   const x=j*24-4+Math.sin(t*2+j)*3,y=-52+Math.abs(j)*14+bob
   for(let i=1;i<9;i++){
    disk(x*i/9,-14+(y+14)*i/9,9,9,ink)
    disk(x*i/9,-14+(y+14)*i/9,7,7,col)
   }
   for(const s of [-1,1])for(let i=0;i<10;i++)box(x+s*(13-i/2)-i/2,y-19+i,i+1,2,cream)
   disk(x,y,16,13,ink);disk(x,y,14,11,col);eyes(x-1,y)
   if(dragon)crown(x,y-11)
  }
 }
 if(n===3){
   const top=[-39,-57,-58,-60,-62][id]+bob
   for(const side of [-1,1])for(let i=0;i<13;i++){
     box(side*(23-i*.7)-i/2,top-9+i,i+1,2,i%4?gold:cream)
   }
   star(0,top,4,'#ff5566')
 }
 c.restore()
}
const scenery=document.createElement('canvas')
scenery.width=384;scenery.height=150
c=scenery.getContext('2d')
office()
function label(x,y,msg,color=cream,size=12){
 c.font='bold '+size+'px sans-serif'
 c.textAlign='center';c.strokeStyle=ink;c.lineWidth=3;c.fillStyle=color
 c.strokeText(msg,x,y);c.fillText(msg,x,y)
}
const clamp=x=>Math.min(1,Math.max(0,x))
export function draw(canvas,s,t,battle){
 c=canvas.getContext('2d')
 const r=battle?.result
 const elapsed=t-(battle?.time||0)
 const intro=r?.birth?1.6:r?.monster&&r.growth?1.25:.66
 const evolution=r?.evolves ? .86 : 0
 const time=elapsed-intro-evolution
 const step=.61
 const index=Math.floor(time/step),progress=time/step-index
 const hit=r?.hits[index]
 const impact=hit&&progress>.48
 const count=r?Math.max(0,Math.min(r.hits.length,index+(impact?1:0))):0
 const sale=time-(r?.hits.length||0)*step-.32
 const closing=sale-1.05
 const alert=r&&elapsed>=intro&&time<0
 const m=r?r.monster:s.monster
 const hp=!m?0:!r?m.hp:count?r.hits[count-1].hp:elapsed<intro?(r.birth?0:r.start):r.before
 const growth=r&&elapsed<intro&&r.growth&&m&&!r.birth
 c.save()
 c.drawImage(scenery,0,0)
 if(alert||impact&&progress<.65)c.translate(Math.round(Math.sin(t*80)*3),0)
 const workers=battle?.staff||s.staff
 const fighters=battle?.party||[]
 workers.forEach((p,i)=>{
   const x=25+i%4*46+(i>=4?23:0),y=i<4?(workers.length>4?91:108):129
   const deployed=r&&time>-.12&&sale<0&&fighters.includes(p.id)
   if(!deployed){
     const happy=sale>=0&&r&&(p.id===r.seller?r.deal:r.kill)
     const sad=r&&sale>=0&&p.id===r.seller&&!r.deal
     const yy=y-(happy?Math.abs(Math.sin(t*12))*7:sad?-4:0)
     person(p.id,x-5,yy,t,1.45)
     if(happy)star(x,yy-34,3,gold)
     if(sad)label(x,yy-34,'…','#90caff')
   }
   desk(x,y-3,p.job,t)
   if(growth&&p.job===0)for(let j=0;j<8;j++){
    const v=clamp((elapsed-.16-j*.055)/.75)
    if(v>0&&v<1)star(x+10+(300-x)*v,y-16-44*Math.sin(v*Math.PI)+j%4,2,'#f380ff')
   }
 })
 if(!m||r?.birth&&elapsed<intro){
   // Product dashboard on wheels in the meeting space.
   box(268,70,84,49,ink);box(271,73,78,43,'#163b58')
   for(const x of [274,343]){box(x,119,3,9,ink);box(x-3,127,9,3,ink)}
   for(let i=0;i<9;i++){
     const h=3+Math.round((i+1)*Math.min(s.clients.length,10)*.26)
     box(278+i*7,111-h,5,h,i%2?'#28aeae':ice)
   }
   label(309,85,'CLIENTS '+s.clients.length,cream,9)
   if(r?.birth){
     const v=clamp((elapsed-.4)/1.2)
     label(40,44,'！？',gold,17)
     if(v>0)monster(m,26+v*281,68+v*58-55*Math.sin(v*Math.PI),t,m.hp)
   }
 }else if(hp>0){
   const pulse=growth?clamp(elapsed-.62)*.2:impact?-.07:0
   monster(m,307,126,t,hp,pulse)
 }else for(let i=0;i<27;i++)star(260+i*37%99,132-(t*35+i*7)%90,i%3,[cream,ice,gold][i%3])
 if(growth)label(298,22,'負債吸収  ＋'+r.growth,'#ffadec')
 if(alert){
  box(0,0,384,150,'#ff194833')
  box(0,46,384,35,'#301735e6')
  for(let x=0;x<384;x+=14){box(x,46,8,3,gold);box(x,78,8,3,gold)}
  label(192,69,'⚠ 進化！ '+m.name+'  ⚠','#ff8b76',16)
 }
 if(r&&time>-.12&&sale<0)fighters.forEach((p,i)=>{
   const x=204+i%3*21+(hit?.id===p?Math.round(10*Math.sin(progress*Math.PI)):0)
   const y=109+Math.floor(i/3)*15
   disk(x,y,10,2,'#505885')
   person(p,x,y,t,1.2,hit?.id===p)
 })
 if(hit){
   const x=214+fighters.indexOf(hit.id)%3*21
   if(!impact){
    const v=progress*2
    for(let j=5;j>=0;j--)disk(x+(305-x)*v-j*4,97-12*v,6-j,6-j,j?ice:cream)
    label(x+(305-x)*v,87,'</>',ice)
   }else{
    for(let i=0;i<14;i++){
     const d=92*(progress-.48)
     star(304+Math.cos(i*2.4)*d,91+Math.sin(i*2.4)*d,i%4,i%2?gold:cream)
    }
    label(297,63-progress*26,hit.hit?'−'+hit.hit:'無効',cream,19)
   }
 }
 let caption
 if(r&&sale>=0&&closing<0&&r.seller!=null){
   person(r.seller,221,127-(r.deal?Math.abs(Math.sin(t*12))*8:0),t,2)
   box(235,61,28,35,ink);box(237,63,24,31,cream)
   for(let i=0;i<4;i++)box(240,67+i*4,17,1,ink)
   if(sale>.3){disk(254,86,5,5,r.deal?'#ef595b':'#919bb0');label(249,52,r.deal?'成約！':'見送り',gold)}
 }
 if(r&&closing>=0){
   box(88,49,208,43,'#161e3feb')
   label(192,65,'月末決算　'+(r.net>=0?'+':'')+r.net+'万円',r.net>=0?ice:'#ffaaa2')
   label(192,84,'資金 '+Math.round(r.balance+r.net*clamp(closing/.54))+'万円',cream,15)
 }
 c.restore()
 if(r){
  caption=closing>=0?'月末決算':sale>=0?'営業 '+(r.seller==null?'担当なし':profiles[r.seller][0]):alert?'負債が進化！':r.birth?'サーバーに異変！':growth?'開発中':hit?profiles[hit.id][0]+'の改修！':r.kill&&hp===0?'討伐成功！':'開発中'
  return {hp,caption,finished:closing>.85}
 }
}

// Short, non-blocking scene for the first launch.
export function welcome(canvas,m){
 const start=performance.now()
 function animate(now){
  if(!canvas.isConnected||!canvas.closest('dialog').open)return
  const t=(now-start)/1000
  c=canvas.getContext('2d')
  c.drawImage(scenery,0,40,192,100,0,0,192,100)
  const v=clamp((t-.3)*1.5)
  person(1,122+v*21,82-10*Math.sin(Math.PI*v),t,2)
  if(v>0){
   c.save()
   c.translate(24+v*51,48+v*32-32*Math.sin(Math.PI*v))
   c.scale(v*1.38,v*1.38)
   monster(m,0,0,t,m.hp)
   c.restore()
   label(132,26,'！',gold,20)
  }
  if(t<2.4)requestAnimationFrame(animate)
 }
 requestAnimationFrame(animate)
}
