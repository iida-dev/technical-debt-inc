import test from 'node:test'
import assert from 'node:assert/strict'
import {start,advance,forecast,old,living,stage,hire} from './guild.mjs'
const fresh=()=>start(()=>0)
const all=(s,job)=>s.staff.forEach(p=>p.job=job)
test('レガシー開発は売上を増やさず、保守の過剰配置で進化する',()=>{
 const s=fresh(),f=forecast(s)
 all(s,0)
 const r=advance(s,()=>0)
 assert.ok(r.growth>f.growth)
 assert.equal(r.income,f.income)
 assert.equal(old(s).length,5)
 assert.ok(r.evolutions.includes(0))
 assert.equal(stage(s.beasts[0]),1)
})
test('全種4段階。初月は吸収と攻撃で進化・弱体化する',()=>{
 const s=fresh()
 for(const m of s.beasts)assert.deepEqual([1,...m.limits].map(h=>stage(m,h)),[0,1,2,3])
 const f=forecast(s),r=advance(s)
 assert.equal(r.before,f.plans[0].hp)
 assert.equal(s.beasts[0].hp,r.before-f.plans[0].damage)
 assert.equal(stage(s.beasts[0]),0)
})
test('属人化はペアで突破。最終形態の追加再生は相性で防げる',()=>{
 const s=fresh()
 s.target=1
 assert.equal(forecast(s).plans[1].damage,0)
 s.staff[2].job=1
 assert.ok(forecast(s).plans[1].damage>0)
 s.target=3
 Object.assign(s.beasts[3],{hp:240,max:280})
 assert.equal(forecast(s).plans[3].regen,22)
 s.staff[0].job=1
 s.staff[2].job=0
 assert.equal(forecast(s).plans[3].regen,0)
})
test('解約は事前予告。今月中に移行した顧客は不満が消え、売上が残る',()=>{
 const s=fresh()
 all(s,1)
 for(const m of s.beasts)m.stress=95
 s.beasts[0].hp=24
 const f=forecast(s)
 assert.equal(f.plans[0].stress,0)
 assert.equal(f.plans[1].stress,100)
 const r=advance(s)
 assert.ok(r.kill)
 assert.equal(old(s).length,0)
 assert.equal(living(s).length,4)
 assert.equal(r.income,22)
 assert.notEqual(s.end,'won')
})
test('大口は2名営業で有利。新規顧客は保守不要で継続課金',()=>{
 const s=fresh()
 s.outlook.large=true
 const chance=forecast(s).chance
 s.staff[2].job=2
 assert.ok(forecast(s).chance>chance)
 const r=advance(s,()=>0)
 assert.equal(r.deal.fee,24)
 assert.equal(r.income,168)
 assert.equal(forecast(s).income,168)
 assert.equal(old(s).length,5)
})
test('移行後3か月連続黒字で勝利、赤字で記録が戻る',()=>{
 const s=fresh()
 s.beasts.forEach(b=>b.hp=0)
 s.target=-1
 s.sales.push({fee:20})
 advance(s,()=>.999)
 assert.equal(s.streak,1)
 hire(s,4)
 advance(s,()=>.999)
 assert.equal(s.streak,0)
 s.sales.push({fee:85})
 advance(s);advance(s)
 assert.equal(s.end,'')
 advance(s)
 assert.equal(s.end,'won')
})
test('資金ゼロで倒産、以降の月は進まない',()=>{
 const s=fresh()
 s.cash=-forecast(s).net
 advance(s,()=>.99)
 assert.equal(s.cash,0)
 assert.equal(s.end,'lost')
 advance(s)
 assert.equal(s.month,2)
})
test('採用、昇級、定年退職',()=>{
 const s=fresh()
 s.cash=10000
 assert.ok(hire(s,4))
 assert.ok(!hire(s,4))
 for(let i=0;i<18;i++)advance(s,()=>.99)
 assert.ok(s.staff.every(p=>p.id!==0))
 assert.ok(s.staff.find(p=>p.id===4).skill[1]>21)
})
