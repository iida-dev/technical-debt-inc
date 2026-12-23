import {bosses,debts,incidents,pools,startingDebts} from './content.mjs'

export const weekly=13
export const length=7
export const total=length*bosses.length
export const act=s=>Math.floor(s.turn/length)
export const until=s=>length-1-s.turn%length
const has=(s,id)=>s.debts.includes(id)
const resolved=action=>Boolean(action&&action.mode!=='leave')
const unique=ids=>[...new Set(ids.filter(Boolean))]

export function start(seed=Math.floor(Math.random()*4294967296)){
 let x=seed>>>0
 const random=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)
 function shuffle(list){
   const values=[...list]
   for(let i=values.length-1;i>0;i--){
     const j=Math.floor(random()*(i+1))
     ;[values[i],values[j]]=[values[j],values[i]]
   }
   return values
 }
 const decks=Object.fromEntries(Object.entries(pools).map(([kind,events])=>[kind,shuffle(events.keys())]))
 const route=bosses.flatMap(()=>[...shuffle(['sales','lab','chance']),...shuffle(['sales','rest','trouble']),'boss']
   .map(kind=>({kind,index:decks[kind]?.pop()??0,roll:random(),offers:shuffle(Object.keys(debts))})))
 return {seed:seed>>>0,hp:86,cash:88,debts:[...startingDebts],salesLoss:0,rework:false,
   incident:null,meeting:false,pending:'act',side:null,turn:0,route,log:[],end:''}
}

const smallRepair={label:'保守契約の範囲で段階修正',hp:0,money:weekly,type:'triage',target:true}

export function encounter(s){
 const {kind,index}=s.route[s.turn]
 if(kind==='boss')return {...bosses[act(s)],boss:true}
 if(s.rework)return {title:'修正後の手戻り',who:1,text:'テストがなかった分、先週の変更をもう一度見ておこう。',choices:[
   {label:'差分を追って修正する',hp:-7,money:20,type:'rework',remove:'untested'},
   {label:'影響箇所だけ切り戻す',hp:-2,money:24,type:'contain',gain:'blind'},
   s.debts.length?smallRepair:{label:'保守の範囲で影響を確認する',hp:0,money:weekly,type:'maintain'}
 ]}
 if(kind==='lab')return {title:'社内勉強会',who:1,text:'新しい道具を足す前に、邪魔なものを一つ外そう。',choices:[
   s.debts.length?smallRepair:{label:'整理した手順を共有する',hp:5,money:weekly,type:'maintain'},
   {label:'保守手順を有料で教える',hp:-3,money:24,type:'maintain'},
   {label:'二人で作業記録を残す',hp:8,money:12,type:'rest',remove:'key'}
 ]}
 return pools[kind][index]
}

function work(s,c){
 const effects=[]
 const apply=(id,reason,hp=0,money=0)=>{
   if(has(s,id))effects.push({id,reason,hp,money})
 }
 if(c.type==='refactor'||c.type==='rework')apply('duplicate','修正箇所が複数にまたがる',-5)
 if(c.delivery&&!['refactor','rest'].includes(c.type))apply('manual','手作業で納品する',-5)
 if((c.specification&&['patch','develop','refactor'].includes(c.type))||c.type==='contain')apply('hardcode','個別設定の修正が必要',-5)
 if(['rework','investigate'].includes(c.type))apply('undocumented','仕様の調査が必要',0,-5)
 if(c.type==='maintain'){
   apply('dependency','互換性の確認が必要',0,-4)
   apply('legacy','旧基盤も保守する必要がある',0,-4)
 }
 if(c.production&&['develop','patch','refactor'].includes(c.type))apply('local','本番環境で再確認が必要',-4)
 if(['investigate','rework'].includes(c.type))apply('blind','手がかりを集め直す必要がある',0,-3)
 const blocked=c.type==='develop'&&has(s,'spaghetti')?'spaghetti':c.type==='maintain'&&has(s,'key')?'key':null
 const rework=has(s,'untested')&&['develop','patch'].includes(c.type)&&c.remove!=='untested'
 if(rework)effects.push({id:'untested',reason:'次の通常週は手戻り対応',hp:0,money:0})
 const salesLost=c.target?0:Math.min(Math.max(0,c.money),s.salesLoss)
 const base={hp:c.hp,money:c.money-weekly}
 const hp=Math.min(100-s.hp,base.hp+effects.reduce((n,e)=>n+e.hp,0))
 const money=base.money-salesLost+effects.reduce((n,e)=>n+e.money,0)
 return {...c,base,hp,money,effects,blocked,rework,salesLost,
   gained:c.gain&&!has(s,c.gain)?[c.gain]:[],removed:c.remove&&has(s,c.remove)?[c.remove]:[],
   fatal:s.hp+hp<=0||s.cash+money<=0}
}

export function options(s){
 if(s.end||s.meeting||s.pending||!until(s))return []
 const choices=encounter(s).choices.map(c=>work(s,c))
 // Every troublesome shift can be spent removing a curse instead of earning money.
 if(s.debts.length&&!choices.some(c=>!c.blocked&&!c.fatal&&(c.target||c.removed.length))){
   const slot=choices.findLastIndex(c=>!c.blocked&&!c.gain)
   choices[slot>=0?slot:choices.length-1]=work(s,smallRepair)
 }
 return choices
}

function changeDebts(s,gained=[],removed=[]){
 s.debts=unique([...s.debts.filter(id=>!removed.includes(id)),...gained])
}
export function advance(s,index,target){
 const choice=options(s)[index]
 if(!choice||choice.blocked||choice.target&&!has(s,target))return
 const result=choice.target?{...choice,removed:[target]}:choice
 s.rework=result.rework
 return finish(s,result)
}

export function stock(s){
 if(!s.meeting||s.end)return []
 const picks=s.route[s.turn].offers.filter(id=>has(s,id))
 if(act(s)===2&&has(s,'legacy'))picks.splice(0,picks.length,'legacy',...picks.filter(id=>id!=='legacy'))
 return picks.slice(0,3).map(id=>({id,...debts[id],allowed:s.cash>debts[id].price}))
}

export function order(s,index){
 if(!s.meeting||s.end)return
 const item=stock(s)[index]
 if(index!==-1&&!item?.allowed)return
 const result=item?{label:item.shop,hp:0,money:-item.price,gained:[],removed:[item.id]}:
   {label:'今回は見送り',hp:0,money:0,gained:[],removed:[]}
 s.cash+=result.money
 changeDebts(s,[],result.removed)
 s.log.at(-1).order=result
 s.meeting=false
 s.pending='team'
 return result
}

function colleagues(s){
 const {roll}=s.route[s.turn]
 if(s.cash<=17&&!s.log.some(r=>r.side?.key==='rescue'))
   return {key:'rescue',who:1,title:'黒魔術で即納',text:'銀行が閉まる前に納めたよ。中は開けないでね。',money:26,gain:'duplicate'}
 if(s.cash>=66&&roll<.12)
   return {key:'bonus',who:0,title:'大入り袋',text:'飯田、うまいもん食え！',hp:6,money:-9}
 if(roll>.82)return {key:'cash',who:0,title:'現金一括の商談',text:'手形やなく現金なら、少しまけたる。',money:6}
 return null
}
export function settleNext(s){
 if(!s.pending||s.meeting||s.end)return null
 if(s.pending==='act'){
   s.pending='team'
   return {chapter:act(s)}
 }
 s.pending=null
 const side=colleagues(s)
 if(!side)return null
 const gained=side.gain&&!has(s,side.gain)?[side.gain]:[]
 s.side={...side,hp:Math.min(100-s.hp,side.hp||0),gained,removed:[]}
 s.hp+=s.side.hp
 s.cash+=side.money
 changeDebts(s,gained)
 return s.side
}

function chainDue(s,closing=false){
 const {chain,hours}=incidents[act(s)]
 return s.incident&&(s.incident.chainActive||
   has(s,chain.debt)&&!resolved(s.incident.actions[chain.source])&&
   (closing||hours-s.incident.remaining>=chain.after))
}
export function incidentPlan(s,closing=false){
 const plan=incidents[act(s)]
 const active=Boolean(chainDue(s,closing))
 return {...plan,active,issues:[...plan.issues,...(active?[plan.chain.issue]:[])].map(issue=>{
   const delays=[]
   if(has(s,'undocumented'))delays.push({id:'undocumented',hours:1})
   if(issue.slow&&has(s,issue.slow))delays.push({id:issue.slow,hours:2})
   return {...issue,delays,root:issue.time+delays.reduce((n,d)=>n+d.hours,0),
     blocked:issue.block&&has(s,issue.block)?issue.block:null}
 })}
}
export function openIncident(s){
 if(s.end||s.pending||s.meeting||until(s))return
 if(!s.incident)s.incident={remaining:incidents[act(s)].hours,actions:[],chainActive:false}
 return s.incident
}
export function respond(s,index,mode){
 const state=s.incident
 if(!state||s.end||until(s)||state.actions[index])return
 const plan=incidentPlan(s),issue=plan.issues[index]
 if(!issue)return
 const hours={leave:0}
 if(!issue.blocked)hours.root=issue.root
 if(issue.patch)hours.patch=1
 if(issue.critical&&issue.blocked==='legacy')hours.isolate=5
 if(!Object.hasOwn(hours,mode)||hours[mode]>state.remaining)return
 const gained=mode==='patch'&&!has(s,issue.patch)?[issue.patch]:[]
 const removed=mode==='isolate'?['legacy']:[]
 const result={mode,hours:hours[mode],gained,removed,effects:mode==='root'?issue.delays:[]}
 if(mode!=='isolate')state.actions[index]=result
 state.remaining-=result.hours
 changeDebts(s,gained,removed)
 if(chainDue(s)&&!state.chainActive){
   state.chainActive=true
   result.newIssue=plan.chain.issue.name
   result.chainDebt=plan.chain.debt
 }
 return result
}
export function unresolvedIssues(s){
 return incidentPlan(s,true).issues.filter((_,i)=>!resolved(s.incident.actions[i]))
}
export function closeIncident(s){
 if(!s.incident||s.end||until(s))return
 const unresolved=unresolvedIssues(s)
 const hp=-unresolved.reduce((n,issue)=>n+(issue.loss.hp||0),0)
 const money=-unresolved.reduce((n,issue)=>n+(issue.loss.money||0),0)
 const gained=unique(unresolved.map(issue=>issue.loss.gain)).filter(id=>!has(s,id))
 const sales=unresolved.reduce((n,issue)=>n+(issue.loss.sales||0),0)
 const boss={unresolved:unresolved.map(issue=>issue.name),critical:unresolved.some(issue=>issue.critical),sales}
 s.salesLoss+=sales
 s.incident=null
 return finish(s,{label:'障害対応終了',hp,money,gained,removed:[],boss})
}

function finish(s,choice){
 const result={...choice,title:encounter(s).title,turn:s.turn,side:s.side}
 s.hp=Math.max(0,s.hp+choice.hp)
 s.cash=Math.max(0,s.cash+choice.money)
 changeDebts(s,choice.gained,choice.removed)
 s.log.push(result)
 if(!s.hp)s.end='burnout'
 else if(!s.cash)s.end='closed'
 else if(choice.boss?.critical)s.end='cutover'
 else if(s.turn===total-1)s.end=choice.boss.unresolved.length?'partial':s.debts.length?'survived':'quiet'
 else{
   s.turn++
   s.side=null
   s.meeting=s.turn%length===3
   if(s.turn%length===0)s.pending='act'
   else if(!s.meeting&&until(s))s.pending='team'
 }
 return result
}
