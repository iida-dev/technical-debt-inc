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
test('コピペ型の副作用はレビューと型安全で抑えられる',()=>{
 const s=prepare(start(1))
 s.route[0]={kind:'sales',index:0,offers:[],roll:.6}
 const base=options(s)[1]
 s.owned=['ai','master','review','type']
 const combo=options(s)[1]
 assert.equal(combo.money,base.money+15)
 assert.equal(combo.debt,base.debt)
 assert.deepEqual(combo.ids,['ai','master','review','type'])
 assert.equal(options(s)[0].ids.includes('master'),false)
})

test('負債で開発がロックされ、改善で使える選択肢を取り戻せる',()=>{
 const s=prepare(start(1))
 s.route[0]={kind:'sales',index:0,offers:[],roll:.6}
 s.debt=33
 assert.equal(options(s)[0].locked,true)
 assert.equal(options({...s,owned:['review']})[0].locked,false)
 assert.equal(options({...s,owned:['modern']})[0].limit,52)
 assert.equal(advance(s,0),undefined)
 assert.equal(options(s)[1].money,options({...s,debt:0})[1].money-2)
 assert.equal(options(s)[1].hp,options({...s,debt:0})[1].hp-5)
 assert.equal(expense(s),weekly+2)
 assert.equal(advance(s,2).debt,-1)
 assert.equal(s.debt,32)
 s.pending=null
 s.route[s.turn]={kind:'sales',index:0,offers:[]}
 advance(s,2)
 s.pending=null
 s.route[s.turn]={kind:'sales',index:0,offers:[]}
 assert.equal(options(s)[0].locked,false)
})

test('通常の改善が選べなくても、安全に負債を削る手段が残る',()=>{
 const s=prepare(start(1))
 s.route[0]={kind:'sales',index:4,offers:[]}
 s.debt=100;s.cash=1;s.hp=1
 const base=options(s)
 assert.equal(base.length,3)
 assert.ok(base.some(c=>c.locked))
 assert.ok(base.some(c=>!c.locked&&c.type==='patch'))
 assert.equal(base.find(c=>c.escape).debt,-8)
 assert.equal(options({...s,owned:['split']}).find(c=>c.escape).debt,-13)
 assert.equal(options({...s,owned:['modern']}).find(c=>c.escape).debt,-14)
 const index=base.findIndex(c=>c.escape)
 assert.ok(advance(s,index))
 assert.deepEqual([s.hp,s.cash,s.debt],[1,1,92])
})

test('CI/CDは対象の仕事だけで成長し、次の仕事の見積もりに反映する',()=>{
 const s=prepare(start(1))
 s.route[0]={kind:'sales',index:0,offers:[]}
 s.debt=0;s.owned=['ci']
 assert.equal(options(s)[1].details.automationGain,0)
 assert.equal(options(s)[0].details.automationGain,1)
 advance(s,0)
 assert.equal(s.automation,1)
 s.pending=null
 s.route[s.turn]={kind:'sales',index:0,offers:[]}
 assert.equal(options(s)[0].hp,options({...s,automation:0})[0].hp+1)
 assert.equal(options({...s,automation:4})[0].automation,4)
})

test('基本効果・負債・資産・調整の合計が最終結果と一致する',()=>{
 const s=prepare(start(1))
 s.route[0]={kind:'rest',index:0,offers:[]}
 s.debt=2;s.hp=99;s.salesLoss=3;s.owned=['split','sleep','bot','coffee']
 for(const c of options(s)){
   const {base,debtPressure,salesLost,activations,adjustment}=c.details
   const parts=[base,debtPressure,...activations,adjustment,{hp:0,money:-salesLost,debt:0}]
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
 const c=options(s)[1]
 const guarded=advance(s,1)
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
     assert.ok(issue.time>1&&(issue.critical||issue.patch>0))
     assert.ok(assets[issue.fast||issue.auto||issue.migrate])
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
   assert.deepEqual([next.hp,next.money,next.debt,next.boss.sales],[-26,-27,13,5])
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


test('連鎖は予告した時間で一度だけ発生し、資産や先回りで防げる',()=>{
 const initial={...start(2),turn:length-1,pending:null}
 const s=structuredClone(initial)
 openIncident(s)
 const r=respond(s,3,'root')
 assert.equal(r.newIssue,incidents[0].chain.issue.name)
 assert.equal(incidentPlan(s).issues.length,5)
 const loaded=JSON.parse(JSON.stringify(s))
 respond(loaded,0,'patch')
 assert.equal(incidentPlan(loaded).issues.length,5)
 assert.ok(respond(loaded,4,'patch'))
 assert.equal(respond(loaded,4,'patch'),undefined)

 const prevent={...structuredClone(initial),owned:['docker']}
 openIncident(prevent)
 assert.equal(respond(prevent,3,'root').newIssue,undefined)
 assert.equal(incidentPlan(prevent).issues.length,4)
 const early=structuredClone(initial)
 openIncident(early)
 respond(early,0,'patch')
 respond(early,3,'root')
 assert.equal(incidentPlan(early).issues.length,4)
})

test('最終章のショップにアオバが並び、重大障害は応急処置できない',()=>{
 const s={...start(2),turn:total-4,meeting:true}
 assert.ok(stock(s).some(item=>item.asset==='modern'))
 const initial={...s,turn:total-1,meeting:false,pending:null,hp:100,cash:186}
 const ignored=structuredClone(initial)
 openIncident(ignored)
 assert.equal(respond(ignored,0,'patch'),undefined)
 assert.equal(closeIncident(ignored).boss.critical,true)
 assert.equal(ignored.end,'cutover')
 assert.equal(ignored.hp,18)

 const root={...structuredClone(initial),debt:59}
 openIncident(root)
 assert.equal(respond(root,0,'root').hours,9)
 assert.equal(closeIncident(root).boss.critical,false)

 const migration={...structuredClone(initial),owned:['modern'],debt:60}
 openIncident(migration)
 assert.equal(respond(migration,0,'root'),undefined)
 assert.equal(respond(migration,0,'migrate').hours,2)
 assert.equal(closeIncident(migration).boss.critical,false)
 assert.equal(migration.end,'partial')
})
