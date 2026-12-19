import {start,advance,old,forecast,hire} from './guild.mjs'
const strategies={
 '古代一筋':()=>[0,0,0,0],
 '討伐一筋':()=>[1,1,1,1],
 '営業一筋':()=>[2,2,2,2],
 '初期配置固定':()=>[0,1,0,2],
 '討伐優先':s=>[0,1,1,2],
 '顧客優先':s=>[0,1,s.month<=18&&old(s).length>=4?0:1,2],
 '先行営業':s=>[0,1,s.month<4?2:1,2],
 '早期採用':s=>{if(s.month===2)hire(s,4);return [0,1,s.month<=18&&old(s).length>=4?0:1,2,1]},
 '黒字後採用':s=>{if(forecast(s).net>=28)hire(s,4);return [0,1,s.month<=18&&old(s).length>=4?0:1,2,1]}
}
for(const [name,plan] of Object.entries(strategies)){
 let wins=0,lost=0,months=0,cash=0
 for(let seed=1;seed<=1000;seed++){
   let x=seed*3571
   const random=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)
   const s=start()
   while(!s.end&&s.month<=48){
     const layout=plan(s)
     for(const p of s.staff)p.job=layout[p.id]
     advance(s,random)
   }
   if(s.end==='won'){wins++;months+=s.month-1;cash+=s.cash}
   if(s.end==='lost')lost++
 }
 console.log(name,wins,lost,wins?(months/wins).toFixed(1):'-',wins?Math.round(cash/wins):'-')
}
