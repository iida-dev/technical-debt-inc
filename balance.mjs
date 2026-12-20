import {start,advance,invest,ready} from './guild.mjs'
function rng(seed){
 let x=seed*3571
 return ()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)
}
const strategies=['拡大','短期','余白','安定','転換','継続改善','初動短期']
console.log('方針 安定率 倒産率 期限失注率 事業化率 最終顧客 最終機能 6月売上 6月余白 15月余白 26月余白')
for(const [mode,name] of strategies.entries()){
 const rows=[]
 for(let seed=1;seed<=500;seed++){
   const rand=rng(seed),s=start(rand)
   while(!s.end){
     s.policy=mode<4?mode:mode===6?(s.month<=2?1:2):mode===4?(s.month<=7?1:s.month<=17?2:ready(s)?0:3):
        s.cash<130?1:s.month>=17&&!ready(s)?3:s.month%4===1?0:2
     if(s.offered&&s.cash>180)invest(s)
     const r=advance(s,rand)
     if(process.argv[2]===name&&seed===1)console.log(r.month,s.clients.length,s.staff.length,s.cash,r.free,Math.floor(s.migration),s.research,s.prototype,r.events.map(e=>e.title).join('/'))
   }
   rows.push([+(s.end==='won'),+(s.end==='lost'),+!!s.lostAtCutoff,+!!s.launched,s.clients.length,s.assets.length,s.history[5]?.income||0,...[5,14,25].map(i=>s.history[i]?.free||0)])
 }
 console.log(name,rows[0].map((_,j)=>(rows.reduce((a,b)=>a+b[j],0)/rows.length).toFixed(3)).join(' '))
}
