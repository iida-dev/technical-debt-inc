import {test} from 'node:test'
import assert from 'node:assert/strict'
import {advance,encounter,future,options,order,settleNext,stage,start,stock,total} from './guild.mjs'
import {crises,debts,pools,startingDebts} from './content.mjs'

function at(turn,held=startingDebts){
 const s=start(10)
 return {...s,turn,pending:null,debts:[...held],stages:Object.fromEntries(held.map(id=>[id,1]))}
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

test('ロックを表示して実行を拒否し、段階修正にはHP・残金を使う',()=>{
 const s=workday(['spaghetti','untested'])
 assert.equal(options(s)[0].blocked,'spaghetti')
 assert.equal(advance(s,0),undefined)
 const i=options(s).findIndex(c=>c.target)
 assert.ok(i>=0)
 assert.equal(advance(s,i,'legacy'),undefined)
 const r=advance(s,i,'spaghetti')
 assert.deepEqual([r.hp,r.money],[-6,-7])
 assert.equal(stage(s,'spaghetti'),0)
 s.pending=null
 s.route[s.turn]=s.route[0]
 assert.equal(options(s)[0].blocked,null)
})

test('保有中の負債を再取得すると悪化し、修正一回では一段階だけ下がる',()=>{
 const s=workday(['duplicate'])
 const result=advance(s,1)
 assert.deepEqual(result.changes,[{id:'duplicate',before:1,after:2}])
 s.pending=null
 s.route[s.turn]=s.route[0]
 assert.equal(options(s)[2].hp,-17)
 advance(s,2)
 assert.equal(stage(s,'duplicate'),1)
 assert.equal(s.debts.filter(id=>id==='duplicate').length,1)
})

test('同僚の行動は予告された週に悪化を起こし、除去済みの問題は再燃しない',()=>{
 for(const [turn,id] of [[1,'hardcode'],[9,'duplicate']]){
   const s={...at(turn,[id]),pending:'team'}
   assert.deepEqual(settleNext(s).changes,[{id,before:1,after:2}])
   assert.equal(settleNext(s),null)
   const clean={...at(turn,[]),pending:'team'}
   settleNext(clean)
   assert.equal(stage(clean,id),0)
 }
})

test('テスト不在の手戻りに重複コードと監視の死角が重なり、除去後は手戻り自体が起きない',()=>{
 const s=workday(['untested','duplicate','blind'])
 advance(s,1)
 s.pending=null
 assert.equal(encounter(s).title,'修正後の手戻り')
 assert.deepEqual(options(s)[0].effects.map(e=>e.id),['duplicate','blind','blind'])
 const clean={...s,debts:['duplicate','blind'],stages:{duplicate:2,blind:1}}
 assert.notEqual(encounter(clean).title,'修正後の手戻り')
})

test('設備投資は悪化段階に応じた費用で対象をまとめて除去する',()=>{
 const s={...at(17,['legacy']),meeting:true,log:[{}]}
 s.stages.legacy=3
 const item=stock(s)[0]
 assert.equal(item.id,'legacy')
 assert.equal(item.price,55)
 assert.equal(order({...s,cash:55},0),undefined)
 assert.deepEqual(order(s,0).changes,[{id:'legacy',before:3,after:0}])
 assert.equal(s.cash,33)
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
 assert.equal(stage(s,'legacy'),2)
 assert.match(future(s)[0].text,/延命契約の更新費/)
 assert.equal(future(s)[0].stage,2)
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
