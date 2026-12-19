export const jobs=['レガシー','モダン化','営業']
export const profiles=[
 ['田中','保守の大ベテラン',28,10,6,'この仕様、紙の台帳に書いてあったよ。'],
 ['リナ','テスト自動化担当',9,23,8,'赤かったテスト、全部緑になった！'],
 ['青木','設計エンジニア',18,18,12,'ペアで読めば解けそうです。'],
 ['ミア','法人営業',8,12,25,'お客さんの現場、見てきます！'],
 ['伊藤','基盤担当',13,21,11,'サーバーの熱気、すごいです。'],
 ['ユイ','提案営業',12,13,23,'次はデモをお見せします！'],
 ['佐藤','移行担当',24,18,7,'データ移行は任せてください。'],
 ['カイ','セキュリティ担当',8,26,6,'監視ログに足跡が！']
]
// Each client has its own evolution thresholds and specialist pairing.
const creatures=[
 ['バグスライム','東西食品',22,56,[60,85,112],[1,7]],
 ['属人化ファントム','青葉出版',25,94,[85,121,160],[0,2,6]],
 ['スパゲッティヒドラ','丸山物流',28,136,[115,168,195],[2,4]],
 ['レガシーゴーレム','中央建設',32,161,[135,202,232],[0,4,6]],
 ['技術的負債竜','星野銀行',37,205,[160,220,256],[1,3,5,7]]
]
const markets=['薬品','精機','電鉄','印刷','不動産','自動車','産業','通信','製菓','電工']
export const forms=['初期','肥大','暴走','最終']
export const stage=(m,hp=m.hp)=>m.limits.filter(n=>hp>=n).length
export function trait(m,hp=m.hp){
 const n=stage(m,hp)
 if(!n)return '防御なし'
 return ['再生＋'+n*3,'単独攻撃を無効化','再生＋'+n*4,'各攻撃を'+n*4+'軽減','3人未満で威力半減'][m.id]+(n===3?'・★か3人で追加再生を阻止':'')
}
export function recruit(id,job){
 const [name,title,a,b,c,line]=profiles[id]
 return {id,name,title,skill:[a,b,c],line,job,xp:0,level:1,months:0}
}
function outlook(month,rand){
 // Introductory months are predictable even with the tutorial skipped.
 const type=month<=3?month-1:Math.floor(rand()*4)
 return {extra:[6,0,0,24][type],large:type===2,sprint:type===1,
   lead:Math.floor(rand()*5),market:Math.floor(rand()*16)-6}
}
export function start(random=Math.random){
 return {month:1,cash:242,staff:[0,1,2,3].map((i)=>recruit(i,[0,1,0,2][i])),
   beasts:creatures.map(([name,client,fee,hp,limits,experts],id)=>({id,name,client,fee,hp,max:hp,limits,experts,live:true,stress:0})),
   sales:[],target:0,streak:0,end:'',history:[],outlook:outlook(1,random),miss:0}
}
export function hire(s,id){
 if(s.end||s.staff.length>=7||s.cash<=52||id<4||!profiles[id]||s.staff.some(p=>p.id===id))return false
 s.staff.push(recruit(id,id===5?2:1))
 s.cash-=52
 return true
}
const sum=(list,f)=>list.reduce((total,x)=>total+f(x),0)
export const living=s=>s.beasts.filter(m=>m.hp>0)
export const old=s=>living(s).filter(m=>m.live)
export const date=n=>Math.ceil(n/12)+'年 '+((n-1)%12+1)+'月'
function attack(m,hp,p,count,sprint){
 let v=p.skill[1]*(m.experts.includes(p.id)?1.5:1)*(sprint?1.25:1)
 const n=stage(m,hp)
 if(n){
  v*=1-.08*n
  if(m.id===1&&count===1)return 0
  if(m.id===3)v-=4*n
  if(m.id===4&&count<3)v*=.5
 }
 return Math.max(1,Math.round(v))
}
export function forecast(s){
 const clients=old(s),o=s.outlook
 const team=j=>s.staff.filter(p=>p.job===j)
 const points=j=>sum(team(j),p=>p.skill[j])
 const focus=clients[o.lead%clients.length]
 const need=focus?clients.length*8+o.extra:0
 const care=points(0),gap=Math.max(0,need-care)
 const growth=need?Math.ceil(care/10)+Math.ceil(Math.max(0,care-need)/4):0
 const sellers=team(2)
 const party=team(1)
 const chance=sellers.length?Math.min(100,Math.max(5,Math.round(100*(1-Math.exp(-points(2)/26)))+o.market+12*s.miss-(o.large&&sellers.length<2?54:0))):0
 const income=sum(s.beasts,m=>m.live?m.fee:0)+sum(s.sales,x=>x.fee)
 const ward=sum(living(s),m=>[0,2,7,17][stage(m)])
 const cost=41+sum(s.staff,p=>30+(p.level-1)*2)+ward
 const plans=s.beasts.map(m=>{
   const n=stage(m)
   const recovery=s.target===m.id&&n===3&&!party.some(p=>m.experts.includes(p.id))&&party.length<3?22:0
   const regen=m.hp?Math.min(m.max-m.hp,[3,0,4,0,0][m.id]*n+recovery):0
   const gain=m.hp&&m.live?growth:0
   const hp=m.hp+gain+regen
   const stress=m.live&&m.hp?Math.max(0,Math.min(100,m.stress+(gap?Math.min(80,Math.ceil(130*gap/need*(focus===m?1:.68))):-20))):0
   const hits=party.map(p=>({id:p.id,hit:attack(m,hp,p,party.length,o.sprint)}))
   return {hp,gain,regen,stress,evolves:stage(m,hp)>n,hits,damage:sum(hits,h=>h.hit)}
 })
 if(plans[s.target]?.damage>=plans[s.target]?.hp)plans[s.target].stress=0
 const risk=Math.max(...plans.map(p=>p.stress))
 const loss=sum(clients,m=>plans[m.id].stress===100?m.fee:0)
 return {income,cost,ward,loss,net:income-cost,risk,growth,chance,need,care,party,sellers,plans,focus}
}
export function advance(s,random=Math.random){
 if(s.end)return
 const f=forecast(s),m=s.beasts[s.target]
 const r={month:s.month,events:[],hits:[],target:s.target,start:m?.hp,deal:null,cost:f.cost,
  seller:f.sellers[0]?.id,balance:s.cash,growth:f.growth,evolutions:[],gain:f.plans[s.target]?.gain,regen:f.plans[s.target]?.regen}
 for(const b of living(s)){
   const plan=f.plans[b.id]
   b.hp=plan.hp
   b.max=Math.max(b.max,b.hp)
   b.stress=plan.stress
   if(plan.evolves){
    r.evolutions.push(b.id)
    r.events.push('⚠ '+b.name+'が'+forms[stage(b)]+'形態へ進化')
   }
 }
 if(m){
   r.before=m.hp
   for(const {id,hit} of f.plans[m.id].hits){
     m.hp=Math.max(0,m.hp-hit)
     r.hits.push({id,hit,hp:m.hp})
     if(!m.hp){
       r.kill=true
       m.stress=0
       r.events.push(m.name+'撃破！ '+(m.live?m.client+'の移行完了':'残った負債を解消'))
       break
     }
   }
   if(m.hp&&stage(m)<stage(m,r.before))r.events.push(m.name+'が弱体化！')
   if(!m.hp)s.target=living(s)[0]?.id??-1
 }
 for(const b of old(s)){
   if(b.stress>=100){
     b.live=false
     r.events.push(b.client+'が解約　月収 −'+b.fee+'万円')
   }
 }
 const success=random()*100<f.chance,price=random()
 if(success){
   const n=s.sales.length
   r.deal={client:['新生','三和','みなと','藤田','城南'][Math.floor(n/10)%5]+markets[n%10],fee:(s.outlook.large?24:8)+Math.floor(price*11)}
   s.sales.push(r.deal)
   s.miss=0
 }else if(f.chance)s.miss++
 r.income=forecast(s).income
 r.net=r.income-r.cost
 s.cash+=r.net
 for(const p of s.staff){
   p.months++
   if(p.job===0&&!f.need||p.job===1&&!m)continue
   p.xp++
   if(p.xp>=3){
     p.level++
     p.xp=0
     p.skill=p.skill.map((v,j)=>v+(j===p.job?3:1))
     r.events.push(p.name+' Lv.'+p.level+'　'+jobs[p.job]+'＋3')
   }
 }
 if(r.kill){
   r.voice={id:r.hits.at(-1).id,text:m.live?'「'+m.client+'の本番切替、完了！」':'「ようやくあの障害とお別れです」'}
 }else if(r.deal){
   r.voice={id:r.seller,text:s.sales.length===1?'「初契約、取れました！」':'「'+r.deal.client+'から発注書が来ました！」'}
 }else if(s.month%3===0){
   const p=s.staff[(s.month/3)%s.staff.length]
   r.voice={id:p.id,text:'「'+p.line+'」'}
 }
 if(s.month===15)r.events.push('田中「あと3か月で定年だ。後は頼んだよ」')
 if(s.month===18){
   s.staff=s.staff.filter(p=>p.id!==0)
   r.events.push('田中が定年退職「一緒に働けてよかった」')
 }
 s.streak=!old(s).length&&r.net>0?s.streak+1:0
 if(s.cash<=0)s.end='lost'
 else if(!living(s).length&&s.streak>=3)s.end='won'
 s.history.unshift(r)
 s.history.length=Math.min(12,s.history.length)
 s.month++
 s.outlook=outlook(s.month,random)
 return r
}
