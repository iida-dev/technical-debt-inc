import {office} from './office.js';

const $ = id => document.getElementById(id);
const key = 'software-studio-v1';
const roles = ['受託開発','製品開発','営業','保守'];
const projects = ['店舗の予約システム','物流管理アプリ','勤怠クラウド','病院の受付システム','製造ラインのIoT化','決済基盤の移行'];
const money = amount => amount.toLocaleString('ja-JP') + '万円';
const total = values => values.reduce((a,b) => a+b,0);
const dialog = document.querySelector('dialog');
let confirmAction;

function initial() {
  return {name:'あおぞらソフト',month:1,cash:650,staff:2,work:[2,0,0,0],dev:0,
    customers:0,trust:50,job:null,ended:false,history:['創業資金650万円で事業を開始。まずは案件を選ぼう。']};
}
let state = JSON.parse(localStorage.getItem(key) || 'null') || initial();

function ask(title,body,ok,callback) {
  $('title').textContent = title;
  $('body').textContent = body;
  $('ok').textContent = ok;
  confirmAction = callback;
  dialog.showModal();
}
$('form').onsubmit = event => {
  event.preventDefault();
  dialog.close();
  confirmAction();
};
$('cancel').onclick = () => dialog.close();

function log(text) {
  state.history.unshift(state.month + 'か月目　' + text);
  state.history.length = Math.min(6,state.history.length);
}
function offers() {
  return [2,5,9].map((size,index) => {
    const title = projects[(state.month-1+index*2)%projects.length];
    const reward = Math.round(size*(74+index*14+state.trust/5));
    return {title,remaining:size,deadline:index+1,reward};
  });
}

function forecast() {
  const [client,dev,sales,support] = state.work;
  const expense = 25+state.staff*42;
  const delivered = state.job && state.job.remaining<=client;
  const late = state.job && !delivered && state.job.deadline===1;
  const fee = delivered ? state.job.reward : late ? -50 : 0;
  const subscription = state.customers*2;
  const quality = Math.floor(Math.max(0,state.dev-6)/4);
  const growth = state.dev>=6 ? sales*(4+quality+Math.floor(state.trust/25)) : 0;
  const churn = Math.max(0,Math.ceil(state.customers*0.05)-support*6);
  return {expense,delivered,late,fee,subscription,growth,churn,net:fee+subscription-expense};
}

function advance() {
  const f = forecast();
  const [client,development] = state.work;
  state.cash += f.net;
  const notes = [];
  if (state.job) {
    state.job.remaining -= client;
    state.job.deadline--;
    if (f.delivered || f.late) {
      notes.push(state.job.title+(f.delivered?'を納品。信用＋5':'が納期超過。違約金50万円、信用−15'));
      state.trust = Math.max(0,Math.min(100,state.trust+(f.delivered?5:-15)));
      state.job = null;
    }
  }
  const before = state.dev;
  state.dev = Math.min(22,state.dev+development);
  if (before<6 && state.dev>=6) notes.push('CloudNoteを公開！ 営業で契約を獲得できます');
  state.customers += f.growth-f.churn;
  if (f.growth || f.churn) notes.push('新規'+f.growth+'社、解約'+f.churn+'社');
  notes.push('収支 '+(f.net>=0?'+':'')+money(f.net));
  log(notes.join(' ／ '));
  state.ended = state.cash<0 || state.month===36;
  if (!state.ended) state.month++;
  render();
  if (state.ended) summary();
}

function summary() {
  const title = state.cash<0 ? '資金ショート・倒産' :
    state.cash>=3000 && state.customers>=100 ? '目標達成！ 経営成功' : '3年目の決算・目標未達';
  ask(title, state.name+' の経営成績\n資金 '+money(state.cash)+'　契約 '+state.customers+'社\n社員 '+state.staff+'人　信用 '+state.trust+'\n\n'+state.history[0], '再挑戦', restart);
}
function restart() {
  state = initial();
  render();
}
function render() {
  localStorage.setItem(key,JSON.stringify(state));
  const f = forecast();
  $('company').textContent = state.name;
  $('date').textContent = Math.ceil(state.month/12)+'年目 '+((state.month-1)%12+1)+'月　／　'+state.month+'か月目';
  $('metrics').innerHTML = [['保有資金',money(state.cash)],['月額売上',money(f.subscription)],['契約企業',state.customers+'社'],['信用',state.trust+' / 100']]
    .map(([name,value])=>`<div><small>${name}</small><b>${value}</b></div>`).join('');
  office(state.staff,state.month);
  $('team').textContent = '開発チーム　'+state.staff+'人 / 6人';
  $('hire').disabled = state.staff>=6 || state.cash<80 || state.ended;
  $('goal').innerHTML = `<p>資金</p><progress max="3000" value="${Math.max(0,state.cash)}"></progress>
    <p>契約企業</p><progress max="100" value="${state.customers}"></progress>`;
  const jobs = state.job ? [state.job] : offers();
  $('jobs').innerHTML = jobs.map(job=>`<div class="job"><div><b>${job.title}</b>
    <p>残り${job.remaining}人月 ・ 納期${job.deadline}か月 ・ ${money(job.reward)}</p></div>
    ${state.job?'<strong>進行中</strong>':'<button>受注</button>'}</div>`).join('');
  $('jobs').querySelectorAll('button').forEach((button,index)=>{
    button.disabled = state.ended;
    button.onclick = () => {
      const job = jobs[index];
      ask(job.title, `納期は今月を含めて${job.deadline}か月。合計${job.remaining}人月で納品すると${money(job.reward)}が入金されます。\n遅れると失注し、違約金50万円と信用15を失います。`, '受注する', ()=>{
        state.job = job;
        render();
      });
    };
  });
  const free = state.staff-total(state.work);
  const hints = ['1人で月1人月','公開まで6人月','今月の新規 '+f.growth+'社','今月の解約 '+f.churn+'社'];
  $('allocation').innerHTML = `<p>未配置 ${free}人</p>`+roles.map((name,index)=>`
    <div class="control"><div><strong>${name}</strong><p>${hints[index]}</p></div>
    <button aria-label="${name}を減らす" ${!state.work[index]?'disabled':''}>−</button>
    <b>${state.work[index]}人</b><button aria-label="${name}を増やす" ${!free?'disabled':''}>＋</button></div>`).join('');
  $('allocation').querySelectorAll('button').forEach((button,index)=>{
    if (state.ended) button.disabled = true;
    button.onclick = ()=>{
      state.work[Math.floor(index/2)] += index%2 ? 1 : -1;
      render();
    };
  });
  const warnings = [];
  if (!state.job && state.work[0]) warnings.push('未受注のため受託担当は待機します');
  if (state.dev<6 && state.work[2]) warnings.push('営業は製品公開の翌月から有効です');
  if (f.late) warnings.push('今月末に納期超過します');
  if (state.cash+f.net<0) warnings.push('今月末に倒産します');
  $('forecast').innerHTML = `<p>受託 ${money(f.fee)} ＋ 月額 ${money(f.subscription)}<br>固定費 −${money(f.expense)}</p>
    <b>月末資金予測　${money(state.cash+f.net)}</b><p class="warn">${warnings.join('<br>')}</p>`;
  $('product').innerHTML = `<b>${state.dev<6?'開発中':'公開中'}　${state.dev} / ${state.dev<6?6:22} 人月</b>
    <progress value="${state.dev}" max="${state.dev<6?6:22}"></progress>
    <p>契約1社につき翌月から月額2万円。公開後は追加開発4人月ごとに営業1人あたりの獲得数が1社増えます。保守1人で毎月6社まで解約を防げます。</p>`;
  $('log').innerHTML = state.history.map(entry=>'<div>'+entry+'</div>').join('');
  $('advance').textContent = state.ended?'経営成績を見る':'今月を進める　▶';
  $('advance').onclick = () => {
    if (state.ended) return summary();
    if (warnings.length || free) return ask('今月の確認', [...warnings,free?'未配置 '+free+'人':''].join('\n'),'このまま進める',advance);
    advance();
  };
}

$('hire').onclick = () => ask('社員を採用','採用費80万円。今月から毎月の人件費が42万円増えます。採用後は未配置になります。','採用する',()=>{
  state.staff++;
  state.cash-=80;
  log('社員を採用。採用費80万円を支払い。');
  render();
});
$('rename').onclick = () => {
  const input = document.createElement('input');
  input.maxLength = 18;
  input.value = state.name;
  ask('社名変更','','保存',()=>{
    state.name = input.value.trim() || state.name;
    render();
  });
  $('body').append(input);
  input.select();
};
$('reset').onclick = () => ask('最初から始める','現在の会社のセーブデータを消して創業からやり直します。','やり直す',restart);
$('guide').onclick = () => ask('経営のコツ',`36か月目の決算で資金3,000万円と契約100社を達成しましょう。月末の資金がマイナスになると倒産です。

① 案件を受注。受託担当1人で毎月1人月進み、納品月に報酬が入ります。信用が高いほど報酬も上がります。

② −で担当を外し、＋で再配置。製品開発に合計6人月を投じると営業ができます。信用25ごとに営業効率が上がります。

③ 契約企業の5％（切り上げ）が毎月解約します。保守で防ぎましょう。固定費は家賃25万円と社員1人あたり42万円です。

このブラウザーに自動保存します。`, '閉じる',()=>{});
render();
