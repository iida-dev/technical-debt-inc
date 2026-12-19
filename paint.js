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
const robes=['#9b66ce','#ea5264','#28ab9d','#e99b29','#478ace','#db6496','#6273c3','#4097ba']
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
const cloak=[
 '...##ccggc##...',
 '..#lcccgcccl#..',
 '..#ccdgfgdcc#..',
 '.#cccdfffdccc#.',
 '.#ffsddgddffs#.',
 '..##cdgggdc##..',
 '...#cdddddcc#..',
 '..#cccdgddccc#.',
 '..############.',
 '....#bb##bb#...',
 '....#######....']
const hat=['.......###.....','......#lc#.....','.....#lcc#.....','....#lcccd#....','...#cccgcdd#...','..#ggggggggg#..','.#############.']
function person(id,x,y,t,k=1,action=false){
 const pal={'#':ink,h:hair[id],s:'#c77c68',l:cream,e:ink,f:'#ffe0ac',o:'#f19482',g:gold,c:robes[id],b:'#90523f',d:'#504169'}
 c.save()
 c.translate(Math.round(x)-7*k,Math.round(y)-21*k)
 c.scale(k,k)
 const bob=Math.sin(t*4+id*3)>0?0:1
 sprite(cloak,pal,0,10)
 sprite(head,pal,0,bob)
 if(id===0||id===1||id===6)sprite(hat,pal,0,bob-3)
 if(id===0)sprite(['hhfhfh','hllhlh','.hlhh.','..hh..'],pal,5,9+bob)
 if(id===2||id===5){box(1,3+bob,3,2,gold);box(2,2+bob,1,4,cream)}
 if(id===3||id===4){disk(2,3+bob,2,2,ink);disk(2,3+bob,1,1,robes[id]);box(3,3+bob,2,1,cream)}
 if(Math.sin(t*2.3+id)>.978||action){
   for(const u of [6,10]){box(u,6+bob,1,2,pal.f);box(u-1,7+bob,2,1,ink)}
 }
 if(action){
   box(12,11,4,3,ink);box(13,11,3,2,pal.f)
   box(15,6,2,13,ink);box(15,7,1,11,gold)
   disk(15,5,3,3,ink);disk(15,5,2,2,ice);star(15,5,1)
 }
 c.restore()
}
export function portrait(canvas,id){
 c=canvas.getContext('2d')
 person(id,13,25,0)
}
function tower(x,y,w,h,col){
 box(x,y,w,h,col)
 for(let i=0;i<w;i+=4)box(x+i,y-3,2,4,col)
 for(let i=0;i<3;i++)box(x+3,y+3+i*7,2,3,i%2?gold:'#ef98a1')
}
function pine(x,y,h,col){
 box(x-1,y-h,3,h,col)
 for(let i=0;i<3;i++){
  for(let j=0;j<9;j++)box(x-j-2*i,y-h+i*h/5+j*2,j*2+i*4+1,3,col)
 }
}
function sky(){
 for(let i=0;i<10;i++)box(0,i*10,384,10,['#403779','#514397','#6452ac','#8266c2','#ac79cc','#db8dbe','#faa7ac','#ffc58f','#ffd29c','#ffdb99'][i])
 disk(312,26,16,16,'#ffd691');disk(312,25,14,14,'#fff1b5')
 disk(319,20,13,13,'#6452ac')
 for(let i=0;i<12;i++){
  const x=(i*79)%385,y=37+i*4%36
  box(x,y,42,2,'#f8abbd');box(x+13,y-2,15,3,'#f8abbd')
 }
 for(let x=0;x<384;x+=3){
  const y=67+12*Math.sin(x/18)+5*Math.cos(x/5)
  box(x,y,3,55,'#84599a')
 }
 for(const [x,y,w] of [[215,51,12],[235,36,13],[248,58,10],[225,61,23],[364,44,16]]){
  tower(x,y,w,60,'#514583')
  for(let j=0;j<=w;j++)box(x+w/2-j/2,y-w-5+j,j+1,2,'#443869')
  box(x+w/2,y-w-12,1,8,ink);box(x+w/2+1,y-w-11,7,3,'#ff7962')
 }
 for(let i=0;i<24;i++)pine(192+i*9,111,28+Math.round(11*Math.sin(i*.6)),'#353b71')
 for(let i=0;i<13;i++)pine(183+i*18,117,37+Math.round(6*Math.cos(i)),'#242952')
 for(let i=0;i<36;i++)disk(190+i*6,110+Math.sin(i)*3,10,8,i%2?'#266566':'#287678')
 box(0,113,384,37,'#16233d')
 box(0,113,384,9,'#74c184');box(0,118,384,9,'#449879')
 for(let i=0;i<115;i++){
  const x=i*71%384,y=i*13%19
  box(x,114+y,4,2,y<7?'#b2de7a':'#256070')
  if(i%4===0)box(x,110+y,2,2,i%3?gold:'#ff98ad')
 }
 for(let i=0;i<16;i++){
  box(i*25,132,24,8,'#4b4663');box(i*25-8,141,24,8,'#36364f')
  box(i*25,132,23,1,'#82708a')
 }
}
function beam(x,y,w,h){
 box(x-1,y-1,w+2,h+2,ink);box(x,y,w,h,'#703c3c')
 box(x,y,w,2,'#bf7351');box(x,y,2,h,'#9d5745')
}
function room(){
 box(0,28,191,105,ink)
 box(0,43,184,69,'#763e42')
 for(let j=0;j<8;j++)for(let i=0;i<13;i++)box(i*16-j%2*8,43+j*8,15,7,(j+i)%4?'#96534a':'#a8614b')
 for(let j=0;j<7;j++)for(let i=0;i<7;i++){
  const x=i*36-j%2*17
  if(x<180)box(x,89+j*6,Math.min(35,189-x),5,j%2?'#c2774b':'#ad6041')
 }
 for(const x of [4,60,119,178])beam(x,41,7,53)
 for(const x of [18,132]){
  box(x-2,54,38,32,ink)
  for(let j=0;j<3;j++){
    for(let i=0;i<8;i++){
     const h=4+(i*3+j)%4
     box(x+4*i,63+j*10-h,3,h,['#ce6255','#6cab8c','#dab054','#8a6cbd'][(i+j)%4])
     box(x+4*i,61+j*10,3,1,cream)
    }
    beam(x-1,63+j*10,35,2)
  }
 }
 disk(93,65,16,15,ink);box(77,65,33,19,ink)
 disk(93,65,13,12,'#ffb34b');box(80,65,27,16,'#ffe284')
 box(92,52,3,29,'#944739');box(79,65,29,3,'#944739')
 beam(0,41,191,6)
 box(23,3,16,23,ink);box(25,5,12,17,'#9c524f');beam(21,2,20,4)
 for(let row=0;row<5;row++){
  const w=152+row*10
  box(0,9+row*6,w,9,ink)
  for(let x=0;x<w-5;x+=11){
   box(x,9+row*6,10,6,row%2?'#953b50':'#ad4354')
   box(x,9+row*6,9,2,'#ef7861')
  }
 }
 beam(0,39,199,4)
 for(const x of [9,181]){
  box(x,43,2,10,ink)
  box(x-4,53,10,13,ink);box(x-3,55,8,9,gold);box(x-1,56,4,7,cream)
 }
 box(62,18,63,23,ink);beam(64,20,59,18)
 c.font='bold 10px sans-serif';c.textAlign='center';c.fillStyle=cream;c.fillText('✦ 星灯商会 ✦',94,33)
 for(let i=0;i<6;i++)beam(0,130+i*4,190,3)
}
function desk(x,y,job){
 beam(x-13,y,27,11);beam(x-15,y-2,31,4)
 box(x-5,y+5,11,4,ink);box(x-1,y+6,3,1,gold)
 box(x-7,y-4,13,3,cream);box(x-2,y-4,1,3,'#c17545')
 if(job===2){for(let i=0;i<3;i++)box(x+8,y-3-2*i,5,1,gold)}
 else {box(x+9,y-8,2,5,'#aabaef');disk(x+10,y-5,3,2,job?ice:'#d184f3')}
}
function monster(id,x,y,t){
 c.save()
 c.translate(Math.round(x),Math.round(y))
 const bob=Math.round(Math.sin(t*3)*2)
 disk(0,0,32,5,'#243754')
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
  eyes(-4,-20+bob);crown(3,-41+bob)
 }else if(id===1){
  for(let i=0;i<5;i++)disk(i*9-18,-16+bob+Math.sin(t*4+i)*3,6,8,'#a880ff')
  disk(0,-34+bob,25,25,ink);disk(0,-34+bob,23,23,'#b19afa')
  disk(-4,-31+bob,17,15,'#4a306d')
  for(const s of [-1,1])disk(-5+s*8,-33+bob,3,5,ice)
  star(0,-53+bob,4)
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
  star(-2,-25+bob,6,ice)
 }else{
  const dragon=id===4,col=dragon?'#dd4a65':'#52c684'
  if(dragon)for(const s of [-1,1]){
   for(let i=0;i<25;i++){
    const v=15+i
    const h=22+Math.round(Math.sin(i*.35)*4)
    box(s*v,-41-i+bob,3,h+5,ink);box(s*v,-39-i+bob,2,h,'#a23266')
   }
  }
  disk(0,-17,26,18,ink);disk(0,-17,23,16,col);disk(-3,-14,13,11,'#ffcf72')
  for(const j of dragon?[0]:[-1,1,0]){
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
 c.restore()
}
const scenery=document.createElement('canvas')
scenery.width=384;scenery.height=150
c=scenery.getContext('2d')
sky();room()
export function draw(canvas,s,t,battle){
 c=canvas.getContext('2d')
 const r=battle?.result
 const elapsed=t-(battle?.time||0)
 const step=.58
 const index=Math.floor((elapsed-.35)/step)
 const progress=(elapsed-.35)/step-index
 const hit=r?.hits[index]
 const impact=hit&&progress>.49
 c.save()
 if(impact&&progress<.66)c.translate(2*Math.sign(Math.sin(t*70)),1)
 c.drawImage(scenery,0,0)
 for(let i=0;i<16;i++){
   if(Math.sin(t*2+i)>0)star(201+i*71%177,5+i*17%32,i%3?1:2)
 }
 const fighters=battle?.party||[]
 const workers=battle?.staff||s.staff
 let n=0
 for(const p of workers){
   if(fighters.includes(p.id))continue
   const x=24+(n%4)*47+(n>=4?22:0),y=n<4?(workers.length>4?92:106):119
   person(p.id,x,y,t)
   desk(x,y-1,p.job)
   if(Math.sin(t*4+p.id)>0)star(x+9,y-12,1,[gold,ice,cream][p.job])
   n++
 }
 const id=r?r.target:s.target
 const killed=r?.kill&&(index>=r.hits.length||index===r.hits.length-1&&progress>.7)
 if(id>=0&&!killed)monster(id,308,116,t)
 else for(let i=0;i<15;i++)star(270+i*37%80,105-(t*20+i*7)%58,i%3,[cream,ice,gold][i%3])
 fighters.forEach((p,i)=>{
   const x=215+i%3*19+(hit?.id===p?Math.round(9*Math.sin(progress*Math.PI)):0)
   const y=113+Math.floor(i/3)*9
   disk(x,y,9,2,'#223652')
   person(p,x,y,t,1,hit?.id===p)
 })
 if(hit){
   const color=[gold,'#ff793c',ice,'#ff89a1','#7de6ff'][hit.id%5]
   if(!impact){
     for(let j=5;j>=0;j--){
      const x=239+progress*130-j*4
      disk(x,97-progress*22+Math.sin(j)*2,6-j,6-j,color)
     }
     star(239+progress*130,97-progress*22,4)
   }else{
    for(let i=0;i<12;i++){
      const d=80*(progress-.49)
      star(304+Math.cos(i*2.4)*d,88+Math.sin(i*2.4)*d,i%4,i%2?color:cream)
    }
    c.textAlign='center';c.font='bold 17px monospace';c.lineWidth=3;c.strokeStyle=ink;c.fillStyle=cream
    c.strokeText('−'+hit.hit,296,60-progress*26);c.fillText('−'+hit.hit,296,60-progress*26)
   }
 }
 c.restore()
 if(r){
  const count=Math.max(0,Math.min(r.hits.length,index+(impact?1:0)))
  return {hp:count?r.hits[count-1].hp:r.before,actor:hit?.id,finished:elapsed>.69+step*r.hits.length}
 }
}
