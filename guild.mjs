export const jobs=['古代','討伐','営業']
export const profiles=[
 ['ガルド','古代の賢者',28,9,6,'この術式、懐かしいのう。'],
 ['リナ','炎の秀才',9,23,8,'次はもっと強い炎を！'],
 ['ノア','風の研究家',18,18,10,'二人なら解けそうだよ。'],
 ['ミア','旅の商人',8,10,25,'笑顔で行ってきます！'],
 ['レオ','騎士見習い',13,21,11,'僕も前線に立ちたい！'],
 ['ユイ','森の交渉人',12,13,23,'森の向こうにもお客様が。'],
 ['ソラ','双術使い',24,18,7,'古い術にも学ぶことがある。'],
 ['カイ','雷の魔導士',8,26,6,'雷鳴を聞かせよう！']
]
const creatures=[
 ['バグスライム','菓子工房',22,56,'毎月 4 回復'],
 ['属人化ファントム','月影図書館',25,97,'単独攻撃は半減'],
 ['スパゲッティヒドラ','水車小屋',28,152,'毎月 7 回復'],
 ['レガシーゴーレム','王立鉱山',32,196,'一撃ごとに 6 軽減'],
 ['技術的負債竜','王城',37,310,'3人以上で威力 1.3倍']
]
const markets=['花屋','薬局','鍛冶屋','船団','劇場','市場','牧場','宿屋','騎士団','織物店']
export function recruit(id,job){
 const [name,title,a,b,c,line]=profiles[id]
 return {id,name,title,skill:[a,b,c],line,job,xp:0,level:1,months:0}
}
export function start(){
 return {month:1,cash:278,staff:[0,1,2,3].map((i)=>recruit(i,[0,1,0,2][i])),
   beasts:creatures.map(([name,client,fee,hp,trait],id)=>({id,name,client,fee,hp,max:hp,trait,live:true})),
   sales:[],target:0,streak:0,end:'',history:[]}
}
export function hire(s,id){
 if(s.end||s.staff.length>=7||s.cash<=52||id<4||!profiles[id]||s.staff.some(p=>p.id===id))return false
 const p=recruit(id,id===5?2:1)
 s.staff.push(p)
 s.cash-=52
 return true
}
const sum=(list,f)=>list.reduce((total,x)=>total+f(x),0)
export const living=s=>s.beasts.filter(m=>m.hp>0)
export const old=s=>living(s).filter(m=>m.live)
export const date=n=>Math.ceil(n/12)+'年 '+((n-1)%12+1)+'月'
export function forecast(s){
 const clients=old(s)
 const team=j=>s.staff.filter(p=>p.job===j)
 const points=j=>sum(team(j),p=>p.skill[j])
 const need=clients.length*9
 const support=need?Math.min(1,points(0)/need):1
 const risk=Math.ceil(44*(1-support)**2)
 const growth=need?Math.ceil(3*points(0)/need):0
 const chance=Math.round(94*(1-Math.exp(-points(2)/31)))
 const income=sum(s.beasts,m=>m.live?m.fee:0)+sum(s.sales,x=>x.fee)
 const ward=living(s).length*Math.floor((s.month-1)/3)*2
 const cost=41+sum(s.staff,p=>30+(p.level-1)*2)+ward
 return {income,cost,ward,net:income-cost,risk,growth,chance,need,care:points(0),party:team(1)}
}
export function power(id,skill,count){
 if(id===1&&count===1)return skill*.5
 if(id===3)return Math.max(1,skill-6)
 if(id===4&&count>=3)return skill*1.3
 return skill
}
export function advance(s,random=Math.random){
 if(s.end)return
 const f=forecast(s),m=s.beasts[s.target]
 const r={month:s.month,events:[],hits:[],target:s.target,before:m?.hp,deal:null,cost:f.cost}
 for(const b of living(s)){
   if(b.live){b.hp+=f.growth;b.max=Math.max(b.max,b.hp)}
   b.hp=Math.min(b.max,b.hp+([4,0,7,0,0][b.id]))
 }
 if(m){
   r.before=m.hp
   for(const p of f.party){
     const hit=Math.round(power(m.id,p.skill[1],f.party.length)*(.8+.4*random()))
     m.hp=Math.max(0,m.hp-hit)
     r.hits.push({id:p.id,hit,hp:m.hp})
     if(!m.hp){
       r.kill=true
       r.events.push(m.name+'撃破！'+(m.live?m.client+'を新術へ移行':'残った歪みが消えた'))
       if(m.live)r.events.push(m.client+'「これからも頼むよ！」')
       break
     }
   }
   s.target=living(s)[0]?.id??-1
   if(m.hp)s.target=m.id
 }
 for(const b of old(s)){
   if(random()*100<f.risk){
     b.live=false
     r.events.push(b.client+'が解約　月収 −'+b.fee+' G')
   }
 }
 if(random()*100<f.chance){
   const n=s.sales.length
   r.deal={client:['星','森','港','風','虹'][Math.floor(n/10)%5]+'の'+markets[n%10],fee:8+Math.floor(random()*13)}
   s.sales.push(r.deal)
 }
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
     r.events.push(p.name+' Lv.'+p.level+'　'+jobs[p.job]+'力＋3')
   }
 }
 const seller=s.staff.filter(p=>p.job===2).sort((a,b)=>b.skill[2]-a.skill[2])[0]
 if(r.kill){
   r.voice={id:r.hits.at(-1).id,text:m.live?'「'+m.client+'の灯り、ちゃんと点いたよ！」':'「ようやく、あの日の歪みが消えたね」'}
 }else if(r.deal){
   r.voice={id:seller.id,text:s.sales.length===1?'「初めての新術契約、取れたよ！」':'「'+r.deal.client+'にも新術の良さが伝わったよ」'}
 }else if(s.month%3===0){
   const p=s.staff[(s.month/3)%s.staff.length]
   r.voice={id:p.id,text:'「'+p.line+'」'}
 }
 if(s.month===15)r.events.push('ガルド「あと3か月で引退じゃ。後は頼んだぞ」')
 if(s.month===18){
   s.staff=s.staff.filter(p=>p.id!==0)
   r.events.push('ガルドが引退「皆と働けて幸せじゃった」')
 }
 s.streak=!old(s).length&&r.net>0?s.streak+1:0
 if(s.cash<=0)s.end='lost'
 else if(!living(s).length&&s.streak>=3)s.end='won'
 s.history.unshift(r)
 s.history.length=Math.min(12,s.history.length)
 s.month++
 return r
}
