import {start,advance,forecast,old} from './guild.mjs'
function flexible(s){
 const f=forecast(s)
 const roles=[0,1,1,2]
 if(!f.need)roles[0]=1
 if(s.month<=18&&f.need<=s.staff[2].skill[0]&&f.need&&!s.outlook.large){roles[0]=1;roles[2]=0}
 if(s.outlook.large&&f.risk<85)roles[2]=2
 else if(f.risk>=65||s.month===1)roles[2]=0

 if(f.net>15&&!s.outlook.large)roles[3]=1
 return roles
}
const strategies={
 初期固定:()=>[0,1,0,2],
 ランダム:(s,r)=>s.staff.map(()=>Math.floor(r()*3)),
 レガシー優先:s=>[0,1,s.target!==1&&old(s).length>2?0:1,2],
 モダン化優先:()=>[0,1,1,2],
 営業優先:s=>[0,1,s.target===1?1:2,2],
 柔軟: flexible
}
function rng(seed){
 let x=seed*3571
 return ()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)
}
for(const [name,plan] of Object.entries(strategies)){
 let wins=0,lost=0,months=0
 for(let seed=1;seed<=1000;seed++){
   const random=rng(seed),pick=rng(seed+2000)
   const s=start(random)
   while(!s.end&&s.month<=48){
     const layout=plan(s,pick)
     for(const p of s.staff)p.job=layout[p.id]
     advance(s,random)
   }
   if(s.end==='won'){wins++;months+=s.month-1}
   if(s.end==='lost')lost++
 }
 console.log(name,wins,lost,1000-wins-lost,wins?(months/wins).toFixed(1):'-')
}
