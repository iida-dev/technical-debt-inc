import {start,advance,outlook,due,limit,staff,parts,jobs} from './guild.mjs'
import {draw,portrait} from './paint.js'

const $=id=>document.getElementById(id)
const dialog=document.querySelector('dialog')
const buttons=[...document.querySelectorAll('[data-job]')]
const key='quiet-morning-v1'
let s,failed=false,animation=null,morning=0
try{s=JSON.parse(localStorage.getItem(key))}catch{failed=true}
function save(){
 try{localStorage.setItem(key,JSON.stringify(s))}catch{failed=true}
}
const button=(action,text,sub=false)=>'<button class="'+(sub?'sub':'')+'" data-action="'+action+'">'+text+'</button>'
function show(html){
 $('sheet').innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function intro(){
 show('<h2>技術的負債株式会社</h2><small>かつて、それは会社の誇りだった。</small>'+
 '<p>僕は瀬川。請求ソフト「ひとふで」のプログラマ。売上のほとんどを、この一本が稼いでいる。</p>'+
 '<article>旧基盤「クルミ」接続終了のお知らせ<br><b>残り18週間</b></article>'+
 '<p>帳票、照合、締め。三つとも新基盤に移さないと止まる。……社長、新製品も僕ですか。</p>'+
 '<small>仕事をひとつ選ぶと1週間。新製品は実演までに4日分、電話は9件たまる前に。モニターをタップすると仕事ノートが開きます。会社・技術名・期限は架空です。</small>'+button('close','席につく'))
}
function say(id,person,text){
 const el=$(id)
 el.innerHTML='<canvas width="27" height="27"></canvas><div><b>'+staff[person]+'</b>'+text+'</div>'
 portrait(el.querySelector('canvas'),[0,1,3,2][person])
}
const endings={
 quiet:[1,'おはよう。コーヒー、いつものでいい？','……よし。','何も起きなかった。','朝九時。いつも通り、最初の一枚が印刷された。電話は鳴らない。'],
 empty:[2,'動いてるよ。あのお店の分、もう要らないけど。','間に合った。待ってくれた人には。','空いた行','印刷は一度も止まらなかった。配布先の一覧が、前より少し短い。'],
 stopped:[2,'一番の電話、いつものお店。請求書が出ないって。','あの線、あと何週間あったら外せたかな。','午前九時の着信','旧基盤の接続が切れた。三つ揃って初めて、一枚の請求書になる。'],
 closed:[0,'今までありがとう。最後にバックアップだけ、頼める？','机の引き出しに、まだ未開封の付箋がある。','最後の退勤','入金が運営費に追いつかなかった。基盤の寿命を待たずに、この部屋を出る。']
}
function render(){
 const r=s.log.at(-1)
 const end=endings[s.end]
 document.querySelector('time').textContent=end?(s.end==='closed'?'最終日':'翌朝 9:00'):'旧基盤 あと'+(limit+1-s.week)+'週'
 say('speech',end?end[0]:r?.who??0,end?end[1]:r?.speech??'6週後に新製品の実演を入れたよ。まずは動く見本を頼む！')
 say('inner',3,end?end[2]:r?.thought??'この配線、一本ずつ外したい。まずは帳票からやな。')
 $('choices').hidden=!!end
 $('after').hidden=!end
 buttons.forEach(el=>el.classList.remove("pressed"))
 if(end){
   $('turn').textContent=s.end==='closed'?'机の上に、鍵を置いた。':'クルミの接続が終了した。'
   $('after').textContent='机のノートを開く'
   return
 }
 const f=outlook(s)
 const more=s.queue+f.calls
 const note=(f.calls===2?'繁忙 ・ ':'')+(f.interruptions?'割り込みで残り'+f.time+'日':'今週は4日使える')
 $('turn').innerHTML='第'+s.week+'週　何をしよう？<b class="'+(f.interruptions?'warn':'')+'">'+note+'</b>'
 const hints=['問合せ '+s.queue+'件',s.demo>=8?'追加分も完成':s.demo>=4?'実演準備 ✓':(due(s)===1?'今週':'残'+due(s)+'週')+' '+s.demo+'/4日',
   f.part<0?'移行済み ✓':parts[f.part][0]+' −'+Math.min(s.links[f.part],f.cut)+'本']
 buttons.forEach((el,i)=>{
   el.querySelector('small').textContent=hints[i]
   el.classList.toggle('urgent',i===0?more>=8:i===1&&s.demo<4&&due(s)<=2)

 })
}
function journal(){
 const f=outlook(s),end=endings[s.end]
 const count=i=>s.log.filter(r=>r.job===i).length
 const summary=end?'<h2>'+end[3]+'</h2><p>'+end[4]+'</p><article>'+jobs.map((j,i)=>j+' '+count(i)+'週').join(' ／ ')+
 '<small>新製品の受注 '+s.deals+'件　返事を待てず離れた店 '+s.lost+'社</small></article>':
 '<h2>瀬川の仕事ノート</h2><h3>今週の電話</h3>未返答 '+s.queue+'件。今週はさらに'+f.calls+'件の見込み。保守なら先に最大6件返せる。9件たまると一社が離れる。'+
 '<h3>新製品の実演まで '+due(s)+'週</h3>見本は4日で完成。今は'+s.demo+'日分。8日分で追加受注も狙える。実演は6週ごとで、毎回別の見本が要る。'+
 (s.cash<=5?'資金が心細いと社長がこぼしていた。':'新しい受注がないと運営費がもたない。')+
 '<h3>リファクタ</h3>今週は'+f.time+'日。古い配線を左から最大'+f.cut+'本外す。ゼロで移行完了。残り一機能なら1日分速い。新製品や追加注文で配線が増えることもある。'
 show(summary+button('close',end?'机に戻る':'仕事に戻る')+(end?button('reset','初日からやり直す',true):'')+'<h3>ひとふでの中身</h3>'+
 parts.map(([name,text],i)=>'<article>'+name+'　'+(s.links[i]?'旧基盤に'+s.links[i]+'本':'移行済み ✓')+'<small>'+text+'</small></article>').join('')+
 '<h3>帰り際のメモ</h3>'+s.log.slice().reverse().map(r=>'<article>第'+r.week+'週　'+jobs[r.job]+'<small>'+r.thought+'</small><small>'+
 [r.added>=0&&parts[r.added][0]+'に配線追加',r.moved>=0&&parts[r.moved][0]+'を移行',r.sale&&'既存製品の契約',r.churn&&'解約',r.missed&&'実演見送り',r.contract&&'新製品の受注'].filter(Boolean).join(' ／ ')+'</small></article>').join('')+
 '<small>'+(failed?'保存できません':'この端末に自動保存')+'</small>'+(end?'':button('reset','初日からやり直す',true)))
}
function finish(){
 animation=null
 if(s.end)morning=performance.now()
 render()
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button')
 if(!el)return
 if(animation){finish();if(el.id!=='screen')return}
 const action=el.dataset.action
 if(action==='close')return dialog.close()
 if(action==='reset')return show('<h2>今の記録を消して初日へ？</h2>'+button('new','やり直す')+button('close','キャンセル',true))
 if(action==='new'){s=start();save();render();return intro()}
 if(['screen','journal','after'].includes(el.id))return journal()
 if(s.end||!el.hasAttribute('data-job'))return
 const r=advance(s,Number(el.dataset.job))
 save()
 el.classList.add('pressed')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 animation={r,start:performance.now(),duration:reduce?120:r.moved>=0?1200:690}
 say('inner',3,r.thought)
 say('speech',r.who,r.speech)
 $('turn').textContent=r.moved>=0?parts[r.moved][0]+'をアオバに移行 ✓':r.added>=0?parts[r.added][0]+'に新しい配線が増えた。':'金曜日、午後六時。'
})
let last=0
function frame(t){
 if(t-last>38){
   last=t
   const progress=animation?Math.min(1,(t-animation.start)/animation.duration):1
   draw($('office'),s,t/1000,animation?.r,progress,animation?0:Math.min(1,(t-morning)/1600))
   if(progress===1&&animation)finish()
 }
 requestAnimationFrame(frame)
}
if(!s){s=start();intro()}
render()
requestAnimationFrame(frame)
