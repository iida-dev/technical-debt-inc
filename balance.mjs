import {start,advance,forecast,hire,goal} from './guild.mjs'
function rng(seed){
 let x=seed*3571
 return ()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)
}
function assign(s,mode){
 const n=s.clients.length
 if(mode==='初期固定')return
 const f=forecast(s)
 if(s.cash>110&&f.net>=39){
   const id=[2,6,4,7].find(i=>!s.staff.some(p=>p.id===i))
   if(id!=null)hire(s,id)
 }
 const sell=mode==="営業優先"||n<goal||f.net<8
 const fight=s.monster&&mode!=='討伐なし'&&(mode!=='成長先行'||n>=goal||s.debt>=119||s.kills)
 for(const p of s.staff)p.job=0
 const take=(id,job)=>{const p=s.staff.find(p=>p.id===id);if(p)p.job=job}
 if(sell)take(3,2)
 if(fight){
  take(1,1)
  if(!sell||mode==="即時集中")take(3,1)
  if(mode==="即時集中"||s.debt>=90)take(2,1)
 }
 if(mode==='大口先行'&&s.outlook.large&&n<goal&&s.debt<100){
   take(1,2)
   take(3,2)
 }else if(mode==='柔軟'||mode==='大口先行'){
   if(fight&&forecast(s).after>0&&s.stress<35)take(2,1)
   if(forecast(s).risk>=85){take(2,0);take(3,0)}
   if(fight&&forecast(s).after>0&&forecast(s).care>f.need+20)take(4,1)
 }
}
for(const mode of ['初期固定','討伐なし','営業優先','即時集中','成長先行','大口先行','柔軟']){
 let wins=0,lost=0,months=0,birth=0,evolved=0,ten=0,reached=0,low=0
 for(let seed=1;seed<=1000;seed++){
   const random=rng(seed),s=start(random)
   let seen=false,scaled=false,minEff=100
   while(!s.end&&s.month<=48){
     assign(s,mode)
     const r=advance(s,random)
     if(!scaled&&s.clients.length>=goal){ten+=r.month;scaled=true;reached++}
     minEff=Math.min(minEff,r.eff)
     if(r.first)birth+=r.month
     if(r.evolves)seen=true
     if(process.argv[2]===mode&&seed===Number(process.argv[3]||1))console.log(r.month,s.clients.length,s.staff.length,s.cash,s.debt,s.stress,s.kills,s.streak)
   }
   low+=minEff
   if(seen)evolved++
   if(s.end==='won'){wins++;months+=s.month-1}
   if(s.end==='lost')lost++
 }
 console.log(mode,wins,lost,1000-wins-lost,wins?(months/wins).toFixed(1):'-',birth/1000,evolved,reached,reached?(ten/reached).toFixed(1):"-",(low/1000).toFixed(1))
}
