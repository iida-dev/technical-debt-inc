export const jobs=['開発','討伐','営業']
export const profiles=[
 ['田中 誠','開発リーダー',28,12,6,'仕様書の余白が足りなくなったよ。'],
 ['高橋 凛','テスト自動化担当',15,24,9,'昨日まで赤かったテスト、全部緑です！'],
 ['青木 拓海','設計エンジニア',22,19,12,'共通の処理を一つにまとめましょう。'],
 ['山本 美咲','法人営業',9,10,26,'お客様の現場、見てきます！'],
 ['伊藤 蓮','基盤担当',17,22,11,'サーバーの熱気、すごいです。'],
 ['森 結衣','提案営業',13,15,25,'次はデモをお見せします！'],
 ['佐藤 葵','製品開発担当',27,15,7,'新機能の試作ができました！'],
 ['中村 海斗','セキュリティ担当',11,27,6,'監視ログに足跡が！']
]
export const threshold=48
export const goal=10
const species=[
 ['バグスライム',[1,7]],['属人化ファントム',[0,2,6]],['スパゲッティヒドラ',[2,4]],
 ['継ぎ足しゴーレム',[0,4,6]],['技術的負債竜',[1,3,5,7]]
]
export const forms=['幼体','肥大','暴走','最終']
export const stage=(m,hp=m.hp)=>[76,119,175].filter(n=>hp>=n).length
export function trait(m,hp=m.hp){
 const n=stage(m,hp)
 if(!n)return '幼体・防御なし'
 return ['再生＋'+n*2,'単独攻撃を半減','再生＋'+n*3,'各攻撃を'+n*3+'軽減','3人未満で攻撃力−30%'][m.id]
}
function recruit(id,job){
 const [name,title,a,b,c,line]=profiles[id]
 return {id,name,title,skill:[a,b,c],line,job,xp:0,level:1,months:0}
}
function outlook(month,rand){
 const type=month<=3?month-1:Math.floor(rand()*5)
 return {extra:[0,0,0,9,15][type],large:type===2,sprint:type===1,market:Math.floor(rand()*17)-7}
}
export function start(random=Math.random){
 return {month:1,cash:240,staff:[recruit(0,0),recruit(1,0),recruit(3,2)],
   clients:[{name:'東西食品',fee:32},{name:'青葉出版',fee:30},{name:'丸山物流',fee:31}],
   serial:0,stress:0,debt:0,monster:null,kills:0,streak:0,end:'',history:[],outlook:outlook(1,random),miss:0}
}
export function hire(s,id){
 if(id===0||s.end||s.staff.length>=7||s.cash<=52||!profiles[id]||s.staff.some(p=>p.id===id))return false
 s.staff.push(recruit(id,id===5?2:0))
 s.cash-=52
 return true
}
const sum=(list,f)=>list.reduce((total,x)=>total+f(x),0)
export const date=n=>Math.ceil(n/12)+'年 '+((n-1)%12+1)+'月'
export const efficiency=debt=>Math.max(38,100-Math.floor(Math.max(0,debt-40)*.42))
export function forecast(s){
 const o=s.outlook,m=s.monster
 const team=j=>s.staff.filter(p=>p.job===j)
 const points=j=>sum(team(j),p=>p.skill[j])
 const onboarding=s.history[0]?.deal?10:0
 const need=s.clients.length?6*s.clients.length+o.extra+onboarding:0
 const eff=efficiency(s.debt)
 const care=Math.floor(points(0)*eff/100)
 const gap=Math.max(0,need-care)
 const risk=Math.max(0,Math.min(100,s.stress+(gap?Math.ceil(85*gap/need)+7:-32)))
 const loss=risk===100?s.clients[0].fee:0
 const work=Math.min(need,care)
 // Work accumulates in the shared product, including shortcuts under pressure.
 const growth=work?Math.ceil(work*.38)+(gap?5:0):0
 const sellers=team(2),party=m?team(1):[]
 const chance=!sellers.length?0:s.month===1?100:Math.min(100,Math.max(8,Math.round(100*(1-Math.exp(-points(2)/24)))+o.market+14*s.miss-(o.large&&sellers.length<2?29:0)))
 const income=sum(s.clients,x=>x.fee)
 const ward=m?[0,4,12,24][stage(m)]+Math.floor(Math.max(0,s.debt-175)/3):0
 const cost=25+sum(s.staff,p=>30+(p.level-1)*2)+ward
 const regen=m?Math.min(m.max-m.hp,[2,0,3,0,0][m.id]*stage(m)):0
 const hp=s.debt+growth+regen
 const hits=party.map(p=>{
   const n=stage(m,hp)
   let v=p.skill[1]*(m.experts.includes(p.id)?1.4:1)*(o.sprint?1.25:1)
   if(n&&m.id===1&&party.length===1)v*=.5
   if(m.id===3)v-=n*3
   if(n&&m.id===4&&party.length<3)v*=.7
   return {id:p.id,hit:Math.max(1,Math.round(v))}
 })
 const damage=sum(hits,h=>h.hit)
 const after=Math.max(0,hp-damage)
 return {onboarding,income,cost,ward,loss,net:income-cost-loss,risk,growth,chance,need,care,eff,party,sellers,
   gap,regen,hp,hits,damage,after,nextEff:efficiency(after),evolves:m&&stage(m,hp)>stage(m)}
}
function spawn(s,f){
 // The first bug is always a slime. Later forms reflect how the team delivered.
 const id=!s.kills?0:f.gap?2:s.clients.length>=10?4:s.staff.filter(p=>p.job===0).length===1?1:3
 const [name,experts]=species[id]
 return {name,id,experts,hp:f.hp,max:f.hp}
}
function customer(n,fee){
 const prefix=['新生','三和','みなと','藤田','城南'][Math.floor(n/10)%5]
 const sector=['薬品','精機','電鉄','印刷','不動産','自動車','産業','通信','製菓','電工'][n%10]
 return {name:prefix+sector+(n>=50?Math.floor(n/50)+1:''),fee}
}
export function advance(s,random=Math.random){
 if(s.end)return
 const f=forecast(s),m=s.monster
 const r={month:s.month,events:[],hits:[],start:s.debt,before:f.hp,cost:f.cost,eff:f.eff,
  seller:f.sellers[0]?.id,balance:s.cash,growth:f.growth,regen:f.regen,work:f.care,need:f.need}
 if(!m&&f.hp>=threshold){
   r.birth=true
   r.first=!s.kills
   s.monster=spawn(s,f)
   r.events.push(s.monster.name+'がサーバーから飛び出した！')
 }else if(m){
   if(f.evolves){
    r.evolves=true
    r.events.push('⚠ '+m.name+'が'+forms[stage(m,f.hp)]+'形態に進化')
   }
   m.max=Math.max(m.max,f.hp)
   m.hp=f.hp
   for(const {id,hit} of f.hits){
     m.hp=Math.max(0,m.hp-hit)
     r.hits.push({id,hit,hp:m.hp})
     if(!m.hp)break
   }
   if(m.hp&&stage(m)<stage(m,f.hp))r.events.push(m.name+'が弱体化！')
 }
 r.monster=s.monster?{...s.monster}:null
 s.debt=f.after
 if(m&&!m.hp){
   s.kills++
   s.monster=null
   r.kill=true
   r.events.push(m.name+'撃破！ 開発効率が100%に回復')
 }
 r.after=s.debt
 s.stress=f.risk
 if(f.loss){
   const client=s.clients.shift()
   s.stress=45
   r.events.push(client.name+'が解約　月収 −'+client.fee+'万円')
 }
 const success=random()*100<f.chance,price=random()
 if(success){
   r.deal=customer(s.serial++,(s.outlook.large?34:20)+Math.floor(price*11))
   s.clients.push(r.deal)
   s.miss=0
 }else if(f.chance)s.miss++
 r.income=sum(s.clients,x=>x.fee)
 r.net=r.income-r.cost
 s.cash+=r.net
 for(const p of s.staff){
   p.months++
   if(p.job===0&&!f.need||p.job===1&&!m)continue
   if(++p.xp>=3){
     p.level++
     p.xp=0
     p.skill=p.skill.map((v,j)=>v+(j===p.job?3:1))
     r.events.push(p.name+' Lv.'+p.level+'　'+jobs[p.job]+'＋3')
   }
 }
 if(r.kill){
   r.voice={id:r.hits.at(-1).id,text:'「コードがすっきり！ 次の改修は早く終わりそうです」'}
 }else if(r.deal){
   r.voice={id:r.seller,text:'「'+r.deal.name+'から発注書です！ 来月から開発の仕事が増えますね」'}
 }
 if(s.month===27)r.events.push('田中「あと3か月で定年だ。後は頼んだよ」')
 if(s.month===30){
   s.staff=s.staff.filter(p=>p.id!==0)
   r.events.push('田中 誠が定年退職「一緒に働けてよかった」')
 }
 // A clean balance sheet alone cannot win: prove delivery at scale.
 s.streak=s.kills>=2&&s.clients.length>=goal&&!f.gap&&r.net>0&&f.nextEff>=80?s.streak+1:0
 if(s.cash<=0)s.end='lost'
 else if(s.streak>=3)s.end='won'
 s.history.unshift(r)
 s.history.length=Math.min(12,s.history.length)
 s.month++
 s.outlook=outlook(s.month,random)
 return r
}
