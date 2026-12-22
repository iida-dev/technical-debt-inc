import {test} from 'node:test'
import assert from 'node:assert/strict'
import {start,options,advance,openIncident,incidentPlan,respond,closeIncident,encounter,weekly,length,until,total,order,stock,settleNext,colleagues,expense} from './guild.mjs'
import {assets,pools,incidents} from './content.mjs'
import {choose} from './balance.mjs'

function prepare(s){
 while(s.pending)settleNext(s)
 return s
}

test('同じシードで同じ予定。再読み込みと観察で結果は変わらない',()=>{
 const s=start(42)
 assert.deepEqual(s,start(42))
 assert.notDeepEqual(s.route,start(43).route)
 advance(prepare(s),1)
 prepare(s)
 const copy=JSON.parse(JSON.stringify(s))
 options(s);incidentPlan(s);encounter(s)
 assert.deepEqual(s,copy)
 assert.deepEqual(advance(s,2),advance(copy,2))
})

test('章内に売上、資産、休息、障害の機会があり、最後に危機が来る',()=>{
 for(const i of [1,42,233]){
   const s=start(i)
   for(let k=0;k<total;k+=length){
     const chapter=s.route.slice(k,k+length).map(r=>r.kind)
     assert.deepEqual([...chapter].sort(),['lab','sales','chance','sales','rest','trouble','boss'].sort())
     assert.equal(chapter.at(-1),'boss')
   }
 }
})
test('全イベントの資産参照と三択が有効',()=>{
 for(const event of Object.values(pools).flat()){
   assert.ok(!("tags" in event))
   assert.equal(event.choices.length,3)
   for(const c of event.choices)if(c.asset)assert.ok(assets[c.asset])
 }
 const s=prepare(start(1))
 s.route[0]={kind:'lab',offers:Object.keys(assets)}
 s.owned=Object.keys(assets)
 assert.equal(options(s).length,3)
})
test('AIの副作用をレビューで抑え、CIと共通ライブラリで作業を短縮する',()=>{
 const s=prepare(start(1))
 s.route[0]={kind:'sales',index:0,offers:[],roll:.6}
 const base=options(s)[0]
 s.owned=['ai']
 assert.equal(options(s)[0].debt,2)
 s.owned.push('review','ci','lib')
 const combo=options(s)[0]
 assert.equal(combo.money,base.money+5)
 assert.equal(combo.debt,0)
 assert.equal(combo.hp,base.hp+7)
 s.owned.reverse()
 const {hp,money,debt}=options(s)[0]
 assert.deepEqual([hp,money,debt],[combo.hp,combo.money,combo.debt])
})
test('通常業務は負債で高くつき、近道は負債を残して負担を回避する',()=>{
 const s=prepare(start(1))
 s.route[0]={kind:'rest',index:0,offers:[],roll:.6}
 s.debt=0
 const clean=options(s)[2]
 s.debt=48
 const shortcut=options(s)[2]
 assert.equal(shortcut.debt,1)
 assert.deepEqual(shortcut.details.debtPressure,{hp:-10,money:-3,debt:0})
 assert.deepEqual(shortcut.details.tradeoff,{hp:5,money:5,debt:0})
 assert.equal(shortcut.hp,clean.hp-5)
 assert.equal(shortcut.money,clean.money+2)
 assert.equal(expense(s),weekly+3)
})

test('基本効果・負債・資産・調整の合計が最終結果と一致する',()=>{
 const s=prepare(start(1))
 s.route[0]={kind:'rest',index:0,offers:[]}
 s.debt=2;s.hp=99;s.salesLoss=3;s.owned=['split','sleep','bot','coffee']
 for(const c of options(s)){
   const {base,debtPressure,tradeoff,salesLost,activations,adjustment,cleanup}=c.details
   const parts=[base,debtPressure,tradeoff,...activations,adjustment,{hp:0,money:-salesLost,debt:cleanup}]
   for(const field of ['hp','money','debt'])assert.equal(parts.reduce((sum,v)=>sum+v[field],0),c[field])
 }
 const {hp,cash,debt}=s
 const c=options(s)[1]
 assert.equal(advance(s,1).hp,c.hp)
 assert.deepEqual([s.hp,s.cash,s.debt],[hp+c.hp,cash+c.money,debt+c.debt])
})

test('会議で一品だけ購入、見送り、保存復元、全額を使う申請の拒否',()=>{
 const s=start(2)
 for(let i=0;i<3;i++)advance(prepare(s),choose(s,'資産'))
 assert.ok(s.meeting)
 assert.deepEqual(options(s),[])
 const copy=JSON.parse(JSON.stringify(s))
 assert.deepEqual(stock(s),stock(copy))
 assert.ok(order(copy,-1))
 assert.equal(s.cash,copy.cash)
 const item=stock(s)[0]
 s.cash=item.price
 assert.equal(order(s,0),false)
 s.cash++
 assert.ok(order(s,0))
 assert.equal(s.cash,1)
 assert.ok(s.owned.includes(item.asset))
 assert.equal(order(s,1),false)
 assert.equal(s.turn,3)
})
test('外注と有償IDEで次の開発を軽くする',()=>{
 const s=prepare(start(1))
 s.debt=42;s.meeting=true;s.log=[{}];s.owned=['ide']
 const item=stock(s)[3]
 assert.ok(order(s,3))
 assert.equal(s.debt,42-item.remove)
 s.route[0]={kind:'sales',index:0,offers:[],roll:.6}
 const boosted=options(prepare(s))[0]
 assert.equal(boosted.hp,options({...s,boost:false})[0].hp+8)
 advance(s,0)
 assert.equal(s.boost,false)
})
test('金田の利益還元と腐佐田の一回限りの救済、予防資産の連鎖',()=>{
 const s=prepare(start(1))
 s.route[0]={kind:'sales',index:0,offers:[],roll:.1}
 s.pending='team';s.cash=90;s.hp=50
 assert.equal(settleNext(s).key,'bonus')
 assert.deepEqual([s.hp,s.cash],[56,81])
 s.route[0].roll=.18
 assert.equal(colleagues(s).hp,4)
 s.route[0].roll=.3
 assert.equal(colleagues(s),null)
 s.pending='team';s.cash=15;s.debt=42
 s.owned=['review','lint','coffee','bot']
 assert.equal(expense(s),weekly+2-3)
 assert.equal(settleNext(s).key,'rescue')
 assert.deepEqual([s.hp,s.cash,s.debt],[58,41,49])
 const c=options(s)[0]
 const guarded=advance(s,0)
 assert.equal(guarded.side.debt,7)
 assert.equal(s.cash,41+c.money)
 s.cash=14
 assert.notEqual(colleagues(s)?.key,'rescue')
})
test('章頭の予告と同僚の仕事は選択前に一度ずつ精算。再開しても合算しない',()=>{
 const s=start(10)
 s.cash=62
 assert.deepEqual(options(s),[])
 assert.equal(s.debt,0)
 assert.equal(settleNext(s).added,18)
 assert.equal(s.debt,18)
 assert.deepEqual(options(s),[])
 const copy=JSON.parse(JSON.stringify(s))
 assert.equal(settleNext(copy).key,'paste')
 assert.deepEqual([copy.debt,copy.cash],[23,65])
 assert.equal(settleNext(copy),null)
 assert.deepEqual(options(copy),options({...copy,side:null}))
 assert.equal(advance(copy,0).opening.added,18)
})
test('最終章の予告では資産にかかわらず負債12を計上する',()=>{
 const s=start(1)
 s.turn=14
 const withAsset={...s,owned:['modern']}
 assert.equal(settleNext(withAsset).added,12)
 assert.equal(settleNext(s).added,12)
 assert.equal(withAsset.debt,s.debt)
})
test('各章に同時発生する問題があり、資産の参照と予算が有効',()=>{
 for(const [chapter,plan] of incidents.entries()){
   assert.ok(plan.hours>0)
   assert.equal(plan.issues.length,4)
   assert.equal(new Set(plan.issues.map(issue=>issue.name)).size,4)
   for(const issue of plan.issues){
     assert.ok(issue.time>1&&issue.patch>0)
     assert.ok(assets[issue.fast||issue.auto])
   }
   const s=start(2)
   s.turn=chapter*length+length-1;s.pending=null
   assert.equal(openIncident(s).remaining,plan.hours)
 }
})

test('任意の順番で対応でき、負債と資産は根本修正の時間を変える',()=>{
 const s=start(2)
 s.turn=length-1;s.pending=null;s.debt=44;s.owned=['test','logs']
 assert.equal(incidentPlan({...s,debt:40}).issues[0].extra,4)
 const state=openIncident(s)
 assert.equal(state.actions[2].mode,'auto')
 assert.equal(state.remaining,7)
 assert.equal(respond(s,3,'patch').hours,1)
 assert.equal(s.debt,49)
 assert.equal(respond(s,1,'root').hours,4)
 assert.equal(respond(s,1,'patch'),undefined)
 assert.equal(respond(s,0,'root'),undefined)
 const loaded=JSON.parse(JSON.stringify(s))
 assert.deepEqual(openIncident(loaded),state)
 assert.equal(respond(loaded,0,'leave').hours,0)
 assert.equal(loaded.incident.remaining,2)
})

test('未解決の被害は負債量に依存せず、終了時に一度だけ適用される',()=>{
 for(const debt of [0,100]){
   const s=start(2)
   s.turn=length-1;s.pending=null;s.debt=debt
   openIncident(s)
   const next=closeIncident(s)
   assert.deepEqual([next.hp,next.money,next.debt,next.boss.sales],[-18,-19,13,5])
   assert.equal(s.end,'')
   assert.equal(s.debt,debt+13)
   assert.equal(s.turn,length)
   assert.equal(closeIncident(s),undefined)
   assert.equal(s.salesLoss,5)
   s.pending=null
   s.route[s.turn]={kind:'sales',index:0,offers:[]}
   const choice=options(s)[0]
   assert.equal(choice.money,options({...s,salesLoss:0})[0].money-5)
 }
})

test('全問未解決でも生存なら突破、HPがゼロなら終了する',()=>{
 for(const hp of [50,18]){
   const s=start(2)
   s.turn=length-1;s.pending=null;s.hp=hp
   openIncident(s)
   closeIncident(s)
   assert.equal(s.end,hp===18?'burnout':'')
 }
})


test('最終危機はHP77・残金186万円で全障害を放置すると突破できない',()=>{
 const initial={...start(2),turn:total-1,pending:null,hp:77,cash:186}
 const ignored=structuredClone(initial)
 openIncident(ignored)
 const result=closeIncident(ignored)
 assert.deepEqual([result.hp,result.money,result.debt],[-82,-76,34])
 assert.equal(ignored.end,'burnout')

 const emergency=structuredClone(initial)
 openIncident(emergency)
 assert.ok(respond(emergency,0,'patch'))
 closeIncident(emergency)
 assert.equal(emergency.end,'partial')
 assert.equal(emergency.hp,31)
})
