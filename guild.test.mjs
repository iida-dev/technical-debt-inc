import {test} from 'node:test'
import assert from 'node:assert/strict'
import {start,outlook,advance,remaining,limit} from './guild.mjs'
import {play,flexible} from './balance.mjs'

test('同じ会社でも四つの結末に分かれ、翌朝は進行しない',()=>{
 for(const [path,end] of Object.entries({
   '220122022012021022':'quiet','222211022012021022':'empty',
   '210210210210210210':'stopped','222222222222222222':'closed'
 })){
   const s=play(1,v=>Number(path[v.week-1]))
   assert.equal(s.end,end)
   assert.equal(advance(s,1),undefined)
   assert.equal(s.log.length===limit,end!=='closed')
   if(end==='quiet')assert.equal(s.lost+remaining(s),0)
   if(end==='empty')assert.ok(s.lost>0&&remaining(s)===0)
 }
})
test('契約を増やした週に別の場所で配線が増えても、移行済み機能は残る',()=>{
 const s=start(()=>0)
 s.links[0]=3
 const r=advance(s,2)
 assert.equal(s.clients,13)
 assert.equal(r.moved,0)
 assert.equal(r.added,1)
 assert.deepEqual(s.links,[0,8,7])
 advance(s,1)
 assert.equal(s.links[0],0)
})
test('先送りと依存の深さが作業を圧迫し、保守で割り込みが減る',()=>{
 const s=start(()=>.7)
 s.queue=7;s.links[2]=12
 assert.equal(outlook(s).time,1)
 advance(s,0)
 assert.equal(outlook(s).time,3)
})
test('短納期で借りた便利な処理ほど深く依存する',()=>{
 const s=start(()=>.8),b=structuredClone(s)
 advance(s,1);advance(b,0)
 assert.equal(s.demo,4)
 assert.equal(remaining(s)-remaining(b),2)
})
test('実演ごとに見本が必要で、追加開発も運営費を支える',()=>{
 const s=start(()=>.7)
 s.week=6
 const b=structuredClone(s)
 b.demo=4
 advance(s,1);advance(b,1)
 assert.equal(b.cash-s.cash,5)
 assert.equal(s.demo,0)
 assert.equal(s.deals,1)
})
test('保存・復元後も同じ週に同じ事が起きる',()=>{
 const s=start()
 advance(s,2)
 const b=JSON.parse(JSON.stringify(s))
 while(!s.end)assert.deepEqual(advance(s,flexible(s)),advance(b,flexible(b)))
 assert.deepEqual(s,b)
})
test('単一行動では静かな朝に届かず、状況判断でも成功は保証されない',()=>{
 const ends=new Set()
 for(let seed=1;seed<=100;seed++){
   for(let i=0;i<3;i++)assert.notEqual(play(seed,()=>i).end,'quiet')
   ends.add(play(seed,flexible).end)
 }
 assert.ok(ends.has('quiet')&&ends.has('stopped'))
})
