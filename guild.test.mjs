import {test} from 'node:test'
import assert from 'node:assert/strict'
import {start,options,forecast,advance,encounter,weekly,length,until,total} from './guild.mjs'
import {assets,pools} from './content.mjs'
import {run,choose} from './balance.mjs'

test('同じシードで同じ予定。再読み込みと観察で結果は変わらない',()=>{
 const s=start(42)
 assert.deepEqual(s,start(42))
 assert.notDeepEqual(s.route,start(43).route)
 advance(s,1)
 const copy=JSON.parse(JSON.stringify(s))
 options(s);forecast(s);encounter(s)
 assert.deepEqual(s,copy)
 assert.deepEqual(advance(s,2),advance(copy,2))
})

test('章内に売上、資産、休息、障害の機会があり、最後に危機が来る',()=>{
 for(let i=1;i<=100;i++){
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
   assert.equal(event.choices.length,3)
   for(const c of event.choices)if(c.asset)assert.ok(assets[c.asset])
 }
})
test('AIの副作用をレビューで抑え、CIとテストで作業を短縮する',()=>{
 const s=start(1)
 s.route[0]={kind:'sales',index:0,offers:[]}
 const base=options(s)[0]
 s.owned=['ai']
 assert.equal(options(s)[0].debt,2)
 s.owned.push('review','ci','test')
 const combo=options(s)[0]
 assert.equal(combo.money,base.money+9)
 assert.equal(combo.debt,0)
 assert.equal(combo.hp,base.hp+10)
 s.owned.reverse()
 const {hp,money,debt}=options(s)[0]
 assert.deepEqual([hp,money,debt],[combo.hp,combo.money,combo.debt])
})
test('負債で保守費、消耗、危機が増える。負債自体に敗北判定はない',()=>{
 const s=start(1)
 s.route[0]={kind:'sales',index:0,offers:[]}
 s.debt=12
 assert.equal(options(s)[0].money,43-weekly-2)
 assert.equal(options(s)[0].hp,-20)
 assert.equal(forecast(s).extra,20)
 s.debt=100
 advance(s,1)
 assert.equal(s.end,'')
})
test('退職時はマクロが逆効果。対策後は被害をゼロまで抑えられる',()=>{
 const s=start()
 s.turn=13;s.debt=0;s.owned=['master','docs']
 assert.equal(forecast(s).power,26+9-13)
 assert.equal(options(s)[1].money,-30)
 s.turn=20;s.owned=['modern','split','test','type','docker']
 assert.equal(forecast(s).power,0)
 advance(s,0)
 assert.equal(s.end,'quiet')
})
test('表示した選択コスト、獲得資産、危機の内訳が実際の結果と一致',()=>{
 for(let seed=1;seed<=100;seed++){
   const s=start(seed)
   while(!s.end){
     const choices=options(s)
     assert.equal(choices.length,3)
     const i=choose(s,'資産'),c=choices[i]
     const f=forecast(s),boss=until(s)===0
     const {hp,cash,debt}=s
     const r=advance(s,i)
     if(boss)assert.deepEqual(r.boss,f)
     if(c.asset)assert.ok(s.owned.includes(c.asset))
     assert.equal(s.hp,Math.max(0,hp+c.hp))
     assert.equal(s.cash,Math.max(0,cash+c.money))
     assert.equal(s.debt,debt+c.debt)
     assert.equal(c.fatal,!s.hp||!s.cash)
     assert.equal(s.owned.length,new Set(s.owned).size)
   }
   assert.equal(advance(s,0),undefined)
 }
})
test('五つの結末と再現用シード',()=>{
 for(const [strategy,seed,end] of [['売上',42,'burnout'],['休息',42,'closed'],['適応',42,'survived'],['資産',42,'quiet'],['資金',1,'partial']]){
   assert.equal(run(seed,strategy).end,end)
 }
})
