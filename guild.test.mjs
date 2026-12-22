import {test} from 'node:test'
import assert from 'node:assert/strict'
import {start,options,forecast,advance,encounter,weekly,length,until,total,order,stock,settleNext,colleagues,expense} from './guild.mjs'
import {assets,pools} from './content.mjs'
import {run,choose,shopChoice} from './balance.mjs'

function prepare(s){
 while(s.pending)settleNext(s)
 return s
}

test('同じシードで同じ予定。再読み込みと観察で結果は変わらない',()=>{
 const s=start(42)
 assert.deepEqual(s,start(42))
 assert.notDeepEqual(s.route,start(43).route)
 advance(prepare(s),1)
 prepare(s)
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
   assert.ok(!("tags" in event))
   assert.equal(event.choices.length,3)
   for(const c of event.choices)if(c.asset)assert.ok(assets[c.asset])
 }
})
test('AIの副作用をレビューで抑え、CIと共通ライブラリで作業を短縮する',()=>{
 const s=prepare(start(1))
 s.route[0]={kind:'sales',index:0,offers:[],roll:.6}
 const base=options(s)[0]
 s.owned=['ai']
 assert.equal(options(s)[0].debt,2)
 s.owned.push('review','ci','lib')
 const combo=options(s)[0]
 assert.equal(combo.money,base.money+5)
 assert.equal(combo.debt,0)
 assert.equal(combo.hp,base.hp+7)
 s.owned.reverse()
 const {hp,money,debt}=options(s)[0]
 assert.deepEqual([hp,money,debt],[combo.hp,combo.money,combo.debt])
})
test('負債で保守費、消耗、危機が増える。負債自体に敗北判定はない',()=>{
 const s=prepare(start(1))
 s.route[0]={kind:'sales',index:0,offers:[],roll:.6}
 s.debt=75
 assert.equal(options(s)[0].money,43-weekly-2)
 assert.equal(options(s)[0].hp,-20)
 assert.equal(forecast(s).extra,13)
 s.debt=100
 advance(s,1)
 assert.equal(s.end,'')
})
test('退職時はマクロが逆効果。対策後は被害をゼロまで抑えられる',()=>{
 const s=prepare(start())
 s.turn=13;s.debt=0;s.owned=['master','docs']
 assert.equal(forecast(s).power,24+9-13)
 assert.equal(options(s)[1].money,-27)
 s.turn=20;s.owned=['modern','split','test','type','docker']
 assert.equal(forecast(s).power,0)
 advance(s,0)
 assert.equal(s.end,'quiet')
})
test('表示した選択コスト、獲得資産、危機の内訳が実際の結果と一致',()=>{
 for(let seed=1;seed<=100;seed++){
   const s=start(seed)
   while(!s.end){
     if(s.meeting)order(s,shopChoice(s,"資産"))
     prepare(s)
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
 for(const [strategy,seed,end] of [['売上',1,'burnout'],['休息',1,'closed'],['先読み',4,'survived'],['資産',2,'quiet'],['自動化',2,'partial']]){
   assert.equal(run(seed,strategy).end,end)
 }
})

test('会議で一品だけ購入、見送り、保存復元、全額を使う申請の拒否',()=>{
 const s=start(2)
 for(let i=0;i<3;i++)advance(prepare(s),choose(s,'資産'))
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
 const s=prepare(start(1))
 s.debt=42;s.meeting=true;s.log=[{}];s.owned=['ide']
 const item=stock(s)[3]
 assert.ok(order(s,3))
 assert.equal(s.debt,42-item.remove)
 s.route[0]={kind:'sales',index:0,offers:[],roll:.6}
 const boosted=options(prepare(s))[0]
 assert.equal(boosted.hp,options({...s,boost:false})[0].hp+8)
 advance(s,0)
 assert.equal(s.boost,false)
})
test('金田の利益還元と腐佐田の一回限りの救済、予防資産の連鎖',()=>{
 const s=prepare(start(1))
 s.route[0]={kind:'sales',index:0,offers:[],roll:.1}
 s.pending='team';s.cash=90;s.hp=50
 assert.equal(settleNext(s).key,'bonus')
 assert.deepEqual([s.hp,s.cash],[63,81])
 s.pending='team';s.cash=15;s.debt=42
 s.owned=['review','lint','coffee','bot']
 assert.equal(expense(s),weekly+1-3)
 assert.equal(settleNext(s).key,'rescue')
 assert.deepEqual([s.hp,s.cash,s.debt],[65,41,49])
 const c=options(s)[0]
 const guarded=advance(s,0)
 assert.equal(guarded.side.debt,7)
 assert.equal(s.cash,41+c.money)
 s.cash=14
 assert.notEqual(colleagues(s)?.key,'rescue')
})
test('章頭の予告と同僚の仕事は選択前に一度ずつ精算。再開しても合算しない',()=>{
 const s=start(10)
 assert.deepEqual(options(s),[])
 assert.equal(settleNext(s).added,30)
 assert.equal(s.debt,72)
 assert.deepEqual(options(s),[])
 const copy=JSON.parse(JSON.stringify(s))
 assert.equal(settleNext(copy).key,'paste')
 assert.deepEqual([copy.debt,copy.cash],[77,65])
 assert.equal(settleNext(copy),null)
 assert.deepEqual(options(copy),options({...copy,side:null}))
 assert.equal(advance(copy,0).opening.added,30)
})
test('章頭の負債は獲得済みの資産で抑制、後からの投資は章末の被害にだけ効く',()=>{
 const s=start(1)
 s.turn=14
 const migrated={...s,owned:['modern']}
 assert.equal(settleNext(migrated).added,2)
 assert.equal(settleNext(s).added,35)
 const power=forecast(s).power
 s.owned=['modern']
 assert.equal(forecast(s).power,power-15)
 assert.equal(s.debt,77)
})
test('残金12万円、負債を背負う小口改修だけが会社を救う',()=>{
 const s=start(1)
 while(s.turn<11){
   if(s.meeting)order(s,shopChoice(s,'先読み'))
   prepare(s)
   advance(s,choose(s,'先読み'))
 }
 prepare(s)
 assert.equal(s.cash,12)
 const safe=options(s).filter(c=>!c.fatal)
 assert.deepEqual(safe.map(c=>[c.money,c.debt]),[[5,1]])
 assert.equal(run(1,'先読み').end,'partial')
})

test('負債80超は追加攻撃。資産の軽減前に加算し、3通りの復旧費すべてに反映',()=>{
 const s=prepare(start(1))
 s.turn=20
 s.owned=['modern']
 for(const [debt,extra] of [[0,0],[80,14],[81,15],[120,30],[180,55]]){
   s.debt=debt
   const f=forecast(s)
   assert.equal(f.extra,extra)
   const damage=34+extra-15
   assert.equal(f.power,damage)
   const [self,outsource,stop]=options(s)
   assert.equal(self.hp,-damage)
   assert.equal(outsource.money,-Math.ceil(damage*1.35))
   assert.equal(stop.hp,-Math.ceil(damage*.32))
   assert.equal(stop.money,-Math.ceil(damage*.42))
 }
})

test('最終週直前の改修で、同じ装備でも致命傷を回避できる',()=>{
 const s=prepare(start(1))
 s.turn=19;s.debt=120;s.hp=42;s.cash=50;s.owned=['modern']
 s.route[19]={kind:'rest',index:2,offers:[]}
 const before=forecast(s)
 assert.equal(before.power,49)
 advance(s,1)
 assert.equal(s.debt,109)
 assert.equal(forecast(s).power,46)
 assert.equal(options({...s,debt:120})[0].fatal,true)
 assert.equal(options(s)[0].fatal,false)
 advance(s,0)
 assert.equal(s.end,'survived')
})

test('シード233でも初週と翌週に2番を選んでから資産重視で生存可能',()=>{
 const s=start(233)
 while(!s.end){
   if(s.meeting)order(s,shopChoice(s,'資産'))
   prepare(s)
   advance(s,s.turn<2?1:choose(s,'資産'))
 }
 assert.equal(s.end,'survived')
})
