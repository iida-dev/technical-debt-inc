import {chapters,crew,debts,forecasts} from './content.mjs'
import {start,encounter,act,options,advance,weekly,length,stock,order,settleNext,stage,future} from './guild.mjs'
import {draw,portrait} from './paint.js'
import {debtArt} from './debt-art.js'

const $=id=>document.getElementById(id)
const dialog=document.querySelector('dialog')
const key='on-call-v5'
const faces=[0,1,0,2]
const signed=n=>n>0?'+'+n:String(n)
const button=(cmd,text,primary=false)=>'<button data-cmd="'+cmd+'" class="action '+(primary?'primary':'')+'">'+text+'</button>'
const badge=id=>'<img class="debt-icon" alt="" src="'+debtArt(id)+'">'
const debtButton=(id,level,animation='')=>'<button class="'+animation+'" '+(animation==='curse-out'?'disabled aria-hidden="true" ':'')+'data-debt="'+id+'" aria-label="'+debts[id].name+
 '、段階'+level+'">'+badge(id)+(level>1?'<small class="stage">'+level+'</small>':'')+'</button>'
const row=(a,b)=>'<div class="row"><span>'+a+'</span>'+b+'</div>'
const ends={
 quiet:['いつもの朝','何も起きなかった。それが、あなたの仕事の成果だった。'],
 survived:['午前九時、稼働確認','請求書が出た。来年はもう、こんな夜を過ごさずに済むかな。'],
 cutover:['出せなかった請求書','旧基盤が止まり、翌朝の請求書を出せなかった。'],
 closed:['最後のバックアップ','鍵を返した。あの設計を、もう一度動かしてみたかった。'],
 burnout:['机に置いた社員証','僕の引き継ぎメモに、最初に書いた。「ちゃんと休んでください」']
}
const pixels=[
 ['.rr..rr.','rwwrrrrr','rwrrrrrr','rrrrrrrr','.rrrrrr.','..rrrr..','...rr...'],
 ['..yyyy..','.ywwyyy.','yygyygyy','yyggggyy','yygyygyy','.yyyyyy.','..gggg..']
]
function icon(i){
 const colors={r:'#ff717e',w:'#fff6db',y:'#ffdb68',g:'#c17a37'}
 return '<svg viewBox="0 0 8 7" shape-rendering="crispEdges">'+pixels[i].map((line,y)=>[...line].map((p,x)=>
  p==='.'?'':'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+colors[p]+'"/>').join('')).join('')+'</svg>'
}
let s,failed=false,scene={},last=0
try{s=JSON.parse(localStorage.getItem(key))}catch{failed=true}
function save(){
 try{localStorage.setItem(key,JSON.stringify(s))}catch{failed=true}
}
function show(title,body,{layout='',close='机に戻る'}={}){
 dialog.className=layout
 $('sheet').innerHTML='<h2>'+title+'</h2><div class="sheet-content">'+body+'</div><footer class="sheet-actions">'+
   button('close',close,true)+'</footer>'
 if(!dialog.open)dialog.showModal()
 $('sheet').querySelector('.sheet-content').scrollTop=0
}
const finalNotice='第3章の終盤に腐佐田の定年と旧基盤のサポート終了が重なります。属人化と旧基盤依存を先に除去すれば、引き継ぎと請求は予定どおり進みます。'
function epilogue(){
 const last=s.log.at(-1)
 const [title]=ends[s.end]
 const [clock,who,line,reply]={
   quiet:['08:59',1,'じゃあ、お先に。来月からも、いつもの朝だね。','笑って送り出せた。明日も、いつもどおり請求書を出そう。'],
   survived:['09:00',0,'一枚目、出たで！ 飯田、今日はもう帰れ。','朝日って、モニター越しでもまぶしいな。'],
   cutover:['09:00',0,'請求書が一枚も出えへん。取引先に連絡しよう。','移行を、もっと早く始めとくべきやった。'],
   closed:['18:00',0,'最後の給料、振り込んだで。鍵、閉めよか。','バックアップの名前に、明日の日付を入れかけた。'],
   burnout:['19:40',1,'引き継ぎ、読んだよ。あとは僕に任せて。','社員証って、こんなに軽かったんや。']
 }[s.end]
 const memory='最後の仕事　'+last.label
 const outlook=future(s)
 function cut(index){
   if(index===2)return render(false)
   scene={film:index?'detail':'office',start:performance.now(),next:()=>cut(index+1)}
   $('warning').className='credits'
   $('warning').innerHTML='<span>EPILOGUE　／　'+s.log.length+'週目</span><span>'+clock+'</span>'
   $('belt').innerHTML='<span class="gold">'+memory+'</span>'
   say(index?3:who,index?title:last.title,index?reply:line)
   $('choices').className='running credits'
   $('choices').innerHTML='<small>技術的負債株式会社　／　飯田の仕事ノート</small><h2>'+ (index?title:clock)+'</h2>'+(index?'<div class="result-details">'+(outlook.length?outlook.map(entry=>row(debts[entry.id].name+
     (entry.stage>1?'（段階'+entry.stage+'）':''),entry.text+(entry.stage>1?' 複数の暫定対応を引き継いだ。':''))).join(''):'<p>'+(s.end==='quiet'?'何も起きなかった。それが、あなたの仕事の成果だった。':'翌月に持ち越す負債はありません。')+'</p>')+'</div>':'<p>'+last.title+'</p>')+button('continue',index?'仕事を終える　▶':'次へ　▶')+button('skip','演出をスキップ')
 }
 cut(0)
}

function say(who,title,text){
 $('story').innerHTML='<canvas width="27" height="27"></canvas><div><h2>'+title+'</h2><p><b>'+crew[faces[who]].name+'　</b>'+text+'</p></div>'
 portrait($('story').querySelector('canvas'),faces[who])
}
function stats(){
 $('stats').innerHTML=[[s.hp,'HP',100,'#ff717e'],[s.cash,'残金',150,'#ffcf68']].map(([value,label,max,color],idx)=>
   '<div><span class="heading">'+icon(idx)+label+'<strong>'+value+(idx?'万':'')+'</strong></span>'+
   '<div class="track"><i style="background:'+color+';width:'+Math.min(100,value/max*100)+'%"></i></div></div>').join('')
}
function belt(result){
 const ids=[...s.debts,...(result?.changes??[]).filter(c=>!c.after).map(c=>c.id)]
 $('belt').innerHTML='<button class="bag" data-cmd="bag">負債 ›</button>'+
   (ids.map(id=>{
     const change=result?.changes?.find(c=>c.id===id)
     const animation=change?(change.after>change.before?'curse-in':change.after?'curse-hit':'curse-out'):
       result?.effects?.some(e=>e.id===id)?'curse-hit':''
     return debtButton(id,stage(s,id)||change?.before||1,animation)
   }).join('')||'<span class="gain">負債なし</span>')
}
function delta(c){
 return '<small>'+[c.hp?'HP '+signed(c.hp):'',c.money?'残金 '+signed(c.money)+'万':''].filter(Boolean).join(' ／ ')+
   (c.fatal?' <b class="loss">終了</b>':!c.hp&&!c.money?'HP・残金の増減なし':'')+'</small>'
}
function debtChange(c){
 if(c.changes)return c.changes.map(({id,before,after})=>'<span class="'+(after>before?'loss':'gain')+'">'+
   (after>before?(before?'悪化':'獲得'):after?'軽減':'除去')+'　'+debts[id].name+
   (before&&after?' '+before+'→'+after:'')+'</span>').join(' ／ ')
 return [c.gained?.length?'<span class="loss">'+c.gained.map(id=>debts[id].name+(stage(s,id)?' 悪化':' 獲得')).join('・')+'</span>':'',
   c.removed?.length?'<span class="gain">'+c.removed.map(id=>debts[id].name+(stage(s,id)>1&&!c.complete?' 一段階軽減':' 除去')).join('・')+'</span>':''].filter(Boolean).join(' ／ ')
}
function debtInfo(id){
 const debt=debts[id]
 show(badge(id)+'　'+debt.name,'<p>'+debt.description+'</p>'+
   (stage(s,id)?'<p>現在の悪化段階 '+stage(s,id)+'。重ねると段階が上がり、通常の修正では一段階ずつ下がります。</p>':''))
}
function bag(){
 show('抱えている技術的負債',s.debts.length?s.debts.map(id=>row(badge(id)+'　'+debts[id].name+
   '　段階 '+stage(s,id),'<small>'+debts[id].description+'</small>')).join(''):'<p>いま抱えている負債はありません。</p>')
}
function log(){
 return [...s.log].reverse().map(r=>row((r.turn+1)+'週　'+r.title+
   '<small>'+r.label+(r.order?' ／ '+r.order.label:'')+'</small>',
   delta(r)+(debtChange(r)||debtChange(r.order||{})?' <small>'+[debtChange(r),debtChange(r.order||{})].filter(Boolean).join(' ／ ')+'</small>':''))).join('')
}
function notes(){
 show('飯田の仕事ノート','<p>HPは飯田の体力、残金は会社の運転資金です。負債は種類ごとに仕事を妨げます。</p>'+
   '<p>通常週の固定費は'+weekly+'万円。毎章3週目のあとに1件だけ設備投資を申請できます。</p>'+
   '<p>'+finalNotice+'</p>'+button('people','入社初日')+button('warning','今章の予告')+
   '<h3>仕事の記録　#'+s.seed+'</h3>'+(failed?'<small>保存できません</small>':'')+log()+button('reset','やり直す'))
}
function welcome(){
 stats();belt()
 if(!s.turn&&s.pending==='act'){
   sceneForWeek()
   $('warning').textContent='入社初日'
   say(3,'入社初日','机を見たら、前任者の置き土産でいっぱいだった。')
   $('choices').innerHTML=''
 }
 show('入社初日','<div class="crew">'+crew.map(p=>'<article class="crew-card"><canvas width="27" height="27" aria-hidden="true"></canvas>'+
   '<h3>'+p.name+'</h3><small>'+p.role+'</small><p>'+p.line+'</p></article>').join('')+'</div>'+
   '<p>引き継いだ負債を取り除き、仕事の選択肢を取り戻そう。</p>'+
   '<p class="gold">'+finalNotice+'</p>',{layout:'onboarding',close:'席につく'})
 $('sheet').querySelectorAll('canvas').forEach((canvas,i)=>portrait(canvas,i))
}
function threat(){
 const [title,description]=forecasts[act(s)]
 show(title,'<p>'+description+'</p>'+(act(s)===2?'<p>'+finalNotice+'</p>':''))
}

function sceneForWeek(){
 const event=encounter(s)
 scene={status:event.causes?'窓口にトラブル':'ひとふで',
   actor:faces[event.who],start:performance.now()}
 $('warning').className=event.causes?'danger':''
 $('warning').innerHTML='<span>◆ '+forecasts[act(s)][0]+'</span><span>'+(s.turn%length<5?'6・7週目に予定':'ACT終盤')+' ›</span>'
 document.querySelector('time').textContent='ACT '+(act(s)+1)+'　'+(s.turn%length+1)+' / '+length
}
function render(showEnding=true){
 sceneForWeek()
 stats();belt()
 $('choices').className=''
 if(s.end){
   if(showEnding)return epilogue()
   $('choices').className='ending-actions'
   $('warning').textContent='仕事の記録 ›'
   say(3,...ends[s.end])
   $('choices').innerHTML=button('bag',s.debts.length?'残存負債を見る':'残存負債なし')+
     button('replay','後日談をもう一度')+button('new','新しい会社人生へ',true)+button('same','同じシードで再挑戦')
   return
 }
 if(s.meeting)return shop()
 if(s.pending){
   const phase=s.pending,r=settleNext(s)
   if(phase==='act'){
     const chapter=act(s),[,description]=forecasts[chapter]
     const lines=['大口のお客さんから大型改修や。いつもの製品を止めずにお願いな。',
       '次は新製品や。保守も続けながら、今月中に出してくれへんか。',
       '今月で旧基盤の保守が終わる。腐佐田も定年や。来月からも請求書を出せるようにしよう。']
     return animate({title:'ACT '+(chapter+1)+'　'+chapters[chapter],who:0,text:lines[chapter],
       body:'<p>'+description+'</p>'+(act(s)===2?'<p class="gold">'+finalNotice+'</p>':'')})
   }
   if(r)return animate({title:r.title,who:r.who,text:r.text,body:row('増減',delta(r)),result:r})
   save()
 }
 const event=encounter(s)
 $('choices').className='work-choices'
 $('choices').scrollTop=0
 say(event.who,event.title,event.text)
 $('choices').innerHTML=options(s).map((c,i)=>{
   const effects=[...c.effects.map(e=>e.id),...c.gained,...c.removed,c.gain,c.blocked].filter(Boolean)
   const summary=c.blocked?'<small class="loss">選択不可　'+debts[c.blocked].name+'を除去すると選べます</small>':
     delta(c)+(debtChange(c)?'<small>'+debtChange(c)+'</small>':c.gain?'<small>保有済み　'+debts[c.gain].name+'</small>':'')+
     (c.shutdown?'<small class="loss">請求サービス終了</small>':c.future?'<small class="loss">来期契約の引当 '+c.reserve+'万込み</small>':'')
   return '<div class="choice '+(c.blocked||c.fatal?'fail':'')+'"><button data-choice="'+i+'" '+(c.blocked?'disabled':'')+
     '><i>'+(i+1)+'</i><span><strong>'+c.label+'</strong>'+summary+'</span></button>'+
     (effects.length||c.target?'<button class="detail" data-choice-info="'+i+'" aria-label="'+c.label+'の内訳">詳細</button>':'')+'</div>'
 }).join('')
}
function choiceInfo(index){
 const c=options(s)[index]
 if(!c)return
 show(c.label,(c.blocked?row('選べない理由',debts[c.blocked].description):row('補正後',delta(c)))+
   c.effects.map(e=>row(debts[e.id].name,e.reason+(e.hp||e.money?delta(e):''))).join('')+
   [...c.gained,...c.removed].map(id=>row((c.gained.includes(id)?(stage(s,id)?'悪化　':'獲得　'):(stage(s,id)>1&&!c.complete?'軽減　':'除去　'))+debts[id].name,debts[id].description)).join('')+
   (c.reserve?row('来期契約の引当','−'+c.reserve+'万'):'')+
   (c.target?'<p>選んだ負債を一段階下げます。この週の売上機会を使い、HPと残金を支払います。</p>':''))
}
function chooseWork(index,target){
 const c=options(s)[index]
 if(!c||c.blocked)return
 if(c.target&&!target){
   show('除去する負債を選ぶ','<p>選んだ負債を一段階下げます。'+delta(c)+'</p>'+s.debts.map(id=>
     '<button class="action" data-target="'+id+'" data-slot="'+index+'">'+badge(id)+'　'+debts[id].name+
     '<small>段階 '+stage(s,id)+' → '+(stage(s,id)-1)+'。'+debts[id].description+'</small></button>').join(''))
   return
 }
 const before=[...s.debts],r=advance(s,index,target)
 if(!r)return
 dialog.close()
 animate({title:r.label,text:r.removed.length?'これで、次の仕事は少し身軽になる。':'今週の仕事を確認しよう。',
   from:before,result:r,body:row('基本効果（固定費込み）',delta(r.base))+
     r.effects.map(e=>row(debts[e.id].name,e.reason+(e.hp||e.money?delta(e):''))).join('')+
     (r.reserve?row('来期契約の引当','−'+r.reserve+'万'):'')+row('最終結果',delta(r))})
}

function shop(){
 say(0,'設備投資会議','金を使って直すなら、まずどれや？ 今週は一件だけやで。')
 $('choices').className='shop'
 $('choices').innerHTML=stock(s).map((item,i)=>'<button class="item" data-item="'+i+'"><b>'+item.shop+
   '</b><strong>'+item.price+'万</strong><small>除去　'+item.name+'</small></button>').join('')+button('pass','今回は見送り')
}
function invoice(i){
 const item=stock(s)[i]
 if(!item)return
 show(item.shop,row('除去する負債',item.name)+'<p>'+item.description+'</p>'+
   row('申請後の残金',s.cash-item.price+'万')+
   (item.allowed?button('buy'+i,'申請する　'+item.price+'万円',true):'<p>申請には費用を超える残金が必要です。</p>'))
}
function purchase(index){
 const before=[...s.debts],r=order(s,index)
 if(!r)return
 dialog.close()
 animate({title:'設備投資会議',who:0,text:r.label,from:before,result:r,body:row('最終結果',delta(r))})
}

function animate(step){
 s.presentation=step
 save()
 present()
}
function present(){
 const {title,who=3,text,from,result,body}=s.presentation
 const change=result?debtChange(result):''
 const banner=result?.changes?.some(c=>!c.after)?'負債除去':result?.removed?.length?'負債を軽減':result?.gained?.length?'負債が増えた':title
 scene={...scene,actor:faces[who],banner,from:from??s.debts,impact:true,result,
   burst:!!result?.removed?.length,start:performance.now()}
 stats();belt(result)
 say(who,title,text)
 $('choices').className='running'
 $('choices').innerHTML='<div class="result-details">'+(change?'<p class="debt-result">'+change+'</p>':'')+body+
   '</div>'+button('next','次へ　▶',true)
}
function restart(seed){
 s=start(seed);save();dialog.close();scene={};welcome()
}
document.addEventListener('click',event=>{
 const el=event.target.closest('button')
 if(!el)return
 const cmd=el.dataset.cmd||el.id
 if(cmd==='close')return dialog.close()
 if(scene.film){
   if(cmd==='skip')render(false)
   else if(cmd==='continue')scene.next()
   return
 }
 if(el.dataset.debt)return debtInfo(el.dataset.debt)
 if(scene.impact){
   if(cmd==='next'){delete s.presentation;save();render()}
   return
 }
 if(el.dataset.choiceInfo!==undefined)return choiceInfo(Number(el.dataset.choiceInfo))
 if(el.dataset.choice!==undefined)return chooseWork(Number(el.dataset.choice))
 if(el.dataset.target)return chooseWork(Number(el.dataset.slot),el.dataset.target)
 if(el.dataset.item!==undefined)return invoice(Number(el.dataset.item))
 if(cmd==='pass')return purchase(-1)
 if(cmd.startsWith('buy'))return purchase(Number(cmd.slice(3)))
 if(cmd==='replay')return epilogue()
 if(cmd==='new')return restart()
 if(cmd==='same')return restart(s.seed)
 if(cmd==='seed'){
   const input=$('seed')
   if(input.reportValidity())restart(Number(input.value))
   return
 }
 if(cmd==='reset')return show('今の記録を消して再開しますか？',button('same','同じシード')+button('new','新しいシード')+
   '<label>シード番号<input id="seed" type="number" inputmode="numeric" min="0" max="4294967295" value="'+s.seed+'" required></label>'+button('seed','この番号で始める'))
 if(cmd==='bag')return bag()
 if(cmd==='people')return welcome()
 if(cmd==='warning')return s.end?show('仕事の記録',log()):threat()
 if(cmd==='menu'||cmd==='stats')notes()
})
dialog.addEventListener('close',()=>{
 if(!dialog.open&&s.pending&&!scene.impact&&!s.turn)render()
})
function frame(t){
 if(t-last>40){
   last=t
   scene.progress=Math.min(1,(t-scene.start)/850)
   scene.morning=Math.min(1,(t-scene.start)/1700)
   draw($('office'),scene.impact?{...s,end:''}:s,scene,t/1000)
 }
 requestAnimationFrame(frame)
}
if(!s){s=start();save()}
if(s.presentation){sceneForWeek();present()}
else if(!s.turn&&s.pending==='act')welcome()
else render()
requestAnimationFrame(frame)
