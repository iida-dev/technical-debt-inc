import {start,advance,forecast,hire,profiles,stage,forms,trait,jobs,date,goal,threshold,efficiency} from './guild.mjs'
import {draw,portrait,welcome} from './paint.js'

const $=id=>document.getElementById(id)
const dialog=document.querySelector('dialog')
const key='debt-inc-growth-v2'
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
 sword:['........kkk','.......kwak','......kwak.','.....kwak..','....kwak...','.g.kwak....','.ggwak.....','..ggk......','.kokgg.....','kgk..g.....','kk.........'],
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
let s=start(),battle=null,failed=false,first=true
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
const revealed=()=>!!(s.kills||s.monster)
function monster(m,hp,caption){
 const body=m?line(caption||m.name+' <em>'+forms[stage(m,hp)]+'</em>','HP '+hp+' / '+m.max)+bar(hp,m.max):
 revealed()?line(caption||'製品の技術的負債',s.debt+' / '+threshold)+bar(s.debt,threshold):
 line(caption||'継続売上　月'+forecast(s).income+'万円','顧客 '+s.clients.length+' / '+goal+'社')+bar(Math.min(goal,s.clients.length),goal)
 $('monster').innerHTML=icon(m?'sword':'chart')+'<div>'+body+'</div><em>'+(battle?'進行中':'詳細 ›')+'</em>'
}
function intro(){
 show('社員3人の小さな会社から','<div class="profile">'+s.staff.map(p=>face(p.id)).join('')+'</div><p>山本「社長！ 最初の商談、任せてください！」</p><p>営業で契約を増やし、開発でお客様の要望に応えましょう。まずは顧客10社と安定した黒字を目指します。</p><p>社員の仕事をタップして、1か月ずつ進めます。</p>','経営を始める　▶')
}
function discovery(r){
 show('「社長！ サーバーから<br>何か出てきました！」',
 '<canvas id="arrival" width="192" height="100" aria-label="サーバーから小さなバグスライムが飛び出した"></canvas>'+
 '<div class="profile voice">'+face(1)+'<span>高橋 凛「かわいい……でもこれ、私たちが開発で積み上げた技術的負債です！」</span></div>'+
 '<p>継ぎ足したコードが増えると、同じ人数でも開発が遅くなります。</p><div class="entry">'+icon('sword')+' 技術的負債討伐を解放！<small>次の月から「討伐」でコードを整理し、開発効率を取り戻せます。</small></div>',
 '今月の結果を見る　▶')
 welcome($('arrival'),r.monster)
}
function advice(f){
 if(s.end)return s.end==='won'?'成長と品質の両立、達成！':'資金が尽きました。'
 if(f.loss)return s.clients[0].name+'が解約予定！ 開発を増やして不満を100%未満に。'
 if(f.gap)return '開発が'+f.gap+'不足。納期に追われるほど'+(revealed()?'負債も増えます。':'お客様の不満が高まります。')
 if(!revealed()){
   if(s.month===1)return '山本が初契約のチャンス！ 開発と営業を配置して月を進めよう。'
   if(s.clients.length>=5&&f.net>=30)return '給与をまかなえるようになりました。採用で開発チームを強化しよう。'
   return '新しい契約は毎月の開発＋6。導入作業で翌月だけさらに＋10。'
 }
 if(s.month>=28&&s.month<=30)return '田中は3年6月末で定年。開発の引き継ぎを！'
 if(s.monster&&!f.party.length)return '★は相性抜群！ 討伐で開発効率を回復。今は成長を優先してもOK。'
 if(s.monster)return trait(s.monster,f.hp)+'　★の社員は攻撃力1.4倍'
 if(f.party.length===0&&s.staff.some(p=>p.job===1))return '怪物がいない間、討伐は待機中。開発か営業に回せます。'
 return '討伐2回・顧客10社の後、効率80%以上で要求を満たし3か月黒字へ！'
}
function render(){
 const f=forecast(s),m=s.monster,o=s.outlook
 document.querySelector('time').textContent=date(s.end?s.month-1:s.month)
 $('stats').innerHTML=button('ledger','<span>資金</span>'+icon('coin')+'<b>'+s.cash+'万円</b>','')+
 button('ledger','<span>成約前の収支</span>'+icon('chart')+money(f.net),'')+
 button('ledger','<span>顧客数</span>'+icon('book')+s.clients.length+' 社','')
 monster(m,m?.hp)
 const event=o.large?'大口商談 34〜44万円':o.sprint&&m?'改善日 攻撃＋25%':o.extra?'繁忙月 要求＋'+o.extra:'通常商談 20〜30万円'
 const additions=(f.onboarding?'導入＋10　':'')+(o.extra?'繁忙＋'+o.extra:'')
 $('outlook').innerHTML=line(event,'開発 '+f.care+' / '+f.need)+
 line(additions||'必要量 '+s.clients.length+'社 × 6',revealed()?'効率 '+f.eff+'% → '+f.nextEff+'%':'継続売上 '+f.income+'万円')+
 (revealed()?line((f.evolves?'⚠ 進化 ':'')+'負債＋'+f.growth+(f.regen?' 再生＋'+f.regen:''),m?'攻撃後 HP '+f.after:'出現まで '+Math.max(0,threshold-s.debt)):'')
 $('tip').innerHTML='<span>'+advice(f)+'</span>'
 $('roster').innerHTML=s.staff.map(p=>'<div class="row">'+
 button('person'+p.id,face(p.id)+'<div>'+p.name+'<small>Lv.'+p.level+' ›</small></div>','identity')+
 jobs.map((name,j)=>j===1&&!revealed()?'':'<button class="role j'+j+'" aria-label="'+p.name+' '+name+'" data-do="job'+p.id+j+'" aria-pressed="'+(p.job===j)+'">'+(j===1&&m?.experts.includes(p.id)?'<i>★</i>':'')+icon(['book','sword','bag'][j])+'<span>'+name+' '+p.skill[j]+'</span></button>').join('')+'</div>').join('')
 $('roster').classList.toggle('early',!revealed())
 faces()
 $('predict').innerHTML=button('risk','<small>顧客の不満</small><b class="'+(f.risk?'neg':'pos')+'">'+f.risk+'%</b>','')+
 (m?button('details','<small>討伐ダメージ</small>'+f.damage,''):button('ledger','<small>顧客目標</small>'+s.clients.length+' / '+goal+' 社',''))+
 button('sales','<small>成約率</small><b class="pos">'+f.chance+'%</b>','')
 $('go').textContent=s.end?'結末を見る':s.pending?'月報を見る':'今月を進める　▶'
 $('hire').disabled=!!s.end
}
function goals(){
 return '<div class="entry">'+line('顧客数',s.clients.length+' / '+goal+'社')+
 (revealed()?line('累計討伐',s.kills+'体（目標2体）')+line('安定経営',s.streak+' / 3か月')+
 '<small>2体以上討伐・顧客10社以上・要求達成・月末効率80%以上・黒字を同時に3か月維持。</small>':'<small>顧客を増やし、継続的な黒字を目指そう。</small>')+'</div>'
}
function details(){
 if(!revealed())return ledger()
 const m=s.monster,f=forecast(s)
 show('自社製品の技術的負債',goals()+line('開発効率',f.eff+'% → '+f.nextEff+'%')+
 line('負債残高',s.debt+' → '+f.after)+'<p>開発した量に応じて負債がたまり、納期に追われるとさらに＋5。残高48で怪物が出現し、76・119・175で進化します。</p>'+
 (m?'<div class="entry">'+line(m.name,forms[stage(m,f.hp)])+line('攻撃前HP',f.hp)+line('攻撃後HP',f.after)+'<p>'+trait(m,f.hp)+'</p><small>★ '+m.experts.map(i=>profiles[i][0]).join('・')+'</small></div>':'')+
 '<p>討伐は設計改善やリファクタリングです。売上は生みませんが、負債を削ると翌月の開発が楽になります。</p>')
}
function ledger(){
 const f=forecast(s)
 show('月次の収支',line('継続売上',f.income+'万円')+line('固定費','−25万円')+line('給与','−'+(f.cost-f.ward-25)+'万円')+line('障害対応費','−'+f.ward+'万円')+
 '<hr>'+line('解約予定','−'+f.loss+'万円')+line('成約前の収支',money(f.net))+goals()+
 s.clients.map(d=>line(d.name,d.fee+'万円/月')).join(''))
}
function hiring(){
 show('社員を採用','<p>採用費 52万円 ／ 給与 月30万円から。定員7人。</p>'+line('採用後の月収支予想',money(forecast(s).net-30))+
 (s.staff.length>=7?'満員です。':s.cash<=52?'採用後の資金が足りません。':profiles.map(([name,title,a,b,c],i)=>s.staff.some(p=>p.id===i)||i===0?'':
 button('hire'+i,face(i)+'<div>'+name+'・'+title+'<small>開発 '+a+(revealed()?'　討伐 '+b:'')+'　営業 '+c+'</small></div><b>採用</b>','candidate')).join('')))
}
function person(id,title){
 const p=s.staff.find(p=>p.id===id)
 show(title||p.title,'<div class="profile">'+face(id)+'<div>'+p.name+'　Lv.'+p.level+'<small>勤続 '+p.months+'か月　経験 '+p.xp+'/3</small>'+bar(p.xp,3)+'</div></div>'+
 '<div class="entry">「'+p.line+'」</div>'+line('担当',jobs[p.job])+line('給与',30+2*(p.level-1)+'万円/月')+
 '<p>3か月働くと昇級。担当能力＋3、他＋1、給与＋2万円。</p>'+(id===0?'<p>3年6月末に定年予定</p>':''))
}
function report(r,history=false){
 const m=r.monster
 let text='<div class="entry">'+line('開発力 ／ 必要量',r.work+' / '+r.need)+
 (m?line(m.name,'HP '+r.before+' → '+r.after)+'<small>'+r.hits.map(h=>profiles[h.id][0]+' −'+h.hit).join('　')+'</small>':'')+
 (revealed()?line('開発効率',r.eff+'% → '+efficiency(r.after)+'%'):'')+'</div>'
 text+='<div class="entry pop">'+(r.deal?line(icon('coin')+' '+r.deal.name+'と成約',money(r.deal.fee)+'/月'):'営業　新規契約なし')+'</div>'
 text+=line('継続売上 ／ 支出',r.income+' ／ '+r.cost+'万円')+line('月間収支',money(r.net))
 text+=r.events.map(e=>'<p>◆ '+e+'</p>').join('')
 if(r.voice)text+='<div class="profile voice">'+face(r.voice.id)+'<span>'+r.voice.text+'</span></div>'
 if(!history)text+='<hr>'+line('資金',s.cash+'万円')+line('顧客 '+s.clients.length+'社','来月の開発 '+forecast(s).need+(r.deal?'（導入＋10）':''))+(revealed()?goals():'')
 show(date(r.month)+' の月報',text,history?'戻る':s.end?'結末へ':date(s.month)+' へ　▶')
}
function ending(){
 const won=s.end==='won'
 show(won?'✦ 成長と品質の両立を達成！':'会社は倒産しました',
 '<p>'+(won?'開発の手を止めずに製品を改善し、3か月連続で要求達成と黒字を両立しました。':'資金が尽きました。採用後の給与と、開発に必要な人数を見直してみよう。')+'</p>'+
 line('経営期間',s.month-1+'か月')+line('残金',s.cash+'万円')+goals()+
 '<div class="profile">'+s.staff.map(p=>face(p.id)).join('')+'</div>'+button('reset','新しい会社を始める'),'会社を眺める')
}
function menu(){
 show('技術的負債討伐株式会社',goals()+'<p>社員ごとに仕事を1つ選び、月を進めよう。資金が0以下になると倒産です。</p><div class="entry"><p>開発　要求を満たして解約を防ぐ</p>'+
 (revealed()?'<p>技術的負債討伐　コードを改善し開発効率を回復</p>':'')+'<p>営業　契約を取って毎月の売上を増やす</p></div>'+
 button('ledger','帳簿を見る')+(s.history.length?button('history','月報の記録'):'')+button('reset','最初から')+'<small>'+(failed?'保存できません。ブラウザの設定をご確認ください。':'このブラウザに自動保存中')+'</small>')
}
function finish(){
 battle=null
 document.body.classList.remove('busy')
 render()
 pendingReport()
}
function pendingReport(){
 const r=s.history[0]
 if(s.pending==='discovery')discovery(r)
 else report(r)
}
function close(){
 dialog.close()
 if(s.pending==='discovery'){
   s.pending='report'
   save()
   pendingReport()
 }else if(s.pending){
   s.pending=null
   save()
   render()
   if(s.end)ending()
 }
}
dialog.oncancel=e=>{e.preventDefault();close()}
function begin(){
 if(s.end)return ending()
 if(s.pending)return pendingReport()
 const staff=s.staff.slice()
 const party=forecast(s).party.map(p=>p.id)
 const result=advance(s)
 s.pending=result.first?'discovery':'report'
 save()
 battle={staff,party,result,time:performance.now()/1000}
 document.body.classList.add('busy')
 $('go').textContent='月報へスキップ　▶▶'
 window.scrollTo(0,0)
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button')
 if(!el)return
 const cmd=el.dataset.do||el.id
 if(battle){
  if(cmd==='go')finish()
  return
 }
 const f=forecast(s)
 if(cmd==='go')return begin()
 if(cmd==='menu')return menu()
 if(cmd==='close')return close()
 if(cmd==='ledger')return ledger()
 if(cmd==='history')return show('直近の月報',s.history.map((r,i)=>button('log'+i,line(date(r.month),money(r.net)),'entry')).join(''))
 if(cmd.startsWith('log'))return report(s.history[+cmd.slice(3)],true)
 if(cmd==='reset')return show('最初から始めますか？','<p>今の会社の記録は消えます。</p>'+button('new','記録を消して開始'),'キャンセル')
 if(cmd==='new'){s=start();dialog.close();save();render();intro();return}
 if(cmd==='monster'||cmd==='details')return details()
 if(cmd==='risk')return show('開発と顧客の不満',line('開発力 ／ 必要量',f.care+' / '+f.need)+line('不満',s.stress+' → '+f.risk+'%')+'<p>顧客1社あたり必要量6。成約の翌月は導入作業＋10。繁忙月は追加要求があります。達成すると不満−32、不足すると上昇し、100%で最も古い契約を1件失います。</p>')
 if(cmd==='sales')return show('今月の商談',line('成約率',f.chance+'%')+line('月額',s.outlook.large?'34〜44万円':'20〜30万円')+'<p>全契約が毎月の売上に加わり、翌月から開発＋6、初回の導入作業＋10。大口は営業2人以上で有利。失注で次の商談に＋14ポイント。</p>')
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
let last=0,lastCaption=''
function frame(ms){
 if(ms-last>32){
  last=ms
  const state=draw($('world'),s,ms/1000,battle)
  if(state){
    if(lastCaption!==state.caption+state.hp){
      monster(battle.result.birth&&state.hp===0?null:battle.result.monster,state.hp,state.caption)
      lastCaption=state.caption+state.hp
    }
    if(state.finished){lastCaption='';finish()}
  }
 }
 requestAnimationFrame(frame)
}
render()
if(s.pending)pendingReport()
else if(s.end)ending()
else if(first)intro()
requestAnimationFrame(frame)
