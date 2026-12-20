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
function person(id,x,y,t,k=1,action=false,sad=false){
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
function room(t,s,r,phase,morning){
 c.drawImage(scenery,0,0)
 for(const [i,x] of [86,169,286].entries()){
   disk(x,131,25,4,'#566087')
   box(x-13,96,22,24,ink);box(x-11,98,18,22,'#3b4b73')
   const walking=i===2?Math.sin(t*1.45)*25:0
   const happy=i===2&&r?.sale||i===0&&r?.contract
   person(i===2?3:i,x-6+walking,114+Math.sin(t*9)*Number(i===2)*2,t,2.05,happy,!!s.end&&s.end!=='quiet')
   if(i!==2){
    c.save();c.translate(x,114);c.scale(1.45,1.35);desk(0,0,i,t,true);c.restore()
   }
   if(r?.who===i&&phase<1)label(x,62,'▼',gold,14)
 }
 box(249,115,74,15,ink);box(251,117,70,11,'#aa686a');box(247,112,78,6,'#ffcf91')
 box(263,109,15,5,cream);box(307,105,8,9,ice)
 if(s.deals)for(let i=0;i<s.deals;i++)star(257+i*11,99,4,gold)
 const ringing=s.end?s.end==='stopped':s.queue>=4
 if(ringing&&Math.sin(t*8)>0)label(219,55,'☎',gold,17)
 // A small office printer. The ordinary weekly print run repeats on Monday.
 const feed=s.end?(s.end==='quiet'||s.end==='empty'?morning:0):r?.job===0?phase:0
 box(333,97,35,31,ink);box(335,99,31,25,'#acc5da')
 box(337,94,27,12,ink);box(339,96,23,8,cream)
 box(338,113,25,5,ink);box(359,108,4,2,ringing?'#fa6767':ice)
 if(feed>0){
   const height=Math.round(17*feed)
   box(340,115,21,height,'#fffcea')
   for(let j=0;j<4;j++)if(height>4*j+3)box(343,117+4*j,15-j*2,1,'#677594')
 }
}
function wire(x,i,n,t,phase,old){
 const count=Math.min(12,Math.max(n,old))
 for(let j=0;j<count;j++){
   const entering=j>=old,leaving=j>=n
   const length=leaving?1-phase:entering?phase:1
   if(length<=0)continue
   const start=x+(j%5-2)*9
   const end=x+((j*7)%11-5)*8
   const y=174+(j*7)%28
   const col=leaving?ice:entering&&phase<1?'#ffeff4':['#ff776b','#ffac5e','#ed5f99','#bc83fe'][j%4]
   const line=(a,b,d,e)=>{box(a-1,b-1,d+2,e+2,ink);box(a,b,d,e,col)}
   line(start,170,2,(y-170)*Math.min(1,length*3))
   if(length>.33){
     const dx=(end-start)*Math.min(1,length*3-1)
     line(Math.min(start,start+dx),y,Math.abs(dx)+2,2)
   }
   if(length>.67)line(end,y,2,(213-y)*(length*3-2))
   if(leaving)star(start,170+length*38,2)
   else if(j%3===0)box(start,170+(t*12+j)%Math.max(1,y-170),2,3,cream)
 }
}
function moduleView(x,i,s,t,r,phase){
 const n=s.links[i],old=r?.before[i]??n
 const active=phase<1?old:n
 wire(x,i,n,t,phase,old)
 if(active){
   const size=active>=11?3:active>=6?2:1
   monster({id:[0,2,3][i],severity:size},x,226,t,(size===3?.83:1.05)*(n?1:1-phase))
 }else{
   const y=207+Math.sin(t*3+i)*2
   box(x-2,213,4,40,ice)
   disk(x,y,23,21,'#16475b');disk(x,y,19,17,'#1e777b')
   box(x-12,y-13,24,26,ink);box(x-10,y-11,20,22,'#b6ffea')
   for(let k=0;k<3;k++)box(x-7,y-7+k*5,14-k*2,2,'#218681')
   star(x+12,y-11,3+Math.round(Math.sin(t*5)),cream)
 }
 if(r?.moved===i&&phase<1){
   for(let j=0;j<24;j++){
     const distance=phase*(23+j%7*6)
     star(x+Math.sin(j*12)*distance,206+Math.cos(j*12)*distance,phase>.8?1:2,j%2?cream:ice)
   }
 }
 box(x-39,228,78,19,ink);box(x-38,229,76,17,active?'#42304d':'#17555c')
 label(x,242,['帳票','照合','締め'][i]+(active?' ×'+active:' ✓'),active?'#ffe1bb':ice,12)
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
export function draw(canvas,s,t,r,progress,morning){
 c=canvas.getContext('2d')
 room(t,s,r,progress,morning)
 keyboard(t,progress<1)
 box(11,135,362,143,ink);box(14,138,356,137,'#596084')
 box(18,142,348,128,'#0d1c36')
 for(let i=0;i<17;i++)box(24+i*21,146,1,120,'#192845')
 for(let i=0;i<6;i++)box(22,150+i*21,340,1,'#192845')
 box(25,151,334,20,'#662f4f')
 label(192,165,s.end&&s.end!=='closed'&&!r?'旧基盤  クルミ   OFFLINE':'旧基盤  クルミ', '#ffbd98',12)
 box(25,250,334,17,'#145061')
 for(let i=0;i<3;i++)moduleView(82+110*i,i,s,t,r,progress)
 label(192,263,'新基盤  アオバ',ice,12)
 if(r?.moved>=0&&progress<1){
   box(22,240-progress*88,340,3,'#93ffeac0')
   label(192,191,'切り離し成功',ice,16)
 }
 box(350,271,9,2,ice)
}
