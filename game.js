import {start,advance,forecast,invest,profiles,activities,date,term,deadline,investment,policies,reasons,signs,product,ready,revenue,expenses,roadmap,available} from './guild.mjs'
import {draw,portrait} from './paint.js'

const $=id=>document.getElementById(id)
const dialog=document.querySelector('dialog')
const key='company-freedom-v4'
const signed=n=>(n>0?'+':'')+n
const money=n=>'<b class="'+(n<0?'neg':'pos')+'">'+signed(n)+'万円</b>'
const line=(a,b)=>'<div class="line"><span>'+a+'</span><b>'+b+'</b></div>'
const button=(cmd,text,style='secondary')=>'<button class="'+style+'" data-do="'+cmd+'">'+text+'</button>'
const face=id=>'<canvas width="27" height="27" class="face" data-face="'+id+'"></canvas>'
const icons={
 leaf:['.......kkk.','....kkkaak.','...kaaaaak.','..kaaaawak.','.kaaawaak..','.kaawaak...','.kawaaak...','.kakkkk....','kk.........'],
 shield:['....kkk....','..kkwwwkk..','kkwwgggwwkk','kwggaaaggwk','kwggawaggwk','.kggaaaagk.','.kwgggggwk.','..kwgggwk..','...kwwwk...','....kwk....','.....k.....'],
 bolt:['.....kkkk..','....kwwk...','...kwgk....','..kwggk....','.kwgggkkkk.','.kkkgggok..','...kggok...','..kggok....','..kgok.....','.kok.......','.kk........'],

 office:['....kkk....','..kkwwwkk..','..kakakak..','..kwwwwwk..','..kakakak..','..kwwwwwk..','..kakakak..','..kwwwwwk..','..kwgggwk..','..kwgkgwk..','.kkkkkkkkk.'],
 coin:['...kkkkk...','..kwwgggk..','.kwgggggok.','kwgggoooggk','kwggowgggok','kwggowgggok','kwggowgggok','kggggooogok','.kggggggok.','..koooook..','...kkkkk...'],
 book:['..kkkkkkk..','.kpppppppk.','.kpwwppgpk.','.kppppggpk.','.kpppppgpk.','.kpppppppk.','.kkkkkkkkk.','.kwwwwwwwk.','.kkkkkrgkk.','......rr...'],
 tools:['..kk...kk..','.kak...kak.','.kaakkkaak.','.kaaaaaaak.','..kkaaakk..','....kak....','....kak....','....kak....','...kaak....','...kkak....','....kk.....'],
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
let s=start(),first=true,failed=false,animation=null,plan,auto=false,timer
try{
 const data=localStorage.getItem(key)
 if(data){s=JSON.parse(data);first=false}
}catch{failed=true}
function save(){
 try{localStorage.setItem(key,JSON.stringify(s))}catch{failed=true}
}
function show(title,body,close='オフィスに戻る'){
 $('sheet').innerHTML='<h2>'+title+'</h2>'+body+(close?button('close',close,'primary'):'')
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 faces()
}
const story=e=>'<div class="row">'+face(e.id)+'<span>'+e.title+'<small>'+e.text+'</small></span></div>'
const days=n=>n+'人日'
const share=r=>Math.round(r.free/r.capacity*100)
const officeIntro={id:0,title:'田中 誠　開発リーダー',text:'店長さんを早く帰したいんです。月末の請求書、まとめて作れませんかね。'}
function intro(){
 show('技術的負債株式会社','<p class="motto">かつて、それは会社の誇りだった。</p>'+story(officeIntro)+
 '<p>社員3人で始めた請求ソフト「ひとふで」。社長のあなたは経営方針を決め、現場の仕事は社員に任せます。</p><p>創業から3年間、どんな会社になるか見届けよう。</p>','オフィスへ　▶')
}
function meter(f){
 const width=v=>100*v/f.capacity+'%'
 return line('今月、自由に使える時間','<b class="pos">'+days(f.free)+'　'+share(f)+'% ›</b>')+
 '<div class="track"><i style="width:'+width(f.upkeep)+'"></i><i class="debt" style="width:'+width(f.debt)+'"></i><i class="free" style="width:'+width(f.free)+'"></i></div>'+
 '<small>通常の維持 '+f.upkeep+'　<span class="neg">問題対応 '+f.debt+'</span>　<span class="pos">自由 '+f.free+'</span> ／ '+days(f.capacity)+'</small>'
}
function news(e){
 $('news').innerHTML=face(e.id)+'<span>'+e.title+'<small>'+e.text+'</small></span><b>›</b>'
 portrait($('news').querySelector('canvas'),e.id)
}
function offer(){return s.offered&&!s.launched&&!s.end}
function render(){
 plan=forecast(s)
 const r=s.history.at(-1)
 document.body.classList.toggle('busy',!!animation)
 document.querySelector('time').textContent=date(Math.min(s.month,term))
 $('stats').innerHTML=button('ledger','<small>資金</small>'+icon('coin')+'<b class="gold">'+s.cash+'万円</b>','')+
 button('ledger','<small>月間売上</small>'+revenue(s)+'万円','')+
 button('ledger','<small>顧客</small>'+s.clients.length+'社','')+
 button('office','<small>社員</small>'+s.staff.length+'人','')
 news(s.timeline.at(-1).kind==='launch'&&s.timeline.at(-1).month===s.month?s.timeline.at(-1):r?.highlight||officeIntro)
 $('room').innerHTML=meter(s.end?r:plan)
 const alert=$('deadline')
 alert.className=offer()?'visible offer':s.month>=6&&!ready(s)?'visible':''
 alert.innerHTML=offer()?line(ready(s)?'新製品の提案が届いています':available(s)?'旧基盤終了まで '+(deadline-s.month+1)+'か月':'提供停止中','新製品の提案 ›'):line(available(s)?'旧基盤終了まで '+(deadline-s.month+1)+'か月':'提供停止中　契約なし','移行 '+Math.floor(s.migration)+'% ›')
 $('policies').innerHTML=policies.map(([name],i)=>'<button data-do="policy'+i+'" aria-pressed="'+(i===s.policy)+'" '+(s.end?'disabled':'')+'>'+icon(['chart','bolt','leaf','shield'][i])+name+'</button>').join('')
 $('hint').textContent=s.end?'これまでの歩みは「会社の沿革」から振り返れます。':plan.gap?'今月は対応が'+days(plan.gap)+'不足。お客様の不満が'+plan.risk+'%に達します。100%で1社が解約します。':policies[s.policy][1]
 $('go').textContent=s.end?'会社の物語を振り返る':auto?'自動進行を止める':'今月を進める　▶'
 faces()
}
function office(){
 const f=s.end?s.history.at(-1):plan
 show('今日のオフィス','<p>主な仕事と、今月それぞれが使う時間です。</p>'+
 f.people.map(p=>'<div class="row">'+face(p.id)+'<span>'+p.name+'　'+profiles[p.id][1]+'<small>'+
 Object.entries(p.days).map(([k,d])=>activities[k]+' '+d+'日').join('・')+'</small></span></div>').join('')+
 f.issues.map(i=>'<p class="neg">'+signs[i.id]+'<small>'+reasons[i.id]+'　'+days(i.days)+'</small></p>').join(''))
}
function room(){
 const f=s.end?s.history.at(-1):plan
 const samples=s.history.filter(r=>r.month===1||r.month%6===0||r.month===s.month-1)
 show('会社の余白',meter(f)+'<p>社員1人につき月20日。維持や手直しに追われると、営業や新機能、改善に使える時間が減っていきます。</p>'+
 (!s.end&&f.gap?'<p class="neg">今月は対応が'+days(f.gap)+'足りません。一部の依頼はお待たせします。</p>':'')+
 '<h3>自由な時間を何に使う？</h3>'+Object.entries(f.work).filter(([,v])=>v).map(([k,v])=>line(activities[k],days(v))).join('')+
 '<h3>これまでの余白</h3>'+samples.map(r=>line(date(r.month)+'　'+r.people.length+'人',days(r.free)+'　'+share(r)+'%')).join('')+
 button('office','社員の様子を見る'))
}
function ledger(){
 show('経営の記録',line('資金',s.cash+'万円')+line('継続売上',revenue(s)+'万円')+line('人件費・運用費',expenses(s)+'万円')+
 line('顧客の不満',s.stress+'%')+'<p>不満が100%で1社が解約。人数と収支に応じて採用が進みます。資金が尽きると倒産です。</p>'+
 '<h3>月ごとの収支</h3>'+(s.launched?line(date(s.launched)+'　事業化投資（月初・別計上）',money(-investment)):'')+s.history.slice().reverse().map(r=>button('log'+(r.month-1),line(date(r.month)+'・'+policies[r.policy][0],money(r.net)),'secondary')).join(''))
}
function products(){
 const next=roadmap[s.assets.length]
 const status=ready(s)?'移行完了':available(s)?'旧基盤で提供中':'提供停止中'
 show(product(s),line('提供状況',status)+(!ready(s)?'<div class="entry">旧基盤は2年12月末で終了。<small>移行または後継製品への切り替えが間に合わなければ、全契約を失います。再開後は新たな営業が必要です。</small>'+line('基盤移行',Math.floor(s.migration)+'%')+'</div>':'')+
 (offer()?button('proposal','新製品の提案を読む'):'')+
 (s.offered||s.prototype?line('新製品',s.launched?'事業化済み':s.offered?'試作完了':'試作中'):'')+
 '<h3>製品を育てた人たち</h3>'+s.assets.map(a=>line(a.name,profiles[a.owner][0]+'　'+date(a.month))).join('')+
 (next?line('開発中',next[0]):'')+
 '<h3>現場からの工夫</h3>'+[s.shared?'設計ノート':null,s.tests?'自動テスト':null,s.modular?'請求部品の共通化':null,s.research>=55?'新技術の実証':null].filter(Boolean).join(' ／ '))
}
function proposal(){
 const can=s.cash>investment
 show('新製品の事業化',story(s.timeline.find(e=>e.kind==='proposal'))+
 '<p>初期投資は90万円。請求処理を再利用した後継製品に切り替え、既存契約を引き継ぎます。新規契約の単価は4万円上がります。</p>'+
 (s.policy===1?'<p class="neg">短納期での公開です。テストや設計の整理を後回しにします。</p>':'')+
 line('投資後の資金',(s.cash-investment)+'万円')+
 (can?button('invest','事業化する　90万円','primary'):'<p>資金に余裕がありません。</p>')+button('close','今回は見送る'),'')
}
function timeline(){
 show('会社の沿革',s.timeline.slice().reverse().map(e=>'<article>'+date(e.month)+story(e)+'</article>').join(''))
}
function report(r){
 if(!r)return intro()
 show(date(r.month)+'　'+policies[r.policy][0],r.events.map(story).join('')+
 line('売上 ／ 支出',r.income+' ／ '+r.cost+'万円')+line('月間収支',money(r.net))+meter(r)+button('ledger','全月の収支を見る'))
}
function ending(){
 const lost=s.end==='lost'
 const opening=s.history[0],last=s.history.at(-1)
 const low=s.history.reduce((a,b)=>share(a)<share(b)?a:b)
 const chapter=lost?'最後の出社日':s.lostAtCutoff?'取引先ゼロからの再出発':s.launched?'社員の試作が会社を継いだ':s.end==='won'?'余白を残した会社':'忙しさの中で迎えた春'
 const narrative=lost?(s.lostAtCutoff?'請求書を送り続けてきたお店に、今日はサービス終了の手紙を書いた。':'最後の給料を振り込んで、オフィスの鍵を返した。'):share(last)>share(low)+15?'あの頃は開けなかった企画書が、また机に戻ってきた。':share(last)<share(opening)/2?'請求書を作る時間は短くなった。私たちの予定表には、空きがなくなった。':'次は何を作ろう。創業の日と同じ問いが、今も残っている。'
 const keep=['release','issue','hire','improve','proposal','launch','cutoff','migrate','open']
 const scenes=s.timeline.filter((e,i,list)=>keep.includes(e.kind)&&list.findIndex(v=>v.kind===e.kind)===i)
 show(chapter,'<p class="motto">かつて、それは会社の誇りだった。</p><p>'+narrative+'</p>'+
 line('経営期間 '+last.month+'か月',lost?'倒産':s.end==='won'?'安定経営':'事業継続')+
 [opening,low,last].filter((r,i,a)=>a.indexOf(r)===i).map(r=>line(date(r.month)+'　'+r.people.length+'人','売上'+r.income+'万円 ／ 余白'+share(r)+'%')).join('')+
 scenes.map(e=>'<article>'+date(e.month)+story(e)+'</article>').join('')+
 button('timeline','すべての沿革')+button('reset','新しい会社を始める'))
}
function menu(){
 show('技術的負債株式会社','<p>方針は毎月変更できます。社員は担当を自分で決めます。オフィスをタップして仕事を観察してみましょう。</p>'+
 '<p>3年目の12月に顧客7社以上、直近3か月黒字、自由な時間20%以上で安定経営。届かなくても会社の物語は残ります。</p>'+
 button('product','製品と技術基盤')+button('ledger','帳簿と月報')+button('office','社員を見る')+button('timeline','沿革を開く')+
 (s.end?'':button('auto','自動で月を進める'))+button('reset','最初から')+'<small>'+(failed?'保存できません。ブラウザの設定をご確認ください。':'このブラウザに自動保存中')+'</small>')
}
function stop(){
 auto=false
 clearTimeout(timer)
}
function finish(){
 const r=animation.result
 animation=null
 const pause=s.end||r.events.some(e=>['proposal','cutoff','notice'].includes(e.kind))
 if(pause)stop()
 render()
 if(s.end)ending()
 else if(r.events.some(e=>e.kind==='proposal'))proposal()
 else if(auto)timer=setTimeout(begin,1100)
}
function begin(){
 clearTimeout(timer)
 if(s.end)return ending()
 const r=advance(s)
 const priority=['cutoff','proposal','migrate','notice','open','issue','improve','release','hire','mentor','customer']
 r.highlight=priority.map(k=>r.events.find(e=>e.kind===k)).find(Boolean)||r.events[0]
 save()
 animation={result:r,time:performance.now()/1000}
 document.body.classList.add('busy')
 $('go').textContent=auto?'自動進行を止める':'今月の結果へ　▶▶'
 news({id:r.highlight.id,title:date(r.month)+'　業務中',text:'オフィスの様子を観察しています。'})
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button')
 if(!el)return
 const cmd=el.dataset.do||el.id
 if(animation){
   if(cmd==='go'){stop();finish()}
   return
 }
 if(auto){stop();render();if(cmd==='go')return}
 if(cmd==='go')return begin()
 if(cmd==='menu')return menu()
 if(cmd==='close')return dialog.close()
 if(cmd==='auto'){dialog.close();auto=true;return begin()}
 if(cmd==='news'&&s.launched===s.month)return products()
 if(cmd==='news')return report(s.history.at(-1))
 if(cmd==='office')return office()
 if(cmd==='timeline')return timeline()
 if(cmd==='room')return room()
 if(cmd==='ledger')return ledger()
 if(cmd.startsWith('log'))return report(s.history[Number(cmd.slice(3))])
 if(cmd==='product'||cmd==='deadline'&&!offer())return products()
 if(cmd==='deadline'||cmd==='proposal')return proposal()
 if(cmd==='invest'){
  if(invest(s)){dialog.close();save();render()}
  return
 }
 if(cmd==='reset')return show('最初から始めますか？','<p>今の会社の記録は消えます。</p>'+button('new','記録を消して開始'),'キャンセル')
 if(cmd==='new'){s=start();dialog.close();save();render();intro();return}
 if(cmd.startsWith('policy')&&!s.end){
   s.policy=Number(cmd.slice(6))
   save();render()
 }
})
let last=0
function frame(ms){
 if(ms-last>40){
  last=ms
  if(draw($('world'),s,plan,ms/1000,animation))finish()
 }
 requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&auto){stop();if(!animation)render()}})
render()
if(s.end)ending()
else if(first)intro()
requestAnimationFrame(frame)
