import {assets,bosses,chapters,crew,incidents} from './content.mjs'
import {start,encounter,act,until,debtLoad,incidentPlan,openIncident,respond,closeIncident,unresolvedIssues,options,advance,weekly,length,stock,order,expense,settleNext} from './guild.mjs'
import {draw,portrait} from './paint.js'

const $=id=>document.getElementById(id)
const dialog=document.querySelector('dialog')
const key='on-call-v3'
const fit=new ResizeObserver(([entry])=>{
 const {width,height}=entry.contentRect
 if(width)$('office').height=Math.min(384,Math.max(150,Math.round(384*height/width)))
})
fit.observe($('screen'))
const faces=[0,1,0,2]
const signed=n=>n>0?'+'+n:String(n)
const button=(cmd,text,primary=false)=>'<button data-cmd="'+cmd+'" class="action '+(primary?'primary':'')+'">'+text+'</button>'
const badge=(id,hot=false)=>'<span class="asset '+(hot?'hot':'')+'">'+assets[id].icon+'</span>'
const assetButton=id=>'<button data-asset="'+id+'" aria-label="'+assets[id].name+'の効果">'+badge(id)+'</button>'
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
 ['..yyyy..','.ywwyyy.','yygyygyy','yyggggyy','yygyygyy','.yyyyyy.','..gggg..'],
 ['..pppp..','.pwwppp.','pppppppp','pkppkppp','pppppppp','p.pp.pp.']
]
function icon(i){
 const colors={r:'#ff717e',w:'#fff6db',y:'#ffdb68',g:'#c17a37',p:'#c498ff',k:'#130c26'}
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
function assetInfo(id){
 const a=assets[id]
 const responses=incidents.flatMap(({issues})=>issues
   .filter(v=>v.fast===id||v.auto===id)
   .map(v=>row(v.name,v.auto===id?'自動解決':'根本修正 最大2時間短縮'))).join('')
 const progress=id==='ci'&&s.owned.includes(id)?row('現在のダメージ軽減',s.automation||0):''
 show(badge(id)+'　'+a.name,'<p>'+a.description+'。獲得後から最後まで有効。</p>'+progress+responses)
}
function notes(){
 show('飯田の仕事ノート','<p>僕は請求ソフト「ひとふで」の開発者。旧基盤が止まるまで全3章。毎週、仕事をひとつ選ぶ。</p>'+
 '<p>HPか残金がゼロで終了。増減は固定費と資産を反映済み。資産の絵を押すと効果を読めます。</p>'+
 '<small>通常週の固定費 '+weekly+'万円。HPを使う仕事では負債6ごとに追加ダメージ+1。負債30を超えた分は8ごとにさらに+1。保守費は負債16ごとに+1万円。負債32で開発、48で大がかりな改善に制限がかかります。負債を削るか、開発資産を使うと再び選べます。</small>'+
 button('people','飯田の入社日')+button('boss','次の危機の内訳')+button('route','全3章の予定')+
 '<h3>今回の記録　#'+s.seed+'</h3><small>'+(failed?'保存できません':'自動保存中')+' ／ 会社・期限は架空です。</small>'+
 button('reset','やり直す・シード指定')+log())
}
function welcome(){
 if(s.pending){
   scene={status:'入社初日',start:performance.now(),actor:2}
   stats(s);belt()
   document.querySelector('time').textContent='ACT 1'
   $('warning').textContent='入社初日'
   $('choices').innerHTML=''
   say(3,'入社初日','今日から、僕もこの会社のプログラマだ。')
 }
 show('入社初日',crew.map((p,i)=>'<div class="row"><canvas width="27" height="27" data-person="'+i+'"></canvas><span>'+p.name+'　'+p.role+'<small>'+p.line+'</small></span></div>').join('')+
 '<p>一週間にひとつ、僕の仕事を選ぶ。HPと会社の残金を守って全3章を越えよう。</p><small>毎章3週目の後は設備投資会議。負債が増えるほど通常業務が重くなり、障害の根本修正に時間がかかります。章の初めに危機が予告され、負債が増えます。3択は固定費込みです。</small><p class="gold">'+finalNotice+'</p>')
 $('sheet').querySelectorAll('canvas').forEach((el,i)=>portrait(el,i))
 $('sheet').lastElementChild.textContent='席につく'
}
function log(){
 return s.log.slice().reverse().map(r=>{
   const extra=[]
   if(r.boss?.unresolved)extra.push('未解決 '+r.boss.unresolved.length+'件 ／ 応急処置の負債 +'+r.boss.patchDebt)
   if(r.opening)extra.push('予告 ・ '+r.opening.title+'　負債 +'+r.opening.added)
   if(r.side)extra.push(crew[r.side.who].name+' ・ '+r.side.title+' '+delta(r.side))
   if(r.order)extra.push('経費 ・ '+r.order.label+(r.order.money?delta(r.order):''))
   return row((r.turn+1)+'週　'+r.title+'<small>'+r.label+' '+(r.asset?'・'+assets[r.asset].name:'')+'</small>'+extra.map(t=>'<small>'+t+'</small>').join(''),delta(r))
 }).join('')
}
const finalNotice='最終章は旧ランタイムの復旧が必須。負債59以下で根本修正するか、第3章の設備投資会議でアオバを確保して本番を切り替える。'
function chainNotice(plan){
 const {chain}=plan
 return plan.issues[chain.source].name+'を解決せずに'+chain.after+'時間経つか対応を終えると「'+chain.issue.name+'」が発生。'+assets[chain.prevent].name+'で防げます。'
}
function threat(){
 const plan=incidentPlan(s)
 show(bosses[act(s)].title,'<p>対応時間 '+plan.hours+'時間。負債10ごとに根本修正が1時間延びます。</p>'+
 '<p>'+chainNotice(plan)+'</p>'+
 plan.issues.map(issue=>row(issue.name,issue.critical?'要復旧 ／ 未対応で敗北':lossText(issue.loss))).join('')+
 '<p class="gold">'+finalNotice+'</p>')
}
function delta(c){
 const fields=[[c.hp,'HP',''],[c.money,'','万'],[c.debt,'負債','']]
 return '<small>'+fields.map(([n,a,b],i)=>n?'<span class="'+((i===2?-n:n)>0?'gain':'loss')+'">'+a+signed(n)+b+'</span>':'').join(' ')+
 (c.fatal?'<b class="loss">終了</b>':'')+(!c.hp&&!c.money&&!c.debt?'増減なし':'')+'</small>'
}
function lossText(loss){
 return [loss.hp?'HP −'+loss.hp:'',loss.money?'残金 −'+loss.money+'万':'',loss.debt?'負債 +'+loss.debt:'',
   loss.sales?'以降の売上 −'+loss.sales+'万／週':''].filter(Boolean).join(' ／ ')
}
function say(who,title,text){
 $('story').innerHTML='<canvas width="27" height="27"></canvas><div><h2>'+title+'</h2><p><b>'+crew[faces[who]].name+'　</b>'+text+'</p></div>'
 portrait($('story').querySelector('canvas'),faces[who])
}
function stats(state){
 $('stats').innerHTML=[[state.hp,'HP',100,'#ff717e'],[state.cash,'残金',180,'#ffcf68'],[state.debt,'負債',160,'#bc8bff']].map(([v,label,max,col],i)=>
 '<div'+(i===2&&v?' class="debt-open"':'')+'><span class="heading">'+icon(i)+label+'<strong>'+v+(i===1?'万':'')+'</strong></span><div class="track"><i style="background:'+col+';width:'+Math.min(100,v/max*100)+'%"></i></div></div>').join('')
}
function belt(hot){
 $('belt').innerHTML='<button class="bag" data-cmd="bag">資産 '+s.owned.length+' ›</button>'+
 (s.owned.map(id=>assetButton(id)).join('')||'<button class="bag" data-cmd="bag">選択肢のアイコンで効果を確認</button>')
 if(hot)$('belt').querySelector('[data-asset="'+hot+'"] span')?.classList.add('hot')
}
function sideNote(){
 const side=s.side
 if(!side)return
 show(side.title,'<p>'+crew[side.who].name+'「'+side.text+'」</p>'+row('同僚の仕事',delta(side))+'<small>この増減は反映済みです。飯田の選択には含まれません。</small>')
}
function shop(){
 const items=stock(s)
 scene.actor=0
 say(0,'設備投資会議 ・ 1点まで',s.cash>=50?'現金があるうちに使おうや！ 何が欲しい？':'まだ経費は切れる。来週の支払いも忘れんなよ。')
 $('choices').className='shop'
 $('choices').innerHTML=items.map((item,i)=>{
   const desc=item.asset?item.description:item.hp?'HP +'+item.hp:item.remove?'負債 −'+item.remove:'効果なし'
   return '<button class="item" data-item="'+i+'"><b>'+item.name+'</b><strong class="'+(item.allowed?'gold':'loss')+'">'+item.price+'万</strong><small>'+desc+'</small></button>'
 }).join('')+button('pass','今回は見送り　／　次週の基本支出 '+expense(s)+'万')
}
function invoice(i){
 const item=stock(s)[i]
 if(!item)return
 const check={...s,owned:item.asset?[...s.owned,item.asset]:s.owned,debt:s.debt-item.remove}
 const left=s.cash-item.price
 const hint=left>0&&left<=expense(check)?'<p class="loss">固定費と保守費を払うには、次週の入金が必要です。</p>':''
 show(item.name,'<p>'+(item.description||'今すぐ精算')+'</p>'+row('購入後の残金',left+'万')+
 row('次週の基本支出',expense(check)+'万')+
 (item.remove?row('根本修正の追加時間',debtLoad(s).hours+' → '+debtLoad(check).hours+'時間'):'')+
 (item.asset?'':delta({hp:item.hp,debt:-item.remove,money:-item.price}))+hint+
 (item.allowed?button('buy'+i,'申請する　'+item.price+'万円'):'<p>残金か効果が足りないため申請できません。</p>'))
 $('sheet').lastElementChild.textContent='会議に戻る'
}
function settle(index){
 const before={hp:s.hp,cash:s.cash,debt:s.debt}
 if(!order(s,index))return
 dialog.close()
 const r=s.log.at(-1).order
 animate([{title:'設備投資会議',who:0,text:r.label,from:before.debt,to:s.debt,
   body:row('最終結果',delta(r))}])
}
function render(showEnding=true){
 const event=encounter(s),b=bosses[act(s)]
 scene={status:'ひとふで',boss:!!event.boss,monsterId:b.monster,actor:faces[event.who],start:performance.now()}
 document.querySelector('time').textContent='ACT '+(act(s)+1)+'　'+(s.turn%length+1)+' / '+length
 stats(s);belt()
 $('warning').className=event.boss||s.debt>80?'danger':''
 $('warning').innerHTML='<span>◆ '+b.title+'</span><span>'+(until(s)?'あと'+until(s)+'週':'今週')+' ›</span>'
 $('choices').className=''
 if(s.end){
   if(showEnding)return epilogue()
   $('warning').className=''
   $('warning').innerHTML='<span>◆ END　'+ends[s.end][0]+'</span><span>仕事の記録 ›</span>'
   $('belt').innerHTML=button('replay','▶　エンディングをもう一度')
   const [title,text]=ends[s.end]
   say(3,title,text)
   const debt=s.debt?'<p class="loss">残存負債 '+s.debt+'。</p>':'<p class="gain">残存負債 0</p>'
   $('choices').innerHTML=debt+button('new','別の会社人生へ　▶',true)+button('same','同じシードで再挑戦')+button('record','仕事の記録　#'+s.seed)
   return
 }
 if(s.meeting)return shop()
 if(s.pending){
   const before={hp:s.hp,cash:s.cash,debt:s.debt}
   const phase=s.pending
   const report=settleNext(s)
   if(phase==='act')return announceAct(report,before)
   if(report)return coworker(report,before)
   save()
 }
 if(event.boss)return renderIncident(event)
 const side=s.side
 if(side||s.boost){
   const line=document.createElement('button')
   line.className='team'
   line.dataset.cmd=side?'side':'bag'
   line.textContent=(s.boost?'IDE ⚡ ':'')+(side?side.title+' 済 ›':'次の開発を短縮')
   $('belt').querySelectorAll('.bag')[1]?.remove()
   $('belt').append(line)
 }
 say(event.who,event.title,event.text)
 $('choices').innerHTML=options(s).map((c,i)=>{
   const name=c.asset&&assets[c.asset].name
   const names=c.ids.map(id=>assets[id].name).join(' ・ ')
   const effects=names||c.escape?'<small class="applied">'+[names,c.escape?'固定費を賄い、追加の保守費なし':''].filter(Boolean).join(' ／ ')+'</small>':''
   const figures=c.locked?'<small class="loss">選択不可 ／ 負債 '+(c.limit-1)+'以下で解除</small>':delta(c)+effects
   return '<div class="choice '+(c.fatal||c.locked?'fail':'')+'"><button data-choice="'+i+'" '+(c.locked?'disabled':'')+'><i>'+(i+1)+'</i><span><strong>'+c.label+'</strong>'+
    (name&&name!==c.label?'<em>＋'+name+'</em>':'')+figures+'</span></button>'+(name?assetButton(c.asset):'')+'</div>'
 }).join('')
}
const modes={root:'根本修正',patch:'応急処置',leave:'放置',auto:'自動解決',migrate:'アオバへ本番切り替え'}
function renderIncident(event){
 const state=openIncident(s)
 save()
 const plan=incidentPlan(s)
 const open=plan.issues.filter((_,i)=>!state.actions[i]||state.actions[i].mode==='leave').length
 scene.issues=open
 $('warning').innerHTML='<span>◆ 障害対応</span><span>残り '+state.remaining+'時間 ／ 未解決 '+open+'件 ›</span>'
 const source=state.actions[plan.chain.source]
 const prevented=s.owned.includes(plan.chain.prevent)
 const notice=plan.chainActive?'連鎖障害が発生。':prevented?assets[plan.chain.prevent].name+'で連鎖を防止。':
   source&&source.mode!=='leave'?'連鎖を回避。':plan.issues[plan.chain.source].name+'を残すと、あと'+
     Math.max(0,plan.chain.after-plan.hours+state.remaining)+'時間か終了時に障害が連鎖。'
 say(event.who,event.title,notice)
 $('choices').className='incident'
 $('choices').innerHTML=plan.issues.map((issue,i)=>{
   const a=state.actions[i]
   const status=a?(a.id&&a.mode==='auto'?assets[a.id].name+'で自動解決':modes[a.mode]):issue.critical?'要復旧 ／ 未対応で敗北':lossText(issue.loss)
   return '<button class="item'+(issue.critical?' critical':'')+'" data-issue="'+i+'" '+(a?'disabled':'')+'><b>'+issue.name+'</b><small>'+status+'</small></button>'
 }).join('')+button('finish-incident','対応を終える',true)
}
function issueDetails(i){
 const issue=incidentPlan(s).issues[i]
 if(!issue||s.incident.actions[i])return
 const time=issue.time+issue.extra-issue.discount
 const action=(mode,label,hours,locked=false)=>'<button class="action" data-response="'+mode+'" data-index="'+i+'" '+(locked||hours>s.incident.remaining?'disabled':'')+'>'+label+'</button>'
 show(issue.name,'<p>残り '+s.incident.remaining+'時間</p>'+
 row('根本修正の内訳',issue.time+'時間 ＋ 負債 '+issue.extra+'時間')+
 (issue.discount?row(assets[issue.fast].name,'−'+issue.discount+'時間'):'')+
 action('root',issue.rootLocked?'根本修正不可 ／ 負債'+issue.limit+'以下が必要':'根本修正 ／ '+time+'時間',time,issue.rootLocked)+
 (issue.critical?'<p class="loss">応急処置不可。未対応のまま終了すると敗北。</p>':action('patch','応急処置 ／ 1時間・負債 +'+issue.patch,1))+
 (issue.canMigrate?action('migrate',modes.migrate+' ／ 2時間',2):issue.critical?'<small>新基盤アオバがあれば、2時間で本番を切り替えられます。</small>':'')+
 action('leave','放置 ／ 0時間',0)+row('未解決の影響',lossText(issue.loss)))
 $('sheet').lastElementChild.textContent='障害一覧に戻る'
}
function handleIssue(i,mode){
 const issue=incidentPlan(s).issues[i]
 const before=s.debt
 const r=respond(s,i,mode)
 if(!r)return
 dialog.close()
 animate([{title:modes[mode],text:issue.name,hot:r.id,from:before,to:s.debt,
   body:row('使った時間',r.hours+'時間')+
     (r.id?row(assets[r.id].name,mode==='migrate'?'本番を切り替え':'−'+issue.discount+'時間'):'')+
     (r.newIssue?row('新たな障害',r.newIssue):'')+
     (mode==='leave'?row('終了時に適用',lossText(issue.loss)):row('最終結果',delta(r)))}])
}
function finishIncident(){
 const unresolved=unresolvedIssues(s)
 show('障害対応を終える',unresolved.map(issue=>row(issue.name,issue.critical?'未対応のため敗北':lossText(issue.loss))).join('')+
   button('confirm-incident','終了を確定',true))
 $('sheet').lastElementChild.textContent='障害一覧に戻る'
}
function resolveIncident(){
 const before=s.debt
 const r=closeIncident(s)
 if(!r)return
 dialog.close()
 animate([{title:r.label,text:r.boss.critical?'必要な請求基盤を復旧できなかった。':r.boss.unresolved.length?'未解決の障害による影響を確認しよう。':'すべての障害を解決できた。',from:before,to:s.debt,result:r,
   body:row('最終結果',delta(r))+(r.boss.sales?row('以降の売上','−'+r.boss.sales+'万／週'):'')+
     row('未解決',r.boss.unresolved.length+'件')+(r.boss.critical?'<p class="loss">重大障害が未対応のため敗北。</p>':'')}])
}
function thought(r){
 if(r.side?.key==='rescue')return 'そのコードは嫌いや。でも今日、会社を救ったのは腐佐田さんや。'
 if(r.side?.key==='paste'&&r.debt < -r.side.debt)return '腐佐田さんが貼るより、僕が消すほうが速かった。'
 if(r.side?.key==='paste'&&!r.side.debt)return '保存した瞬間に止まった。仕込んでよかった。'
 if(r.side?.key==='chair')return '社長、椅子はふかふかやけど、通帳はぺらぺらですよ。'
 if(r.side?.key==='bonus')return '賞与の通知、テストが全部通ったときと同じ色や。'
 if(r.asset)return assets[r.asset].description+'。来週の僕に、置いとこう。'
 if(r.ids.includes('ai')&&r.ids.includes('review'))return '生成、一秒。レビュー、二時間。危ないとこやった。'
 if(r.debt>0&&r.money>18)return '「仮」のフォルダ、もう三回も決算を越えてる。'
 if(r.debt<=-4)return '一画面に収まった……スクロールせんでええんや。'
 if(r.debt<0)return 'ふふ……消した行のほうが多い。いい週や。'
 if(r.debt>0)return '「後で直す」って書いた僕へ。いつやねん。'
 if(r.hp>0)return '明るいうちに帰ると、駅までの道が違って見える。'
 return r.money>0?'入金の通知。社長の肩が少し下がった。':'動いた。来週も同じように動いてくれ。'
}
// Persist the result screen with the transaction so a reload cannot apply it twice.
function animate(steps){
 s.presentation=steps
 save()
 present()
}
function present(){
 const {title,who=3,text,from,to,hot,ms=850,result,stats:display,body}=s.presentation[0]
 scene={...scene,actor:faces[who],banner:title,from,to,ms,impact:true,
   result,burst:!!hot,start:performance.now()}
 stats(display||s)
 belt(hot)
 say(who,title,text)
 $('choices').className='running'
 $('choices').innerHTML='<div class="result-details">'+body+'</div>'+button('next','次へ　▶',true)
}
function nextResult(){
 s.presentation.shift()
 if(s.presentation.length){save();return present()}
 delete s.presentation
 save()
 render()
}
function announceAct(f,before){
 const chapter=act(s)+1
 const change=(added,previous)=>({
   from:f.prior+previous,to:f.prior+added,stats:{...before,debt:f.prior+added},
   body:'<h2>負債 '+f.prior+' → '+(f.prior+added)+'</h2><p>'+f.title+'まであと6週</p>'+(chapter===3?'<p class="gold">'+finalNotice+'</p>':'')
 })
 $('warning').innerHTML='<span>◆ ACT '+chapter+'　危機の予告</span><span>あと6週</span>'
 const steps=[
   {...change(0,0),title:'ACT '+chapter+'　'+chapters[act(s)],who:0,
     text:'6週後に「'+f.title+'」や。飯田、今のうちに頼むで。',ms:2200},
   {...change(f.shock,0),title:f.issue+'　負債 +'+f.shock,
     text:'昨日まで動いてたのに。今日から、全部手直しか……。',ms:2800}
 ]
 animate(steps)
}
function coworker(r,before){
 const change=(label,a,b)=>a===b?'':label+' '+a+' → '+b
 const lines=[change('HP',before.hp,s.hp),change('残金',before.cash,s.cash),change('負債',before.debt,s.debt)]
 $('warning').innerHTML='<span>◆ '+bosses[act(s)].title+'</span><span>あと'+until(s)+'週</span>'
 animate([{title:r.title,who:r.who,text:r.text,from:before.debt,to:s.debt,hot:r.ids[0],ms:2300,
   body:(r.base?row('基本効果',delta(r.base)):'')+(r.ids.length?row('開発資産',r.ids.map(id=>assets[id].name).join('、')):'')+row('最終結果',delta(r))+'<p>'+lines.filter(Boolean).join('　')+'</p>'}])
}
function play(i){
 const before=s.debt
 const r=advance(s,i)
 if(!r)return
 const {base,debtPressure,salesLost,activations,automationGain,enabledBy,preparedIde}=r.details
 const has=c=>c.hp||c.money||c.debt
 const body=row('基本効果（固定費込み）',delta(base))+
   (r.escape?row('段階作業','追加の保守費なし'):'')+
   (has(debtPressure)?row('負債による追加ダメージ・費用',delta(debtPressure)):'')+
   (salesLost?row('未解決障害による売上減','−'+salesLost+'万'):'')+
   activations.map(effect=>row(assets[effect.id].name,delta(effect))).join('')+
   (preparedIde?row(assets.ide.name,'次にダメージを受ける開発を軽減'):'')+
   (automationGain?row(assets.ci.name,'以降の開発・保守ダメージ −'+automationGain):'')+
   (enabledBy.length?row('負債の制限を緩和',enabledBy.map(id=>assets[id].name).join('、')):'')+
   (r.escapeAsset?row(assets[r.escapeAsset].name,'改善の手段を確保'):'')+
   row('最終結果',delta(r))
 animate([{title:r.label,text:thought(r),hot:r.asset||r.ids[0],from:before,to:s.debt,result:r,body}])
}
// A last exchange at the office, then a close-up of what Iida left behind.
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
 const cleaned=s.log.reduce((n,r)=>n+Math.max(0,-r.debt)+(r.order?.debt?-r.order.debt:0),0)
 function cut(index){
   if(index===2)return render(false)
   scene={film:index?'detail':'office',start:performance.now(),next:()=>cut(index+1)}
   $('warning').className='credits'
   $('warning').innerHTML='<span>EPILOGUE　／　'+s.log.length+'週目</span><span>'+clock+'</span>'
   $('belt').innerHTML='<span class="gold">'+memory+'</span>'
   say(index?3:who,index?title:last.title,index?reply:line)
   $('choices').className='running credits'
   $('choices').innerHTML='<small>技術的負債株式会社　／　飯田の仕事ノート</small><h2>'+ (index?title:clock)+'</h2><p>'+(index?'開発資産 '+s.owned.length+'件　削減した負債 '+cleaned:'第'+s.log.length+'週　'+last.label)+'</p>'+button('continue',index?'仕事を終える　▶':'次へ　▶')+button('skip','演出をスキップ')
 }
 cut(0)
}
function restart(seed){
 s=start(seed);save();dialog.close();welcome()
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button')
 if(!el)return
 const cmd=el.dataset.cmd||el.id
 if(cmd==='replay')return epilogue()
 if(scene.film){
   if(cmd==='skip')render(false)
   else if(cmd==='screen'||cmd==='continue')scene.next()
   return
 }
 if(scene.impact){if(cmd==='next')nextResult();return}
 if(el.dataset.issue!==undefined)return issueDetails(Number(el.dataset.issue))
 if(el.dataset.response)return handleIssue(Number(el.dataset.index),el.dataset.response)
 if(cmd==='finish-incident')return finishIncident()
 if(cmd==='confirm-incident')return resolveIncident()
 if(el.dataset.item!==undefined)return invoice(Number(el.dataset.item))
 if(cmd==='pass')return settle(-1)
 if(cmd.startsWith('buy'))return settle(Number(cmd.slice(3)))
 if(cmd==='people')return welcome()
 if(cmd==='side')return sideNote()
 if(el.dataset.asset)return assetInfo(el.dataset.asset)
 if(el.dataset.choice!==undefined)return play(Number(el.dataset.choice))
 if(cmd==='close')return dialog.close()
 if(cmd==='new')return restart()
 if(cmd==='same')return restart(s.seed)
 if(cmd==='seed'){
   const input=$('seed')
   if(input.reportValidity())restart(Number(input.value))
   return
 }
 if(cmd==='reset')return show('今の記録を消して再開しますか？',button('same','同じシード')+button('new','新しいシード')+
 '<label>シード番号<input id="seed" type="number" inputmode="numeric" min="0" max="4294967295" required value="'+s.seed+'"></label>'+button('seed','この番号で始める'))
 if(cmd==='warning'&&s.end)return show('仕事の記録　#'+s.seed,log())
 if(cmd==='warning'||cmd==='boss')return threat()
 if(cmd==='record')return show('仕事の記録　#'+s.seed,log())
 if(cmd==='route')return show('ひとふでの行く先',chapters.map((v,i)=>row('ACT '+(i+1)+'　'+v,'<small>'+bosses[i].title+'</small>')).join(''))
 if(cmd==='bag')return show('開発資産','<p>選択肢の右端のアイコンを押すと、獲得前でも効果を確認できます。</p>'+s.owned.map(id=>row(assets[id].name+'<small>'+assets[id].description+'</small>',assetButton(id))).join(''))
 notes()
})
function frame(t){
 if(t-last>40){
   last=t
   scene.progress=Math.min(1,(t-scene.start)/(scene.ms||850))
   scene.morning=Math.min(1,(t-scene.start)/1700)
   draw($('office'),scene.impact?{...s,end:''}:s,scene,t/1000)
 }
 requestAnimationFrame(frame)
}
dialog.addEventListener('close',()=>{
 if(!dialog.open&&s.pending&&!scene.impact)render()
})
if(!s){s=start();save();welcome()}
else if(s.presentation?.length)present()
else if(!s.turn&&s.pending==='act'&&!s.log.length){
 s.debt=0
 save()
 welcome()
}else render()
requestAnimationFrame(frame)
