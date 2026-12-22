import {start,options,advance,settleNext,order,stock,total,until,openIncident,incidentPlan,respond,closeIncident} from './guild.mjs'
export function choose(s,strategy){
 const choices=options(s)
 return choices.map((c,i)=>{
  const score= c.hp*(s.hp<35?1.7:1)+c.money*(s.cash<32?1.5:.85)-c.debt*2.4+
   (c.asset?7:0)
  const goal={売上:c.money,休息:c.hp,改善:-c.debt+(c.asset?2:0),適応:score,
   資産:score+(c.asset?18:0),資金:score+c.money*.18+(c.asset?6:0),自動化:score+(['test','ci','ai','review'].includes(c.asset)?15:0),
   先読み:score-c.debt*1.5}[strategy]
  return {i,value:goal+(c.fatal?-1000:0),locked:c.locked}
 }).filter(c=>!c.locked).sort((a,b)=>b.value-a.value)[0].i
}
export function shopChoice(s,strategy){
 const items=stock(s)
 const afford=i=>items[i]?.allowed&&s.cash-items[i].price>23
 if(['売上','適応','資金'].includes(strategy))return -1
 if(s.hp<37&&afford(2))return 2
 if(strategy==='改善')return afford(3)?3:-1
 if(strategy==='休息')return afford(2)?2:-1
 if(strategy==='自動化'&&afford(0))return 0
 if(strategy==='先読み'&&s.debt>=12&&afford(3))return 3
 if(afford(1))return 1
 return afford(0)?0:-1
}
export function run(seed,strategy,alternative){
 const s=start(seed)
 while(!s.end){
   if(s.meeting)order(s,shopChoice(s,strategy))
   while(s.pending)settleNext(s)
   if(until(s))advance(s,alternative?.turn===s.turn&&!options(s)[alternative.index]?.locked?alternative.index:choose(s,strategy))
   else{
     const incident=openIncident(s)
     for(const [i] of incidentPlan(s).issues.entries()){
       if(!incident.actions[i])respond(s,i,'migrate')||respond(s,i,'root')||respond(s,i,'patch')
     }
     closeIncident(s)
   }
 }
 return s
}
// Check failed schedules by replaying with one different weekly choice.
// This uses hindsight and is not counted as a player strategy.
function canRecover(seed){
 for(const strategy of ['資産','先読み','自動化']){
   for(let turn=0;turn<total;turn++)for(let index=0;index<3;index++){
     const s=run(seed,strategy,{turn,index})
     if(!['closed','burnout','cutover'].includes(s.end))return true
   }
 }
 return false
}
if(import.meta.main){
 console.log('方針 / 結末 / 生存時の平均負債 / 負債ゼロで生存 / 購入回数')
 const survivors=new Set()
 for(const name of ['売上','休息','改善','資産','適応','資金','自動化','先読み']){
   const ends={quiet:0,survived:0,partial:0,closed:0,burnout:0,cutover:0}
   let debt=0,zero=0,buy=0
   for(let seed=1;seed<=1000;seed++){
     const {end,debt:d,log}=run(seed,name)
     buy+=log.filter(r=>r.order?.money).length
     ends[end]++
     if(!['closed','burnout','cutover'].includes(end)){survivors.add(seed);debt+=d;if(!d)zero++}
   }
   console.log(name,ends,Math.round(debt/(1000-ends.closed-ends.burnout-ends.cutover)),zero,buy)
 }
 console.log('少なくとも1方針で生存',survivors.size)
 const unresolved=[]
 for(let seed=1;seed<=1000;seed++){
   if(!survivors.has(seed)&&!canRecover(seed))unresolved.push(seed)
 }
 console.log('一手変更後にも生存未確認のシード',unresolved)
}
