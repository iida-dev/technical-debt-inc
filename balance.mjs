import {start,advance,hire,forecast,done} from './guild.mjs'
const strategies=['開発優先','営業優先','改善優先','短期利益','柔軟']
function seeded(seed){
 let x=seed*3571
 return ()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)
}
function assign(s,mode){
 const net=forecast(s).net
 if(mode!==3&&s.month<=19&&net>=30&&s.cash>125&&s.staff.length<6)hire(s,[2,6,4][s.staff.length-3])
 for(const p of s.staff)p.job=0
 const job=(id,j)=>{const p=s.staff.find(x=>x.id===id);if(p)p.job=j}
 if(mode===0){
   if(s.clients.length<7||s.month%3===0)job(3,2)
 }else if(mode===1){
   job(3,2);job(1,2)
 }else if(mode===2){
   job(3,2)
   if(s.unlocked){job(1,1);job(2,1)}
 }else if(mode===3){
   job(3,2)
   if(s.stress<30)job(1,2)
 }else{
   if(s.clients.length<10||s.month===9||net<12)job(3,2)
   if(s.unlocked&&s.renewals<5){
     job(1,1)
     if(!done(s,0)&&s.month>=6)job(2,1)
     if(forecast(s).risk>80){job(2,0);if(s.month!==9)job(3,0)}
   }
 }
}
const avg=(a,n)=>+(a/n).toFixed(3)
console.log("方針 安定率 倒産率 6月顧客 終了時顧客 機能 問題顕在化 逸機 障害 停止 全国導入 送別会 姉妹製品 初出月")
for(const [i,mode] of strategies.entries()){
 const rows=[]
 for(let seed=1;seed<=1000;seed++){
  const rand=seeded(seed),s=start(rand)
  let first=0,six=0
  while(!s.end){
    assign(s,i)
    const r=advance(s,rand)
    if(r.first!=null)first=r.month
    if(r.month===6)six=s.clients.length
    if(process.argv[2]===mode&&seed===1)console.log(r.month,s.clients.length,s.cash,r.net,s.assets.length,s.renewals,s.stress,r.events.map(e=>e.title).join(' '))
  }
  const count=k=>s.timeline.filter(e=>e.kind===k).length
  rows.push([+(s.end==='won'),+(s.end==='lost'),six,s.clients.length,s.assets.length,count('issue'),count('miss'),count('incident'),count('halt'),count('enterprise'),count('farewell'),count('spinoff'),first])
 }
 console.log(mode,rows[0].map((_,j)=>avg(rows.reduce((a,row)=>a+row[j],0),rows.length)).join(' '))
}
