export const jobs=["開発","リファクタリング","営業"]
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
export const term=24
export const date=n=>Math.ceil(n/12)+'年 '+((n-1)%12+1)+'月'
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
// Each improvement opens a different future, rather than spending points on a target.
export const projects=[
 ['帳票の共通化',65,[2,6],'全支店に同じ変更を配れる。全国導入の前提に。'],
 ['設計ノートとペア作業',120,[0,2],'担当外の社員でも看板機能を改修できる。'],
 ['請求処理の分離',148,[2,4],'一括請求を別の製品でも再利用できる。'],
 ['基盤の切り替え',108,[4,7],'旧基盤のサポートが終了しても開発を続けられる。'],
 ['自動テスト',72,[1,7],'過去の帳票を再検証し、請求ミスを出荷前に発見。']
]
export const signs=['コピペスライム','属人化ファントム','スパゲッティヒドラ','レガシーゴーレム','バグワーム']
export const causes=[
 '顧客ごとに複製した帳票。変更のたびに全社分を直す。',
 '担当者だけが知る請求の手順。引き継ぎが難しい。',
 '新機能の変更が過去の請求処理にまで波及する。',
 '旧基盤の更新が止まり、緊急対応に追われる。',
 '手作業での確認が追いつかず、請求ミスが発生する。'
]
const total=(list,fn)=>list.reduce((a,v)=>a+fn(v),0)
const sumFees=s=>total(s.clients,c=>c.fee)
const recruit=(id,job=0)=>{
 const [name,title,a,b,c,line]=profiles[id]
 return {id,job,name,title,line,skill:[a,b,c],level:1,xp:0,months:0,work:[0,0,0],milestone:''}
}
function market(n,rand){
 const roll=rand()
 return {extra:n>3&&roll<.28?10:0,request:n>2&&roll>.62,leads:Math.floor(rand()*13)-6}
}
export function start(random=Math.random){
 return {month:1,cash:260,staff:[recruit(0),recruit(1),recruit(3,2)],
  clients:[{name:'東西食品',fee:31},{name:'青葉出版',fee:30},{name:'丸山物流',fee:32}],
  assets:[],progress:0,improvements:projects.map(()=>0),issues:[],unlocked:false,
  stress:0,orders:0,miss:0,requests:0,bonusWork:0,outlook:market(1,random),profits:[],
  history:[],timeline:[{month:1,kind:'start',title:'3人で創業',text:'田中のノートから、請求ソフト「ひとふで」が始まった。',id:0}],
  end:'',peak:3,renewals:0}
}
export function hire(s,id){
 if(s.end||s.staff.length>=7||s.cash<=52||!profiles[id]||[0,1,3].includes(id)||s.staff.some(p=>p.id===id))return false
 const p=recruit(id,id===5?2:0)
 s.staff.push(p)
 s.cash-=52
 s.timeline.push({month:s.month,kind:'hire',title:p.name+'が入社',text:p.line,id})
 return true
}
export const done=(s,i)=>s.improvements[i]>=projects[i][1]
export const incident=(s,i)=>s.issues.find(x=>x.id===i)?.severity||0
const owns=(s,id)=>s.assets.filter(a=>a.owner===id)
function dependencies(s){
 const n=s.assets.length
 const lead=s.assets.map(a=>a.owner).sort((a,b)=>owns(s,b).length-owns(s,a).length)[0]
 return {lead,count:owns(s,lead).length,n}
}
// Risks surface only when the environment actually exercises the design.
function problems(s,n){
 const d=dependencies(s)
 const raw=[
  d.n&&s.requests>=3?Math.min(3,Math.floor((s.requests-1)/2)):0,
  n>=7&&d.count>=2?Math.min(3,d.count-1+Number(n>=17)):0,
  d.n>=3&&s.clients.length>=6?Math.min(3,d.n-2):0,
  d.n&&n>=11?Math.min(3,1+Math.floor((n-11)/3)):0,
  d.n>=2&&n>=6&&s.requests>=3?Math.min(3,1+Math.floor((s.requests-3)/3)):0
 ]
 return raw.flatMap((severity,id)=>severity&&!done(s,id)?[{id,severity}]:[])
}
const names=['新生薬品','三和精機','みなと電鉄','藤田印刷','城南不動産','朝日自動車','夕凪通信','白波電工','双葉商事','大和楽器','西町珈琲','水野物流']
export function preview(s){
 const n=s.month
 if(!s.unlocked)return s.assets.length?'既存のお客様から帳票の相談':'最初の目標は「一括請求」の完成'
 if(n<=9)return '1年9月　全国チェーンの導入審査'
 if(n<=14)return '2年2月　旧基盤のサポート終了'
 if(n<=19)return '2年7月　田中 誠の定年退職'
 if(n<=22)return '2年10月　共同開発の提案会'
 return '2年12月　創業から2年間を振り返る'
}
export function forecast(s){
 const n=s.month,features=s.assets.length
 const dev=s.staff.filter(p=>p.job===0)
 const team=s.unlocked?s.staff.filter(p=>p.job===1):[]
 const sales=s.staff.filter(p=>p.job===2)
 const active=s.issues
 const effort=total(active,x=>x.severity*[2,2,3,3,2][x.id])
 const base=s.clients.length*5+features*2
 const need=base+effort+s.bonusWork+s.outlook.extra
 const outage=n===14&&features&&!done(s,3)
 const orphan=n===19&&owns(s,0).length&&!done(s,1)
 const stop=!!(outage||orphan)
 const care=stop?0:total(dev,p=>p.skill[0])
 const gap=Math.max(0,need-care)
 const risk=Math.max(0,Math.min(100,s.stress+(gap?Math.ceil(92*gap/need)+8:-28)))
 const loss=risk>=100&&s.clients.length?s.clients[0].fee:0
 const income=sumFees(s)
 const wage=total(s.staff,p=>30+(p.level-1)*2)
 const emergency=(outage?60:0)+(orphan?35:0)
 const hosting=Math.max(0,s.clients.length-3)*4
 const cost=25+wage+emergency+hosting
 const feature=roadmap[features]
 const newWork=feature?Math.max(0,care-need):0
 const ships=!!feature&&newWork+s.progress>=feature[2]
 const points=total(sales,p=>p.skill[2])
 const quality=Number(done(s,4))*9+Number(done(s,0))*6-incident(s,4)*6
 const chance=!sales.length?0:n===1&&ships?100:Math.max(5,Math.min(98,Math.round(78*(1-Math.exp(-points/26)))+s.outlook.leads+features*3+quality+10*s.miss-(gap?20:0)))
 const gates=['',dev.length?'':'開発担当と一緒に作業',features>=2?'':'2機能目の公開後',n>=9?'':'1年9月に新基盤公開','']
 const gains=projects.map(([,limit,experts],i)=>{
   if(gates[i]||!features||done(s,i))return 0
   const value=total(team,p=>p.skill[1]*(experts.includes(p.id)?1.45:1))
   return Math.min(limit-s.improvements[i],Math.round(value))
 })
 return {gates,dev,team,sales,effort,need,care,gap,stop,outage,orphan,risk,income,cost,wage,hosting,emergency,loss,net:income-cost-loss,feature,newWork,ships,chance,gains}
}
export function advance(s,random=Math.random){
 if(s.end)return
 const f=forecast(s),n=s.month
 const r={month:n,events:[],balance:s.cash,cost:f.cost,need:f.need,care:f.care,seller:f.sales[0]?.id,
   before:s.issues,team:f.team.map(p=>p.id),stop:f.stop}
 function record(kind,title,text,id,important=true){
   const entry={month:n,kind,title,text,id}
   r.events.push(entry)
   if(important)s.timeline.push(entry)
   return entry
 }
 const lead=f.dev.slice().sort((a,b)=>b.skill[0]-a.skill[0])[0]
 const ref=f.team.slice().sort((a,b)=>b.skill[1]-a.skill[1])[0]
 const sales=f.sales.slice().sort((a,b)=>b.skill[2]-a.skill[2])[0]
 const first=s.assets[0]
 const expert=first?.owner??0
 const feeRoll=random(),wonRoll=random()
 const prior=s.assets.length
 // External decisions use what was ready when the month opened.
 if(n===6&&first)record('notice','北斗ストアから打診','9月に審査。導入5社、共通帳票、営業担当が必要です。',3)
 if(n===9){
   record('notice','新しい基盤が公開','旧版は来年2月で終了。今から並行して移せます。',1)
   if(first&&done(s,0)&&s.clients.length>=5&&sales){
    r.special={name:'北斗ストア',fee:49}
    record('enterprise','北斗ストア、全店導入へ','あの一括請求が使えます。来月には全店に届けます！',sales.id)
   }else record('miss','全国チェーンの相談を逃す',!first?'まだ一括請求をお見せできないんです。':!done(s,0)?'一括請求を全店分書き直すと半年。先方は来月が期限でした。':!sales?'提案書を持って行ける人がいませんでした。':'導入実績が5社に届きませんでした。',expert)
 }
 if(n===14&&first){
   if(f.outage)record('halt','旧基盤のサポート終了','更新作業で今月の開発は止まります。緊急費60万円です。',1)
   else record('avert','旧基盤の最終日','先月までに切り替えたので、いつも通り出荷できます！',1)
 }
 if(n===16)record('notice','田中の引き出し',done(s,1)?'7月で定年だよ。あの設計ノート、もう僕よりずっと詳しいな。':'7月で定年だよ。僕しか知らない手順、今のうちに書いておこうか。',0)
 if(n===20)record('notice','銀行からの相談','10月に試作を。4機能、処理分離、自動テストと開発担当が必要です。',1)
 if(n===19){
   const successor=s.staff.filter(p=>p.id!==0).sort((a,b)=>b.work[0]+b.work[1]-a.work[0]-a.work[1])[0]
   if(f.orphan)record('halt','田中が退職。机に残った手帳','「'+owns(s,0)[0].name+'」を直せる人がいません。今月は読み解くだけで精いっぱいです。',successor.id)
   else{
     record('farewell','田中 誠の送別会',owns(s,0).length?'引き継ぎは完了。'+successor.name+'さん、あとは任せたよ。':'創業の頃より、ずいぶん賑やかになったなあ。',0)
     successor.skill[0]+=4
   }
   r.retired=true
 }
 if(n===22){
   if(first&&done(s,2)&&done(s,4)&&prior>=4&&f.dev.length){
    s.spinoff=true
    r.special={name:'港町信用金庫',fee:55}
    record('spinoff','姉妹製品「ひとふで集金」誕生','創業時の一括請求を再利用できたから、銀行向けの試作がもう動きます！',lead.id)
   }else record('miss','共同開発は見送り',prior<4?'連携に必要な機能がまだ足りません。':!done(s,2)?'一括請求を切り離したら、本体まで止まりました。':!done(s,4)?'銀行の品質審査に必要なテストがありません。':'試作を担当できる社員がいません。',1)
 }
 if(f.ships){
   const [name,text,price]=f.feature
   s.progress=s.progress+f.newWork-price
   s.assets.push({owner:lead.id,name,month:n,teamSize:s.staff.length})
   record('release',name+'をリリース',(s.clients[0]?.name||'試用担当')+'「'+text+'」',lead.id)
 }else s.progress+=f.newWork
 for(const [i,gain] of f.gains.entries()){
   if(!gain)continue
   s.improvements[i]+=gain
   if(done(s,i)){
    record('improve',projects[i][0]+'が完了',projects[i][2],ref.id)
    s.renewals++
   }
 }
 if(n%4===0&&prior>=2&&s.clients.length>=5&&s.requests>=3){
   if(done(s,4))record('avert','締め日の朝','自動テストが二重請求を発見。お客様に届く前に直せました。',1)
   else{
    r.cost+=24
    record('incident','二重請求の問い合わせ','帳票の変更が入金照合にまで響いていました。返金対応に24万円。',1)
   }
 }
 s.stress=f.risk
 if(f.loss){
   const client=s.clients.shift()
   record('churn',client.name+'が解約','「もうひと月待つ余裕がなくて……」 月額−'+client.fee+'万円',3)
   s.stress=54
 }
 if(wonRoll*100<f.chance){
   const i=s.orders++
   r.deal={name:names[i%names.length]+(i>=names.length?' '+(1+Math.floor(i/names.length)):''),
     fee:16+Math.floor(feeRoll*9)+Math.min(8,s.assets.length)+Number(done(s,4))*3}
   s.clients.push(r.deal)
   s.miss=0
   if(i===0||s.clients.length===8)record('customer',r.deal.name+'と契約',i===0?'創業後、初めての注文書です！':'お客様が8社に。支店向けの相談も届いています。',sales.id)
 }else if(sales)s.miss++
 if(r.special)s.clients.push(r.special)
 s.peak=Math.max(s.peak,s.clients.length)
 const request=s.assets.length&&((sales&&s.outlook.request)||r.deal||n===3)
 if(request){
   s.requests++
   r.request=done(s,0)?'書式変更は共通設定で対応。':'来月は専用の帳票もほしいそうです。'
 }
 s.bonusWork=(r.deal?6:0)+(r.special?10:0)+(request&&!done(s,0)?6:0)
 s.issues=problems(s,n)
 for(const issue of s.issues){
   if(!r.before.some(x=>x.id===issue.id)){
    if(!s.unlocked)r.first=issue.id
    s.unlocked=true
    record('issue',signs[issue.id]+'が現れた',causes[issue.id],issue.id===1?dependencies(s).lead:1)
   }
 }
 for(const p of s.staff){
   p.months++
   if(p.job===0&&f.stop||p.job===1&&!f.gains.some(Boolean))continue
   p.work[p.job]++
   if(++p.xp>=3){
     p.level++
     p.xp=0
     p.skill=p.skill.map((v,j)=>v+(j===p.job?3:1))
     if(p.level===3){
       p.milestone=jobs[p.job]+'の中心に'
       record('mentor',p.name+'が'+p.milestone,'今度は私が新人に教える番ですね。',p.id)
     }else record('level',p.name+' Lv.'+p.level,jobs[p.job]+' ＋3',p.id,false)
   }
 }
 if(r.retired)s.staff=s.staff.filter(p=>p.id!==0)
 r.income=sumFees(s)
 r.net=r.income-r.cost
 s.cash+=r.net
 s.profits.push(r.net)
 if(n===12&&first)record('anniversary','創業一周年',first.name+'を作った日、社員はまだ'+(first.teamSize||3)+'人でした。今は'+s.clients.length+'社が使っています。',expert)
 if(!r.events.some(e=>e.kind!=='level'))record('daily',r.deal?'新しい注文書':ref&&f.gains.some(Boolean)?'設計を整理中':f.gap?'納期の相談':'オフィスの片隅で',r.request||(ref&&f.gains.some(Boolean)?ref.line:null)||(f.gap?'手が回りません。次の納期を相談します。':lead?.line||sales?.line||'今月もお疲れさまでした。'),(ref||lead||sales)?.id,false)
 s.history.unshift(r)
 s.month++
 s.outlook=market(s.month,random)
 if(s.cash<=0)s.end='lost'
 else if(n===term)s.end=s.clients.length>=7&&s.assets.length>=3&&s.profits.slice(-3).every(v=>v>0)&&s.stress<70?'won':'survived'
 return r
}
