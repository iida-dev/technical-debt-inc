import {assets,bosses,chapters,crew} from './content.mjs'
import {start,encounter,act,until,forecast,options,advance,weekly,length,stock,order,expense,settleNext} from './guild.mjs'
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
let s,failed=false,scene={},timer,last=0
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
 show(badge(id)+'　'+a.name,'<p>'+a.description+'。獲得後から最後まで有効。</p><h3>危機への備え</h3>'+
 bosses.map((b,i)=>row(b.title,(b.block[id]?'章頭の負債 '+signed(-b.block[id])+' ／ ':'')+(a.shield[i]?'被害 '+signed(-a.shield[i]):'―'))).join('')+
 '<small>章頭の負債に効くのは、前章までに手に入れた資産だけです。被害軽減は今章の途中からでも間に合います。仕事の発動条件は固定費や他の資産の効果を加える前に判定します。</small>')
}
function notes(){
 show('飯田の仕事ノート','<p>僕は請求ソフト「ひとふで」の開発者。旧基盤が止まるまで全3章。毎週、仕事をひとつ選ぶ。</p>'+
 '<p>HPか残金がゼロで終了。増減は固定費と資産を反映済み。資産の絵を押すと効果を読めます。</p>'+
 '<small>通常週の固定費 '+weekly+'万円。負債25ごとに作業の消耗+1、32ごとに保守費+1万円。危機では固定費を保守収入で相殺。</small>'+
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
 show('入社初日　負債42からの出発',crew.map((p,i)=>'<div class="row"><canvas width="27" height="27" data-person="'+i+'"></canvas><span>'+p.name+'　'+p.role+'<small>'+p.line+'</small></span></div>').join('')+
 '<p>一週間にひとつ、僕の仕事を選ぶ。HPと会社の残金を守って全3章を越えよう。</p><small>毎章3週目の後は設備投資会議。負債を抱えていても大丈夫。章の初めに危機が予告され、負債が増えます。同僚の仕事が終わったら僕の番。3択は固定費込みです。</small>')
 $('sheet').querySelectorAll('canvas').forEach((el,i)=>portrait(el,i))
 $('sheet').lastElementChild.textContent='席につく'
}
function log(){
 return s.log.slice().reverse().map(r=>{
   const extra=[]
   if(r.boss)extra.push('攻撃 '+r.boss.base+' ＋ 負債 '+r.boss.extra+' → 被害 '+r.boss.power)
   if(r.opening)extra.push('予告 ・ '+r.opening.title+'　負債 +'+r.opening.added)
   if(r.side)extra.push(crew[r.side.who].name+' ・ '+r.side.title+' '+delta(r.side))
   if(r.order)extra.push('経費 ・ '+r.order.label+(r.order.money?delta(r.order):''))
   return row((r.turn+1)+'週　'+r.title+'<small>'+r.label+' '+(r.asset?'・'+assets[r.asset].name:'')+'</small>'+extra.map(t=>'<small>'+t+'</small>').join(''),delta(r))
 }).join('')
}
function threat(){
 const f=forecast(s)
 show(bosses[act(s)].title,'<p>現在の想定被害　'+f.power+'</p>'+
 row(s.opening.issue,'負債 +'+s.opening.shock)+
 s.opening.steps.map(v=>row(assets[v.id].name,'負債 '+signed(-v.blocked))).join('')+
 '<small>負債6につき攻撃+1。80を超えた分はさらに4につき+1（各切り上げ）。3択の「被害→」は選択直後の見込みです。</small>'+
 row('章頭に確定した負債','+'+s.opening.added)+'<h3>章末の見込み</h3>'+row('基本被害',f.base)+row('現在の負債 '+s.debt,'+'+f.extra)+
 f.steps.map(v=>row(assets[v.id].name,'被害 '+signed(-v.value))).join('')+
 '<small>自力で対応すると被害分のHPを消費。外注なら1.35倍の万円。一部停止ならHP32%分と費用42%分、負債+4。端数は切り上げます。</small>'+
 '<h3>今章に効く資産</h3>'+Object.entries(assets).filter(([,a])=>a.shield[act(s)]>0).sort((a,b)=>b[1].shield[act(s)]-a[1].shield[act(s)]).map(([id,a])=>
 row((s.owned.includes(id)?'✓ ':'')+a.name,'−'+a.shield[act(s)])).join(''))
}
function delta(c,preview=""){
 const fields=[[c.hp,'HP',''],[c.money,'','万'],[c.debt,'負債','']]
 return '<small>'+fields.map(([n,a,b],i)=>n?'<span class="'+((i===2?-n:n)>0?'gain':'loss')+'">'+a+signed(n)+b+'</span>':'').join(' ')+
 (c.fatal?'<b class="loss">終了</b>':'')+(!c.hp&&!c.money&&!c.debt?'消耗なし':'')+preview+'</small>'
}
function say(who,title,text){
 $('story').innerHTML='<canvas width="27" height="27"></canvas><div><h2>'+title+'</h2><p><b>'+crew[faces[who]].name+'　</b>'+text+'</p></div>'
 portrait($('story').querySelector('canvas'),faces[who])
}
function stats(state){
 $('stats').innerHTML=[[state.hp,'HP',100,'#ff717e'],[state.cash,'残金',120,'#ffcf68'],[state.debt,'負債',160,'#bc8bff']].map(([v,label,max,col],i)=>
 '<div><span class="heading">'+icon(i)+label+'<strong>'+v+(i===1?'万':'')+'</strong></span><div class="track"><i style="background:'+col+';width:'+Math.min(100,v/max*100)+'%"></i></div></div>').join('')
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
 row('今章の想定被害',forecast(s).power+' → '+forecast(check).power)+
 (item.asset?bosses.map((b,j)=>row(b.title,'被害 '+signed(-item.shield[j])+(j>act(s)&&b.block[item.asset]?' ／ 章頭の負債 '+signed(-b.block[item.asset]):''))).join(''):delta({hp:item.hp,debt:-item.remove,money:-item.price}))+hint+
 (item.allowed?button('buy'+i,'申請する　'+item.price+'万円'):'<p>残金か効果が足りないため申請できません。</p>'))
 $('sheet').lastElementChild.textContent='会議に戻る'
}
function settle(index){
 const prior=s.debt
 if(!order(s,index))return
 dialog.close();save();render()
 if(!scene.impact){scene.from=prior;scene.to=s.debt}
}
function render(showEnding=true){
 clearTimeout(timer)
 const event=encounter(s),b=bosses[act(s)],f=forecast(s)
 scene={status:'ひとふで',boss:!!event.boss,monsterId:b.monster,actor:faces[event.who],power:f.power,start:performance.now()}
 document.querySelector('time').textContent='ACT '+(act(s)+1)+'　'+(s.turn%length+1)+' / '+length
 stats(s);belt()
 $('warning').className=event.boss||s.debt>80?'danger':''
 $('warning').innerHTML='<span>◆ '+b.title+'</span><span>'+(until(s)?'あと'+until(s)+'週':'今週')+'　負債攻撃 +'+f.extra+' ／ 被害 '+f.power+' ›</span>'
 $('choices').className=''
 if(s.end){
   if(showEnding)return epilogue()
   $('warning').className=''
   $('warning').innerHTML='<span>◆ END　'+ends[s.end][0]+'</span><span>仕事の記録 ›</span>'
   $('belt').innerHTML=button('replay','▶　エンディングをもう一度')
   const [title,text]=ends[s.end]
   const last=s.log.at(-1)
   const quiet=['いつもの朝','異常なし、ログ一行','少しぬるいコーヒー']
   say(3,s.end==='quiet'?quiet[last.index]:title,text)
   $('choices').innerHTML=button('new','別の会社人生へ　▶',true)+button('same','同じシードで再挑戦')+button('record','仕事の記録　#'+s.seed)
   return
 }
 if(s.meeting)return shop()
 if(s.pending){
   const before={hp:s.hp,cash:s.cash,debt:s.debt}
   const phase=s.pending
   const report=settleNext(s)
   save()
   if(phase==='act')return announceAct(report,before)
   if(report)return coworker(report,before)
 }
 const side=s.side
 if(side||s.boost){
   const line=document.createElement('button')
   line.className='team'
   line.dataset.cmd=side?'side':'bag'
   line.textContent=(s.boost?'IDE ⚡ ':'')+(side?side.title+' 済 ›':'次の開発を短縮')
   $('belt').querySelectorAll('.bag')[1]?.remove()
   $('belt').append(line)
 }
 const safe=['更新したけど、いつも通り印刷できてるよ。','引き継ぎは済んでる。今日は送別会だね。','朝の印刷、もう終わってる。コーヒー飲む？']
 say(event.who,event.title,event.boss&&!f.power?safe[act(s)]:event.text)

 $('choices').innerHTML=options(s).map((c,i)=>{
   const name=c.asset&&assets[c.asset].name
   const next=event.boss?f:forecast({...s,debt:s.debt+c.debt,owned:c.asset?[...s.owned,c.asset]:s.owned})
   const preview=next.power===f.power?'':'<b class="'+(next.power<f.power?'gain':'loss')+'">被害→'+next.power+'</b>'
   return '<div class="choice '+(c.fatal?'fail':'')+'"><button data-choice="'+i+'"><i>'+(i+1)+'</i><span><strong>'+c.label+'</strong>'+
    (name&&name!==c.label?'<em>＋'+name+'</em>':'')+delta(c,preview)+'</span></button>'+(name?assetButton(c.asset):'')+'</div>'
 }).join('')
}
function thought(r){
 if(r.boss)return r.boss.power===0?'……よし。電話、鳴らへんな。':r.index===1?'請求書の桁、ひとつ多くない？':r.index===2?'「一時的に停止」。いつまでやろ。':'朝焼け、会社から見るの何回目や。'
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
// Every sequence shows a transaction already saved by the engine.
// A skip only finishes the current sequence, never the next person's turn.
function animate(steps){
 $('choices').className='running'
 function next(){
   const step=steps.shift()
   if(!step)return render()
   const {title,who=3,text,from,to,hot,ms=950}=step
   scene={...scene,actor:faces[who],banner:title,from,to,ms,impact:true,
     absorb:step.absorb,result:step.result,burst:!!hot,power:step.power??scene.power,start:performance.now()}
   stats(step.stats||s)
   belt(hot)
   say(who,title,text)
   $('choices').innerHTML=step.body+button('skip','次へ　▶')
   timer=setTimeout(next,matchMedia('(prefers-reduced-motion:reduce)').matches?180:ms)
 }
 next()
}
function announceAct(f,before){
 const chapter=act(s)+1
 const change=(added,previous)=>({
   from:f.prior+previous,to:f.prior+added,stats:{...before,debt:f.prior+added},
   body:'<h2>負債 '+f.prior+' → '+(f.prior+added)+'</h2><p>'+f.title+'まであと6週</p>'
 })
 $('warning').innerHTML='<span>◆ ACT '+chapter+'　危機の予告</span><span>あと6週</span>'
 const steps=[
   {...change(0,0),title:'ACT '+chapter+'　'+chapters[act(s)],who:0,
     text:'6週後に「'+f.title+'」や。飯田、今のうちに頼むで。',ms:1600},
   {...change(f.shock,0),title:f.issue+'　負債 +'+f.shock,
     text:'昨日まで動いてたのに。今日から、全部手直しか……。',ms:1650}
 ]
 for(const v of f.steps)steps.push({...change(v.added,v.added+v.blocked),title:assets[v.id].name+'　負債 '+signed(-v.blocked),
   hot:v.id,text:v.blocked>0?'あの時の仕込みで、直す場所が減った！':'あのマクロ、誰にも引き継げてない……。'})
 animate(steps)
}
function coworker(r,before){
 const change=(label,a,b)=>a===b?'':label+' '+a+' → '+b
 const lines=[change('HP',before.hp,s.hp),change('残金',before.cash,s.cash),change('負債',before.debt,s.debt)]
 $('warning').innerHTML='<span>◆ '+bosses[act(s)].title+'</span><span>あと'+until(s)+'週 ・ 被害 '+forecast(s).power+' ›</span>'
 animate([{title:r.title,who:r.who,text:r.text,from:before.debt,to:s.debt,hot:r.ids[0],ms:1550,
   body:'<h2>'+crew[r.who].name+'の仕事</h2>'+delta(r)+'<p>'+lines.filter(Boolean).join('　')+'</p>'}])
}
function play(i){
 const before={hp:s.hp,cash:s.cash,debt:s.debt}
 const r=advance(s,i)
 save()
 const steps=[]
 const body='<h2>'+r.label+'</h2>'+delta(r)
 if(r.boss){
   const {base,extra}=r.boss
   steps.push({title:'負債を吸収！　攻撃 +'+extra,absorb:extra,power:base+extra,
     text:before.debt>80?'あの場しのぎ、全部まとめて今日返すんか……。':'直しといた分だけ、軽く済んだか。',
     ms:1450,stats:before,body:'<h2>基本 '+base+' ＋ <span class="loss">負債 '+extra+'</span> ＝ '+(base+extra)+'</h2><p>蓄積した負債 '+before.debt+' が攻撃に加算</p>'})
   for(const v of r.boss.steps)steps.push({title:assets[v.id].name+'　被害 '+signed(-v.value),
     hot:v.id,power:v.power,text:'残る被害は '+v.power+'。',ms:500,stats:before,body})
 }else if(r.ids.length){
   steps.push({title:r.ids.length>2?assets[r.ids[0]].name+' ほか計'+r.ids.length+'個発動':r.ids.map(id=>assets[id].name).join(' × '),
     hot:r.ids[0],text:'積み重ねた工夫が、今週も効いてる。',ms:560,stats:before,body})
 }
 steps.push({title:r.asset?'獲得　'+assets[r.asset].name:r.boss&&!r.boss.power?'被害ゼロ':r.label,
   text:thought(r),hot:r.asset,from:before.debt,to:s.debt,result:r,body})
 animate(steps)
}
// A last exchange at the office, then a close-up of what Iida left behind.
function epilogue(){
 const last=s.log.at(-1)
 const [title]=ends[s.end]
 const [clock,who,line,reply]={
   quiet:['08:59',1,'飯田くん、印刷しといたよ。いつものとこ。','……よし。'],
   survived:['09:00',0,'一枚目、出たで！ 飯田、今日はもう帰れ。','朝日って、モニター越しでもまぶしいな。'],
   partial:['09:12',1,'空いた欄、今日は僕が手で書いとくよ。','印刷はできた。一本、電話をかけなきゃ。'],
   closed:['18:00',0,'最後の給料、振り込んだで。鍵、閉めよか。','バックアップの名前に、明日の日付を入れかけた。'],
   burnout:['19:40',1,'引き継ぎ、読んだよ。あとは僕に任せて。','社員証って、こんなに軽かったんや。']
 }[s.end]
 const memory=last.boss?'基本 '+last.boss.base+' ＋ 負債 '+last.boss.extra+' → 被害 '+last.boss.power:'最後の仕事　'+last.label
 const cleaned=s.log.reduce((n,r)=>n+Math.max(0,-r.debt)+(r.order?.debt?-r.order.debt:0),0)
 function cut(index){
   clearTimeout(timer)
   if(index===2)return render(false)
   scene={film:index?'detail':'office',start:performance.now(),next:()=>cut(index+1)}
   $('warning').className='credits'
   $('warning').innerHTML='<span>EPILOGUE　／　'+s.log.length+'週目</span><span>'+clock+'</span>'
   $('belt').innerHTML='<span class="gold">'+memory+'</span>'
   say(index?3:who,index?title:last.title,index?reply:line)
   $('choices').className='running credits'
   $('choices').innerHTML='<small>技術的負債株式会社　／　飯田の仕事ノート</small><h2>'+ (index?title:clock)+'</h2><p>'+(index?'開発資産 '+s.owned.length+'件　解消した負債 '+cleaned:'第'+s.log.length+'週　'+last.label)+'</p>'+button('continue',index?'仕事を終える　▶':'次へ　▶')+button('skip','演出をスキップ')
   timer=setTimeout(scene.next,index?4100:3000)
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
 if(scene.impact){if(cmd==='skip'||cmd==='screen')render();return}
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
else render()
requestAnimationFrame(frame)
