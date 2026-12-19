import {start,advance,forecast,hire,profiles,jobs,date,term,projects,done,preview,signs,causes} from './guild.mjs'
import {draw,portrait} from './paint.js'

const $=id=>document.getElementById(id)
const dialog=document.querySelector('dialog')
const key='debt-inc-chronicle-v3'
const signed=n=>(n>0?'+':'')+n
const money=n=>'<b class="'+(n<0?'neg':'pos')+'">'+signed(n)+'万円</b>'
const line=(a,b)=>'<div class="line"><span>'+a+'</span><b>'+b+'</b></div>'
const bar=(v,max)=>'<div class="track"><i style="width:'+100*v/max+'%"></i></div>'
const button=(cmd,text,style='secondary')=>'<button class="'+style+'" data-do="'+cmd+'">'+text+'</button>'
const face=id=>'<canvas width="27" height="27" class="face" data-face="'+id+'"></canvas>'
const icons={
 office:['....kkk....','..kkwwwkk..','..kakakak..','..kwwwwwk..','..kakakak..','..kwwwwwk..','..kakakak..','..kwwwwwk..','..kwgggwk..','..kwgkgwk..','.kkkkkkkkk.'],
 coin:['...kkkkk...','..kwwgggk..','.kwgggggok.','kwgggoooggk','kwggowgggok','kwggowgggok','kwggowgggok','kggggooogok','.kggggggok.','..koooook..','...kkkkk...'],
 book:['..kkkkkkk..','.kpppppppk.','.kpwwppgpk.','.kppppggpk.','.kpppppgpk.','.kpppppppk.','.kkkkkkkkk.','.kwwwwwwwk.','.kkkkkrgkk.','......rr...'],
 tools:['..kk...kk..','.kak...kak.','.kaakkkaak.','.kaaaaaaak.','..kkaaakk..','....kak....','....kak....','....kak....','...kaak....','...kkak....','....kk.....'],
 bag:['...kkkkk...','...kggok...','....krk....','...kgggk...','..kwgggok..','.kwggwggok.','.kggwwwgok.','.kgggwggok.','.kgggggook.','..koooook..','...kkkkk...'],
 chart:['.......kkkk','........kak','.......kaak','......kakak','..kk.kak..k','.kaakak....','kak.kk.....','kk.........','...........','kkkkkkkkkkk']
}
function icon(name){
 const palette={k:'#281b36',w:'#fff9ce',p:'#ae73fc',g:'#ffcb42',o:'#da751d',a:'#57e9c4',r:'#ff5f59'}
 let svg='<svg class="icon" viewBox="0 0 11 11" shape-rendering="crispEdges" aria-hidden="true">'
 icons[name].forEach((row,y)=>[...row].forEach((p,x)=>{
  if(palette[p])svg+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+palette[p]+'"/>'
 }))
 return svg+'</svg>'
}
$('crest').innerHTML=icon('office')
function faces(){
 document.querySelectorAll('[data-face]').forEach(el=>portrait(el,Number(el.dataset.face)))
}
let s=start(),animation=null,failed=false,first=true
try{const stored=localStorage.getItem(key);if(stored){s=JSON.parse(stored);first=false}}catch{failed=true}
function save(){
 try{localStorage.setItem(key,JSON.stringify(s))}catch{failed=true}
}
function show(title,body,close='配置に戻る'){
 $('sheet').innerHTML='<h2>'+title+'</h2>'+body+(close?button('close',close,'primary'):'')
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 faces()
}
const slogan='かつて、それは会社の誇りだった。'
const short=id=>profiles[id][0].split(' ')[0]
function intro(){
 show('技術的負債討伐株式会社','<p class="motto">'+slogan+'</p><div class="profile">'+s.staff.map(p=>face(p.id)).join('')+'</div><p>田中「月末の請求書、まとめて一度に出せたら、店長さんが早く帰れると思うんです」</p><p>社員3人で作る請求ソフト「ひとふで」。仕事をタップして、最初の2年間を経営しよう。</p>','創業する　▶')
}
function hint(f){
 if(s.end)return '会社の沿革から、歩んだ道を振り返れます。'
 if(f.stop)return '今月の開発は緊急対応で停止。改善と営業は続けられます。'
 if(s.month===9&&done(s,0)&&s.clients.length>=5)return f.sales.length?'全店導入の提案が可能です。来月の導入作業は＋10。':'共通化が生きるチャンス！ 営業を置くと全国展開を提案できます。'
 if(s.month===22&&done(s,2)&&done(s,4)&&s.assets.length>=4)return f.dev.length?'請求部品を再利用して銀行向けの試作を出せます。':'開発を置くと一括請求から姉妹製品を作れます。'
 if(f.loss)return s.clients[0].name+'が解約予定。開発担当を増やせますか？'
 if(f.gap)return '開発が'+f.gap+'不足。新機能より既存のお客様を優先します。'
 if(!s.assets.length)return 'お客様への対応が終わると、残った開発力で新機能を作ります。'
 if(s.month===9)return '全国導入の審査には導入5社と帳票の共通化が必要です。'
 if(s.month===22&&!f.dev.length)return '共同開発の試作には開発担当が必要です。'
 if(f.team.length&&!f.gains.some(Boolean))return '今できる改善はありません。担当を見直そう。'
 if(s.issues.length&&!f.team.length)return signs[s.issues[0].id]+'が居座っています。改善で設計を見直せます。'
 if(!s.unlocked&&f.net>=30)return '採用で仲間を増やすチャンス。給与も確認しよう。'
 return f.team.length?'改善の進み具合は「ひとふで」をタップ。':'機能の充実と品質の向上が商談の追い風になります。'
}
function render(){
 const f=forecast(s)
 document.querySelector('time').textContent=date(Math.min(term,s.month))
 $('stats').innerHTML=button('ledger','<span>資金</span>'+icon('coin')+'<b>'+s.cash+'万円</b>','')+
 button('ledger','<span>収支予想</span>'+money(f.net),'')+
 button('ledger','<span>顧客数</span>'+icon('book')+s.clients.length+' 社','')
 $('product').innerHTML=icon('chart')+'<div>'+line('ひとふで　'+s.assets.length+'機能',f.feature?'次は '+f.feature[0]:'全機能を公開')+(f.feature?bar(Math.min(f.feature[2],s.progress+f.newWork),f.feature[2]):'')+'</div><em>製品 ›</em>'
 const next=f.gains.findIndex((gain,i)=>gain&&s.improvements[i]+gain>=projects[i][1])
 const news=f.stop?'緊急対応で通常開発が停止':next>=0?projects[next][0]+'が完了予定':f.ships?f.feature[0]+'を公開予定':s.bonusWork?'新しい要望が届きました':f.effort?'保守の手間が増えています':'今月の開発計画'
 $('outlook').innerHTML=line(news,'開発 '+f.care+' / '+f.need)+'<button data-do="plan">'+preview(s)+'　›</button>'
 $('tip').textContent=hint(f)
 $('roster').innerHTML=s.staff.map(p=>'<div class="row">'+
 button('person'+p.id,face(p.id)+'<div>'+p.name+'<small>Lv.'+p.level+' ›</small></div>','identity')+
 jobs.map((name,j)=>j===1&&!s.unlocked?'':'<button class="role j'+j+'" aria-label="'+p.name+' '+name+'" data-do="job'+p.id+j+'" aria-pressed="'+(p.job===j)+'">'+icon(['book','tools','bag'][j])+'<span>'+(j===1?'改善':name)+' '+p.skill[j]+'</span></button>').join('')+'</div>').join('')
 $('roster').classList.toggle('early',!s.unlocked)
 faces()
 $('predict').innerHTML=button('risk','<small>顧客の不満</small><b class="'+(f.risk?'neg':'pos')+'">'+f.risk+'%</b>','')+
 button('product','<small>'+(s.unlocked?'リファクタリング':'新機能')+'</small>'+(s.unlocked?f.team.length+'人':f.ships?'公開予定':'開発中'),'')+
 button('sales','<small>成約率</small><b class="pos">'+f.chance+'%</b>','')
 $('go').textContent=s.end?'結末を振り返る':s.pending?'月報を見る':'今月を進める　▶'
 $('hire').disabled=!!s.end
}
function plan(){
 show('これからの予定',[
 [9,'全国チェーンの審査','一括請求・導入5社・帳票の共通化・当月の営業担当'],
 [14,'基盤サポート終了','旧基盤からの切り替え。1年9月から着手可能'],
 [19,'田中 誠の退職','田中の担当機能があれば設計ノートとペア作業'],
 [22,'共同開発の提案会','4機能以上・請求処理の分離・自動テスト・当月の開発担当']
 ].filter(([month])=>month>=s.month).map(([month,name,req])=>'<div class="entry">'+date(month)+'　'+name+'<small>'+req+'</small></div>').join('')+
 '<p>審査や節目に備えるには、前月までに準備を。仕事の配置は当月に決められます。</p>'+objectives())
}
function objectives(){
 return '<div class="entry">2年12月の目標<small>顧客7社以上・公開3機能以上・不満70%未満・最後の3か月がすべて黒字。資金が尽きると倒産します。</small></div>'
}
function product(){
 const f=forecast(s)
 show('請求ソフト「ひとふで」',s.assets.map(a=>line(a.name,date(a.month)+'　'+short(a.owner))).join('')+
 (f.feature?'<div class="entry">'+line(f.feature[0],s.progress+' ＋ '+f.newWork+' / '+f.feature[2])+bar(Math.min(s.progress+f.newWork,f.feature[2]),f.feature[2])+'</div>':'')+
 s.issues.map(i=>'<p class="neg">'+signs[i.id]+'<small>'+causes[i.id]+'</small></p>').join('')+
 (s.unlocked?'<h3>改善 ／ リファクタリング</h3><p>改善担当は着手可能な項目を並行して進めます。得意な社員は進みが速くなります。</p>'+projects.map(([title,limit,ids,why],i)=>'<div class="entry">'+line(title,done(s,i)?'✓ 完了':f.gates[i]||s.improvements[i]+' ＋ '+f.gains[i]+' / '+limit)+bar(s.improvements[i]+f.gains[i],limit)+'<small>'+why+'　得意 '+ids.map(short).join('・')+'</small></div>').join(''):'<p>新機能を公開すると、営業の提案に使えるようになります。公開した機能には毎月の保守も必要です。</p>'))
}
function ledger(){
 const f=forecast(s)
 show('会社の帳簿',line('継続売上',f.income+'万円')+line('固定費・運用費','−'+(25+f.hosting)+'万円')+line('給与','−'+f.wage+'万円')+
 line('緊急対応費','−'+f.emergency+'万円')+line('解約予定','−'+f.loss+'万円')+line('成約・突発費用を除く予想',money(f.net))+objectives()+
 s.clients.map(d=>line(d.name,d.fee+'万円/月')).join(''))
}
function hiring(){
 show('社員を採用','<p>採用費52万円、初任給30万円。定員7人。</p>'+line('採用後の月収支目安',money(forecast(s).net-30))+
 (s.staff.length>=7?'満員です。':s.cash<=52?'採用後の資金が足りません。':profiles.map(([name,title,a,b,c],i)=>s.staff.some(p=>p.id===i)||i<2?'':button('hire'+i,face(i)+'<div>'+name+'・'+title+'<small>開発 '+a+(s.unlocked?'　改善 '+b:'')+'　営業 '+c+'</small></div><b>採用</b>','candidate')).join('')))
}
function person(id,title){
 const p=s.staff.find(p=>p.id===id)
 show(title||p.title,'<div class="profile">'+face(id)+'<div>'+p.name+'　Lv.'+p.level+'<small>勤続 '+p.months+'か月　経験 '+p.xp+'/3</small>'+bar(p.xp,3)+'</div></div>'+
 '<div class="entry">「'+p.line+'」</div>'+line('担当',jobs[p.job])+line('給与',30+2*(p.level-1)+'万円/月')+
 (p.milestone?'<p>'+p.milestone+'</p>':'')+s.assets.filter(a=>a.owner===id).map(a=>line(date(a.month),a.name+'を公開')).join('')+
 '<p>3か月働くと昇級。担当能力＋3、他＋1、給与＋2万円。</p>'+(id===0?'<p>2年7月に定年予定</p>':''))
}
function story(e){
 return '<div class="profile voice pop">'+face(e.id)+'<span>'+e.title+'<small>'+e.text+'</small></span></div>'
}
function timeline(){
 show('会社の沿革',s.timeline.map(e=>'<article>'+date(e.month)+story(e)+'</article>').join(''))
}
function report(r,history=false){
 let text=r.events.filter(e=>e.kind!=='level').map(story).join('')
 const levels=r.events.filter(e=>e.kind==='level')
 if(levels.length)text+='<small>'+levels.map(e=>e.title).join('　')+'</small>'
 if(r.first!=null)text+='<div class="entry">新しい仕事「改善」を解放<small>リファクタリングで、機能を残したまま中身を整理できます。「ひとふで」で次にできることを確認しよう。</small></div>'
 text+='<div class="entry">'+(r.deal?line(r.deal.name+'と成約',money(r.deal.fee)+'/月'):'')+(r.special?line(r.special.name+'と契約',money(r.special.fee)+'/月'):'')+(r.request?'<small>'+r.request+'</small>':'')+line('売上 ／ 支出',r.income+' ／ '+r.cost+'万円')+line('月間収支',money(r.net))+'</div>'
 show(date(r.month)+' の月報',text,history?'閉じる':s.end?'この会社の物語へ':date(s.month)+' へ　▶')
}
function ending(){
 const won=s.end==='won',lost=s.end==='lost'
 const found=k=>s.timeline.find(e=>e.kind===k)
 const signature=s.spinoff?'二つ目の製品を生んだ会社':found('enterprise')?'街の店から全国へ':s.assets.length>=5?'機能を作り続けた会社':s.peak>=9?'新しい顧客を追いかけた会社':'小さなチームの旅路'
 const legacy=s.assets[0]
 const quote=legacy?date(legacy.month)+'、'+short(legacy.owner)+'が作った一括請求。'+(s.spinoff?'今は銀行向けの新製品の中でも動いている。':found('enterprise')?'今では北斗ストアの全店で使われている。':found('miss')?'街のお店を喜ばせた仕組みは、新しい市場に届かなかった。':'最初の一枚を印刷した日を、みんな覚えている。'):'試作品を世に出す前に、時間が過ぎた。'
 const moments=s.timeline.filter(e=>['enterprise','miss','halt','farewell','spinoff'].includes(e.kind)||e===found('hire')||e===found('mentor')||e.kind==='avert'&&e.month===14)
 const last=s.profits.slice(-3).map(p=>signed(p)).join(' → ')
 const outcome=line('公開機能 ／ 顧客の不満',s.assets.length+'件 ／ '+s.stress+'%')+line('直近の収支（万円）',last)
 show(lost?'会社を閉じた日':signature,'<p class="motto">'+slogan+'</p><p>'+quote+'</p>'+line(s.month-1+'か月 ／ '+s.clients.length+'社',won?'安定経営を達成':lost?'倒産':'事業継続・課題あり')+outcome+moments.map(e=>'<article>'+date(e.month)+story(e)+'</article>').join('')+objectives()+button('timeline','沿革をすべて読む')+button('reset','新しい会社を始める'),'オフィスに戻る')
}
function menu(){
 show('技術的負債討伐株式会社',objectives()+button('plan','今後の予定')+button('ledger','帳簿を見る')+button('timeline','会社の沿革')+(s.history.length?button('history','月報の記録'):'')+button('reset','最初から')+'<small>'+(failed?'保存できません。ブラウザの設定をご確認ください。':'このブラウザに自動保存中')+'</small>')
}
function finish(){
 animation=null
 document.body.classList.remove('busy')
 render()
 report(s.history[0])
}
function close(){
 dialog.close()
 if(s.pending){
   s.pending=false
   save()
   render()
   if(s.end)ending()
 }
}
dialog.oncancel=e=>{e.preventDefault();close()}
function begin(){
 if(s.end)return ending()
 if(s.pending)return report(s.history[0])
 const staff=s.staff.slice()
 const result=advance(s)
 s.pending=true
 save()
 animation={staff,result,time:performance.now()/1000}
 document.body.classList.add('busy')
 $('go').textContent='月報へスキップ　▶▶'
 window.scrollTo(0,0)
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button')
 if(!el)return
 const cmd=el.dataset.do||el.id
 if(animation){
  if(cmd==='go')finish()
  return
 }
 const f=forecast(s)
 if(cmd==='go')return begin()
 if(cmd==='menu')return menu()
 if(cmd==='close')return close()
 if(cmd==='ledger')return ledger()
 if(cmd==='timeline')return timeline()
 if(cmd==='plan')return plan()
 if(cmd==='product')return product()
 if(cmd==='history')return show('月報の記録',s.history.map((r,i)=>button('log'+i,line(date(r.month),money(r.net)),'entry')).join(''))
 if(cmd.startsWith('log'))return report(s.history[+cmd.slice(3)],true)
 if(cmd==='reset')return show('最初から始めますか？','<p>今の会社の記録は消えます。</p>'+button('new','記録を消して開始'),'キャンセル')
 if(cmd==='new'){s=start();dialog.close();save();render();intro();return}
 if(cmd==='risk')return show('今月の開発',line('開発力 ／ 必要量',f.care+' / '+f.need)+line('問題への対応分',f.effort)+line('顧客の不満',s.stress+' → '+f.risk+'%')+'<p>顧客1社で5、公開機能1件で2。導入作業や個別の要望、繁忙期も必要量に加算されます。達成すると不満−28、100%で1社解約。</p>')
 if(cmd==='sales')return show('今月の商談',line('成約率',f.chance+'%')+'<p>機能が多く品質が高いほど提案が通りやすくなります。商談で新しい要望を持ち帰ることもあります。</p>')
 if(cmd.startsWith('person'))return person(+cmd.slice(6))
 if(s.end)return ending()
 if(cmd==='hire')return hiring()
 if(cmd.startsWith('hire')){
  const id=+cmd.slice(4)
  if(hire(s,id))person(id,'新しい仲間が加わった！')
 }
 if(cmd.startsWith('job'))s.staff.find(p=>p.id===+cmd[3]).job=+cmd[4]
 save()
 render()
})
let last=0
function frame(ms){
 if(ms-last>32){
  last=ms
  if(draw($('world'),s,ms/1000,animation))finish()
 }
 requestAnimationFrame(frame)
}
render()
if(s.pending)report(s.history[0])
else if(s.end)ending()
else if(first)intro()
requestAnimationFrame(frame)
