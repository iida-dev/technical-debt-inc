import {start,advance,outlook,due} from './guild.mjs'
export function play(seed,choose){
 const s=start(()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296))
 while(!s.end)advance(s,choose(s))
 return s
}
export function flexible(s){
 const {time}=outlook(s)
 if(due(s)<=2&&s.demo<4)return 1
 if(s.queue>=5||s.queue>=3&&due(s)===3)return 0
 if(!s.demo&&time===4&&due(s)<=4)return 1
 return 2
}
if(import.meta.main){
 for(const [name,f] of Object.entries({保守:()=>0,新製品:()=>1,改善:()=>2,順番:s=>s.week%3,状況判断:flexible})){
   const counts={}
   for(let i=1;i<=1000;i++){
     const s=play(i,f)
     counts[s.end]=(counts[s.end]||0)+1
   }
   console.log(name,counts)
 }
}
