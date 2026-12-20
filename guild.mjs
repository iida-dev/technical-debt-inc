// One choice is one week. The company has three six-week sales cycles.
export const limit=18
export const jobs=['保守','新製品','リファクタ']
export const parts=[
 ['帳票','手書きそっくりの伝票。これが最初の一社を連れてきた。','印刷の分岐を一つに。あの罫線も、ちゃんと残った。'],
 ['照合','通帳と請求書を突き合わせる。経理さんの残業が半分になった。','照合だけで動く。もう印刷機をつながなくていい！'],
 ['締め','全支店を一括で締める。小さな会社が全国に売れた理由。','十年前のデータも、一円まで合った。ああ、きれいや。']
]
export const staff=['社長','先輩・野口','営業・春日','僕・瀬川']
export function start(random=Math.random){
 return {week:1,links:[7,7,7],queue:2,clients:12,cash:14,demo:0,deals:0,lost:0,
  // The outside world advances independently of how often the screen is drawn.
  calendar:Array.from({length:limit},(_,i)=>({
    busy:i%6===4||random()<.29,sale:random()<.36,target:Math.floor(random()*3)
  })),log:[],end:''}
}
export const remaining=s=>s.links.reduce((a,b)=>a+b,0)
export const due=s=>6-(s.week-1)%6
export function outlook(s){
 const left=remaining(s)
 const interruptions=Math.min(3,Math.floor(s.queue/3)+(left>=25?1:0))
 return {cut:4-interruptions+Number(s.links.filter(Boolean).length===1),time:4-interruptions,interruptions,part:s.links.findIndex(Boolean),
   calls:1+Number(s.calendar[s.week-1]?.busy),danger:s.cash<=5||s.clients<11}
}
const service=[
 '電話越しに、向こうのプリンタが動いた。好きな音や。',
 '「いつもの用紙でいい？」って。そら、変えたくないよな。',
 '僕の書いた一行で、誰かが定時に帰れる。',
 '直した。ついでに直したい所が、五つ増えた。',
 'この店の締め日、家族の誕生日より覚えてる。'
]
const build=[
 'お客さんの前で動くと、やっぱりうれしい。',
 'あの処理、また借りた。今週だけ、のつもりで。',
 '締切があると、僕も先輩と同じ書き方をする。',
 '「ちょっと見せて」が、もう製品になってる。'
]
const clean=[
 'この二つ、名前が違うだけやん。……一つでいい。',
 '赤い線が一本ずつ消えていく。もう少しだけ。',
 '誰だ、この入れ子を書いたの。……去年の僕か。',
 'テスト、全部緑。もう一回だけ走らせよ。',
 '一行消した。隣の三行も、いらんやん！',
 'この小さな隙間に、やっと手が入った。',
 '帰りの電車でも、この差分を眺めてしまいそう。'
]
const chatter=[
 ['今月の家賃、今も「ひとふで」が払ってくれてる。','新製品、まず動くところを見せたいな。','給料日は待ってくれんからなあ。'],
 ['昔の書式、捨てずに済むって喜ばれたよ。','このボタン、十五年ずっと同じ場所なんだ。','当時はこれが一番速かったんだよ。'],
 ['実演の日、先方の部長も来るって！','三代続けて使ってくれてるお店だよ。','電話の向こうで拍手、聞こえた？']
]
export function advance(s,job){
 if(s.end||!jobs[job]||!Number.isInteger(job))return
 const {time,interruptions,part,calls,cut}=outlook(s)
 const week=s.week,event=s.calendar[week-1],before=s.links.slice()
 const count=s.log.filter(r=>r.job===job).length
 let thought=[service,build,clean][job][count%[service,build,clean][job].length]
 let who=(week+1)%3,speech=chatter[who][Math.floor((week-1)/3)%3]
 let moved=-1,added=-1,contract=false,churn=false,missed=false
 // Calls cost attention even when I try to ignore the phone.
 s.queue=Math.max(0,s.queue-(job===0?6:0))+calls
 if(job===1)s.demo=Math.min(8,s.demo+time)
 if(job===2){
   if(part<0)thought='変数名、やっぱり元に戻した。……もう夕方？'
   else{
     s.links[part]=Math.max(0,s.links[part]-cut)
     if(!s.links[part]){moved=part;thought=parts[part][2]}
   }
 }
 if(interruptions>=2&&job!==0&&moved<0)thought='受話器を置いたら、もう夕方。予定の半分も進んでない。'
 if(s.queue>=9){
   s.queue-=4;s.clients--;s.lost++;churn=true
 }
 // A veteran extends an existing shortcut. Converted modules keep their value.
 if(event.sale){
   s.clients++
   who=2;speech=['いつもの帳票を見せたら、即決だったよ！','隣町にも導入だ。紹介だけで決まったよ。','また一社！ 伝票の穴の位置まで同じだって。','契約書、もう一枚。昔のデータが決め手だって。'][s.log.filter(r=>r.sale).length%4]
 }
 if(event.sale||week%2===0||job===1){
   const idx=[0,1,2].map(i=>(i+event.target)%3).find(i=>s.links[i])
   if(idx!==undefined){
     added=idx
     s.links[idx]+=1+Number(job===1&&s.links[idx]>=6)
     if(!event.sale){
       who=1;speech=parts[idx][0]+'の処理を借りたら、今日中に出せたよ。'
     }
   }
 }
 // Subscription margin and paid demonstrations fund the next few weeks.
 s.cash+=Math.min(1,Math.floor((s.clients-12)/4))-2
 if(due(s)===2){
   who=0;speech=s.demo>=4?'実演、これなら安心して行けるな。':'来週は実演だ。動く見本、間に合いそう？'
 }
 if(due(s)===1){
   who=0
   if(s.demo>=4){
     contract=true;s.deals++;s.cash+=s.demo>=8?16:11
     speech=s.demo>=8?'追加分まで受注だ！ しばらく安心だな。':['新製品、受注だ！ これで次の開発費が出る。','実演が効いたよ。来月もここで働ける。','注文が入った。来年の予定を立てようか。'][s.deals-1]
   }else{
     missed=true;speech='実演は流れた。今ある売上でどこまで持つか……'
   }
   s.demo=0
 }
 if(s.cash<=5&&due(s)>2&&s.demo<4){who=0;speech='通帳を見るのが怖いな。次の受注が頼りだ。'}
 if(churn){who=2;speech='返事を待てずに一社、他へ移ったよ。'}
 if(s.log.at(-1)?.speech===speech){
   speech=churn?'また電話が来た。今度は解約の連絡だ。':who===0?'銀行、もう一度行ってくるよ。':who===1?'今すぐ使える部品、ここしかなくてね。':'もう一件、紹介をもらったよ。'
 }
 if(added>=0&&s.links[added]>=10&&moved<0&&interruptions<2){
   thought=job===2?'こっちをほどく間に、隣がまた太ってる……。':job===1?'納期に勝った。来週の僕には、たぶん恨まれる。':'売れるたびに外せなくなる。喜んでいいんやんな？'
 }
 if(s.log.at(-1)?.thought===thought)thought=part<0?'さすがに、もう触るのよそう。':interruptions?'電話が鳴るたび、どこまで読んだか忘れる。':'動く。今は。そこが一番こわい。'
 const r={week,job,who,speech,thought,before,after:s.links.slice(),moved,added,contract,missed,churn,time,sale:event.sale}
 s.log.push(r)
 if(s.cash<=0)s.end='closed'
 else if(week===limit)s.end=remaining(s)?'stopped':s.lost?'empty':'quiet'
 else s.week++
 return r
}
