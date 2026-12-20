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
export const roadmap=[
 ['一括請求','閉店後の請求書づくり、今日はもう終わりました。',24],
 ['店舗別の帳票','うちの店の書式まで覚えてくれたんですね。',40],
 ['入金照合','一円の違いまで、ちゃんと見つけてくれた！',65],
 ['定期請求','毎月の転記がなくなりました。',90],
 ['支店別の権限','これなら支店にも任せられます。',115],
 ['在庫連携','棚卸しの夜に家でご飯を食べられました。',155],
 ['外部連携API','発注もひとふでにつながりました。',200],
 ['海外通貨対応','海外の支店でも、同じ画面です。',260]
]
export const title='技術的負債株式会社'
export const deadline=24,term=36,investment=90
export const date=n=>Math.ceil(n/12)+'年 '+((n-1)%12+1)+'月'
export const policies=[
 ['事業拡大','商談と新機能を優先。受注が増えれば採用を早めます。'],
 ['短期成果','今月の納品と成約を急ぎます。短納期の実装は、後で手直しが必要になることも。'],
 ['裁量と余白','社員が気づいた改善や研究を試せます。商談のペースは落ちます。'],
 ['安定運営','顧客対応と品質を優先。基盤の期限が近づくと移行に集中します。']
]
export const activities={
 support:'顧客対応',maintain:'製品の保守',debug:'不具合調査',assist:'先輩に相談',coach:'後輩を支援',
 build:'新機能の開発',sell:'商談',refine:'設計の整理',study:'技術研究',port:'基盤移行',demo:'新製品の試作'
}
export const signs=['コピペスライム','属人化ファントム','スパゲッティヒドラ','レガシーゴーレム','バグワーム']
export const reasons=['帳票を一社ずつ修正','担当者に質問が集中','他の機能も連鎖して改修','旧基盤の互換対応','出荷後の不具合を調査']
const fixes=['帳票を共通化','設計の手引きを共有','機能を分離','互換処理を整理','自動テストを整備']
const names=['新生薬品','三和精機','みなと電鉄','藤田印刷','城南不動産','朝日自動車','夕凪通信','白波電工','双葉商事','大和楽器','西町珈琲','水野物流']
const sum=(list,fn)=>list.reduce((a,v)=>a+fn(v),0)
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
const employee=id=>({id,name:profiles[id][0],months:0,craft:0,credit:0})
export const revenue=s=>sum(s.clients,c=>c.fee)
export const expenses=s=>29+sum(s.staff,p=>30+Math.floor(p.months/8)*2)+Math.max(0,s.clients.length-3)*4
export const product=s=>s.launched?'ひとふで Cloud':'ひとふで'
export const ready=s=>s.launched||s.migration>=100
export const available=s=>s.month<=deadline||ready(s)
function market(n,random){
 return {rush:n>2&&random()<.28,lead:random(),price:Math.floor(random()*9)}
}
export function start(random=Math.random){
 return {month:1,cash:125,policy:0,staff:[0,1,3].map(employee),assets:[],progress:0,clients:[31,30,32].map((fee,i)=>({name:['東西食品','青葉出版','丸山物流'][i],fee})),
  serial:0,stress:0,orders:0,structures:[0,0,0,0,0],miss:0,shared:false,tests:false,modular:false,
  migration:0,research:0,prototype:0,offered:false,launched:0,lostAtCutoff:0,
  market:market(1,random),history:[],timeline:[{month:1,kind:'start',title:'社員3人で創業',text:'月末の店長を早く帰したい。田中のノートから請求ソフト「ひとふで」が始まった。',id:0}],end:''}
}
export function issues(s){
 const n=s.month,age=s.launched?n-s.launched:n
 const [copies,silo,links,compat,bugs]=s.structures
 const impact=[
   s.clients.length>=5?copies:0,
   n>=6||s.staff.length>3?silo:0,
   s.assets.length>=3?links:0,
   !ready(s)&&n>=10&&n<=deadline?compat+Math.floor((n-9)/4):0,
   age>=4&&s.clients.length>=4?bugs:0
 ]
 return impact.flatMap((v,id)=>v<3?[]:[{id,severity:Math.min(3,Math.floor(v/3)),days:Math.min(18,Math.ceil(v*1.5))}])
}
const skill=(id,i)=>profiles[id][i+2]
function weight(p,kind){
 if(kind==='coach')return p.months
 if(kind==='assist')return -p.months
 if(kind==='support')return skill(p.id,2)
 if(kind==='debug')return skill(p.id,1)
 return skill(p.id,0)
}
// Each employee has twenty days. Required work is booked first, with newcomers
// needing a mentor until the team has documented its design.
export function forecast(s){
 const issuesNow=issues(s),n=s.month,policy=s.policy
 const people=s.staff.map(p=>({...p,left:20,days:{},free:0}))
 const capacity=people.length*20
 const newcomers=people.filter(p=>p.months<3&&p.id!==0&&p.id!==1&&p.id!==3)
 const mentoring=s.shared?0:newcomers.length*5
 const normal=s.clients.length*3+s.assets.length*3+(s.market.rush?7:0)+s.orders*4+mentoring
 const extra=sum(issuesNow,i=>i.days)
 // A little protected time is possible only by delaying some requests.
 const reserve=[.06,.02,.18,.065][policy]
 let remaining=capacity-Math.round(capacity*reserve)
 function assign(p,kind,days){
   if(!days)return
   p.days[kind]=(p.days[kind]||0)+days
   p.left-=days
 }
 function cover(kind,days){
   const queue=people.filter(p=>kind==="assist"?newcomers.includes(p):kind==="coach"?!newcomers.includes(p):true).sort((a,b)=>weight(b,kind)-weight(a,kind))
   let used=0
   while(used<days&&remaining>0){
     const p=queue.filter(p=>p.left>0).sort((a,b)=>b.left-a.left+(weight(b,kind)-weight(a,kind))*.2)[0]
     if(!p)break
     const chunk=Math.min(days-used,p.left,remaining,4)
     assign(p,kind,chunk)
     used+=chunk;remaining-=chunk
   }
   return used
 }
 const debt=cover('debug',extra)
 let upkeep=cover('assist',Math.ceil(mentoring*.6))+cover('coach',Math.floor(mentoring*.4))
 upkeep+=cover('support',s.clients.length*2)
 upkeep+=cover('maintain',normal-mentoring-s.clients.length*2)
 const free=capacity-upkeep-debt,gap=normal+extra-upkeep-debt
 const work={build:0,sell:0,refine:0,study:0,port:0,demo:0}
 const autonomy=[.48,.08,1,.76][policy]
 const raw=sum(s.structures,x=>x)
 const due=deadline-n
 const feature=s.assets.length<roadmap.length
 // Separate bids for each block allow a developer to respond to a customer
 // and still try an idea. The value of another salesperson diminishes quickly.
 for(const p of people){
   p.free=p.left
   while(p.left>0){
     const dev=skill(p.id,0),tech=skill(p.id,1),sales=skill(p.id,2)
     const curious=tech*autonomy
     const urgency=s.cash<72?15:0
     const bids={
       sell:sales+[12,19,-12,-10][policy]+urgency+(revenue(s)<expenses(s)?8:0)-work.sell*2.4,
       build:feature?dev+[10,14,0,2][policy]-work.build*.53:-Infinity,
       refine:raw&&s.assets.length?curious+autonomy*(10+Math.min(21,extra+raw/3))-work.refine*1.55:-Infinity,
       study:s.assets.length&&s.research<100?curious+autonomy*12-work.study*1.65:-Infinity,
       demo:s.research>=55&&s.modular&&!s.offered?curious+autonomy*21-work.demo*1.6:-Infinity,
       port:!ready(s)&&n>=10?curious+[1,-6,7,21][policy]+Math.max(0,9-due)*2+(due<0?70:0)-work.port*.86:-Infinity
     }
     if((policy===2||policy===3)&&free<capacity*.35&&revenue(s)>expenses(s)+25)bids.sell=-5
     if(!s.assets.length&&p.id===0)bids.build+=20
     if(!s.shared&&newcomers.includes(p))bids.build*=.53
     if(!available(s)){bids.sell=-Infinity;bids.build=-Infinity}
     const kind=Object.keys(bids).sort((a,b)=>bids[b]-bids[a])[0]
     const chunk=Math.min(5,p.left)
     assign(p,kind,chunk);work[kind]+=chunk
   }
   p.action=Object.keys(p.days).sort((a,b)=>p.days[b]-p.days[a])[0]
 }
 const output=(kind,idx)=>Math.round(sum(people,p=>(p.days[kind]||0)*(.48+skill(p.id,idx)/36+Math.min(.15,p.months*.007))))
 const build=Math.round(output('build',0)*(policy===1?1.48:1))
 const sales=output('sell',2)
 const rate=!sales||!available(s)?0:clamp(Math.round(1+sales*3.1+s.assets.length*2+(policy===1?17:policy===2?-12:policy===3?-7:0)+(s.tests?6:0)-gap*2+s.miss*6),5,97)
 const risk=clamp(s.stress+(gap?10+gap:-24),0,100)
 return {people,capacity,upkeep,debt,normal,extra,free,gap,work,build,rate,risk,issues:issuesNow,
  refine:output('refine',1),study:output('study',1),demo:output('demo',1),port:output('port',1)}
}
function record(s,kind,title,text,id=0){
 const entry={month:s.month,kind,title,text,id}
 if(!['daily','busy'].includes(kind))s.timeline.push(entry)
 return entry
}
export function invest(s){
 if(!s.offered||s.launched||s.cash<=investment||s.end)return false
 s.cash-=investment
 s.launched=s.month
 s.migration=100
 // Product cutover carries client contracts and parts of the old design.
 s.structures=s.structures.map((v,i)=>i===3?0:Math.floor(v/3)+(s.policy===1?4:0))
 s.launchPressure=s.policy===1
 record(s,'launch','ひとふで Cloud を事業化','既存の請求データを移し、全契約を引き継ぎました。',1)
 return true
}
export function advance(s,random=Math.random){
 if(s.end)return
 const f=forecast(s),n=s.month
 const r={month:n,policy:s.policy,people:f.people,issues:f.issues,capacity:f.capacity,free:f.free,upkeep:f.upkeep,debt:f.debt,events:[],cost:expenses(s)}
 const emit=(...args)=>r.events.push(record(s,...args))
 const leader=k=>f.people.slice().sort((a,b)=>(b.days[k]||0)-(a.days[k]||0))[0].id
 const before=ready(s)
 if(n===1)emit('startWork','最初の月末','店長さんを早く帰せるように、まず一括請求を作っています。',0)
 s.orders=0
 if(n===6||n===12||n===18||n===22)if(!before)emit('notice','旧基盤は2年12月末で終了','移行か新製品の提供が間に合わないと、全契約を失います。',1)
 if(n===10&&!before)emit('notice','移行ツール公開','互換性の調査に取り掛かれます。',1)
 if(f.refine){
   const priority=[...Array(5).keys()].sort((a,b)=>s.structures[b]-s.structures[a])
   let budget=f.refine
   for(const id of priority){
     const delta=Math.min(s.structures[id],budget/4)
     s.structures[id]=Math.max(0,s.structures[id]-delta)
     budget-=delta*4
     if(budget<.01)break
   }
 }
 for(const p of s.staff){
   const a=f.people.find(v=>v.id===p.id)
   p.months++
   p.craft+=a.days.refine||0
   p.credit+=a.days.build||0
   if(p.months===6&&p.id!==0&&p.id!==1&&p.id!==3)emit('mentor',p.name+'、入社半年',s.shared?'今度は私が新人に教えます！':'また田中さんの時間をもらってしまった。',p.id)
 }
 const effort=sum(s.staff,p=>p.craft)
 if(effort>=20&&!s.shared){s.shared=true;emit('improve','設計ノートが完成','これで新人も先輩を待たずに直せます。',leader('refine'))}
 if(effort>=38&&!s.tests){s.tests=true;emit('improve','自動テストが稼働','百通りの請求書を、帰る前に確認できます。',leader('refine'))}
 if(effort>=54&&!s.modular){s.modular=true;emit('improve','請求処理を部品に分離','あの一括請求を、別の製品でも使えます。',leader('refine'))}
 s.research=Math.min(100,s.research+f.study)
 if(!before&&n>=10){
   s.migration=Math.min(100,s.migration+f.port*(s.research>=55?1.15:.78))
   if(ready(s)){s.structures[3]=0;emit('migrate','基盤の移行完了','請求履歴を丸ごと移せました。契約はそのまま続きます。',leader('port'))}
 }
 if(!s.offered)s.prototype+=f.demo
 if(!s.offered&&s.prototype>=48){
   s.offered=true
   emit('proposal','社員からの事業化提案','空いた時間に作った「ひとふで Cloud」です。今の契約も移せます。',leader('demo'))
 }
 const feature=roadmap[s.assets.length]
 s.progress+=f.build
 if(feature&&s.progress>=feature[2]){
   const owner=leader('build')
   s.assets.push({name:feature[0],month:n,owner})
   s.progress-=feature[2]
   emit('release',feature[0]+'を公開',feature[1],owner)
   const fast=s.policy===1
   s.structures[1]+=s.shared ? .3 :s.assets.filter(a=>a.owner===owner).length
   s.structures[2]+=fast?(s.modular?2:4):s.modular ? .4 : 2
   s.structures[4]+=fast?(s.tests?1.5:3):s.tests ? .3 : 1
 }
 s.stress=f.risk
 if(s.stress>=100&&s.clients.length){
   const lost=s.clients.shift()
   s.stress=45
   emit('churn',lost.name+'が解約','お問い合わせの返事が間に合いませんでした。',3)
 }
 if(s.market.lead*100<f.rate){
   const i=s.serial++
   const name=names[i%names.length]+(i>=names.length?Math.floor(i/names.length)+1:'')
   const fee=16+s.market.price+Math.min(8,s.assets.length)+(s.launched?4:0)
   s.clients.push({name,fee})
   s.miss=0;s.orders=1
   r.deal={name,fee}
   emit('customer',name+'と契約','月額'+fee+'万円。来月は導入の立ち会いです。',leader('sell'))
   s.structures[0]+=s.policy===1?(s.modular?1.4:2):s.modular ? .35 : 1
 }else if(f.rate)s.miss++
 if(!ready(s)&&n>=6&&n<=deadline)s.structures[3]+=.4
 if(s.history.length&&s.history.at(-1).free<15&&r.free>=25){
   emit('open','久しぶりに空いた午後','手が空いたのは何か月ぶりだろう。机の奥の企画書を出しました。',1)
 }
 if(n===deadline&&!ready(s)){
   s.lostAtCutoff=s.clients.length
   s.clients=[];s.orders=0
   emit('cutoff','旧基盤の提供終了','提供できなくなったひとふでの契約を'+s.lostAtCutoff+'社分失いました。',0)
 }
 r.income=revenue(s)
 r.net=r.income-r.cost
 s.cash+=r.net
 if(s.staff.length<7&&s.cash>110&&s.clients.length>=s.staff.length+2&&(r.net>=[35,47,46,36][s.policy]||s.cash>275&&f.free<20)){
   const p=employee([2,4,6,5][s.staff.length-3])
   s.staff.push(p)
   r.cost+=40;r.net-=40;s.cash-=40
   emit('hire',p.name+'が入社','採用費40万円。'+p.name.split(' ')[0]+'です。'+profiles[p.id][5],p.id)
 }
 if(!r.events.length){
   const key=Object.keys(f.work).sort((a,b)=>f.work[b]-f.work[a])[0]
   const texts={refine:'似た処理を一つにまとめています。',study:'新しい環境で古い帳票を読み込めました。',demo:'昼休みに描いた画面を動かしています。',sell:'提案書を持って、もう一度伺ってきます。',port:'請求履歴の移し替えを検証しています。',build:'次の機能に向けて、試しに動かしています。'}
   if(f.free<10)emit('busy','また来月に','問い合わせの返事だけで、一日が終わってしまった。',leader('support'))
   else emit('daily',activities[key],texts[key],leader(key))
 }
 const after=issues({...s,month:n+1})
 for(const issue of after)if(!f.issues.some(i=>i.id===issue.id))emit('issue',signs[issue.id]+'が出現',reasons[issue.id]+'する時間が増えました。',1)
 for(const issue of f.issues)if(!after.some(i=>i.id===issue.id)&&s.structures[issue.id]<3&&f.refine&&issue.id!==3)emit('improve',fixes[issue.id],'来月は別のことを試せそうです。',leader('refine'))
 r.after=after
 r.clients=s.clients.length
 r.staff=s.staff.length
 r.cash=s.cash
 s.history.push(r)
 if(s.cash<=0)s.end='lost'
 else if(n===term)s.end=s.clients.length>=7&&s.history.slice(-3).every(v=>v.net>0)&&f.free/f.capacity>=.2?'won':'survived'
 s.month++
 s.market=market(s.month,random)
 return r
}
