import {start,advance,forecast,old,living,date,hire,profiles,stage,forms,trait,jobs} from './guild.mjs'
import {draw,portrait,welcome} from './paint.js'

const $=id=>document.getElementById(id)
const dialog=document.querySelector('dialog')
const key='debt-inc-v1'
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
let s={...start(),tutorial:0},battle=null,failed=false,first=true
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
function monster(id,hp,caption){
 const m=s.beasts[id]
 $('monster').innerHTML=m?icon('sword')+'<div>'+line(caption||m.name+' <em>'+forms[stage(m)]+'</em>','<strong>HP '+hp+' / '+m.max+'</strong>')+bar(hp,m.max)+'</div><em>'+(battle?'進行中':'標的変更 ›')+'</em>':
 '<div>'+line(caption||'✦ 全負債を解消！','黒字 '+Math.min(3,s.streak)+' / 3か月')+'</div>'
}
const lessons=[
 ['job00','田中の「レガシー」をタップ。顧客を守る代わりに負債が育ちます。','保守の準備完了！ 月を進めて負債の吸収を見よう。'],
 ['job21','青木を「モダン化」に。リナと2人で攻撃しよう。','攻撃の売上は0円。倒せば保守不要で契約は続きます。'],
 ['job22','大口案件！ 青木を「営業」にしてミアを援護。','新規契約は毎月の売上に。成約率の変化を確認しよう。'],
 ['job21','青木を「モダン化」に戻そう。属人化にはペアで対抗！','顧客の不満が100%で解約。3業務の配分を毎月見直そう。']
]
function intro(){
 show('新社長、就任おめでとう！','<canvas id="arrival" width="192" height="100" aria-label="オフィスのサーバーからバグスライムが飛び出した"></canvas><p class="voice">田中「社長、サーバーから何か出てきました！」</p><p>あなたは老舗ソフトウェア会社の新社長です。長年使い続けてきたシステムには、技術的負債という怪物が住み着いています。</p><p>既存顧客を守りながら怪物を討伐し、会社を次の時代へ導いてください。</p>'+button('pass','チュートリアルをスキップ')+button('teach','4か月の実践研修へ　▶','primary'),'')
 welcome($('arrival'),s.beasts[0])
 dialog.querySelector('.primary').focus({preventScroll:true})
}
function advice(f){
 const m=s.beasts[s.target]
 if(s.end)return s.end==='won'?'全システムのモダン化完了！':'資金が尽きました。'
 if(!m)return '移行完了！ 営業で黒字を3か月続けよう。'
 const plan=f.plans[m.id]
 if(f.risk===100)return '解約予告！ '+s.beasts.filter(m=>f.plans[m.id].stress===100).map(m=>m.client).join('・')+'の移行か保守を！'
 if(!plan.damage&&f.party.length)return '単独攻撃は無効！ モダン化にもう1人必要です。'
 if(f.risk>=60)return '不満が上昇中。100%で解約！ 保守を増やそう。'
 if(f.care>f.need+8)return '過剰な保守で負債が急成長！ 他の仕事に回そう。'
 if(s.month>=16&&s.month<=18)return '田中は2年6月末に定年退職。引き継ぎの準備を！'
 if(stage(m)===3&&plan.regen>=22)return '最終形態！ ★社員か3人編成で追加再生＋22を阻止。'
 if(s.outlook.large&&f.sellers.length<2)return '営業2人以上で大口契約の成約率アップ！'
 return trait(m,plan.hp)+'　★ 得意な社員は攻撃力1.5倍'
}
function render(){
 const f=forecast(s)
 document.querySelector('time').textContent=date(s.end?s.month-1:s.month)
 $('stats').innerHTML=button('ledger','<span>資金</span>'+icon('coin')+'<b>'+s.cash+'万円</b>','')+
 button('ledger','<span>成約前の収支</span>'+icon('chart')+money(f.net-f.loss),'')+
 button('targets','<span>レガシー依存</span>'+icon('book')+old(s).length+' 社','')
 monster(s.target,s.beasts[s.target]?.hp)
 const m=s.beasts[s.target],plan=f.plans[s.target],o=s.outlook
 const lesson=lessons[s.tutorial]
 const event=o.large?'大口商談 24〜34万円':o.sprint?'集中開発 攻撃＋25%':f.focus?f.focus.client+' 要求＋'+o.extra:'通常商談'
 $('outlook').innerHTML=line(event,'保守 '+f.care+' / '+f.need)+
 (m?line((plan.evolves?'⚠ 進化予告　':'')+m.client+'　負債＋'+plan.gain+(plan.regen?' 再生＋'+plan.regen:''),'攻撃後 HP '+Math.max(0,plan.hp-plan.damage)):'')
 $('tip').innerHTML=lesson?'<span>研修 '+(s.tutorial+1)+'/4　'+lesson[s.tried?2:1]+'</span>'+button('skip','スキップ','skip'):'<span>'+advice(f)+'</span>'
 $('roster').innerHTML=s.staff.map(p=>'<div class="row">'+
 button('person'+p.id,face(p.id)+'<div>'+p.name+'<small>Lv.'+p.level+' ›</small></div>','identity')+
 jobs.map((name,j)=>'<button class="role j'+j+'" aria-label="'+p.name+' '+name+'" data-do="job'+p.id+j+'" aria-pressed="'+(p.job===j)+'">'+(j===1&&m?.experts.includes(p.id)?'<i>★</i>':'')+icon(['book','sword','bag'][j])+'<span>'+name+' '+p.skill[j]+'</span></button>').join('')+'</div>').join('')
 faces()
 if(lesson&&!s.tried)document.querySelector('[data-do="'+lesson[0]+'"]').classList.add('guide')
 $('predict').innerHTML=button('risk','<small>最大不満</small><b class="'+(f.risk?'neg':'pos')+'">'+f.risk+'%</b>','')+
 button('targets','<small>攻撃ダメージ</small>'+(plan?.damage||0),'')+
 button('sales','<small>成約率</small><b class="pos">'+f.chance+'%</b>','')
 $('go').textContent=s.end?'結末を見る':s.pending?'月報を見る':'今月を進める　▶'
 $('hire').disabled=!!s.end
 $('go').disabled=!!lesson&&!s.tried&&!s.pending&&!s.end
}
function targets(){
 const f=forecast(s)
 show('討伐する怪物を選択','<p>怪物を倒せば、その顧客は同じ料金で新システムへ移行。解約後も怪物は残ります。</p>'+
 s.beasts.map(m=>{
  const plan=f.plans[m.id]
  const status=m.live?(m.hp?'レガシー':'移行済'):'解約済'
  const body=line(m.name,m.hp?'HP '+m.hp:'討伐済')+'<small>'+m.client+'・'+status+' '+(m.live?m.fee+'万円/月':'')+'</small>'+
 (m.hp?bar(m.hp,m.max)+'<small>'+forms[stage(m,plan.hp)]+'・'+trait(m,plan.hp)+'　不満 '+plan.stress+'%<br>HP '+m.hp+' → '+plan.hp+'　攻撃 −'+plan.damage+'　得意 '+m.experts.map(id=>profiles[id][0]).join('・')+'</small>':'')
  return m.hp?button('target'+m.id,body,'entry'+(s.target===m.id?' selected':'')):'<div class="entry">'+body+'</div>'
 }).join(''))
}
function ledger(){
 const f=forecast(s)
 show('月次の収支',line('レガシーの顧客',old(s).length+' 社')+line('新システムの顧客',s.beasts.filter(b=>b.live&&!b.hp).length+s.sales.length+' 社')+
 line('継続収入',f.income+'万円')+line('会社の維持費','−41万円')+line('給与','−'+(f.cost-f.ward-41)+'万円')+line('障害対応費','−'+f.ward+'万円')+
 '<hr>'+line('解約予定','−'+f.loss+'万円')+line('成約前の収支',money(f.net-f.loss))+'<p>契約と解約で変動。障害対応費は月初の形態ごとに0・2・7・17万円。</p>'+
 '<div class="entry">'+line('レガシー依存ゼロで連続黒字',s.streak+' / 3か月')+'</div>'+
 s.sales.slice().reverse().map(d=>line(d.client,d.fee+'万円/月')).join(''))
}
function hiring(){
 show('社員を採用','<p>採用費 52万円 ／ 給与 月30万円から。定員7人。</p>'+
 (s.staff.length>=7?'満員です。':s.cash<=52?'採用後の資金が足りません。':profiles.map(([name,title,a,b,c],i)=>i<4||s.staff.some(p=>p.id===i)?'':
 button('hire'+i,face(i)+'<div>'+name+'・'+title+'<small>レガシー '+a+'　モダン化 '+b+'　営業 '+c+'</small></div><b>採用</b>','candidate')).join('')))
}
function person(id,title){
 const p=s.staff.find(p=>p.id===id)
 show(title||p.title,'<div class="profile">'+face(id)+'<div>'+p.name+'　Lv.'+p.level+'<small>勤続 '+p.months+'か月　経験 '+p.xp+'/3</small>'+bar(p.xp,3)+'</div></div>'+
 '<div class="entry">「'+p.line+'」</div>'+line('担当',jobs[p.job])+line('給与',30+2*(p.level-1)+'万円/月')+
 '<p>3か月働くと昇級。担当能力＋3、他＋1、給与＋2万円。仕事が残っている担当に配置しよう。</p>'+(id===0?'<p>2年6月末に定年予定</p>':''))
}
function report(r,history=false){
 const m=s.beasts[r.target]
 const name=id=>profiles[id][0]
 let text='<div class="entry">'+(m?line(m.name,r.hits.length?'−'+r.hits.reduce((n,h)=>n+h.hit,0)+' HP':'派遣なし')+
 '<small>負債＋'+r.gain+'　再生＋'+r.regen+'　'+r.hits.map(h=>name(h.id)+' '+h.hit).join('　')+'</small>':'全怪物を討伐済み')+'</div>'
 text+='<div class="entry pop" style="animation-delay:.12s">'+(r.deal?line(icon('coin')+' '+r.deal.client+'と成約',money(r.deal.fee)+'/月'):'営業　新規契約なし')+'</div>'
 text+='<div class="pop" style="animation-delay:.25s">'+line('継続収入 ／ 支出',r.income+' ／ '+r.cost+'万円')+line('月間収支',money(r.net))+'</div>'
 text+=r.events.map(e=>'<p>◆ '+e+'</p>').join('')
 if(r.voice)text+='<div class="profile voice">'+face(r.voice.id)+'<span>'+r.voice.text+'</span></div>'
 if(!history)text+='<hr>'+line('資金',s.cash+'万円')+line('討伐 '+(5-living(s).length)+'/5　レガシー '+old(s).length+'社','連続黒字 '+s.streak+'/3')+
 (s.target<0&&!s.end?'<p>レガシーと討伐の仕事は完了！ 営業で黒字を続けよう。</p>':'')
 show(date(r.month)+' の月報',text,history?'戻る':s.end?'結末へ':date(s.month)+' へ　▶')
}
function ending(){
 const won=s.end==='won'
 show(won?'✦ 全社モダン化達成！':'会社は倒産しました',
 '<p>'+(won?'全システムを刷新。レガシー開発に頼らず、3か月連続で黒字を達成しました。':'資金が尽き、会社は営業を終えた。次は不満度と給与を見ながら、早めに営業しよう。')+'</p>'+
 line('経営期間',s.month-1+'か月')+line('討伐',5-living(s).length+' / 5')+line('新規契約',s.sales.length+' 社')+line('残金',s.cash+'万円')+
 '<div class="profile">'+s.staff.map(p=>face(p.id)).join('')+'</div>'+button('reset','新しい会社を始める'),'会社を眺める')
}
function menu(){
 show('技術的負債討伐株式会社','<p>怪物5体を倒し、レガシーに頼る顧客をゼロにして、新システムだけで3か月連続黒字を目指そう。資金が0以下になると倒産！</p>'+
 '<div class="entry">社員ごとに仕事を1つ選び、月を進めよう。数字は得意度。<p>📕 レガシー開発　解約を防ぐが怪物も成長</p><p>⚔ モダン化開発　怪物を倒して顧客を移行</p><p>💰 営業　契約を取って毎月の収入を増やす</p></div>'+
 button('ledger','帳簿を見る')+(s.history.length?button('history','月報の記録'):'')+button('reset','最初から')+'<small>'+(failed?'保存できません。ブラウザの設定をご確認ください。':'このブラウザに自動保存中')+'</small>')
}
function finish(){
 battle=null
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
 const party=s.target<0?[]:forecast(s).party.map(p=>p.id)
 const result=advance(s)
 if(lessons[s.tutorial]){s.tutorial++;s.tried=false}
 if(s.end)s.tutorial=4
 s.pending=true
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
 if(cmd==='skip'||cmd==='pass'){s.tutorial=4;dialog.close();save();render();return}
 if(cmd==='teach'){dialog.close();save();return}
 if(cmd==='go')return begin()
 if(cmd==='menu')return menu()
 if(cmd==='close')return close()
 if(cmd==='ledger')return ledger()
 if(cmd==='history')return show('直近の月報',s.history.map((r,i)=>button('log'+i,line(date(r.month),money(r.net)),'entry')).join(''))
 if(cmd.startsWith('log'))return report(s.history[+cmd.slice(3)],true)
 if(cmd==='reset')return show('最初から始めますか？','<p>今の会社の記録は消えます。</p>'+button('new','記録を消して開始'),'キャンセル')
 if(cmd==='new'){s={...start(),tutorial:0};dialog.close();save();render();intro();return}
 if(cmd==='monster'||cmd==='targets')return targets()
 if(cmd==='risk')return show('レガシー開発',line('保守力 ／ 必要量',f.care+' / '+f.need)+line('各社の負債増加','＋'+f.growth+' HP')+'<p>保守が足りると不満−20。足りないと要求の多い会社を中心に上昇し、100%で解約。今月中に移行すれば防げます。過剰な保守は負債を急増させます。</p>'+old(s).map(b=>line(b.client,b.stress+' → '+f.plans[b.id].stress+'%')).join(''))
 if(cmd==='sales')return show('今月の商談',line('成約率',f.chance+'%')+line('月額',s.outlook.large?'24〜34万円':'8〜18万円')+'<p>新規契約にレガシー開発は不要。大口は営業2人以上で有利。失注で次の商談に＋12ポイント。</p>')
 if(cmd.startsWith('person'))return person(+cmd.slice(6))
 if(s.end)return ending()
 if(cmd==='hire')return hiring()
 if(cmd.startsWith('hire')){
  const id=+cmd.slice(4)
  if(hire(s,id))person(id,'新しい仲間が加わった！')
 }
 if(cmd.startsWith('target')){s.target=+cmd.slice(6);dialog.close()}
 if(cmd.startsWith('job')){
   s.staff.find(p=>p.id===+cmd[3]).job=+cmd[4]
   if(cmd===lessons[s.tutorial]?.[0])s.tried=true
 }
 save()
 render()
})
let last=0,lastCaption=''
function frame(ms){
 if(ms-last>32){
  last=ms
  const state=draw($('world'),s,ms/1000,battle)
  if(state){
    const id=battle.result.target
    const caption=state.caption
    if(lastCaption!==caption+state.hp){
      monster(id,state.hp,caption)
      lastCaption=caption+state.hp
    }
    if(state.finished){lastCaption='';finish()}
  }
 }
 requestAnimationFrame(frame)
}
render()
if(s.pending)report(s.history[0])
else if(s.end)ending()
else if(first)intro()
requestAnimationFrame(frame)
