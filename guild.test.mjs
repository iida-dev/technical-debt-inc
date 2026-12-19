import test from 'node:test'
import assert from 'node:assert/strict'
import {start,advance,forecast,hire,living,old,power} from './guild.mjs'

test('保守だけでは顧客・収入が増えず魔物は成長する',()=>{
 const s=start()
 s.staff.forEach(p=>p.job=0)
 const initial=forecast(s)
 advance(s,()=>0)
 assert.equal(forecast(s).income,initial.income)
 assert.equal(old(s).length,5)
 assert.ok(s.beasts.every((b,i)=>b.hp>start().beasts[i].hp))
})
test('討伐は移行のみ。解約後も残る魔物を倒しても売上は戻らない',()=>{
 const s=start()
 s.staff.forEach(p=>p.job=1)
 s.beasts[0].hp=30
 const r=advance(s,()=>0)
 assert.ok(r.kill)
 assert.equal(old(s).length,0)
 assert.equal(living(s).length,4)
 assert.equal(r.income,22)
 for(let i=0;i<2;i++)advance(s,()=>.8)
 assert.equal(forecast(s).income,22)
 assert.notEqual(s.end,'won')
})
test('営業成功は継続課金。新規契約は魔物を生まない',()=>{
 const s=start()
 const r=advance(s,()=>.1)
 assert.ok(r.deal)
 assert.equal(r.income,144+r.deal.fee)
 assert.equal(advance(s,()=>.999).income,r.income)
 assert.equal(s.beasts.length,5)
 assert.equal(forecast(s).need,45)
})
test('新術のみで黒字3か月が必要。赤字で連続記録が戻る',()=>{
 const s=start()
 s.beasts.forEach(b=>b.hp=0)
 s.target=-1
 s.sales.push({fee:20})
 advance(s,()=>.99)
 assert.equal(s.streak,1)
 hire(s,4)
 advance(s,()=>.99)
 assert.equal(s.streak,0)
 s.sales.push({fee:85})
 advance(s,()=>.99)
 advance(s,()=>.99)
 assert.equal(s.end,'')
 advance(s,()=>.99)
 assert.equal(s.end,'won')
})
test('資金ゼロで倒産し、月は進まない',()=>{
 const s=start()
 s.cash=17
 advance(s,()=>.99)
 assert.equal(s.cash,0)
 assert.equal(s.end,'lost')
 advance(s)
 assert.equal(s.month,2)
})
test('重複採用防止、成長、ベテラン引退',()=>{
 const s=start()
 s.cash=10000
 assert.ok(hire(s,4))
 assert.ok(!hire(s,4))
 for(let i=0;i<18;i++)advance(s,()=>.99)
 assert.ok(s.staff.every(p=>p.id!==0))
 assert.ok(s.staff.find(p=>p.id===4).skill[1]>21)
})
test('魔物ごとに人数と一撃の強さが影響する',()=>{
 assert.equal(power(1,20,1),10)
 assert.equal(power(1,20,2),20)
 assert.equal(power(3,20,1),14)
 assert.equal(power(4,20,3),26)
})
