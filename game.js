import {assets,bosses,chapters} from './content.mjs'
import {start,encounter,act,until,forecast,options,advance,weekly,length} from './guild.mjs'
import {draw,portrait} from './paint.js'

const $=id=>document.getElementById(id)
const dialog=document.querySelector('dialog')
const key='on-call-v1'
const fit=new ResizeObserver(([entry])=>{
 const {width,height}=entry.contentRect
 if(width)$('office').height=Math.min(384,Math.max(150,Math.round(384*height/width)))
})
fit.observe($('screen'))
const names=['社長','野口','春日','瀬川']
const faces=[0,1,3,2]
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
 show(badge(id)+'　'+a.name,'<p>'+a.description+'。獲得の次の週から最後まで有効。</p><h3>危機への備え</h3>'+
 bosses.map((b,i)=>row(b.title,a.shield[i]?'被害 '+signed(-a.shield[i]):'―')).join('')+
 '<small>プラスは被害が増える効果です。通常週の効果と危機の軽減は別に計算します。</small>')
}
function notes(){
 show('瀬川の仕事ノート','<p>僕は請求ソフト「ひとふで」の開発者。旧基盤が止まるまで全3章。毎週、仕事をひとつ選ぶ。</p>'+
 '<p>HPか残金がゼロで終了。増減は固定費と資産を反映済み。資産の絵を押すと効果を読めます。</p>'+
 '<small>通常週の固定費 '+weekly+'万円。負債4ごとに消耗+1、6ごとに保守費+1万円。危機では固定費を保守収入で相殺。</small>'+
 button('boss','次の危機の内訳')+button('route','全3章の予定')+
 '<h3>今回の記録　#'+s.seed+'</h3><small>'+(failed?'保存できません':'自動保存中')+' ／ 会社・期限は架空です。</small>'+
 button('reset','やり直す・シード指定')+log())
}
function log(){
 return s.log.slice().reverse().map(r=>row((r.turn+1)+'週　'+r.title+'<small>'+r.label+' '+(r.asset?'・'+assets[r.asset].name:'')+'</small>',delta(r))).join('')
}
function threat(){
 const f=forecast(s)
 show(bosses[act(s)].title,'<p>現在の想定被害　'+f.power+'</p>'+
 row('基本被害',f.base)+row('負債 '+s.debt+' の影響','+'+f.extra)+
 f.steps.map(v=>row(assets[v.id].name,signed(-v.value))).join('')+
 '<small>自力で対応すると被害分のHPを消費。外注なら1.35倍の万円。一部停止ならHP32%分と費用42%分、負債+4。端数は切り上げます。</small>'+
 '<h3>今章に効く資産</h3>'+Object.entries(assets).filter(([,a])=>a.shield[act(s)]>0).sort((a,b)=>b[1].shield[act(s)]-a[1].shield[act(s)]).map(([id,a])=>
 row((s.owned.includes(id)?'✓ ':'')+a.name,'−'+a.shield[act(s)])).join(''))
}
function delta(c){
 const fields=[[c.hp,'HP',''],[c.money,'','万'],[c.debt,'負債','']]
 return '<small>'+fields.map(([n,a,b],i)=>n?'<span class="'+((i===2?-n:n)>0?'gain':'loss')+'">'+a+signed(n)+b+'</span>':'').join(' ')+
 (c.fatal?'<b class="loss">終了</b>':'')+(!c.hp&&!c.money&&!c.debt?'消耗なし':'')+'</small>'
}
function say(who,title,text){
 $('story').innerHTML='<canvas width="27" height="27"></canvas><div><h2>'+title+'</h2><p><b>'+names[who]+'　</b>'+text+'</p></div>'
 portrait($('story').querySelector('canvas'),faces[who])
}
function stats(state){
 $('stats').innerHTML=[[state.hp,'HP',100,'#ff717e'],[state.cash,'残金',120,'#ffcf68'],[state.debt,'負債',24,'#bc8bff']].map(([v,label,max,col],i)=>
 '<div><span class="heading">'+icon(i)+label+'<strong>'+v+(i===1?'万':'')+'</strong></span><div class="track"><i style="background:'+col+';width:'+Math.min(100,v/max*100)+'%"></i></div></div>').join('')
}
function belt(hot){
 $('belt').innerHTML='<button class="bag" data-cmd="bag">資産 '+s.owned.length+' ›</button>'+
 (s.owned.map(id=>assetButton(id)).join('')||'<button class="bag" data-cmd="bag">選択肢のアイコンで効果を確認</button>')
 if(hot)$('belt').querySelector('[data-asset="'+hot+'"] span')?.classList.add('hot')
}
function render(){
 clearTimeout(timer)
 sequence=[]
 const event=encounter(s),b=bosses[act(s)],f=forecast(s)
 scene={status:event.tags?.join(' / ')||'ひとふで',boss:!!event.boss,monsterId:b.monster,who:event.who,power:f.power,start:performance.now()}
 document.querySelector('time').textContent='ACT '+(act(s)+1)+'　'+(s.turn%length+1)+' / '+length
 stats(s);belt()
 $('warning').className=event.boss?'danger':''
 $('warning').innerHTML='<span>◆ '+b.title+'</span><span>'+(s.end?'記録':(until(s)?'あと'+until(s)+'週':'今週')+' ・ 被害 '+f.power)+' ›</span>'
 $('choices').className=''
 if(s.end){
   const [title,text]=ends[s.end]
   const last=s.log.at(-1)
   const quiet=['いつもの朝','異常なし、ログ一行','少しぬるいコーヒー']
   say(3,s.end==='quiet'?quiet[last.index]:title,text)
   $('choices').innerHTML=button('new','別の会社人生へ　▶',true)+button('same','同じシードで再挑戦')+button('record','仕事の記録　#'+s.seed)
   return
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
 if(r.asset)return assets[r.asset].description+'。来週の僕に、置いとこう。'
 if(r.ids.includes('ai')&&r.ids.includes('review'))return '生成、一秒。レビュー、二時間。危ないとこやった。'
 if(r.debt>0&&r.money>18)return '「仮」のフォルダ、もう三回も決算を越えてる。'
 if(r.debt<=-4)return '一画面に収まった……スクロールせんでええんや。'
 if(r.debt<0)return 'ふふ……消した行のほうが多い。いい週や。'
 if(r.debt>0)return '「後で直す」って書いた僕へ。いつやねん。'
 if(r.hp>0)return '明るいうちに帰ると、駅までの道が違って見える。'
 return r.money>0?'入金の通知。社長の肩が少し下がった。':'動いた。来週も同じように動いてくれ。'
}
function play(i){
 const before={...s,owned:[...s.owned]}
 const r=advance(s,i)
 save()
 scene.result=r
 const add=(banner,ms,hot,power)=>sequence.push({banner,ms,hot,power})
 if(r.boss){
   const b=r.boss
   add('基本被害 '+b.base+'　負債 +'+b.extra,660,null,b.base+b.extra)
   for(const v of b.steps)add(assets[v.id].name+'　'+signed(-v.value),530,v.id,v.power)
 }else if(r.ids.length)add(r.ids.length>2?assets[r.ids[0]].name+' ほか計'+r.ids.length+'個発動':r.ids.map(id=>assets[id].name).join(' × '),540,r.ids[0])
 add(r.asset?'獲得　'+assets[r.asset].name:r.boss&&!r.boss.power?'被害ゼロ':r.label,r.boss?1050:850,r.asset,r.boss?.power)
 $('choices').className='running'
 function next(){
   if(!sequence.length)return render()
   const step=sequence.shift()
   const final=!sequence.length
   scene={...scene,...step,power:step.power??scene.power,start:performance.now(),burst:!!step.hot}
   stats(final?s:before);belt(step.hot)
   say(3,step.banner,final?thought(r):r.boss?'想定被害　'+scene.power:'積み重ねた工夫が、今週も効いてる。')
   $('choices').innerHTML='<h2>'+r.label+'</h2>'+delta(r)+button('skip','次へ　▶')
   timer=setTimeout(next,matchMedia('(prefers-reduced-motion:reduce)').matches?160:step.ms)
 }
 next()
}
function restart(seed){
 s=start(seed);save();dialog.close();render()
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button')
 if(!el)return
 const cmd=el.dataset.cmd||el.id
 if(scene.result){if(cmd==='skip'||cmd==='screen')render();return}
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
if(!s){s=start();save()}
render()
requestAnimationFrame(frame)
