import {activities} from './guild.mjs'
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
const clamp=x=>Math.min(1,Math.max(0,x))
function floor(){
 for(let j=0;j<10;j++)for(let i=0;i<15;i++)box(i*30-j%2*15,151+j*14,29,13,(i+j)%2?'#8495bc':'#94a5ca')
 box(0,250,384,20,ink)
 box(0,250,384,4,'#536487')
 for(let i=0;i<22;i++)box(i*18,256,16,14,'#333c64')
 for(const [x,y] of [[14,217],[222,227],[366,146],[368,231]]){
  disk(x,y,12,3,'#535686')
  box(x-7,y-12,15,13,ink);box(x-6,y-11,13,10,'#e69861')
  for(let i=-2;i<=2;i++)disk(x+i*4,y-22+i*i,5,10,i%2?'#248875':'#55d68a')
  box(x,y-28,2,14,'#80d872')
 }
 // The research corner, with a second monitor and a wheeled whiteboard.
 box(280,98,77,39,ink);box(282,100,73,35,'#386393')
 box(286,104,65,26,'#273856')
 for(const x of [283,353])box(x,137,3,9,ink)
 box(272,148,84,11,ink);box(274,149,80,6,'#ffca8c')
 for(const x of [278,349])box(x,159,4,11,'#593b58')
 // Meeting area
 box(241,183,113,57,'#546597');box(243,185,109,53,'#577dad')
 for(const x of [271,314])for(const y of [183,221]){
   box(x,y,16,12,ink);box(x+1,y+2,14,8,'#46a7ac')
 }
 box(255,200,86,24,'#543b4c');box(255,195,86,23,ink)
 box(257,197,82,18,'#e59768');box(258,197,80,3,'#ffd298')
 box(290,201,12,10,cream);box(292,202,8,2,'#6a9dd2')
 box(317,200,6,7,cream);box(317,200,6,2,'#845472')
 for(const x of [5,28]){
   box(x,94,20,13,ink)
   box(x+1,95,18,9,'#425078')
 }
}
const backdrop=document.createElement('canvas')
backdrop.width=384;backdrop.height=264
c=backdrop.getContext('2d')
box(0,0,384,264,ink)
c.drawImage(scenery,0,0)
floor()
const positions=[[43,136],[109,136],[176,136],[241,136],[43,204],[109,204],[176,204]]
function chair(x,y){
 disk(x,y+16,26,5,'#53628b')
 box(x-13,y-19,19,20,ink);box(x-12,y-17,17,17,'#416282')
}
function workstation(x,y,kind,t,typing){
 c.save()
 c.translate(x,y)
 c.scale(1.24,1.14)
 desk(0,0,kind==='sell'?2:['study','refine','demo','port'].includes(kind)?1:0,t,typing)
 c.restore()
}
const meetings={sell:[273,193],study:[304,148],demo:[329,147],coach:[53,121],assist:[82,119],port:[27,102],refine:[149,99],debug:[29,103]}
const slot=[[203,139],[64,136],[138,198],[29,99],[111,126]]
function worker(p,i,t,position,activity,progress,offset){
 const [x,y]=position
 const destination=meetings[activity]||position
 const v=progress*progress*(3-2*progress)
 const xx=x+(destination[0]-x+offset)*v
 const yy=y+(destination[1]-y)*v
 const bob=progress>0&&progress<1?Math.abs(Math.sin(t*14))*3:0
 disk(xx,yy,11,3,'#475276')
 person(p.id,xx,yy-bob,t,1.52,false,activity==='debug')
 if(activity==='assist'&&v>.9)label(xx,yy-36,'？',gold)
 if(activity==='debug'&&v>.9)label(xx,yy-36,'！','#ff897f')
 if(['study','demo','refine'].includes(activity)&&v>.85)star(xx+12,yy-28,2+Math.round(Math.sin(t*6)),gold)
 if(activity==='support'){
   box(xx+9,yy-21,4,10,ink)
   if(Math.sin(t*5)>0)label(xx+12,yy-28,'…')
 }
 return [xx,yy]
}
export function draw(canvas,s,plan,t,animation){
 c=canvas.getContext('2d')
 const r=animation?.result
 const elapsed=r?t-animation.time:0
 if(s.end&&!r)plan=s.history.at(-1)
 const people=plan.people
 const preview=!r
 const moment=elapsed>1.6
 c.drawImage(backdrop,0,0)
 label(318,115,s.launched?'CLOUD':'ひとふで',ice,10)
 for(let i=0;i<8;i++)box(292+i*7,120,6,6,i<s.assets.length?'#ffde83':'#456987')
 for(let i=0;i<6;i++)box(10+i*6,99,3,2,Math.sin(t*3+i)>0?ice:gold)
 if(s.offered||plan.people.some(p=>p.days.demo)){
   box(330,132,19,15,ink);box(332,134,15,10,'#98e6fd');star(339,139,3,'#fff')
 }
 if(s.clients.length>7){
  box(165,58,11,25,'#4a4872')
  disk(170,53,8,8,gold);star(170,53,4)
 }
 const travel=[]
 const activitiesNow=people.map((p,i)=>{
   const entries=Object.entries(p.days)
   const paired=!!(p.days.assist||p.days.coach)
   if(paired)entries.sort(([a],[b])=>Number(['assist','coach'].includes(b))-Number(['assist','coach'].includes(a)))
   const phase=preview?(t/8+(paired?0:i*.19))%1:clamp(elapsed/2.7)
   let cursor=phase*20
   for(const [name,days] of entries){
     if(cursor<days){
       travel[i]=clamp(Math.min(cursor,days-cursor)*5/days)
       return name
     }
     cursor-=days
   }
   travel[i]=0
   return p.action
 })
 // Travel to the task, pause to work and return. Mentors meet by the lead desk.
 const coords=[]
 for(const [x,y] of positions.slice(0,people.length))chair(x,y)
 for(let i=0;i<people.length;i++){
   const p=people[i],job=activitiesNow[i]
   const [x,y]=positions[i]
   const count=activitiesNow.slice(0,i).filter(v=>v===job).length
   const offset=meetings[job]?count*(meetings[job][0]>180?-23:23):0
   coords.push(worker(p,i,t,[x-7,y],job,travel[i],offset))
   workstation(x,y,job,t,!meetings[job]||travel[i]<.15)
 }
 const seller=activitiesNow.indexOf('sell')
 if(seller>=0||moment&&r.deal){
   person(7,324,194,t,1.35,!!r?.deal)
   box(302,199,10,14,cream);box(303,202,7,1,ink)
   if(moment&&r.deal)label(301,171,'成約！',gold)
 }
 const now=plan.issues,after=r?.after||now
 for(const [id,[x,y]] of slot.entries()){
   const a=now.find(i=>i.id===id)?.severity||0
   const b=after.find(i=>i.id===id)?.severity||0
   const size=a+(b-a)*clamp((elapsed-1.25)*2)
   if(size){
     const n=Math.ceil(size)
     monster({id,severity:n},x,y,t,size/n*.92)
     if(a>b)star(x,y-20,3,ice)
   }
 }
 const focus=Math.floor(t*.65)%people.length
 if(!r){
   const [x,y]=coords[focus]
   const note=activities[activitiesNow[focus]]
   const bx=Math.min(341,Math.max(43,x))
   box(bx-40,y-53,80,15,'#14233ef2')
   box(bx-2,y-38,5,3,'#14233e')
   label(bx,y-42,note,cream,9)
 }else if(moment){
   const event=r.highlight
   const bad=['issue','churn','cutoff','busy'].includes(event.kind)
   if(!bad&&event.kind!=='daily')for(let i=0;i<25;i++)box((i*67+Math.sin(t*5+i)*6)%384,(elapsed*49+11*i)%235,3,3,[gold,ice,'#ff7385',cream][i%4])
   box(17,15,350,30,'#101b37ec')
   label(192,35,event.title,bad?'#ffa295':gold,14)
 }
 return r&&elapsed>=2.9
}
