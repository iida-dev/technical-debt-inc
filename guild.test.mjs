import {test} from 'node:test'
import assert from 'node:assert/strict'
import {advance,encounter,future,options,order,settleNext,start,stock,total} from './guild.mjs'
import {crises,debts,pools,startingDebts} from './content.mjs'

function at(turn,held=startingDebts){
 const s=start(10)
 return {...s,turn,pending:null,debts:[...held]}
}
function workday(held){
 const s=at(0,held)
 s.route[0]={...s.route[0],kind:'sales',index:0}
 return s
}

test('21週間、各章の終盤2週は日常と同じ3択',()=>{
 const s=start(10)
 assert.deepEqual(s,start(10))
 assert.equal(total,21)
 assert.deepEqual(s.debts,startingDebts)
 assert.deepEqual(s.route.map((r,i)=>r.kind==='crisis'?i:null).filter(n=>n!==null),[5,6,12,13,19,20])
 const events=[...Object.values(pools).flat(),...crises.flatMap(chapter=>chapter.flatMap(v=>[v.problem,v.clear]))]
 for(const event of events){
   assert.equal(event.choices.length,3)
   for(const c of event.choices){
     if(c.gain)assert.ok(debts[c.gain])
     if(c.remove)assert.ok(debts[c.remove])
   }
 }
})

test('ロックは実行できず、除去対象は仕事に紐づく',()=>{
 const s=workday(['spaghetti','duplicate','untested'])
 assert.equal(options(s)[0].blocked,'spaghetti')
 assert.equal(advance(s,0),undefined)
 assert.equal(options(s).some(c=>c.target),false)
 const r=advance(s,2,'spaghetti')
 assert.deepEqual(r.removed,['duplicate'])
 assert.ok(s.debts.includes('spaghetti'))
})

test('同じ負債を重ねず、修正一回でその負債を除去する',()=>{
 const s=workday(['duplicate'])
 assert.deepEqual(advance(s,1).gained,[])
 assert.deepEqual(s.debts,['duplicate'])
 s.pending=null
 s.route[s.turn]=s.route[0]
 advance(s,2)
 assert.deepEqual(s.debts,[])
})

test('同僚イベントは負債を重ねず、除去済みの問題を再燃させない',()=>{
 for(const [turn,id] of [[1,'hardcode'],[9,'duplicate']]){
   const s={...at(turn,[id]),pending:'team'}
   assert.deepEqual(settleNext(s).gained,[])
   assert.equal(settleNext(s),null)
   const clean={...at(turn,[]),pending:'team'}
   settleNext(clean)
   assert.ok(!clean.debts.includes(id))
 }
})

test('テスト不在の手戻りに重複コードと監視の死角が重なり、除去後は手戻り自体が起きない',()=>{
 const s=workday(['untested','duplicate','blind'])
 advance(s,1)
 s.pending=null
 assert.equal(encounter(s).title,'修正後の手戻り')
 assert.deepEqual(options(s)[0].effects.map(e=>e.id),['duplicate','blind','blind'])
 const clean={...s,debts:['duplicate','blind']}
 assert.notEqual(encounter(clean).title,'修正後の手戻り')
})

test('設備投資は固定の費用で対象を除去する',()=>{
 const s={...at(17,['legacy']),meeting:true,log:[{}]}
 const item=stock(s)[0]
 assert.equal(item.id,'legacy')
 assert.equal(item.price,39)
 assert.equal(order({...s,cash:39},0),undefined)
 assert.deepEqual(order(s,0).changes,[{id:'legacy',before:1,after:0}])
 assert.equal(s.cash,49)
 assert.equal(order(s,0),undefined)
})

test('先に解決した問題は危機の週にも再発せず、各週が独立して分岐する',()=>{
 const clean=at(19,[])
 assert.equal(encounter(clean).title,'腐佐田の送別会')
 advance(clean,0)
 assert.equal(encounter(clean).title,'月初の請求はいつもどおり')
 advance(clean,0)
 assert.equal(clean.end,'quiet')
 assert.deepEqual(future(clean),[])
 assert.equal(encounter(at(19,['legacy'])).title,'腐佐田の送別会')
 assert.equal(encounter(at(20,['key'])).title,'月初の請求はいつもどおり')
 assert.equal(encounter(at(13,['untested'])).title,'新旧製品で同じ不具合')
 assert.equal(encounter(at(13,[])).title,'初回出荷、問い合わせなし')
})

test('最終週の延命は来期費用を引き当て、後日談に具体的な持ち越しを残す',()=>{
 const s=at(20,['legacy'])
 const c=options(s)[1]
 assert.equal(c.reserve,13)
 assert.equal(c.money,-4)
 advance(s,1)
 assert.equal(s.end,'survived')
 assert.deepEqual(s.debts,['legacy'])
 assert.match(future(s)[0].text,/延命契約の更新費/)

})

test('危機の各週で何も選べない状態を防ぎ、窮地の前金には新規負債が伴う',()=>{
 const s=workday(['spaghetti','duplicate','manual'])
 s.hp=1;s.cash=1
 const escape=options(s).findIndex(c=>!c.blocked&&!c.fatal)
 assert.ok(escape>=0)
 const result=advance(s,escape)
 assert.ok(s.hp>0&&s.cash>0)
 assert.ok(result.gained.includes('dependency'))
})
