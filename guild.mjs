import {chapters,crises,debts,pools,startingDebts} from './content.mjs'

export const weekly=13
export const length=7
export const total=length*chapters.length
export const act=s=>Math.floor(s.turn/length)
const has=(s,id)=>s.debts.includes(id)
export const stage=(s,id)=>s.stages[id]||0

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
 const demonstration=pools.sales.findIndex(event=>event.title==='新製品の実演')
 const decks=Object.fromEntries(Object.entries(pools).map(([kind,events])=>[kind,shuffle(events.keys())]))
 decks.sales=decks.sales.filter(index=>index!==demonstration)
 const route=chapters.flatMap((_,chapter)=>[...shuffle(['sales','lab','chance']),...shuffle([chapter===1?'trouble':'sales','rest']),'crisis','crisis']
   .map(kind=>({kind,index:chapter===1&&kind==='sales'?demonstration:decks[kind]?.pop()??0,roll:random(),offers:shuffle(Object.keys(debts))})))
 return {seed:seed>>>0,hp:86,cash:88,debts:[...startingDebts],stages:Object.fromEntries(startingDebts.map(id=>[id,1])),rework:false,
   meeting:false,pending:'act',side:null,turn:0,route,log:[],end:''}
}

const smallRepair={label:'負債を指定して段階修正',hp:-6,money:weekly-7,type:'triage',target:true}

export function encounter(s){
 const {kind,index}=s.route[s.turn]
 if(kind==='crisis'){
   const entry=crises[act(s)][s.turn%length-5]
   const causes=entry.requires.filter(id=>has(s,id))
   if(!causes.length)return {...entry.clear,avoided:true}
   const choices=entry.problem.choices.map(c=>c.remove?{...c,remove:has(s,c.remove)?c.remove:causes[0],complete:true}:c)
   return {...entry.problem,choices,causes}
 }
 if(s.rework&&has(s,'untested'))return {title:'修正後の手戻り',who:1,text:'テストがなかった分、先週の変更をもう一度見ておこう。',choices:[
   {label:'差分を追って修正する',hp:-7,money:20,type:'rework',remove:'untested'},
   {label:'影響箇所だけ切り戻す',hp:-2,money:24,type:'contain',gain:'blind'},
   {label:'差分を記録して変更を延期',hp:4,money:16,type:'rest'}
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
   if(has(s,id))effects.push({id,reason,hp:hp&&Math.floor(hp*(1+(stage(s,id)-1)/2)),money:money&&Math.floor(money*(1+(stage(s,id)-1)/2))})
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
 if(has(s,'manual')&&c.production)apply('local','手動デプロイとの組み合わせで再試行が必要',-4)
 if(c.type==='rework'){
   if(has(s,'undocumented'))apply('key','仕様書も担当者以外の知識も不足',0,-4)
   if(has(s,'untested'))apply('blind','テスト記録も監視の手がかりも不足',-4)
   if(stage(s,'untested')>1)apply('untested','検証漏れが重なり、手戻りが長引く',-2)
 }
 if(c.remove){
   if(c.remove==='spaghetti'&&stage(s,'spaghetti')>1)apply('spaghetti','絡んだ処理が増え、分割に手間がかかる',-3)
   if(c.remove==='key'&&stage(s,'key')>1)apply('key','引き継ぐ手順が積み上がっている',0,-3)
 }
 const blocked=c.type==='develop'&&has(s,'spaghetti')?'spaghetti':c.type==='maintain'&&has(s,'key')?'key':null
 const rework=has(s,'untested')&&['develop','patch'].includes(c.type)&&c.remove!=='untested'
 if(rework)effects.push({id:'untested',reason:'次の通常週は手戻り対応',hp:0,money:0})
 const cost=c.remove&&has(s,c.remove)?(c.complete?stage(s,c.remove)*3:2):0
 const base={hp:c.hp-cost,money:c.money-weekly-(cost?3:0)}
 const reserve=c.future?10+(c.gain?3*stage(s,c.gain):0):0
 const hp=Math.min(100-s.hp,base.hp+effects.reduce((n,e)=>n+e.hp,0))
 const money=base.money-reserve+effects.reduce((n,e)=>n+e.money,0)
 return {...c,base,hp,money,reserve,effects,blocked,rework,
   gained:c.gain?[c.gain]:[],removed:c.remove&&has(s,c.remove)?[c.remove]:[],
   fatal:s.hp+hp<=0||s.cash+money<=0}
}

export function options(s){
 if(s.end||s.meeting||s.pending)return []
 const event=encounter(s)
 const choices=event.choices.map(c=>work(s,c))
 if(!event.causes&&!event.avoided&&s.debts.length&&!choices.some(c=>!c.blocked&&!c.fatal&&(c.target||c.removed.length))){
   const slot=choices.findLastIndex(c=>!c.blocked&&!c.gain)
   const fallback=choices.findLastIndex(c=>!c.blocked)
   choices[slot>=0?slot:fallback>=0?fallback:2]=work(s,smallRepair)
 }
 if(!choices.some(c=>!c.blocked&&!c.fatal&&!c.shutdown)){
   const slot=choices.findLastIndex(c=>c.blocked||c.fatal)
   if(slot>=0)choices[slot]=work(s,{label:'暫定保守の前金でしのぐ',hp:3,money:weekly+3+(s.turn===total-1?10+3*stage(s,'dependency'):0),
     type:'rest',gain:'dependency',future:s.turn===total-1})
 }
 return choices
}

function changeDebts(s,result){
 const changes=[]
 for(const id of result.removed){
   const before=stage(s,id)
   const after=result.complete?0:Math.max(0,before-1)
   if(!after){delete s.stages[id];s.debts=s.debts.filter(debt=>debt!==id)}
   else s.stages[id]=after
   if(before!==after)changes.push({id,before,after})
 }
 for(const id of result.gained){
   const before=stage(s,id),after=before+1
   if(!before)s.debts.push(id)
   s.stages[id]=after
   changes.push({id,before,after})
 }
 result.changes=changes
}

export function advance(s,index,target){
 const choice=options(s)[index]
 if(!choice||choice.blocked||choice.target&&!has(s,target))return
 const event=encounter(s)
 const result={...choice,title:event.title,turn:s.turn,side:s.side,avoided:event.avoided}
 if(choice.target)result.removed=[target]
 s.rework=s.route[s.turn].kind==='crisis'?s.rework||result.rework:result.rework
 s.hp=Math.max(0,s.hp+result.hp)
 s.cash=Math.max(0,s.cash+result.money)
 changeDebts(s,result)
 s.log.push(result)
 if(!s.hp)s.end='burnout'
 else if(!s.cash)s.end='closed'
 else if(result.shutdown)s.end='cutover'
 else if(s.turn===total-1)s.end=!s.debts.length&&result.avoided&&s.log.at(-2)?.avoided?'quiet':'survived'
 else{
   s.turn++
   s.side=null
   s.meeting=s.turn%length===3
   if(s.turn%length===0)s.pending='act'
   else if(!s.meeting)s.pending=s.route[s.turn].kind==='crisis'?null:'team'
 }
 return result
}

export function stock(s){
 if(!s.meeting||s.end)return []
 const picks=s.route[s.turn].offers.filter(id=>has(s,id))
 if(act(s)===2&&has(s,'legacy'))picks.splice(0,picks.length,'legacy',...picks.filter(id=>id!=='legacy'))
 return picks.slice(0,3).map(id=>{
   const price=debts[id].price+9+8*(stage(s,id)-1)
   return {id,...debts[id],price,allowed:s.cash>price}
 })
}

export function order(s,index){
 if(!s.meeting||s.end)return
 const item=stock(s)[index]
 if(index!==-1&&!item?.allowed)return
 const result=item?{label:item.shop,hp:0,money:-item.price,gained:[],removed:[item.id],complete:true}:
   {label:'今回は見送り',hp:0,money:0,gained:[],removed:[]}
 s.cash+=result.money
 changeDebts(s,result)
 s.log.at(-1).order=result
 s.meeting=false
 s.pending='team'
 return result
}

function colleagues(s){
 const {roll}=s.route[s.turn]
 const week=s.turn%length
 if(act(s)===0&&week===1&&has(s,'hardcode'))
   return {key:'promise',who:0,title:'金田が個別対応を約束',text:'先方が困っとったんや。今回だけ設定を足してもらった。',money:6,gain:'hardcode'}
 if(act(s)===1&&week===2&&has(s,'duplicate'))
   return {key:'prototype',who:1,title:'腐佐田が試作品を用意',text:'契約を逃したくなくて、僕が昔の製品から試作品を作った。先の保守も一緒に考えよう。',money:10,gain:'duplicate'}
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
 const gained=side.gain?[side.gain]:[]
 s.side={...side,hp:Math.min(100-s.hp,side.hp||0),gained,removed:[]}
 s.hp+=s.side.hp
 s.cash+=side.money
 changeDebts(s,s.side)
 return s.side
}

export function future(s){
 const texts={
   spaghetti:'小さな変更でも広い範囲を調べ直す仕事が残った。',
   duplicate:'同じ修正を複数の製品に反映する当番が残った。',
   untested:'変更前の確認を人が引き受け、見逃した不具合は翌月に戻ってきた。',
   manual:'配布のたびに、担当者が夜の作業を続けることになった。',
   key:'腐佐田の退職後、月次処理の問い合わせ先を決められないままになった。',
   hardcode:'個別仕様が積み上がり、新しい契約のたびに設定を作り直す。',
   undocumented:'次の担当者は、調査から始めなければならなかった。',
   legacy:'延命契約の更新費と、次のサポート終了への対応が来期に残った。',
   local:'本番と開発の差で、同じ手順を繰り返し確認している。',
   blind:'小さな障害に気づくのは、利用者から連絡が来てからだった。',
   dependency:'暫定保守の費用を来期にも予算化することになった。'
 }
 return s.debts.map(id=>({id,text:texts[id],stage:stage(s,id)}))
}
