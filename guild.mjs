import {assets,bosses,pools,shopAssets,services} from './content.mjs'
export const weekly=17
export const length=7
export const act=s=>Math.floor(s.turn/length)
export const until=s=>length-1-s.turn%length
export const total=length*bosses.length
export const assetIds=Object.keys(assets).filter(id=>!shopAssets[id])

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
 // Keep the original event draws independent of the shop and coworkers.
 for(const slot of route){
   slot.roll=random()
   slot.stock=shuffle(Object.keys(shopAssets))
   slot.tools=shuffle(assetIds.filter(id=>!['master','support'].includes(id)))
   slot.treat=random()<.5?0:1
   slot.outsource=random()<.5?2:3
 }
 return {seed:seed>>>0,hp:70,cash:62,debt:42,meeting:false,incident:null,boost:false,owned:[],turn:0,route,log:[],end:''}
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

export const expense=s=>weekly+Math.floor(s.debt/22)-s.owned.reduce((v,id)=>v+(assets[id].effect.rent||0),0)
export function stock(s){
 if(!s.meeting||s.end)return []
 const slot=s.route[s.turn]
 const items=[slot.stock.find(id=>!s.owned.includes(id)),slot.tools.find(id=>!s.owned.includes(id))]
 return [...items.filter(Boolean).map(id=>({...assets[id],asset:id,price:assets[id].price|| (id==='modern'?31:20)})),
   services[slot.treat],services[slot.outsource]].map(item=>{
    const hp=Math.min(100-s.hp,item.hp||0)
    const remove=Math.min(s.debt,item.remove||0)
    return {...item,hp,remove,allowed:s.cash>item.price&&!!(item.asset||hp||remove)}
 })
}
export function order(s,index){
 if(!s.meeting||s.end)return false
 const item=stock(s)[index]
 if(index!==-1&&!item?.allowed)return false
 if(item){
   s.cash-=item.price
   s.hp+=item.hp
   s.debt-=item.remove
   if(item.asset)s.owned.push(item.asset)
   if(item.remove&&s.owned.includes('ide'))s.boost=true
 }
 s.log.at(-1).order=item?{label:item.name,money:-item.price,hp:item.hp,debt:-item.remove,index}:{label:'今回は見送り',index}
 s.meeting=false
 return true
}

// A forecast is pure. At the end of week six freeze this breakdown and
// book only the uncovered debt once, before choosing how to survive.
export function forecast(s){
 if(s.incident)return s.incident
 const i=act(s),{power:base,shock,issue,block}=bosses[i]
 const steps=[]
 let added=shock,guard=0
 for(const id of [...s.owned].sort((a,b)=>assets[a].shield[i]-assets[b].shield[i])){
   const value=assets[id].shield[i]
   const blocked=Math.min(added,block[id]||0)
   guard+=value
   added-=blocked
   const power=Math.max(0,base+Math.ceil((s.debt+added)/4)-guard)
   if(value||blocked)steps.push({id,value,blocked,added,power})
 }
 const extra=Math.ceil((s.debt+added)/4)
 return {base,issue,shock,added,prior:s.debt,extra,steps,power:Math.max(0,base+extra-guard)}
}

// Coworker actions are public before the choice. No hidden roll on click.
export function colleagues(s){
 if(!until(s))return null
 const {roll,kind}=s.route[s.turn]
 if(s.cash<=17&&!s.log.some(r=>r.side?.key==='rescue'))
   return {key:'rescue',who:1,title:'黒魔術で即納',text:'銀行が閉まる前に納めたよ。中は開けないでね。',money:26,debt:12}
 if(s.cash>=66&&roll<.55)
   return roll<.3?{key:'bonus',who:0,title:'大入り袋',text:'儲けは山分けや。飯田、うまいもん食え！',hp:13,money:-9}:
     {key:'chair',who:0,title:'社長の衝動買い',text:'革張りの椅子、全員分や。腰は替えがきかん！',money:-12,hp:9}
 if(roll<.41||kind==='trouble')
   return {key:'paste',who:1,title:'腐佐田の横展開',text:'動いたから他の支店にも貼っといたよ。',money:3,debt:5}
 if(roll>.82)return {key:'cash',who:0,title:'現金一括の商談',text:'手形やなく現金なら、少しまけたる。',money:6}
 return null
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
 const side=colleagues(s)
 const used=new Set()
 const pressure=event.tags.includes('休息')?0:Math.floor(s.debt/18)
 const guards=[]
 let cost=hp<0?-hp+pressure:0
 let copied=side?.debt||0
 let recovered=(side?.hp||0)+Math.max(0,hp)
 let boost=s.boost,toast=0
 for(const id of s.owned){
   const e=assets[id].effect
   if(e.tags&&!e.tags.split(' ').some(tag=>event.tags.includes(tag)))continue
   if(e.income){money+=e.income;debt+=e.risk||0}
   else if(e.rent)continue
   else if(e.save&&cost)cost=Math.max(0,cost-e.save)
   else if(e.heal&&hp>0)recovered+=e.heal
   else if(e.clean&&c.debt<0&&s.debt)debt-=e.clean
   else if(e.prevent){guards.push(id);continue}
   else if(e.catch&&copied)copied=Math.max(0,copied-e.catch)
   else if(e.scale&&cost&&s.debt>=e.scale)cost=Math.max(0,cost-Math.min(5,Math.floor(s.debt/e.scale)))
   else if(e.toast){toast=e.toast;continue}
   else continue
   used.add(id)
 }
 if(boost&&cost){
   cost=Math.max(0,cost-assets.ide.effect.boost)
   boost=false;used.add('ide')
 }
 if(debt<0&&s.owned.includes('ide')&&s.debt)boost=true
 // A guard can prevent newly written debt, never erase existing code.
 for(const id of guards){
   const n=Math.min(copied,assets[id].effect.prevent)
   copied-=n
   if(n||debt>0){
     if(debt>0)debt=Math.max(0,debt-assets[id].effect.prevent+n)
     used.add(id)
   }
 }
 money+=side?.money||0
 if(toast&&money>0){recovered+=toast;used.add('coffee')}
 return {...c,hp:recovered-cost,money:money-expense(s),debt:copied+Math.max(-s.debt,debt),
   side:side?{...side,debt:copied}:null,boost,ids:[...used]}
}
export function options(s){
 if(s.end||s.meeting)return []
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
 if(!boss)s.boost=choice.boost
 s.log.push(result)
 if(!s.hp)s.end='burnout'
 else if(!s.cash)s.end='closed'
 else if(s.turn===total-1)s.end=boss.power===0?'quiet':index===2?'partial':'survived'
 else{
   s.turn++
   s.incident=null
   if(until(s)===0){
     s.incident=forecast(s)
     s.debt+=s.incident.added
   }
   s.meeting=s.turn%length===3
 }
 return result
}
