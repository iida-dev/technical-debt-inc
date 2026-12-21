import {start,options,advance,act} from './guild.mjs'
import {assets} from './content.mjs'
export function choose(s,strategy){
 const choices=options(s)
 return choices.map((c,i)=>{
  const cover=c.asset?assets[c.asset].shield[act(s)]:0
  const score= c.hp*(s.hp<35?1.7:1)+c.money*(s.cash<32?1.5:.85)-c.debt*2.4+
   (c.asset?7+cover*.65:0)
  const goal={売上:c.money,休息:c.hp,改善:-c.debt+(c.asset?2:0),適応:score,
   資産:score+(c.asset?18:0),資金:score+c.money*.18+(c.asset?6:0),自動化:score+(['test','ci','ai','review'].includes(c.asset)?15:0),
   先読み:score+(c.asset?assets[c.asset].shield.slice(act(s)).reduce((a,b)=>a+b,0)*.6:0)}[strategy]
  return {i,value:goal+(c.fatal?-1000:0)}
 }).sort((a,b)=>b.value-a.value)[0].i
}
export function run(seed,strategy){
 const s=start(seed)
 while(!s.end)advance(s,choose(s,strategy))
 return s
}
if(import.meta.main){
 const survivors=new Set()
 for(const name of ['売上','休息','改善','資産','適応','資金','自動化','先読み']){
   const ends={quiet:0,survived:0,partial:0,closed:0,burnout:0}
   for(let seed=1;seed<=1000;seed++){
     const {end}=run(seed,name)
     ends[end]++
     if(end!=='closed'&&end!=='burnout')survivors.add(seed)
   }
   console.log(name,ends)
 }
 console.log("少なくとも1方針で生存",survivors.size)
}
