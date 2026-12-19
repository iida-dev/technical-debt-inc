import test from 'node:test'
import assert from 'node:assert/strict'
import {start,advance,forecast,hire,term,projects,done} from './guild.mjs'
const fixed=()=>.25
const run=(s,last)=>{while(!s.end&&s.month<=last)advance(s,fixed)}
const kinds=s=>s.timeline.map(e=>e.kind)
test('創業から最初の製品公開までは問題なし。過去の担当と公開月が残る',()=>{
 const s=start(fixed)
 assert.equal(s.unlocked,false)
 const r=advance(s,fixed)
 assert.ok(r.deal)
 assert.equal(s.issues.length,0)
 assert.equal(s.assets[0].owner,0)
 assert.equal(s.assets[0].month,1)
 assert.equal(forecast(s).need>r.need,true)
 run(s,4)
 assert.ok(s.unlocked)
 assert.equal(s.issues[0].id,0)
})
test('同じ創業履歴・同じ市場でも、改善の実績で審査・障害・退職・再利用が分岐',()=>{
 const a=start(fixed)
 run(a,4)
 assert.ok(hire(a,2))
 assert.ok(hire(a,6))
 const b=structuredClone(a)
 for(const s of [a,b])s.cash=5000
 b.staff[1].job=1
 b.staff.find(p=>p.id===2).job=1
 while(a.month<=term){
  assert.deepEqual(a.outlook,b.outlook)
  if(a.month>9)for(const s of [a,b])s.staff.find(p=>p.id===3).job=0
  if(b.month>=12)for(const p of b.staff)p.job=0
  if(b.assets.length>=2&&!done(b,2))b.staff.find(p=>p.id===2).job=1
  advance(a,fixed)
  advance(b,fixed)
 }
 assert.ok(kinds(a).includes('miss'))
 assert.equal(kinds(a).filter(k=>k==='halt').length,2)
 assert.ok(kinds(a).includes('incident'))
 for(const kind of ['enterprise','avert','farewell','spinoff'])assert.ok(kinds(b).includes(kind),kind)
 assert.ok(!kinds(b).includes('halt'))
 assert.ok(!kinds(b).includes('incident'))
 assert.equal(b.end,'won')
 assert.equal(a.assets[0].name,b.assets[0].name)
 assert.ok(!b.staff.some(p=>p.id===0))
})
test('改善では直接売上を生まない。共通化で要望の追加作業がなくなる',()=>{
 const s=start(fixed)
 run(s,4)
 for(const p of s.staff)p.job=p.id===0?0:1
 s.stress=0
 const prior=forecast(s)
 const r=advance(s,fixed)
 assert.equal(r.income,prior.income)
 assert.equal(r.deal,undefined)
 assert.ok(s.improvements[0]>0)
 run(s,7)
 assert.ok(done(s,0))
 assert.ok(!s.issues.some(x=>x.id===0))
})
test('予定月前の切り替えはできない。担当の得意分野が進捗に反映される',()=>{
 const s=start(fixed)
 run(s,4)
 s.staff[1].job=1
 const f=forecast(s)
 assert.equal(f.gains[3],0)
 assert.ok(f.gains[4]>f.gains[0])
})
test('田中が担当していなければ引き継ぎなしでも開発停止しない',()=>{
 const s=start(fixed)
 s.cash=5000
 s.staff[0].job=2
 hire(s,6)
 run(s,19)
 assert.ok(!s.assets.some(a=>a.owner===0))
 assert.equal(s.history[0].stop,false)
})
test('改善の成果は怪物をすべて消さなくても会社に残る',()=>{
 const s=start(fixed)
 s.month=24
 s.clients=Array.from({length:7},(_,i)=>({name:String(i),fee:40}))
 s.assets=Array.from({length:3},(_,i)=>({owner:1,month:1,name:String(i)}))
 s.profits=[30,20]
 s.requests=5
 s.improvements[4]=projects[4][1]
 advance(s,fixed)
 assert.ok(s.issues.length)
 assert.equal(s.end,'won')
})
test('採用を二重計上せず沿革に記録。途中保存から再現可能',()=>{
 const s=start(fixed)
 assert.ok(hire(s,2))
 assert.ok(!hire(s,2))
 assert.equal(kinds(s).filter(k=>k==='hire').length,1)
 run(s,7)
 const copy=JSON.parse(JSON.stringify(s))
 run(s,24);run(copy,24)
 assert.deepEqual(JSON.parse(JSON.stringify(s)),JSON.parse(JSON.stringify(copy)))
})
test('倒産で進行停止',()=>{
 const s=start(fixed)
 s.cash=1
 s.staff.forEach(p=>p.job=0)
 advance(s,fixed)
 assert.equal(s.end,'lost')
 advance(s,fixed)
 assert.equal(s.month,2)
})
