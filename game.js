import {start,advance,forecast,old,living,date,hire,profiles,power,jobs} from './guild.mjs'
import {draw,portrait} from './paint.js'

const $=id=>document.getElementById(id)
const dialog=document.querySelector('dialog')
const key='legacy-kingdom-v1'
const signed=n=>(n>0?'+':'')+n
const money=n=>'<b class="'+(n<0?'neg':'pos')+'">'+signed(n)+' G</b>'
const line=(a,b)=>'<div class="line"><span>'+a+'</span><b>'+b+'</b></div>'
const bar=(v,max)=>'<div class="track"><i style="width:'+100*v/max+'%"></i></div>'
const button=(cmd,text,style='secondary')=>'<button class="'+style+'" data-do="'+cmd+'">'+text+'</button>'
const face=id=>'<canvas width="27" height="27" class="face" data-face="'+id+'"></canvas>'
const icons={
 crown:['.....k.....','.k..kgk..k.','kgk.kwk.kgk','kgkkgggkkgk','kggggrggggk','.kggrwrggk.','.kgggrgggk.','.kkkkkkkkk.','.kwwgggggk.','.kkkkkkkkk.'],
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
$('crest').innerHTML=icon('crown')
function faces(){
 document.querySelectorAll('[data-face]').forEach(el=>portrait(el,Number(el.dataset.face)))
}
let s=start(),battle=null,failed=false
try{s=JSON.parse(localStorage.getItem(key))||s}catch{failed=true}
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
 $('monster').innerHTML=m?icon('sword')+'<div>'+line(caption||m.name,'<strong>HP '+hp+' / '+m.max+'</strong>')+bar(hp,m.max)+'</div><em>'+(battle?'自動戦闘':'標的変更 ›')+'</em>':
 '<div>'+line('✦ 全魔物を討伐！','黒字 '+Math.min(3,s.streak)+' / 3か月')+'</div>'
}
function advice(f){
 const m=s.beasts[s.target]
 if(s.end)return s.end==='won'?'新術で生きる商会へ！':'資金が尽きました。'
 if(!m)return '移行完了！ 営業で黒字を3か月続けよう。'
 if(f.risk>=10)return '古代力が不足！ 顧客を失うと月収も下がります。'
 if(!f.chance&&f.net<0)return '営業で新しい契約を取ると、毎月の収入が増えます。'
 if(!f.party.length)return '討伐に配置して、魔物を倒すと顧客が新術へ移行！'
 if(s.month===1)return '仕事をタップして配置。討伐で顧客を新術に移そう！'
 if(f.care>f.need+12)return '古代力に余裕あり。魔物が育つ前に配置替えを！'
 if(s.month>=16&&s.month<=18)return 'ガルドは2年6月末に引退。後継者の準備を！'
 return m.name+'　'+m.trait
}
function render(){
 const f=forecast(s)
 document.querySelector('time').textContent=date(s.end?s.month-1:s.month)
 $('stats').innerHTML=button('ledger','<span>所持金</span>'+icon('coin')+'<b>'+s.cash+' G</b>','')+
 button('ledger','<span>月収支予想</span>'+icon('chart')+money(f.net),'')+
 button('targets','<span>古代依存</span>'+icon('book')+old(s).length+' 社','')
 monster(s.target,s.beasts[s.target]?.hp)
 $('tip').innerHTML=icon('crown')+'<span>'+advice(f)+'</span>'
 $('roster').innerHTML=s.staff.map(p=>'<div class="row">'+
 button('person'+p.id,face(p.id)+'<div>'+p.name+'<small>Lv.'+p.level+' ›</small></div>','identity')+
 jobs.map((name,j)=>'<button class="role j'+j+'" aria-label="'+p.name+' '+name+'" data-do="job'+p.id+j+'" aria-pressed="'+(p.job===j)+'">'+icon(['book','sword','bag'][j])+'<span>'+name+' '+p.skill[j]+'</span></button>').join('')+'</div>').join('')
 faces()
 const dmg=f.party.reduce((n,p)=>n+power(s.target,p.skill[1],f.party.length),0)
 $('predict').innerHTML=button('risk','<small>解約率 / 社</small><b class="'+(f.risk?'neg':'pos')+'">'+f.risk+'%</b>','')+
 button('targets','<small>討伐ダメージ</small>約 '+(s.target<0?0:Math.round(dmg)),'')+
 button('sales','<small>成約率</small><b class="pos">'+f.chance+'%</b>','')
 $('go').textContent=s.end?'結末を見る':s.pending?'月報を見る':'今月を進める　▶'
 $('hire').disabled=!!s.end
}
function targets(){
 const f=forecast(s)
 show('討伐する魔物を選択','<p>魔物を倒せば、その顧客は同じ料金で新術へ移行。解約後も魔物は残ります。</p>'+
 s.beasts.map(m=>{
  const status=m.live?(m.hp?'古代':'移行済'):'解約済'
  const body=line(m.name,m.hp?'HP '+m.hp:'討伐済')+'<small>'+m.client+'・'+status+' '+(m.live?m.fee+' G/月':'')+'</small>'+
 (m.hp?bar(m.hp,m.max)+'<small>'+m.trait+(m.live?'　古代で＋'+f.growth:'')+'</small>':'')
  return m.hp?button('target'+m.id,body,'entry'+(s.target===m.id?' selected':'')):'<div class="entry">'+body+'</div>'
 }).join(''))
}
function ledger(){
 const f=forecast(s)
 show('星灯商会の帳簿',line('古代の顧客',old(s).length+' 社')+line('新術の顧客',s.beasts.filter(b=>b.live&&!b.hp).length+s.sales.length+' 社')+
 line('継続収入',f.income+' G')+line('商会の維持費','−41 G')+line('給与','−'+(f.cost-f.ward-41)+' G')+line('魔物の結界費','−'+f.ward+' G')+
 '<hr>'+line('今月の予想収支',money(f.net))+'<p>契約と解約で変動。結界費は3か月ごとに生きている魔物1体につき月2 G上がります。</p>'+
 '<div class="entry">'+line('古代依存ゼロで連続黒字',s.streak+' / 3か月')+'</div>'+
 s.sales.slice().reverse().map(d=>line(d.client,d.fee+' G/月')).join(''))
}
function hiring(){
 show('魔術師を採用','<p>採用費 52 G ／ 給与 月30 Gから。定員7人。</p>'+
 (s.staff.length>=7?'満員です。':s.cash<=52?'採用後の資金が足りません。':profiles.map(([name,title,a,b,c],i)=>i<4||s.staff.some(p=>p.id===i)?'':
 button('hire'+i,face(i)+'<div>'+name+'・'+title+'<small>古代 '+a+'　討伐 '+b+'　営業 '+c+'</small></div><b>採用</b>','candidate')).join('')))
}
function person(id,title){
 const p=s.staff.find(p=>p.id===id)
 show(title||p.title,'<div class="profile">'+face(id)+'<div>'+p.name+'　Lv.'+p.level+'<small>勤続 '+p.months+'か月　経験 '+p.xp+'/3</small>'+bar(p.xp,3)+'</div></div>'+
 '<div class="entry">「'+p.line+'」</div>'+line('担当',jobs[p.job])+line('給与',30+2*(p.level-1)+' G/月')+
 '<p>3か月働くと昇級。担当能力＋3、他＋1、給与＋2 G。仕事が残っている担当に配置しよう。</p>'+(id===0?'<p>2年6月末に引退予定</p>':''))
}
function report(r,history=false){
 const m=s.beasts[r.target]
 const name=id=>profiles[id][0]
 let text='<div class="entry">'+(m?line(m.name,r.hits.length?'−'+r.hits.reduce((n,h)=>n+h.hit,0)+' HP':'派遣なし')+
 '<small>'+r.hits.map(h=>name(h.id)+' '+h.hit).join('　')+'</small>':'全魔物を討伐済み')+'</div>'
 text+='<div class="entry pop" style="animation-delay:.12s">'+(r.deal?line(icon('coin')+' '+r.deal.client+'と成約',money(r.deal.fee)+'/月'):'営業　新規契約なし')+'</div>'
 text+='<div class="pop" style="animation-delay:.25s">'+line('継続収入 ／ 支出',r.income+' ／ '+r.cost+' G')+line('月間収支',money(r.net))+'</div>'
 text+=r.events.map(e=>'<p>◆ '+e+'</p>').join('')
 if(r.voice)text+='<div class="profile voice">'+face(r.voice.id)+'<span>'+r.voice.text+'</span></div>'
 if(!history)text+='<hr>'+line('所持金',s.cash+' G')+line('討伐 '+(5-living(s).length)+'/5　古代 '+old(s).length+'社','新術黒字 '+s.streak+'/3')+
 (s.target<0&&!s.end?'<p>古代と討伐の仕事は完了！ 営業で黒字を続けよう。</p>':'')
 show(date(r.month)+' の月報',text,history?'戻る':s.end?'結末へ':date(s.month)+' へ　▶')
}
function ending(){
 const won=s.end==='won'
 show(won?'✦ 古代魔術からの脱却':'商会は倒産しました',
 '<p>'+(won?'最後の歪みが消え、星灯商会は新しい時代を迎えた。':'所持金が尽き、星灯商会は店を閉じた。次は解約率と給与を見ながら、早めに営業しよう。')+'</p>'+
 line('経営期間',s.month-1+'か月')+line('討伐',5-living(s).length+' / 5')+line('新規契約',s.sales.length+' 社')+line('残金',s.cash+' G')+
 '<div class="profile">'+s.staff.map(p=>face(p.id)).join('')+'</div>'+button('reset','新しい商会を始める'),'商会を眺める')
}
function menu(){
 show('レガシー王国','<p>魔物5体を倒し、古代に頼る顧客をゼロにして、新術だけで3か月連続黒字を目指そう。所持金が0以下になると倒産！</p>'+
 '<div class="entry">社員ごとに仕事を1つ選び、月を進めよう。数字は得意度。<p>📕 古代　解約を防ぐが魔物も成長</p><p>⚔ 討伐　魔物を倒して顧客を移行</p><p>💰 営業　契約を取って毎月の収入を増やす</p></div>'+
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
 if(cmd==='go')return begin()
 if(cmd==='menu')return menu()
 if(cmd==='close')return close()
 if(cmd==='ledger')return ledger()
 if(cmd==='history')return show('直近の月報',s.history.map((r,i)=>button('log'+i,line(date(r.month),money(r.net)),'entry')).join(''))
 if(cmd.startsWith('log'))return report(s.history[+cmd.slice(3)],true)
 if(cmd==='reset')return show('最初から始めますか？','<p>今の商会の記録は消えます。</p>'+button('new','記録を消して開始'),'キャンセル')
 if(cmd==='new'){s=start();dialog.close();save();render();return}
 if(cmd==='monster'||cmd==='targets')return targets()
 if(cmd==='risk')return show('古代魔術の保守',line('古代力 ／ 必要量',f.care+' / '+f.need)+line('顧客ごとの解約率',f.risk+'%')+line('該当する魔物の成長','＋'+f.growth+' HP/月')+'<p>顧客1社に古代力9が必要。足りないほど解約されやすく、注ぎすぎるほど魔物が育ちます。</p>')
 if(cmd==='sales')return show('新術の営業',line('今月の成約率',f.chance+'%')+'<p>営業力の合計で毎月1件の商談に挑戦。成功すれば月8〜20 Gの継続収入に。新術の顧客には古代の保守が不要です。</p>')
 if(cmd.startsWith('person'))return person(+cmd.slice(6))
 if(s.end)return ending()
 if(cmd==='hire')return hiring()
 if(cmd.startsWith('hire')){
  const id=+cmd.slice(4)
  if(hire(s,id))person(id,'新しい仲間が加わった！')
 }
 if(cmd.startsWith('target')){s.target=+cmd.slice(6);dialog.close()}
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
    const id=battle.result.target
    const caption=state.actor==null?s.beasts[id]?.name:profiles[state.actor][0]+'の魔法！'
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
requestAnimationFrame(frame)
