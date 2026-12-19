import test from 'node:test'
import assert from 'node:assert/strict'
import {start,advance,forecast,hire,stage,efficiency,threshold,profiles,goal} from './guild.mjs'
const fresh=()=>start(()=>0)
const all=(s,job)=>s.staff.forEach(p=>p.job=job)
test('創業時は社員3人、3契約、負債も怪物もなし。全員が日本名',()=>{
 const s=fresh()
 assert.equal(s.monster,null)
 assert.equal(s.debt,0)
 assert.equal(s.staff.length,3)
 assert.equal(s.clients.length,3)
 assert.ok(profiles.every(([name])=>/^\p{Script=Han}+ \p{Script=Han}+$/u.test(name)))
 assert.equal(s.end,'')
})
test('開発しなければ時間が経っても怪物は生まれずクリアもできない',()=>{
 const s=fresh()
 all(s,2)
 for(let i=0;i<10;i++)advance(s,()=>0)
 assert.equal(s.monster,null)
 assert.equal(s.debt,0)
 assert.notEqual(s.end,'won')
})
test('新旧すべて同じ契約。新規売上は継続し導入作業は一度だけ',()=>{
 const s=fresh(),f=forecast(s)
 const r=advance(s,()=>0)
 assert.equal(forecast(s).income,f.income+r.deal.fee)
 assert.equal(forecast(s).need,f.need+6+10)
 assert.deepEqual(Object.keys(s.clients[0]),Object.keys(r.deal))
 all(s,0)
 advance(s,()=>0)
 assert.equal(forecast(s).need,f.need+6)
 assert.equal(forecast(s).income,f.income+r.deal.fee)
})
test('実作業の蓄積が閾値を超えた月だけ初登場。予測と結果が一致',()=>{
 const s=fresh()
 let first=0
 for(let i=0;i<8;i++){
   const f=forecast(s),before=s.debt,r=advance(s,()=>0)
   assert.equal(s.debt,before+f.growth)
   assert.equal(s.debt,f.after)
   if(r.first){first++;assert.ok(before<threshold&&s.debt>=threshold);assert.equal(s.monster.id,0)}
 }
 assert.equal(first,1)
 assert.ok(stage(s.monster)>0)
 assert.ok(forecast(s).eff<90)
})
test('放置すると同じ人員でも仕事が遅くなり、解約しても負債は消えない',()=>{
 const s=fresh()
 const initial=forecast(s).care
 for(let i=0;i<11;i++)advance(s,()=>0)
 assert.ok(forecast(s).care<initial)
 all(s,2)
 s.stress=95
 const debt=s.debt
 const f=forecast(s)
 assert.ok(f.loss>0)
 advance(s,()=>.99)
 assert.ok(s.debt>=debt)
 assert.ok(s.monster)
})
test('討伐による直接売上なし。効率回復後も開発で別の怪物が出る',()=>{
 const s=fresh()
 for(let i=0;i<5;i++)advance(s,()=>0)
 const first=s.monster
 all(s,1)
 for(let i=0;i<3&&s.monster;i++){
   const {income,loss}=forecast(s)
   const r=advance(s,()=>0)
   assert.equal(r.income,income-loss)
 }
 assert.equal(s.monster,null)
 assert.equal(s.kills,1)
 assert.equal(forecast(s).eff,100)
 assert.equal(s.history.find(r=>r.kill).monster.name,first.name)
 all(s,0)
 while(!s.monster&&!s.end)advance(s,()=>0)
 assert.notEqual(s.monster.name,first.name)
 assert.equal(s.history[0].first,false)
})
test('成長、要求達成、討伐、効率、黒字を同時に3か月維持してクリア',()=>{
 const s=fresh()
 while(s.clients.length<goal)s.clients.push({name:'試験社',fee:35})
 hire(s,2);hire(s,6);all(s,0)
 s.kills=1
 advance(s)
 assert.equal(s.streak,0)
 s.kills=2
 advance(s)
 assert.equal(s.streak,1)
 all(s,2)
 advance(s)
 assert.equal(s.streak,0)
 s.debt=0;s.monster=null
 all(s,0)
 advance(s,()=>0);advance(s,()=>0)
 assert.equal(s.end,'')
 advance(s,()=>0)
 assert.equal(s.end,'won')
 assert.ok(efficiency(s.debt)>=80)
})
test('採用、昇級、定年退職',()=>{
 const s=fresh()
 s.cash=100000
 assert.ok(hire(s,4))
 assert.ok(!hire(s,4))
 for(let i=0;i<30;i++)advance(s,()=>0)
 assert.ok(s.staff.every(p=>p.id!==0))
 assert.ok(s.staff.find(p=>p.id===4).level>1)
})
test('資金が0なら倒産、以降は月が進まない',()=>{
 const s=fresh()
 all(s,0)
 s.cash=-forecast(s).net
 advance(s)
 assert.equal(s.cash,0)
 assert.equal(s.end,'lost')
 advance(s)
 assert.equal(s.month,2)
})
