import {test} from 'node:test'
import assert from 'node:assert/strict'
import {advance,closeIncident,incidentPlan,length,openIncident,options,order,respond,settleNext,start,stock,total} from './guild.mjs'
import {debts,incidents,pools,startingDebts} from './content.mjs'

function workday(kind='sales',index=0){
 const s=start(10)
 s.pending=null
 s.route[0]={...s.route[0],kind,index}
 return s
}
function crisis(act,held=[]){
 const s=start(10)
 s.pending=null
 s.turn=(act+1)*length-1
 s.debts=held
 openIncident(s)
 return s
}

test('同じシードで21週・3章、入社時から固有の負債を持つ',()=>{
 const s=start(10)
 assert.deepEqual(s,start(10))
 assert.notDeepEqual(s.route,start(11).route)
 assert.equal(total,21)
 assert.deepEqual(s.debts,startingDebts)
 assert.ok(!('debt' in s)&&!('owned' in s))
 for(const turn of [6,13,20])assert.equal(s.route[turn].kind,'boss')
 for(const event of Object.values(pools).flat()){
   assert.equal(event.choices.length,3)
   for(const choice of event.choices){
     if(choice.gain)assert.ok(debts[choice.gain])
     if(choice.remove)assert.ok(debts[choice.remove])
   }
 }
 assert.equal(settleNext(s).chapter,0)
 assert.deepEqual(s.debts,startingDebts)
})

test('固有の負債で開発がロックされ、段階修正で狙った負債だけを除去できる',()=>{
 const s=workday('sales',0)
 const locked=options(s)[0]
 assert.equal(locked.blocked,'spaghetti')
 assert.equal(advance(s,0),undefined)
 s.hp=1;s.cash=1
 const fallback=options(s).findIndex(c=>c.target)
 assert.ok(fallback>=0)
 assert.equal(advance(s,fallback,'blind'),undefined)
 assert.deepEqual(advance(s,fallback,'spaghetti').removed,['spaghetti'])
 assert.equal(s.hp,1)
 assert.equal(s.cash,1)
 s.pending=null
 s.route[s.turn]=s.route[0]
 assert.equal(options(s)[0].blocked,null)
 assert.ok(s.debts.includes('duplicate'))
})

test('ショートカットは選択前に獲得負債を示し、同じ負債は重複しない',()=>{
 const s=workday()
 s.debts=[]
 const c=options(s)[1]
 assert.deepEqual(c.gained,['duplicate'])
 assert.deepEqual(advance(s,1).gained,['duplicate'])
 s.pending=null
 s.route[s.turn]=s.route[0]
 assert.deepEqual(options(s)[1].gained,[])
 assert.deepEqual(s.debts,['duplicate'])
})

test('手戻りに重複コードと仕様書不在が重なり、除去した負債の影響だけが消える',()=>{
 const s=workday()
 assert.equal(options(s)[1].effects.some(e=>e.id==='untested'),true)
 advance(s,1)
 s.pending=null
 assert.equal(s.rework,true)
 const affected=options(s)[0]
 assert.deepEqual(affected.effects.map(e=>e.id),['duplicate','undocumented'])
 assert.equal(affected.hp,-12)
 assert.equal(affected.money,2)
 const cleaner={...s,debts:s.debts.filter(id=>id!=='duplicate')}
 assert.equal(options(cleaner)[0].hp,-7)
 assert.equal(options(cleaner)[0].money,affected.money)
 advance(s,0)
 assert.equal(s.rework,false)
 assert.ok(!s.debts.includes('untested'))
})

test('設備投資は会社のお金を使って対象一件を除去する',()=>{
 const s=start(10)
 s.turn=17;s.pending=null;s.meeting=true;s.log=[{}]
 const legacy=stock(s)[0]
 assert.equal(legacy.id,'legacy')
 const poor={...s,cash:legacy.price}
 assert.equal(order(poor,0),undefined)
 const copy=JSON.parse(JSON.stringify(s))
 assert.deepEqual(stock(s),stock(copy))
 const r=order(s,0)
 assert.deepEqual(r.removed,['legacy'])
 assert.equal(s.cash,88-legacy.price)
 assert.equal(s.debts.length,startingDebts.length-1)
 assert.equal(order(s,0),undefined)
})

test('根本修正の遅延と制限は対象の負債だけで変わる',()=>{
 const os=crisis(0,['local','undocumented'])
 assert.equal(incidentPlan(os).issues[0].root,6)
 assert.equal(incidentPlan(os).issues[1].root,3)
 assert.equal(incidentPlan({...os,debts:['undocumented']}).issues[0].root,4)
 const retirement=crisis(1,['key'])
 assert.equal(incidentPlan(retirement).issues[0].blocked,'key')
 assert.equal(respond(retirement,0,'root'),undefined)
 assert.equal(respond(retirement,0,'patch').hours,1)
})

test('応急処置で獲得した負債と予告済みの連鎖は保存される',()=>{
 const s=crisis(0,['manual'])
 const r=respond(s,3,'root')
 assert.equal(r.hours,2)
 assert.equal(respond(s,1,'patch').newIssue,incidents[0].chain.issue.name)
 const restored=JSON.parse(JSON.stringify(s))
 assert.equal(incidentPlan(restored).issues.length,5)
 assert.ok(restored.debts.includes('blind'))
 const patch=respond(restored,0,'patch')
 assert.deepEqual(patch.gained,['local'])
 assert.equal(respond(restored,0,'patch'),undefined)
 assert.equal(incidentPlan(restored).issues.length,5)
 const clean=crisis(0)
 respond(clean,0,'leave')
 respond(clean,3,'root')
 assert.equal(incidentPlan(clean,true).issues.length,4)
})

test('重大障害は応急処置できず、HPと残金が残っても未復旧なら敗北',()=>{
 const s=crisis(2,['legacy'])
 s.hp=100;s.cash=200
 assert.equal(respond(s,0,'patch'),undefined)
 assert.equal(respond(s,0,'root'),undefined)
 const r=closeIncident(s)
 assert.equal(r.boss.critical,true)
 assert.ok(s.hp>0&&s.cash>0)
 assert.equal(s.end,'cutover')
 assert.equal(closeIncident(s),undefined)
})

test('旧基盤の事前除去や時間内の切り離しで最終章を突破できる',()=>{
 const early=crisis(2,[])
 assert.equal(respond(early,0,'root').hours,4)
 assert.equal(closeIncident(early).boss.critical,false)
 assert.equal(early.end,'partial')
 const late=crisis(2,['legacy'])
 assert.deepEqual(respond(late,0,'isolate').removed,['legacy'])
 assert.equal(late.incident.remaining,4)
 assert.equal(respond(late,0,'root').hours,4)
 assert.equal(closeIncident(late).boss.critical,false)
 const undocumented=crisis(2,['legacy','undocumented'])
 assert.ok(respond(undocumented,0,'isolate'))
 assert.equal(respond(undocumented,0,'root'),undefined)
})
