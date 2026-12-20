import {test} from 'node:test'
import assert from 'node:assert/strict'
import {start,forecast,advance,invest,issues,deadline,term,ready,investment} from './guild.mjs'

function random(seed=1){
 let x=seed*3571
 return ()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)
}
function company(policy,months){
 const rand=random(),s=start(rand)
 while(s.month<=months&&!s.end){
   s.policy=typeof policy==='function'?policy(s.month):policy
   advance(s,rand)
 }
 return s
}

test('創業時に問題はなく、短期の納品と成約に利点がある',()=>{
 const s=start()
 assert.deepEqual(issues(s),[])
 const fast=forecast({...s,policy:1}),slow=forecast({...s,policy:2})
 assert.ok(fast.build>slow.build&&fast.rate>slow.rate)
 assert.equal(fast.free,51)
 assert.ok(company(1,6).cash>company(2,6).cash)
})

test('工数が全員分一致し、観察を繰り返しても計画が変わらない',()=>{
 for(let seed=1;seed<=24;seed++){
   const rand=random(seed),s=start(rand)
   while(!s.end){
     s.policy=seed%4
     const f=forecast(s)
     assert.deepEqual(f,forecast(JSON.parse(JSON.stringify(s))))
     assert.equal(f.free+f.debt+f.upkeep,f.capacity)
     assert.equal(f.free,Object.values(f.work).reduce((a,b)=>a+b,0))
     for(const p of f.people){
       assert.equal(Object.values(p.days).reduce((a,b)=>a+b,0),20)
       assert.ok(p.days[p.action]>0)
     }
     assert.deepEqual(advance(s,rand).people,f.people)
   }
 }
})

test('採用後も時間が足りず、同じ外部条件で方針転換から設計改善と試作へ',()=>{
 const a=company(1,18),b=company(n=>n<=7?1:2,18)
 assert.deepEqual(a.history.slice(0,7),b.history.slice(0,7))
 const [first,,,,,,busy]=b.history
 assert.ok(busy.capacity>first.capacity&&busy.income>first.income&&busy.free<first.free)
 assert.ok(busy.debt>0&&b.history[13].debt<busy.debt&&b.history[13].free>busy.free)
 assert.ok(b.shared&&b.tests&&b.modular&&b.offered&&!a.offered)
 assert.ok(b.timeline.some(e=>e.kind==='issue'))
})

test('設計を共有すると新人も先輩も相談から解放される',()=>{
 const s=company(1,5)
 const f=forecast(s)
 assert.ok(f.people.at(-1).days.assist)
 assert.ok(f.people.some(p=>p.days.coach))
 s.shared=true
 assert.ok(forecast(s).people.every(p=>!p.days.assist&&!p.days.coach))
})

test('事業化は提案・資金が必要で一度限り。急ぐと後継製品にも問題が残る',()=>{
 assert.equal(invest(start()),false)
 const s=company(2,16)
 assert.ok(s.offered)
 assert.equal(invest({...s,cash:investment}),false)
 const fast=structuredClone(s),cash=s.cash,clients=structuredClone(s.clients)
 fast.policy=1
 assert.ok(invest(s)&&invest(fast))
 assert.ok(ready(s))
 assert.equal(s.cash,cash-investment)
 assert.deepEqual(s.clients,clients)
 assert.ok(fast.structures[0]>s.structures[0])
 assert.equal(invest(s),false)
})

test('予告後に期限を迎え、未移行なら全契約喪失。移行済みなら継続',()=>{
 const s=company(1,deadline-1)
 assert.ok(s.timeline.some(e=>e.kind==='notice'&&e.month<deadline))
 const safe=structuredClone(s)
 safe.migration=100
 advance(s)
 advance(safe)
 assert.ok(s.lostAtCutoff>0&&safe.clients.length>0)
 assert.equal(s.clients.length,0)
 assert.equal(forecast(s).rate,0)
 assert.ok(forecast(s).port>0)
})

test('資金枯渇と満期で進行が止まり、怪物の存在だけでは倒産しない',()=>{
 const s=start()
 s.cash=1
 s.market.lead=.99
 advance(s)
 assert.equal(s.end,'lost')
 assert.equal(advance(s),undefined)
 const b=company(2,term-1)
 b.structures[1]=4
 assert.ok(issues(b).length)
 advance(b)
 assert.equal(b.end,'won')
 assert.equal(advance(b),undefined)
})
