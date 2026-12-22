import {test} from 'node:test'
import assert from 'node:assert/strict'
import {start,options,forecast,advance,encounter,weekly,length,until,total,order,stock,colleagues,expense} from './guild.mjs'
import {assets,pools} from './content.mjs'
import {run,choose,shopChoice} from './balance.mjs'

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
 s.route[0]={kind:'sales',index:0,offers:[],roll:.6}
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
 s.route[0]={kind:'sales',index:0,offers:[],roll:.6}
 s.debt=54
 assert.equal(options(s)[0].money,43-weekly-2)
 assert.equal(options(s)[0].hp,-20)
 assert.equal(forecast(s).extra,24)
 s.debt=100
 advance(s,1)
 assert.equal(s.end,'')
})
test('危機の被害は保有資産に依存せず、残債ゼロなら被害ゼロ',()=>{
 const s=start(1)
 for(const turn of [6,13,20]){
   s.turn=turn;s.preview={};s.debt=9;s.owned=[]
   const bare=forecast(s)
   s.owned=Object.keys(assets)
   assert.deepEqual(forecast(s),bare)
   assert.equal(bare.power,bare.base+3)
   assert.equal(options(s)[1].money,-Math.ceil(bare.power*1.35))
   s.debt=0
   assert.equal(forecast(s).power,0)
 }
 advance(s,0)
 assert.equal(s.end,'quiet')
})

test('表示した選択コスト、獲得資産、危機の内訳が実際の結果と一致',()=>{
 for(let seed=1;seed<=100;seed++){
   const s=start(seed)
   while(!s.end){
     if(s.meeting)order(s,shopChoice(s,"資産"))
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
     assert.equal(s.debt,debt+c.debt+(r.preview?.added||0))
     assert.equal(c.fatal,!s.hp||!s.cash)
     assert.equal(s.owned.length,new Set(s.owned).size)
   }
   assert.equal(advance(s,0),undefined)
 }
})
test('五つの結末と再現用シード',()=>{
 for(const [strategy,seed,end] of [['売上',1,'burnout'],['休息',1,'closed'],['休息',2,'survived'],['改善',2,'quiet'],['資産',1,'partial']]){
   assert.equal(run(seed,strategy).end,end)
 }
})

test('会議で一品だけ購入、見送り、保存復元、全額を使う申請の拒否',()=>{
 const s=start(2)
 for(let i=0;i<3;i++)advance(s,choose(s,'資産'))
 assert.ok(s.meeting)
 assert.deepEqual(options(s),[])
 const copy=JSON.parse(JSON.stringify(s))
 assert.deepEqual(stock(s),stock(copy))
 assert.ok(order(copy,-1))
 assert.equal(s.cash,copy.cash)
 const item=stock(s)[0]
 s.cash=item.price
 assert.equal(order(s,0),false)
 s.cash++
 assert.ok(order(s,0))
 assert.equal(s.cash,1)
 assert.ok(s.owned.includes(item.asset))
 assert.equal(order(s,1),false)
 assert.equal(s.turn,3)
})
test('外注と有償IDEで次の開発を軽くする',()=>{
 const s=start(1)
 s.meeting=true;s.log=[{}];s.owned=['ide'];s.debt=42
 const item=stock(s)[3]
 assert.ok(order(s,3))
 assert.equal(s.debt,42-item.remove)
 s.route[0]={kind:'sales',index:0,offers:[],roll:.6}
 const boosted=options(s)[0]
 assert.equal(boosted.hp,options({...s,boost:false})[0].hp+8)
 advance(s,0)
 assert.equal(s.boost,false)
})
test('金田の利益還元と腐佐田の一回限りの救済、予防資産の連鎖',()=>{
 const s=start(1)
 s.route[0]={kind:'sales',index:0,offers:[],roll:.1}
 s.cash=90
 s.debt=22
 assert.equal(colleagues(s).key,'bonus')
 s.cash=15
 assert.equal(colleagues(s).key,'rescue')
 const raw=options(s)[0]
 s.owned=['review','lint','coffee','bot']
 assert.equal(expense(s),weekly+1-3)
 const guarded=advance(s,0)
 assert.equal(guarded.hp,raw.hp+3)
 assert.equal(guarded.side.debt,7)
 assert.equal(s.cash,15+raw.money+3)
 s.cash=14
 assert.notEqual(colleagues(s)?.key,'rescue')
})
test('負債ゼロから始まり、最初の仕事の後の予告で一度だけ加算する',()=>{
 const s=start(1)
 s.route[0]={kind:'sales',index:0,offers:[],roll:.6}
 assert.equal(s.debt,0)
 const first=advance(s,0)
 assert.equal(first.debt,0)
 assert.equal(first.preview.prior,0)
 assert.equal(first.preview.added,18)
 assert.equal(s.debt,18)
 const copy=JSON.parse(JSON.stringify(s))
 assert.equal(forecast(copy).added,0)
 options(copy);options(copy)
 assert.deepEqual(copy,s)
 while(s.turn<length-1){
   if(s.meeting)order(s,-1)
   advance(s,choose(s,'資産'))
 }
 assert.equal(s.incident.added,0)
 assert.equal(s.incident.prior,s.debt)
})
