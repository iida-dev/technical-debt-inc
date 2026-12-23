import {bosses,chapters,crew,debts} from './content.mjs'
import {start,encounter,act,until,incidentPlan,openIncident,respond,closeIncident,unresolvedIssues,options,advance,weekly,length,stock,order,settleNext} from './guild.mjs'
import {draw,portrait} from './paint.js'

const $=id=>document.getElementById(id)
const dialog=document.querySelector('dialog')
const key='on-call-v4'
const fit=new ResizeObserver(([entry])=>{
 const {width,height}=entry.contentRect
 if(width)$('office').height=Math.min(384,Math.max(150,Math.round(384*height/width)))
})
fit.observe($('screen'))
const faces=[0,1,0,2]
const signed=n=>n>0?'+'+n:String(n)
const button=(cmd,text,primary=false)=>'<button data-cmd="'+cmd+'" class="action '+(primary?'primary':'')+'">'+text+'</button>'
const badge=id=>'<span class="debt-icon" aria-hidden="true">'+debts[id].icon+'</span>'
const debtButton=id=>'<button data-debt="'+id+'" aria-label="'+debts[id].name+'の影響">'+badge(id)+'</button>'
const row=(a,b)=>'<div class="row"><span>'+a+'</span>'+b+'</div>'
const ends={
 quiet:['いつもの朝','何も起きなかった。それが、あなたの仕事の成果だった。'],
 survived:['午前九時、稼働確認','請求書が出た。来年はもう、こんな夜を過ごさずに済むかな。'],
 cutover:['出せなかった請求書','旧基盤が止まり、翌朝の請求書を出せなかった。'],
 partial:['白いままの一列','会社は残った。使えなくなった機能のことを、あの店に伝えに行こう。'],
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
function show(title,body){
 $('sheet').innerHTML='<h2>'+title+'</h2>'+body+button('close','机に戻る',true)
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
const finalNotice='最終章で旧ランタイムを復旧できなければ敗北。旧基盤依存を日常の段階修正か第3章の設備投資で除去し、根本修正の時間を確保しよう。'
const debtNames=ids=>ids.map(id=>debts[id].name).join('・')
function epilogue(){
 const last=s.log.at(-1)
 const [title]=ends[s.end]
 const [clock,who,line,reply]={
   quiet:['08:59',1,'飯田くん、印刷しといたよ。いつものとこ。','……よし。'],
   survived:['09:00',0,'一枚目、出たで！ 飯田、今日はもう帰れ。','朝日って、モニター越しでもまぶしいな。'],
   cutover:['09:00',0,'請求書が一枚も出えへん。取引先に連絡しよう。','移行を、もっと早く始めとくべきやった。'],
   partial:['09:12',1,'空いた欄、今日は僕が手で書いとくよ。','印刷はできた。一本、電話をかけなきゃ。'],
   closed:['18:00',0,'最後の給料、振り込んだで。鍵、閉めよか。','バックアップの名前に、明日の日付を入れかけた。'],
   burnout:['19:40',1,'引き継ぎ、読んだよ。あとは僕に任せて。','社員証って、こんなに軽かったんや。']
 }[s.end]
 const memory='最後の仕事　'+last.label
 function cut(index){
   if(index===2)return render(false)
   scene={film:index?'detail':'office',start:performance.now(),next:()=>cut(index+1)}
   $('warning').className='credits'
   $('warning').innerHTML='<span>EPILOGUE　／　'+s.log.length+'週目</span><span>'+clock+'</span>'
   $('belt').innerHTML='<span class="gold">'+memory+'</span>'
   say(index?3:who,index?title:last.title,index?reply:line)
   $('choices').className='running credits'
   $('choices').innerHTML='<small>技術的負債株式会社　／　飯田の仕事ノート</small><h2>'+ (index?title:clock)+'</h2><p>'+(index?s.debts.length?'残存負債　'+debtNames(s.debts):'残存負債なし':'第'+s.log.length+'週　'+last.label)+'</p>'+button('continue',index?'仕事を終える　▶':'次へ　▶')+button('skip','演出をスキップ')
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
function belt(){
 $('belt').innerHTML='<button class="bag" data-cmd="bag">技術的負債 ›</button>'+
   (s.debts.map(debtButton).join('')||'<span class="gain">負債なし</span>')
}
function delta(c){
 return '<small>'+[c.hp?'HP '+signed(c.hp):'',c.money?'残金 '+signed(c.money)+'万':''].filter(Boolean).join(' ／ ')+
   (c.fatal?' <b class="loss">終了</b>':!c.hp&&!c.money?'HP・残金の増減なし':'')+'</small>'
}
function debtChange(c){
 return [c.gained?.length?'<span class="loss">獲得　'+debtNames(c.gained)+'</span>':'',
   c.removed?.length?'<span class="gain">除去　'+debtNames(c.removed)+'</span>':''].filter(Boolean).join(' ／ ')
}
function debtInfo(id){
 const debt=debts[id]
 show(badge(id)+'　'+debt.name,'<p>'+debt.description+'</p>')
}
function bag(){
 show('抱えている技術的負債',s.debts.length?s.debts.map(id=>row(badge(id)+'　'+debts[id].name,'')).map((html,i)=>
   html+'<small>'+debts[s.debts[i]].description+'</small>').join(''):'<p>いま抱えている負債はありません。</p>')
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
   $('warning').textContent='入社初日'
   say(3,'入社初日','机を見たら、前任者の置き土産でいっぱいだった。')
   $('choices').innerHTML=''
 }
 show('入社初日',crew.map(p=>row(p.name+'　'+p.role,'<small>'+p.line+'</small>')).join('')+
   '<p>引き継いだ負債は、仕事のやり方を一つずつ奪います。負債を除去して、仕事の選択肢を取り戻そう。</p>'+
   '<p class="gold">'+finalNotice+'</p>')
 $('sheet').lastElementChild.textContent='席につく'
}
function chainText(plan){
 const {chain}=plan
 return debts[chain.debt].name+'が残り、「'+plan.issues[chain.source].name+'」が未対応のまま'+chain.after+'時間経つか締め切ると「'+chain.issue.name+'」が発生。'
}
function threat(){
 const plan=incidentPlan(s)
 show(bosses[act(s)].title,'<p>対応時間 '+plan.hours+'時間</p>'+plan.issues.map(issue=>row(issue.name,issue.critical?'必須対応':lossText(issue.loss))).join('')+
   '<p>'+chainText(plan)+'</p>'+(act(s)===2?'<p class="gold">'+finalNotice+'</p>':''))
}
function lossText(loss){
 return [loss.hp?'HP −'+loss.hp:'',loss.money?'残金 −'+loss.money+'万':'',loss.gain?'負債獲得 '+debts[loss.gain].name:'',
   loss.sales?'以降の売上 −'+loss.sales+'万／週':''].filter(Boolean).join(' ／ ')
}

function sceneForWeek(){
 const event=encounter(s)
 scene={status:'ひとふで',boss:!!event.boss,monsterId:bosses[act(s)].monster,
   actor:faces[event.who],start:performance.now()}
 $('warning').className=event.boss?'danger':''
 $('warning').innerHTML='<span>◆ '+bosses[act(s)].title+'</span><span>'+(until(s)?'あと'+until(s)+'週':'障害対応')+' ›</span>'
 document.querySelector('time').textContent='ACT '+(act(s)+1)+'　'+(s.turn%length+1)+' / '+length
}
function render(showEnding=true){
 sceneForWeek()
 stats();belt()
 $('choices').className=''
 if(s.end){
   if(showEnding)return epilogue()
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
     const boss=bosses[act(s)]
     return animate({title:'ACT '+(act(s)+1)+'　'+chapters[act(s)],who:0,text:'6週後に「'+boss.title+'」や。飯田、準備を頼むで。',
       body:'<p>'+chainText(incidentPlan(s))+'</p>'+(act(s)===2?'<p class="gold">'+finalNotice+'</p>':'')})
   }
   if(r)return animate({title:r.title,who:r.who,text:r.text,body:row('増減',delta(r)),result:r})
   save()
 }
 const event=encounter(s)
 if(event.boss)return renderIncident(event)
 say(event.who,event.title,event.text)
 $('choices').innerHTML=options(s).map((c,i)=>{
   const effects=[...c.effects.map(e=>e.id),...c.gained,...c.removed,c.gain,c.blocked].filter(Boolean)
   const summary=c.blocked?'<small class="loss">選択不可　'+debts[c.blocked].name+'を除去すると選べます</small>':
     delta(c)+(debtChange(c)?'<small>'+debtChange(c)+'</small>':c.gain?'<small>保有済み　'+debts[c.gain].name+'</small>':'')+
     (c.effects.length?'<small class="affected">発動　'+debtNames(c.effects.map(e=>e.id))+'</small>':'')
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
   [...c.gained,...c.removed].map(id=>row((c.gained.includes(id)?'獲得　':'除去　')+debts[id].name,debts[id].description)).join('')+
   (c.gain&&!c.gained.length?row('保有済み　'+debts[c.gain].name,debts[c.gain].description):'')+
   (c.target?'<p>売上は固定費に充て、負債を一つ選んで除去します。</p>':''))
}
function chooseWork(index,target){
 const c=options(s)[index]
 if(!c||c.blocked)return
 if(c.target&&!target){
   show('除去する負債を選ぶ','<p>この週の売上は固定費に充てます。</p>'+s.debts.map(id=>
     '<button class="action" data-target="'+id+'" data-slot="'+index+'">'+badge(id)+'　'+debts[id].name+
     '<small>'+debts[id].description+'</small></button>').join(''))
   return
 }
 const before=[...s.debts],r=advance(s,index,target)
 if(!r)return
 dialog.close()
 animate({title:r.label,text:r.removed.length?'これで、次の仕事は少し身軽になる。':'今週の仕事を確認しよう。',
   from:before,result:r,body:row('基本効果（固定費込み）',delta(r.base))+
     r.effects.map(e=>row(debts[e.id].name,e.reason+(e.hp||e.money?delta(e):''))).join('')+
     (r.salesLost?row('以前の障害による売上減','−'+r.salesLost+'万'):'')+row('最終結果',delta(r))})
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

const modes={root:'根本修正',patch:'応急処置',leave:'放置',isolate:'旧基盤を切り離す'}
function renderIncident(event){
 const state=openIncident(s)
 save()
 const plan=incidentPlan(s)
 const count=plan.issues.filter((_,i)=>!state.actions[i]||state.actions[i].mode==='leave').length
 scene.issues=count
 $('warning').innerHTML='<span>◆ 障害対応</span><span>残り '+state.remaining+'時間 ／ 未解決 '+count+'件 ›</span>'
 const source=state.actions[plan.chain.source]
 const risky=s.debts.includes(plan.chain.debt)&&(!source||source.mode==='leave')
 say(event.who,event.title,plan.active?'連鎖障害が発生した。':risky?
   debts[plan.chain.debt].name+'で「'+plan.issues[plan.chain.source].name+'」からあと'+
   (plan.chain.after-plan.hours+state.remaining)+'時間か終了時に連鎖。':event.text)
 $('choices').className='incident'
 $('choices').innerHTML=plan.issues.map((issue,i)=>{
   const response=state.actions[i]
   const status=response?modes[response.mode]:issue.critical?'必須対応 ／ 残すと敗北':issue.blocked?'根本修正不可 ／ '+debts[issue.blocked].name:lossText(issue.loss)
   return '<button class="item'+(issue.critical?' critical':'')+'" data-issue="'+i+'" '+(response?'disabled':'')+
     '><b>'+issue.name+'</b><small>'+status+'</small></button>'
 }).join('')+button('finish-incident','対応を終える',true)
}
function issueDetails(i){
 const issue=incidentPlan(s).issues[i]
 if(!issue||s.incident.actions[i])return
 const action=(mode,title,hours,locked=false)=>'<button class="action" data-response="'+mode+'" data-slot="'+i+'" '+
   (locked||hours>s.incident.remaining?'disabled':'')+'>'+title+'</button>'
 const patch=issue.patch
 show(issue.name,'<p>残り '+s.incident.remaining+'時間</p>'+row('根本修正の基本時間',issue.time+'時間')+
   issue.delays.map(e=>row(debts[e.id].name,'＋'+e.hours+'時間')).join('')+
   action('root',issue.blocked?'根本修正不可 ／ '+debts[issue.blocked].name:'根本修正 ／ '+issue.root+'時間',issue.root,issue.blocked)+
   (patch?action('patch','応急処置 ／ 1時間'+(s.debts.includes(patch)?' ／ '+debts[patch].name+'は保有済み':' ／ 獲得 '+debts[patch].name),1)+
      '<small>'+debts[patch].description+'</small>':'<p class="loss">応急処置不可。未対応のまま終了すると敗北。</p>')+
   (issue.critical&&issue.blocked==='legacy'?
     action('isolate','旧基盤依存を除去 ／ 5時間',5)+'<small>除去後に根本修正も必要です。</small>':'')+
   action('leave','放置 ／ 0時間',0)+row('未対応の影響',lossText(issue.loss)))
}
function handleIssue(i,mode){
 const issue=incidentPlan(s).issues[i]
 const before=[...s.debts],r=respond(s,i,mode)
 if(!r)return
 dialog.close()
 animate({title:modes[mode],text:issue.name,from:before,result:r,body:row('使用時間',r.hours+'時間')+
   r.effects.map(e=>row(debts[e.id].name,'＋'+e.hours+'時間')).join('')+
   (r.newIssue?row(debts[r.chainDebt].name+'で連鎖',r.newIssue):'')+
   (mode==='isolate'?'<p>残り時間で旧ランタイムを根本修正しよう。</p>':'')})
}
function finishIncident(){
 const issues=unresolvedIssues(s)
 show('障害対応を終える',issues.map(issue=>row(issue.name,issue.critical?'未対応のため敗北':lossText(issue.loss))).join('')+
   button('confirm-incident','終了を確定',true))
}
function resolveIncident(){
 const before=[...s.debts],r=closeIncident(s)
 if(!r)return
 dialog.close()
 animate({title:r.label,text:r.boss.critical?'請求基盤を復旧できなかった。':r.boss.unresolved.length?'未対応の影響を確認しよう。':'すべての障害を復旧できた。',
   from:before,result:r,body:row('最終結果',delta(r))+
   (r.boss.sales?row('以降の売上','−'+r.boss.sales+'万／週'):'')+
   (r.boss.critical?'<p class="loss">重大障害が未対応のため敗北。</p>':'')})
}

function animate(step){
 s.presentation=step
 save()
 present()
}
function present(){
 const {title,who=3,text,from,result,body}=s.presentation
 const change=result?debtChange(result):''
 const banner=result?.removed?.length?'負債除去':result?.gained?.length?'負債獲得':title
 scene={...scene,actor:faces[who],banner,from:from??s.debts,impact:true,result,
   burst:!!result?.removed?.length,start:performance.now()}
 stats();belt()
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
 if(el.dataset.issue!==undefined)return issueDetails(Number(el.dataset.issue))
 if(el.dataset.response)return handleIssue(Number(el.dataset.slot),el.dataset.response)
 if(el.dataset.item!==undefined)return invoice(Number(el.dataset.item))
 if(cmd==='pass')return purchase(-1)
 if(cmd.startsWith('buy'))return purchase(Number(cmd.slice(3)))
 if(cmd==='finish-incident')return finishIncident()
 if(cmd==='confirm-incident')return resolveIncident()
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
