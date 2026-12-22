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
const jackets=['#542e64','#9e3346','#158175']
const hair=['#c4c6d7','#62525f','#324675']
const veteran=[
 '.....#######...',
 '...##ffllfff#..',
 '..#hfffffffff#.',
 '.#hhfffffffffh#',
 '.#hhsssssssssh#',
 '.#hsffffffffff#',
 '.#hsffeffffeff#',
 '.#fsffeffffeff#',
 '..#foffffffof#.',
 '...#fffssfff#..',
 '....########...']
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
function person(id,x,y,t,k=1,action=false,sad=false){
 const pal={'#':ink,h:hair[id],s:'#c77c68',l:cream,e:ink,f:'#ffe0ac',o:'#f19482',g:"#df4568",c:jackets[id],b:'#90523f',d:'#504169'}
 c.save()
 c.translate(Math.round(x)-7*k,Math.round(y)-21*k)
 c.scale(k,k)
 const bob=Math.sin(t*4+id*3)>0?0:1
 if(id===1){
   disk(7,15,9,5,ink);disk(7,15,8,4,jackets[1])
   box(1,15,13,4,'#d8dee9');box(1,18,13,1,ink)
   box(7,11,2,5,gold);box(3,20,4,1,ink);box(9,20,4,1,ink)
   sprite(veteran,pal,0,bob)
   box(2,5+bob,13,2,ink)
   for(const u of [3,9]){
     box(u,5+bob,6,4,ink);box(u+1,6+bob,4,2,'#c9e7f4')
     box(u+3,6+bob,1,2,ink)
   }
   box(7,0+bob,1,2,hair[1])
 }else{
   sprite(suit,pal,0,10);sprite(head,pal,0,bob)
   if(id===0){
     box(4,5+bob,9,1,'#955832')
     for(const u of [4,9]){box(u,6+bob,4,3,'#94522f');box(u+1,6+bob,2,2,gold)}
     box(6,9+bob,5,1,'#817792')
     box(7,12,2,4,gold);box(11,13,2,1,gold)
   }else{
     box(1,4+bob,2,4,ink);box(0,5+bob,2,3,ice)
     box(6,10,1,5,ice);box(9,10,1,5,ice);box(6,14,4,3,cream)
     box(7,15,2,1,'#218792')
   }
 }
 if(Math.sin(t*2.3+id)>.978||action){
   for(const u of [6,10]){box(u,6+bob,1,2,pal.f);box(u-1,7+bob,2,1,ink)}
 }
 if(sad){box(6,9+bob,4,1,ink);box(10,8+bob,1,3,ice)}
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
function desk(x,y,job,t,typing){
 box(x-18,y,37,14,ink);box(x-16,y+2,33,11,'#8d5770')
 box(x-19,y-2,39,5,'#ffc887');box(x-19,y+2,39,2,'#d37c59')
 box(x+2,y-13,16,12,ink);box(x+3,y-12,14,9,'#2c3961')
 for(let i=0;i<3;i++)box(x+4,y-11+i*3,4+(Math.floor(t*7)+i*3)%8,1,['#e5a5ff',ice,gold][job])
 box(x+8,y-1,4,2,ink);box(x-10,y-1,11,2,'#505272')
 if(typing){box(x-8,y-3+Math.sin(t*15),4,3,'#ffe2be');box(x-2,y-3+Math.cos(t*15),4,3,'#ffe2be')}
 box(x-16,y-6,5,6,cream);box(x-16,y-6,5,1,'#894b3d')
}
function monster(m,x,y,t,scale){
 c.save()
 c.translate(Math.round(x),Math.round(y))
 const id=m.id,n=m.severity
 const zoom=[0,.39,.65,.96][n]*scale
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
  if(id===4){
   for(let i=0;i<7;i++){
    const y=-11-i*7,x=Math.round(9*Math.sin(t*4+i*.9))
    disk(x,y,12,10,ink);disk(x,y,10,9,i%2?'#ff6673':'#ffc477')
    if(i===6){disk(x,y,16,13,ink);disk(x,y,14,11,'#ff6075');eyes(x,y)}
    else box(x-6,y+2,11,2,cream)
   }
   c.restore()
   return
  }
  const col='#52c684'
  disk(0,-17,26,18,ink);disk(0,-17,23,16,col);disk(-3,-14,13,11,'#ffcf72')
  for(const j of [-1,1,0]){
   const x=j*24-4+Math.sin(t*2+j)*3,y=-52+Math.abs(j)*14+bob
   for(let i=1;i<9;i++){
    disk(x*i/9,-14+(y+14)*i/9,9,9,ink)
    disk(x*i/9,-14+(y+14)*i/9,7,7,col)
   }
   for(const s of [-1,1])for(let i=0;i<10;i++)box(x+s*(13-i/2)-i/2,y-19+i,i+1,2,cream)
   disk(x,y,16,13,ink);disk(x,y,14,11,col);eyes(x-1,y)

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

// View from my desk. Beyond the screen everyone else carries on working.
function room(t,s,scene){
 c.drawImage(scenery,0,0)
 for(const [i,x] of [86,169,286].entries()){
   disk(x,131,25,4,'#566087')
   box(x-13,96,22,24,ink);box(x-11,98,18,22,'#3b4b73')
   const walking=i===0?Math.sin(t*1.45)*21:0
   const happy=i===0&&scene.result?.money>0
   person(i,x-6+walking,114+Math.sin(t*9)*Number(i===0)*2,t,i===1?2.3:2.05,happy,!!s.end&&s.end!=='quiet')
   if(i!==0){
    c.save();c.translate(x,114);c.scale(1.45,1.35);desk(0,0,i===2?1:0,t,true);c.restore()
   }
   if(scene.actor===i&&!s.end)label(x,62,'▼',gold,14)
 }
 c.save();c.translate(-202,0)
 box(249,115,74,15,ink);box(251,117,70,11,'#aa686a');box(247,112,78,6,'#ffcf91')
 box(263,109,15,5,cream);box(307,105,8,9,ice)
 for(let i=0;i<Math.min(4,s.owned.length);i++)star(257+i*11,99,4,gold)
 c.restore()
 const ringing=!s.end&&scene.boss&&scene.power>0
 if(ringing&&Math.sin(t*8)>0)label(219,55,'☎',gold,17)
 // A small office printer. The ordinary weekly print run repeats on Monday.
 const feed=s.end==="quiet"?scene.morning:0
 box(333,97,35,31,ink);box(335,99,31,25,'#acc5da')
 box(337,94,27,12,ink);box(339,96,23,8,cream)
 box(338,113,25,5,ink);box(359,108,4,2,ringing?'#fa6767':ice)
 if(feed>0){
   const height=Math.round(17*feed)
   box(340,115,21,height,'#fffcea')
   for(let j=0;j<4;j++)if(height>4*j+3)box(343,117+4*j,15-j*2,1,'#677594')
 }
}
// New problems drop onto the nearest desks. Above 144, the same crowd grows.
const perches=[[23,141],[358,143],[122,143],[224,140],[318,137],[53,86],[250,80],[195,65],[330,66],[114,60],[18,60],[363,76],[282,54],[144,88],[76,145],[254,145],[203,144],[129,101],[51,140],[305,85],[219,85],[100,97],[20,101],[357,111]]
function crowd(t,debt,from,progress,absorb){
 const count=n=>Math.min(perches.length,Math.ceil(n/6))
 const old=count(from),now=count(debt)
 for(let i=0;i<Math.max(old,now);i++){
   let [x,y]=perches[i]
   if(absorb){
     const pull=Math.min(1,Math.max(0,(progress*1.65-i*.02)))**2
     x+=(192-x)*pull
     y+=(84-y)*pull-Math.sin(pull*Math.PI)*35
   }
   const leaving=i>=now
   const entering=i>=old
   const p=Math.max(0,Math.min(1,progress*1.6-(i%5)*.14))
   if(leaving&&p>=1)continue
   const dy=entering?-120*(1-p)**2:leaving?-25*p:0
   const size=(leaving?1-p:1)*(1+Math.min(.5,debt/420))
   monster({id:[0,4,1,2,3][i%5],severity:1},x,y+dy,t+i,size*(i%5===0?1.28:1))
   if(leaving||entering&&p<1)star(x+12,y+dy-12,3,leaving?ice:gold)
 }
}
export function draw(canvas,s,scene,t){
 c=canvas.getContext('2d')
 c.save()
 const {boss,power,monsterId,result,progress,burst}=scene
 if(result&&result.hp<0&&progress<.35)c.translate(Math.round(Math.sin(t*80)*2),0)
 room(t,s,scene)
 terminal(canvas.height,s,scene,t)
 if(s.end)c.globalAlpha=.6
 crowd(t,scene.to??s.debt,scene.from??s.debt,progress,scene.absorb)
 c.globalAlpha=1
 if(scene.film)endingShot(scene,s.end,t,canvas.height)
 if(!s.end){
   if(boss){
     const charge=scene.absorb?Math.min(1,progress*1.25):1
     const attack=power-Math.round((scene.absorb||0)*(1-charge))
     box(0,0,384,150,power?'#57173488':'#16475455')
     for(let i=0;i<9;i++){
       const y=135-(t*43+i*29)%140
       box(i*47+4,y,2,9,power?'#ff7966':'#61ffe4')
     }
     if(power>0)monster({id:monsterId,severity:3},193,134,t,1.15+Math.min(.36,attack/140)+(scene.absorb ? .22*charge : 0))
     else {disk(192,79,35,33,'#112847');label(192,92,'✓',ice,40)}
     label(58,40,attack?'攻撃 '+attack:'被害ゼロ',attack?'#ffaf7d':ice,17)
     if(scene.absorb&&charge===1)box(0,0,384,150,'#ff774422')
   }
   if(scene.impact&&!result&&scene.to>scene.from){
     const drops=Math.min(17,scene.to-scene.from)
     for(let i=0;i<drops;i++){
       const p=Math.max(0,Math.min(1,progress*1.7-i*.039))
       if(p>0&&p<1)monster({id:[0,1,4][i%3],severity:1},(i*133)%350+17,151*p*p,t+i,1.3)
     }
   }
   if(scene.impact&&!result){
     if(scene.burst)for(let i=0;i<16;i++)star(192+Math.cos(i*4)*progress*138,82+Math.sin(i*4)*progress*64,2,ice)
     box(74,4,236,21,'#100f2ddd')
     label(192,19,scene.banner,scene.burst?ice:'#ffb58b',12)
   }
   if(result){
     const good=burst||result.asset||result.debt<0
     for(let i=0;i<22;i++){
       const a=i*2.4,dist=progress*(i%6*23+35)
       star(192+Math.cos(a)*dist,83+Math.sin(a)*dist*.62,2,good?(i%2?ice:gold):'#ffa189')
     }
     box(21,52,342,44,'#0b162fec')
     label(192,80,scene.banner,good?ice:cream,Math.min(16,Math.floor(334/scene.banner.length)))
   }
 }
 c.restore()
}
function keyboard(t,typing){
 box(0,272,384,48,'#9d5954');box(0,276,384,44,'#e29b67')
 for(let i=0;i<12;i++)box(i*39%384,279+i*13%39,29,2,'#cc7b59')
 box(99,285,190,33,ink);box(102,287,184,28,'#535477')
 for(let i=0;i<15;i++)for(let j=0;j<3;j++){
   box(105+12*i,289+8*j,10,7,ink);box(105+12*i,289+8*j,9,5,j===2&&i>3&&i<10?'#8394b8':'#d1d9e9')
 }
 for(const d of [-1,1]){
   const x=192+d*49,y=300+(typing?Math.round(Math.sin(t*23+d)*4):1)
   box(x-15,y,30,24,ink);box(x-13,y+2,26,22,'#efac88')
   for(let i=0;i<4;i++){box(x-15+7*i,y-5+i%2*3,9,13,ink);box(x-13+7*i,y-3+i%2*3,5,12,'#ffe2b6')}
   box(x-19,y+12,38,14,ink);box(x-17,y+14,34,9,'#3d6392')
 }
 box(319,288,17,15,ink);box(321,290,13,11,cream);box(324,293,7,5,'#cb805b')
 box(299,282,27,26,ink);box(301,284,23,22,cream);box(302,286,21,5,'#6e4845')
 for(let i=0;i<3;i++)box(305+Math.sin(t*4+i)*2,281-(t*8+i*5)%13,3,4,'#ffffff99')
 box(36,283,39,26,'#8a5359');box(33,281,39,26,'#ffe98d')
 for(let i=0;i<3;i++)box(39,288+i*5,23-i*5,2,'#b57856')
}

// Taller screens show more of my desk. Keep the skyline unscaled on compact phones.
function terminal(height,s,scene,t){
 if(height<=150)return
 box(0,150,384,height-150,'#4e587e')
 if(height>=240){
   const h=height-204
   box(10,147,364,h+10,ink);box(13,150,358,h+4,'#667397')
   box(17,153,350,h-2,'#0d1c36')
   for(let i=0;i<(h-16)/9;i++){
     const y=161+i*9
     box(24,y,7,4,'#425b81')
     box(38+(i%3)*8,y,23+i*7%52,4,i%3?ice:'#d48bf9')
     box(118,y,i%2?18:25,4,gold)
     box(149,y,i*11%27,4,'#7896c9')
   }
   const cy=152+h/2
   box(191,158,1,h-12,'#32476a')
   label(277,cy-1,s.end?'ひとふで':scene.boss?'切り替え作業中':'飯田の作業端末',ice,12)
   label(277,cy+16,s.end==='quiet'?'印刷完了':s.end?'業務終了':scene.status,cream,11)
   const n=Math.min(7,Math.ceil((scene.to??s.debt)/18))
   for(let i=0;i<n;i++){
     const x=30+i*23
     for(let j=0;j<h-10;j++)box(x+9*Math.sin(j*.14+i+t),158+j,2,1,'#f27378')
   }
 }
 c.save()
 c.translate(0,Math.max(150,height-48))
 c.scale(1,Math.min(1,(height-150)/48))
 c.translate(0,-272)
 keyboard(t,!s.end&&!!scene.result)
 c.restore()
}

// Letterboxed cutaways on the same pixel grid as the office.
function endingShot(scene,end,t,height){
 const p=scene.morning
 const failed=end==='closed'||end==='burnout'
 if(scene.film==='office'){
   box(0,0,384,height,failed?'#30143f77':'#ffb55b30')
   if(end==='closed'){
     for(let n=0;n<10;n++){
       const y=150*p-n*15
       box(0,y-15,384,15,'#263458');box(0,y-14,384,3,'#455278')
     }
   }
   box(0,0,384,10,ink);box(0,height-10,384,10,ink)
   return
 }
 box(0,0,384,height,'#07132ddd')
 c.save()
 c.translate(192,Math.round(height/2))
 const scale=Math.min(1.8,height/150)
 c.scale(scale,scale)
 disk(0,50,79,7,'#060d22')
 if(end==='burnout'){
   c.translate(0,-80*(1-p)**3)
   c.rotate((1-p)*.28-.08)
   box(-68,-39,136,85,ink);box(-65,-36,130,79,'#f9eac8')
   box(-65,-36,130,15,'#5875bd')
   box(-55,-13,45,48,'#afcbe9')
   person(2,-32,31,0,2)
   label(27,3,'飯 田',cream,18);label(27,25,'DEV  03',ice,11)
   box(-12,-52,24,22,ink);box(-9,-48,18,14,'#859fbb')
   box(-6,-46,12,5,ink)
 }else if(end==='closed'){
   box(-53,-49,106,96,ink);box(-50,-46,100,90,'#647caf')
   box(-36,-46,68,34,'#bbc7df');box(6,-42,14,25,ink)
   box(-41,-4,82,48,'#fff3d3');box(-41,-4,82,9,'#db7169')
   label(0,21,'ひとふで',cream,13)
   box(-32,29,64,5,'#273959');box(-32,29,p*64,5,'#43b89e')
 }else{
   const partial=end==='partial'
   box(-56,-55,112,54,ink);box(-53,-52,106,50,'#fff9df')
   box(-81,-40,162,71,ink);box(-78,-37,156,64,'#8ea5c9')
   box(-78,-37,156,20,'#cfdef0');box(-73,-34,146,4,'#f9f7ea')
   box(-61,-14,122,35,ink);box(62,-29,10,6,partial?'#fd7266':ice)
   const feed=Math.round(66*p)
   c.save();c.beginPath();c.rect(-54,-9,108,feed);c.clip()
   c.translate(0,feed-66)
   box(-52,-9,104,66,'#fff9e4')
   label(0,8,'請 求 書',cream,12)
   for(let i=0;i<4;i++){
     box(-42,16+i*10,50-i*4,3,'#667391')
     if(!partial)box(18,16+i*10,24,3,'#667391')
   }
   if(partial)box(16,14,29,39,'#ffb090')
   c.restore()
   if(end==='survived'&&p>.7)label(27,45,'復旧',gold,16)
 }
 if(!failed&&end!=='partial')for(let i=0;i<6;i++)star((i%2?1:-1)*(85+i*4),-40+i*16,2+Math.round(Math.sin(t*4+i)),i%2?ice:gold)
 c.restore()
}
