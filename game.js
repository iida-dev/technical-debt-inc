import {assets,bosses,chapters,crew} from './content.mjs'
import {start,encounter,act,until,forecast,options,advance,weekly,length,stock,order,expense,colleagues} from './guild.mjs'
import {draw,portrait} from './paint.js'

const $=id=>document.getElementById(id)
const dialog=document.querySelector('dialog')
const key='on-call-v2'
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
let s,failed=false,scene={},sequence=[],timer,last=0
try{
 s=JSON.parse(localStorage.getItem(key))
 if(s&&!Object.hasOwn(s,'preview')){
   if(!s.turn&&!s.log.length)s.debt=0
   s.preview=s.incident
   if(s.incident&&!s.end){
     s.incident=null
     s.incident=forecast(s)
   }
   save()
 }
}catch{failed=true}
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
 show(badge(id)+'　'+a.name,'<p>'+a.description+'。獲得後から最後まで有効。</p>')
}
function notes(){
 show('飯田の仕事ノート','<p>僕は請求ソフト「ひとふで」の開発者。旧基盤が止まるまで全3章。毎週、仕事をひとつ選ぶ。</p>'+
 '<p>HPか残金がゼロで終了。負債が残るほど危機の被害が増えます。負債ゼロでの完走を目指そう。</p>'+
 '<small>通常週の固定費 '+weekly+'万円。負債18ごとに作業の消耗+1、22ごとに保守費+1万円。危機では固定費を保守収入で相殺。</small>'+
 button('people','飯田の入社日')+button('boss','次の危機の内訳')+button('route','全3章の予定')+
 '<h3>今回の記録　#'+s.seed+'</h3><small>'+(failed?'保存できません':'自動保存中')+' ／ 会社・期限は架空です。</small>'+
 button('reset','やり直す・シード指定')+log())
}
function welcome(){
 show('入社初日',crew.map((p,i)=>'<div class="row"><canvas width="27" height="27" data-person="'+i+'"></canvas><span>'+p.name+'　'+p.role+'<small>'+p.line+'</small></span></div>').join('')+
 '<p>一週間にひとつ、僕の仕事を選ぶ。HPと会社の残金を守って全3章を越えよう。</p><small>毎章3週目の後は設備投資会議。見つかった負債は、危機が来るまでに減らそう。差額には固定費と同僚の仕事も含まれます。</small>')
 $('sheet').querySelectorAll('canvas').forEach((el,i)=>portrait(el,i))
 $('sheet').lastElementChild.textContent='席につく'
}
function log(){
 return s.log.slice().reverse().map(r=>{
   const extra=[]
   if(r.side)extra.push(r.side.title+' '+delta(r.side))
   if(r.boss)extra.push('対応前の負債 '+(r.boss.prior+r.boss.added)+' ／ 被害 '+r.boss.power)
   if(r.preview)extra.push(r.preview.issue+' '+signed(r.preview.added))
   if(r.order)extra.push('経費 ・ '+r.order.label+(r.order.money?delta(r.order):''))
   return row((r.turn+1)+'週　'+r.title+'<small>'+r.label+' '+(r.asset?'・'+assets[r.asset].name:'')+'</small>'+extra.map(t=>'<small>'+t+'</small>').join(''),delta(r))
 }).join('')
}
function threat(){
 const f=forecast(s)
 show(bosses[act(s)].title,'<p>現在の想定被害　'+f.power+'</p>'+
 (f.added?row('予告で見つかる負債',signed(f.added)):'')+
 row('基本被害',f.base)+row('残る負債 '+(f.prior+f.added),'+'+f.extra)+
 '<p>負債が残っていると、基本被害に負債の3分の1（切り上げ）が加わります。負債ゼロなら被害もゼロです。</p>'+
 '<small>自力対応は被害分のHP。外注は被害の1.35倍の万円。一部停止はHP32%分と費用42%分、負債+4。端数は切り上げます。</small>')
}
function delta(c){
 const fields=[[c.hp,'HP',''],[c.money,'','万'],[c.debt,'負債','']]
 return '<small>'+fields.map(([n,a,b],i)=>n?'<span class="'+((i===2?-n:n)>0?'gain':'loss')+'">'+a+signed(n)+b+'</span>':'').join(' ')+
 (c.fatal?'<b class="loss">終了</b>':'')+(!c.hp&&!c.money&&!c.debt?'消耗なし':'')+'</small>'
}
function say(who,title,text){
 $('story').innerHTML='<canvas width="27" height="27"></canvas><div><h2>'+title+'</h2><p><b>'+crew[faces[who]].name+'　</b>'+text+'</p></div>'
 portrait($('story').querySelector('canvas'),faces[who])
}
function stats(state){
 $('stats').innerHTML=[[state.hp,'HP',100,'#ff717e'],[state.cash,'残金',120,'#ffcf68'],[state.debt,'負債',160,'#bc8bff']].map(([v,label,max,col],i)=>
 '<div'+(i===2&&v?' class="debt-open"':'')+'><span class="heading">'+icon(i)+label+'<strong>'+v+(i===1?'万':'')+'</strong></span><div class="track"><i style="background:'+col+';width:'+Math.min(100,v/max*100)+'%"></i></div></div>').join('')
}
function belt(hot){
 $('belt').innerHTML='<button class="bag" data-cmd="bag">資産 '+s.owned.length+' ›</button>'+
 (s.owned.map(id=>assetButton(id)).join('')||'<button class="bag" data-cmd="bag">選択肢のアイコンで効果を確認</button>')
 if(hot)$('belt').querySelector('[data-asset="'+hot+'"] span')?.classList.add('hot')
}
function sideNote(){
 const side=colleagues(s)
 if(!side)return
 show(side.title,'<p>'+crew[side.who].name+'「'+side.text+'」</p>'+row('同僚の仕事',delta(side))+'<small>資産の効果を適用する前の値です。今週の3択には同僚の仕事も計上済みです。</small>')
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
 (item.remove?row('今章の想定被害',forecast(s).power+' → '+forecast(check).power):'')+
 (item.asset?'':delta({hp:item.hp,debt:-item.remove,money:-item.price}))+hint+
 (item.allowed?button('buy'+i,'申請する　'+item.price+'万円'):'<p>残金か効果が足りないため申請できません。</p>'))
 $('sheet').lastElementChild.textContent='会議に戻る'
}
function settle(index){
 const prior=s.debt
 if(!order(s,index))return
 dialog.close();save();render()
 scene.from=prior;scene.to=s.debt
}
function render(arrival=false){
 clearTimeout(timer)
 sequence=[]
 const event=encounter(s),b=bosses[act(s)],f=forecast(s)
 scene={status:event.tags?.join(' / ')||'ひとふで',boss:!!event.boss,monsterId:b.monster,actor:faces[event.who],power:f.power,start:performance.now()}
 document.querySelector('time').textContent='ACT '+(act(s)+1)+'　'+(s.turn%length+1)+' / '+length
 stats(s);belt()
 $('warning').className=event.boss?'danger':''
 $('warning').innerHTML='<span>◆ '+b.title+'</span><span>'+(s.end?'記録':(until(s)?'あと'+until(s)+'週':'今週')+(s.preview?' ・ 被害 '+f.power:''))+' ›</span>'
 $('choices').className=''
 if(s.end){
   const [title,text]=ends[s.end]
   const last=s.log.at(-1)
   const quiet=['いつもの朝','異常なし、ログ一行','少しぬるいコーヒー']
   say(3,s.end==='quiet'?quiet[last.index]:title,text)
   const debt=s.debt?'<p class="loss">未解消の負債 '+s.debt+'。'+(s.end==='closed'||s.end==='burnout'?'':'次の担当者に引き継がれます。')+'</p>':'<p class="gain">残った負債 0</p>'
   $('choices').innerHTML=debt+button('new','別の会社人生へ　▶',true)+button('same','同じシードで再挑戦')+button('record','仕事の記録　#'+s.seed)
   return
 }
 if(s.meeting)return shop()
 if(arrival&&s.preview?.turn===s.turn)return reveal(s.preview)
 const side=colleagues(s)
 if(side||s.boost){
   const line=document.createElement('button')
   line.className='team'
   line.dataset.cmd=side?'side':'bag'
   line.textContent=(s.boost?'IDE ⚡ ':'')+(side?side.title+' 込み ›':'次の開発を短縮')
   $('belt').querySelectorAll('.bag')[1]?.remove()
   $('belt').append(line)
 }
 const safe=['更新したけど、いつも通り印刷できてるよ。','引き継ぎは済んでる。今日は送別会だね。','朝の印刷、もう終わってる。コーヒー飲む？']
 say(event.who,event.title,event.boss&&!f.power?safe[act(s)]:event.text)
 if(event.tags?.length)$('story').querySelector('h2').innerHTML+='<small>'+event.tags.join('・')+'</small>'
 $('choices').innerHTML=options(s).map((c,i)=>{
   const name=c.asset&&assets[c.asset].name
   return '<div class="choice '+(c.fatal?'fail':'')+'"><button data-choice="'+i+'"><i>'+(i+1)+'</i><span><strong>'+c.label+'</strong>'+
    (name&&name!==c.label?'<em>＋'+name+'</em>':'')+delta(c)+'</span></button>'+(name?assetButton(c.asset):'')+'</div>'
 }).join('')
}
function thought(r){
 if(r.boss)return r.boss.power===0?'……よし。電話、鳴らへんな。':r.index===1?'請求書の桁、ひとつ多くない？':r.index===2?'「一時的に停止」。いつまでやろ。':'朝焼け、会社から見るの何回目や。'
 if(r.side?.key==='rescue')return 'そのコードは嫌いや。でも今日、会社を救ったのは腐佐田さんや。'
 if(r.side?.key==='paste'&&r.debt<0)return '腐佐田さんが貼るより、僕が消すほうが速かった。'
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
// advance() records the new debt once. The preview replays that change.
function reveal(f){
 const title=bosses[act(s)].title
 const steps=[
   {banner:title+'の予告',text:'次の切り替えに備えて、今のうちに調べてみよう。',debt:f.prior,ms:1800},
   {banner:f.issue,text:'隠れていた負債が見つかった。このままやと、危機の被害が大きくなる。',debt:f.prior+f.added,ms:2800}
 ]
 let from=f.prior
 function next(){
   const step=steps.shift()
   if(!step)return render()
   const to=step.debt
   scene={...scene,from,to,impact:true,actor:2,banner:step.banner,ms:step.ms,
     start:performance.now(),power:f.power}
   from=to
   stats({...s,debt:to});belt()
   say(3,step.banner,step.text)
   $('warning').innerHTML='<span>◆ '+title+'</span><span>危機予告</span>'
   $('choices').className='running'
   $('choices').innerHTML='<h2>負債 '+(to===f.prior?to:f.prior+' → '+to)+'</h2>'+
     (to===f.prior?'':'<p>今の想定被害 '+f.power+'</p>')+button('skip','演出をスキップ　▶▶')
   timer=setTimeout(next,step.ms)
 }
 next()
}
function play(i){
 const before={...s,owned:[...s.owned]}
 const r=advance(s,i)
 save()
 scene.result=r
 const add=(banner,ms,hot,power)=>sequence.push({banner,ms,hot,power})
 if(r.side)sequence.push({banner:r.side.title,ms:1800,side:r.side})
 if(!r.boss&&r.ids.length)add(r.ids.length>2?assets[r.ids[0]].name+' ほか計'+r.ids.length+'個発動':r.ids.map(id=>assets[id].name).join(' × '),1200,r.ids[0])
 add(r.asset?'獲得　'+assets[r.asset].name:r.boss&&!r.boss.power?'被害ゼロ':r.label,r.boss?2400:1900,r.asset,r.boss?.power)
 $('choices').className='running'
 function next(){
   if(!sequence.length)return render(true)
   const step=sequence.shift()
   const final=!sequence.length
   scene={...scene,...step,power:step.power??scene.power,start:performance.now(),burst:!!step.hot}
   scene.actor=step.side?.who??2
   scene.from=step.side?before.debt:before.debt+(r.side?.debt||0)
   scene.to=final?before.debt+r.debt:before.debt+(r.side?.debt||0)
   stats({...(final?s:before),debt:scene.to});belt(step.hot)
   if(step.side)say(step.side.who,step.banner,step.side.text)
   else say(3,step.banner,final?thought(r):'積み重ねた工夫が、今週も効いてる。')
   $('choices').innerHTML=(step.side?'<h2>'+step.side.title+'</h2>'+delta(step.side):'<h2>'+r.label+'</h2>'+delta(r))+button('skip','演出をスキップ　▶▶')
   timer=setTimeout(next,step.ms)
 }
 next()
}
function restart(seed){
 s=start(seed);save();dialog.close();render();welcome()
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button')
 if(!el)return
 const cmd=el.dataset.cmd||el.id
 if(scene.result||scene.impact){if(cmd==='skip'||cmd==='screen')render(!!scene.result);return}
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
   draw($('office'),scene.result?{...s,end:''}:s,scene,t/1000)
 }
 requestAnimationFrame(frame)
}
if(!s){s=start();save();welcome()}
render()
requestAnimationFrame(frame)
