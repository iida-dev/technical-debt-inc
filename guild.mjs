import {assets,bosses,pools} from './content.mjs'
export const weekly=17
export const length=7
export const act=s=>Math.floor(s.turn/length)
export const until=s=>length-1-s.turn%length
export const total=length*bosses.length
export const assetIds=Object.keys(assets)

export function start(seed=Math.floor(Math.random()*4294967296)){
 let x=seed>>>0
 const random=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)
 function shuffle(list){
   const a=[...list]
   for(let i=a.length-1;i>0;i--){
     const j=Math.floor(random()*(i+1))
     ;[a[i],a[j]]=[a[j],a[i]]
   }
   return a
 }
 const decks=Object.fromEntries(Object.entries(pools).map(([k,v])=>[k,shuffle(v.keys())]))
 const route=[]
 for(const chapter of bosses){
   const slots=[...shuffle(['sales','lab','chance']),...shuffle(['sales','rest','trouble']),'boss']
   for(const kind of slots)route.push({kind,index:decks[kind]?.pop()??0,offers:shuffle(assetIds)})
 }
 return {seed:seed>>>0,hp:58,cash:55,debt:3,owned:[],turn:0,route,log:[],end:''}
}

export function encounter(s){
 const {kind,index,offers}=s.route[s.turn]
 if(kind==='boss')return {...bosses[act(s)],boss:true}
 const pool=offers.filter(id=>!s.owned.includes(id))
 if(kind==='lab')return {title:'社内勉強会',who:1,text:'今週ひとつだけ、現場で試してみよう。',tags:[],
   choices:[...pool.slice(0,2).map((asset,i)=>({label:assets[asset].name,asset,hp:i?-5:3,money:i?8:-3,debt:0})),
     {label:'講習を有料で配信',asset:'',hp:-3,money:24,debt:0}]}
 const event=pools[kind][index]
 const choices=event.choices.map(c=>{
   if(!s.owned.includes(c.asset))return c
   // Already solved this problem. Reuse that tool instead of buying it again.
   return {...c,label:assets[c.asset].name+'を再利用',asset:'',hp:6,money:14,debt:-3}
 })
 return {...event,choices}
}

// All cover uses the same unit, regardless of how the remaining work is paid.
export function forecast(s){
 const i=act(s),base=bosses[i].power
 const extra=Math.ceil(s.debt*1.6)
 let power=base+extra
 const steps=[]
 for(const id of [...s.owned].sort((a,b)=>assets[a].shield[i]-assets[b].shield[i])){
   const value=assets[id].shield[i]
   if(value){power-=value;steps.push({id,value,power:Math.max(0,power)})}
 }
 return {base,extra,steps,power:Math.max(0,power)}
}

function crisis(s){
 const {power:p,steps}=forecast(s)
 const ids=steps.map(v=>v.id)
 if(!p){
   if(act(s)===2)return ['いつも通り起動','ログを見守る','先輩とコーヒー'].map(label=>({label,hp:0,money:0,debt:0,ids}))
   return [
     {label:'早めに上がる',hp:9,money:0,debt:0,ids},
     {label:'空いた時間で小口納品',hp:0,money:10,debt:0,ids},
     {label:'古い分岐を片付ける',hp:0,money:0,debt:-5,ids}
   ]
 }
 return [
   {label:'今夜、僕が直す',hp:-p,money:0,debt:0,ids},
   {label:'専門業者に任せる',hp:0,money:-Math.ceil(p*1.35),debt:0,ids},
   {label:'一部機能を止める',hp:-Math.ceil(p*.32),money:-Math.ceil(p*.42),debt:4,ids}
 ]
}
function work(s,event,c){
 let {hp,money,debt}=c
 const used=new Set()
 const pressure=event.tags.includes('休息')?0:Math.floor(s.debt/4)
 const upkeep=Math.floor(s.debt/6)
 money-=weekly+upkeep
 let cost=hp<0?-hp+pressure:0
 const guards=[]
 for(const id of s.owned){
   const e=assets[id].effect
   if(e.tags&&!e.tags.split(' ').some(tag=>event.tags.includes(tag)))continue
   if(e.rent||e.income){money+=e.rent||e.income;debt+=e.risk||0}
   else if(e.save&&cost)cost=Math.max(0,cost-e.save)
   else if(e.heal&&hp>0)hp+=e.heal
   else if(e.clean&&c.debt<0&&s.debt)debt-=e.clean
   else if(e.prevent) {guards.push(id);continue}
   else continue
   used.add(id)
 }
 // Generate first and prevent second. Acquisition order never changes the net result.
 for(const id of guards){
   if(debt<=0)break
   debt=Math.max(0,debt-assets[id].effect.prevent)
   used.add(id)
 }
 return {...c,hp:hp<0?-cost:hp,money,debt,ids:[...used]}
}
export function options(s){
 if(s.end)return []
 const event=encounter(s)
 return (event.boss?crisis(s):event.choices.map(c=>work(s,event,c))).map(c=>({
   ...c,hp:Math.min(100-s.hp,c.hp),debt:Math.max(-s.debt,c.debt),
   fatal:s.hp+c.hp<=0||s.cash+c.money<=0
 }))
}
export function advance(s,index){
 const choice=options(s)[index]
 if(!choice)return
 const event=encounter(s)
 const boss=event.boss?forecast(s):null
 const result={...choice,title:event.title,boss,index,turn:s.turn}
 s.hp=Math.max(0,s.hp+choice.hp)
 s.cash=Math.max(0,s.cash+choice.money)
 s.debt+=choice.debt
 if(choice.asset)s.owned.push(choice.asset)
 s.log.push(result)
 if(!s.hp)s.end='burnout'
 else if(!s.cash)s.end='closed'
 else if(s.turn===total-1)s.end=boss.power===0?'quiet':index===2?'partial':'survived'
 else s.turn++
 return result
}
