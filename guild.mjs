import {assets,bosses,incidents,pools,shopAssets,services} from './content.mjs'
export const weekly=13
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
 return {seed:seed>>>0,hp:86,cash:88,debt:0,salesLoss:0,incident:null,meeting:false,pending:'act',opening:null,side:null,boost:false,owned:[],turn:0,route,log:[],end:''}
}

export function encounter(s){
 const {kind,index,offers}=s.route[s.turn]
 if(kind==='boss')return {...bosses[act(s)],boss:true}
 const pool=offers.filter(id=>!s.owned.includes(id))
 if(kind==='lab')return {title:'社内勉強会',who:1,text:'今週ひとつだけ、現場で試してみよう。',
   choices:[pool[0]?{label:assets[pool[0]].name,asset:pool[0],hp:3,money:-3,debt:0,type:'maintain'}
     :{label:'既存ツールの手順を整理',asset:'',hp:-3,money:8,debt:-4,type:'refactor'},
     pool[1]?{label:assets[pool[1]].name,asset:pool[1],hp:-5,money:8,debt:0,type:'maintain'}
     :{label:'社内で使い方を共有',asset:'',hp:8,money:0,debt:0,type:'rest'},
     {label:'講習を有料で配信',asset:'',hp:-3,money:24,debt:0,type:'maintain'}]}
 const event=pools[kind][index]
 const choices=event.choices.map(c=>{
   if(!s.owned.includes(c.asset))return c
   // Already solved this problem. Reuse that tool instead of buying it again.
   return {...c,label:assets[c.asset].name+'を再利用',asset:'',hp:6,money:14,debt:-3,type:'refactor'}
 })
 return {...event,choices}
}

export const debtLoad=s=>({
 hp:Math.floor(s.debt/6)+Math.floor(Math.max(0,s.debt-30)/8),
 money:Math.floor(s.debt/16),
 hours:Math.floor(s.debt/10)
})
export const expense=s=>weekly+debtLoad(s).money-s.owned.reduce((v,id)=>v+(assets[id].effect.rent||0),0)
export function stock(s){
 if(!s.meeting||s.end)return []
 const slot=s.route[s.turn]
 const tool=act(s)===2&&!s.owned.includes('modern')?'modern':slot.tools.find(id=>!s.owned.includes(id))
 const items=[slot.stock.find(id=>!s.owned.includes(id)),tool]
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
 s.pending="team"
 return true
}

// Book newly exposed debt once at the start of the chapter.
function announce(s){
 const {shock,issue,title}=bosses[act(s)]
 const prior=s.debt
 s.debt+=shock
 return {title,issue,shock,prior,added:shock}
}

const solved=a=>Boolean(a&&a.mode!=='leave')
function chainDue(s,closing=false){
 const {hours,chain}=incidents[act(s)]
 const state=s.incident
 return state&&!s.owned.includes(chain.prevent)&&(
   state.chainActive||(!solved(state.actions[chain.source])&&(closing||hours-state.remaining>=chain.after)))
}
export function incidentPlan(s,closing=false){
 const plan=incidents[act(s)]
 const chainActive=Boolean(chainDue(s,closing))
 const extra=debtLoad(s).hours
 const issues=chainActive?[...plan.issues,plan.chain.issue]:plan.issues
 return {...plan,chainActive,issues:issues.map(issue=>({
   ...issue,automatic:s.owned.includes(issue.auto),extra,
   discount:s.owned.includes(issue.fast)?Math.min(2,issue.time+extra-1):0,
   rootLocked:issue.limit!==undefined&&s.debt>issue.limit,
   canMigrate:s.owned.includes(issue.migrate)
 }))}
}
export function openIncident(s){
 if(s.end||s.pending||s.meeting||until(s))return
 if(!s.incident){
   const plan=incidentPlan(s)
   s.incident={remaining:plan.hours,actions:plan.issues.map(issue=>issue.automatic?{mode:'auto',id:issue.auto,hours:0,debt:0}:null)}
 }
 if(chainDue(s))s.incident.chainActive=true
 return s.incident
}
export function respond(s,index,mode){
 if(!s.incident||s.end||until(s)||s.incident.actions[index])return
 const plan=incidentPlan(s),issue=plan.issues[index]
 if(!issue)return
 const hours={leave:0}
 if(!issue.rootLocked)hours.root=issue.time+issue.extra-issue.discount
 if(!issue.critical)hours.patch=1
 if(issue.canMigrate)hours.migrate=2
 if(!Object.hasOwn(hours,mode)||hours[mode]>s.incident.remaining)return
 const debt=mode==='patch'?issue.patch:0
 const id=mode==='migrate'?issue.migrate:mode==='root'&&issue.discount?issue.fast:null
 const result={mode,hours:hours[mode],debt,id}
 s.incident.actions[index]=result
 s.incident.remaining-=result.hours
 s.debt+=debt
 if(chainDue(s)&&!s.incident.chainActive){
   s.incident.chainActive=true
   result.newIssue=plan.chain.issue.name
 }
 return result
}
export function unresolvedIssues(s){
 return incidentPlan(s,true).issues.filter((_,i)=>!solved(s.incident.actions[i]))
}
export function closeIncident(s){
 if(!s.incident||s.end||until(s))return
 const {actions,remaining}=s.incident
 const unresolved=unresolvedIssues(s)
 const loss=unresolved.reduce((v,{loss})=>({
   hp:v.hp+(loss.hp||0),money:v.money+(loss.money||0),debt:v.debt+(loss.debt||0),sales:v.sales+(loss.sales||0)
 }),{hp:0,money:0,debt:0,sales:0})
 const boss={actions,remaining,unresolved:unresolved.map(issue=>issue.name),sales:loss.sales,
   critical:unresolved.some(issue=>issue.critical),
   patchDebt:actions.reduce((n,a)=>n+(a?.debt||0),0)}
 s.salesLoss=(s.salesLoss||0)+loss.sales
 s.incident=null
 return finish(s,{label:'障害対応終了',hp:-loss.hp,money:-loss.money,debt:loss.debt},boss)
}

export function colleagues(s){
 if(!until(s))return null
 const {roll}=s.route[s.turn]
 if(s.cash<=17&&!s.log.some(r=>r.side?.key==='rescue'))
   return {key:'rescue',who:1,title:'黒魔術で即納',text:'銀行が閉まる前に納めたよ。中は開けないでね。',money:26,debt:12}
 if(s.cash>=66&&roll<.55){
   if(roll<.12)return {key:'bonus',who:0,title:'大入り袋',text:'儲けは山分けや。飯田、うまいもん食え！',hp:6,money:-9}
   if(roll<.22)return {key:'chair',who:0,title:'社長の衝動買い',text:'革張りの椅子、全員分や。腰は替えがきかん！',money:-12,hp:4}
   return null
 }
 if(roll<.5)
   return {key:'paste',who:1,title:'腐佐田の横展開',text:'動いたから他の支店にも貼っといたよ。',money:3,debt:5}
 if(roll>.82)return {key:'cash',who:0,title:'現金一括の商談',text:'手形やなく現金なら、少しまけたる。',money:6}
 return null
}

// Separate transactions allow a save between the announcement, the
// coworker's action, and Iida's decision. Neither preview nor replay pays twice.
export function settleNext(s){
 if(!s.pending||s.meeting||s.end)return null
 if(s.pending==='act'){
   s.pending='team'
   s.opening=announce(s)
   return s.opening
 }
 s.pending=null
 const side=colleagues(s)
 if(!side)return null
 const ids=[]
 const base={hp:side.hp||0,money:side.money,debt:side.debt||0}
 let {hp,debt}=base
 for(const id of s.owned){
   const e=assets[id].effect
   if(e.toast&&side.money>0){hp+=e.toast;ids.push(id)}
   const prevent=e.catch||(!e.personal&&e.prevent)
   if(debt&&prevent){debt=Math.max(0,debt-prevent);ids.push(id)}
 }
 hp=Math.min(hp,100-s.hp)
 s.hp+=hp
 s.cash+=side.money
 s.debt+=debt
 s.side={...side,hp,debt,ids,base}
 return s.side
}

function limitFor(s,c){
 const limit=c.type==='develop'?32:c.type==='refactor'&&c.hp<=-10?48:null
 return limit===null?null:limit+s.owned.reduce((n,id)=>n+(assets[id].effect.freedom||0),0)
}
function work(s,c){
 const load=debtLoad(s)
 const damage=c.hp<0?load.hp:0
 const overhead=c.escape?0:load.money
 const salesLost=c.escape?0:Math.min(Math.max(0,c.money),s.salesLoss||0)
 const debtPressure={hp:-damage,money:-overhead,debt:0}
 const base={hp:c.hp,money:c.money-weekly,debt:c.debt}
 let money=base.money-overhead-salesLost
 let cost=Math.max(0,-c.hp)+damage
 let generated=Math.max(0,c.debt),removed=Math.max(0,-c.debt)
 let recovered=Math.max(0,c.hp),boost=s.boost,automation=s.automation||0
 const guards=[],activations=[]
 const totals=()=>({hp:recovered-cost,money,debt:generated-removed})
 function record(id,before){
   const after=totals()
   const delta={id,hp:after.hp-before.hp,money:after.money-before.money,debt:after.debt-before.debt}
   if(delta.hp||delta.money||delta.debt)activations.push(delta)
 }
 for(const id of s.owned){
   const e=assets[id].effect
   if(e.types&&!e.types.includes(c.type))continue
   const before=totals()
   if(e.automation){
     cost=Math.max(0,cost-automation)
     automation=Math.min(e.automation,automation+1)
   }
   else if(e.rent)money+=e.rent
   else if(e.income){money+=e.income;generated+=e.risk||0}
   else if(e.save&&cost)cost=Math.max(0,cost-e.save)
   else if(e.heal&&c.hp>0)recovered+=e.heal
   else if(e.clean&&removed&&s.debt)removed+=e.clean
   else if(e.prevent)guards.push(id)
   else if(e.scale&&cost&&s.debt>=e.scale)cost=Math.max(0,cost-Math.min(5,Math.floor(s.debt/e.scale)))
   else if(e.toast&&c.money>0)recovered+=e.toast
   record(id,before)
 }
 if(boost&&cost&&c.type==='develop'){
   const before=totals()
   cost=Math.max(0,cost-assets.ide.effect.boost)
   boost=false
   record('ide',before)
 }
 const preparedIde=!boost&&removed>0&&s.debt>0&&s.owned.includes('ide')
 if(preparedIde)boost=true
 for(const id of guards){
   if(!generated)break
   const before=totals()
   generated=Math.max(0,generated-assets[id].effect.prevent)
   record(id,before)
 }
 const hp=Math.min(100-s.hp,recovered-cost),debt=generated-Math.min(s.debt,removed)
 const baseLimit=limitFor({...s,owned:[]},c)
 const enabledBy=baseLimit!==null&&s.debt>=baseLimit?s.owned.filter(id=>assets[id].effect.freedom):[]
 const ids=[...new Set([...activations.map(effect=>effect.id),...enabledBy,c.escapeAsset,preparedIde?'ide':null,automation>(s.automation||0)?'ci':null].filter(Boolean))]
 return {...c,hp,money,debt,boost,automation,ids,
   details:{base,debtPressure,salesLost,activations,enabledBy,preparedIde,
     automationGain:automation>(s.automation||0)?automation:0,
     adjustment:{hp:hp-recovered+cost,money:0,debt:debt-generated+removed}}}
}
export function options(s){
 if(s.end||s.meeting||s.pending||!until(s))return []
 const evaluate=c=>{
   const limit=limitFor(s,c)
   const locked=limit!==null&&s.debt>=limit
   const result=work(s,c)
   return {...result,locked,limit,
     fatal:s.hp+result.hp<=0||s.cash+result.money<=0}
 }
 const choices=encounter(s).choices.map(evaluate)
 if(s.debt>=32&&!choices.some(c=>!c.locked&&!c.fatal&&c.debt<0)){
   const escapeAsset=['modern','split'].find(id=>s.owned.includes(id))
   const label=escapeAsset==='modern'?'アオバへ段階移行':escapeAsset==='split'?'切り出して段階修正':'小さく分けて負債を削る'
   const escape={label,hp:0,money:weekly,debt:escapeAsset==='modern'?-14:escapeAsset==='split'?-10:-8,
     asset:'',type:'refactor',escape:true,escapeAsset}
   const index=choices.findLastIndex(c=>!c.locked&&c.type!=='patch')
   const fallback=choices.findLastIndex(c=>!c.locked)
   choices[index>=0?index:fallback>=0?fallback:choices.length-1]=evaluate(escape)
 }
 return choices
}
export function advance(s,index){
 const choice=options(s)[index]
 if(!choice||choice.locked)return
 return finish(s,{...choice,index},null)
}
function finish(s,choice,boss){
 const result={...choice,title:encounter(s).title,boss,turn:s.turn,side:s.side,
   opening:s.turn%length===0?s.opening:null}
 s.hp=Math.max(0,s.hp+choice.hp)
 s.cash=Math.max(0,s.cash+choice.money)
 s.debt+=choice.debt
 if(choice.asset)s.owned.push(choice.asset)
 if(!boss){s.boost=choice.boost;s.automation=choice.automation}
 s.log.push(result)
 if(!s.hp)s.end='burnout'
 else if(!s.cash)s.end='closed'
 else if(boss?.critical)s.end='cutover'
 else if(s.turn===total-1)s.end=boss.unresolved.length?'partial':s.debt===0?'quiet':'survived'
 else{
   s.turn++
   s.side=null
   s.meeting=s.turn%length===3
   if(s.turn%length===0){s.opening=null;s.pending='act'}
   else if(!s.meeting&&until(s))s.pending='team'
 }
 return result
}
