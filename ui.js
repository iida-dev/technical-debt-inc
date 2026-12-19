import {create,cards,modules,describe,play,endTurn,choose,buy,region,regions,routes} from './dive.js';
import {ocean} from './ocean.js';
import {icon} from './icons.js';

const $=id=>document.getElementById(id);
const saveKey='deep-echo-v1';
const dialog=document.querySelector('dialog');
let state;
try {
  const data=JSON.parse(localStorage.getItem(saveKey));
  if (data?.b && Array.isArray(data.deck)) state=data;
} catch { /* 保存領域を使えない場合もゲームを開始する */ }
state ||= create();

function button(label,click,disabled=false) {
  const node=document.createElement('button');
  node.textContent=label;
  node.onclick=click;
  node.disabled=disabled;
  return node;
}
function modal(title,text='') {
  dialog.querySelector('h2').textContent=title;
  $('body').textContent=text;
  $('body').scrollTop=0;
  dialog.showModal();
}

function cardView(id,click,disabled=false) {
  const c=cards[id];
  const node=click?button('',click,disabled):document.createElement('div');
  node.className='card '+(c.color==='赤'?'red':'blue');
  node.innerHTML=`<span class="cost">${c.cost}</span><b>${c.title}</b><small>${describe(c).join('<br>')}</small>`;
  node.prepend(icon(c));
  node.setAttribute('aria-label',c.color+' '+c.title+' 電力'+c.cost+' '+describe(c).join(' '));
  return node;
}
function showPile(title,list) {
  modal(title+'　'+list.length+'枚');
  const container=document.createElement('div');
  container.className='cards';
  for (const id of [...list].sort((a,b)=>a-b)) container.append(cardView(id));
  $('body').append(container);
}

function update(fn,...args) {
  const before=state.phase;
  const oldHp=state.hp;
  const shield=state.b.block;
  const enemyHp=state.b.hp;
  const pulses=state.pulses;
  fn(state,...args);
  render();
  if(before!==state.phase) {
    window.scrollTo(0,0);
    $('sea').querySelectorAll('.damage,.burst,.barrier,.shot').forEach(node=>node.remove());
  }
  if (before==='battle' && state.phase==='battle') {
    if (state.b.block>shield) flash('', 'barrier');
    if (enemyHp>state.b.hp && fn===play) flash('', 'shot');
    if (pulses<state.pulses) flash('共鳴', 'burst');
    if (enemyHp>state.b.hp) flash('−'+(enemyHp-state.b.hp),'damage');
    if (oldHp>state.hp) flash('−'+(oldHp-state.hp),'damage self');
  }
}

function flash(label,style) {
  const node=document.createElement('strong');
  node.className=style;
  node.textContent=label;
  $('sea').append(node);
  setTimeout(()=>node.remove(),750);
}

function meter(id,name,hp,max,guard) {
  $(id).innerHTML=`<div><b>${name}</b><strong>${hp}/${max}</strong></div>
    <div class="track"><i style="width:${100*hp/max}%"></i></div>
    <span>${guard?'防壁 '+guard:''}</span>`;
}

function battle() {
  const b=state.b;
  const intent=[];
  if (b.attack) intent.push('攻撃 '+b.attack);
  if (b.armor) intent.push('防壁 ＋'+b.armor);
  $('plan').textContent='次の行動　'+(intent.join(' ／ ') || '攻撃停止');
  meter('enemy',b.name,b.hp,b.max,b.guard);
  $('turn').textContent='TURN '+b.turn;
  $('energy').textContent='⚡ 電力 '+b.energy;
  $('pulse').innerHTML='共鳴 '+[1,2,3].map(n=>`<i class="${b.charge>=n?'on':''}"></i>`).join('')+
    (b.last?'　次は'+(b.last==='赤'?'青':'赤'):'');
  $('message').textContent=state.message;
  $('hand').replaceChildren(...b.hand.map((id,i)=>cardView(id,()=>update(play,i),cards[id].cost>b.energy)));
  $('draw').textContent='山札 '+b.draw.length;
  $('discard').textContent='捨て札 '+b.discard.length;
  const buffs=[];
  if (b.power+b.mark) buffs.push('攻撃＋'+(b.power+b.mark));
  if (b.counter) buffs.push('反撃 '+b.counter);
  if (b.next) buffs.push('次の電力＋'+b.next);
  $('buffs').textContent=buffs.join(' ／ ');
}

const routeText={
  '戦闘':'勝利で28 Gとカード報酬',
  '強敵':'変異生物を倒し50 Gとカード・装備を獲得',
  '海域主':'海域の主に挑む。勝利すると船体を12修理',
  '整備':'船体を24修理、またはカード1枚を改造',
  '沈没船':'資金を回収するか、船体を削って装備を入手',
  '交易':'カードや装備の購入・カードの撤去'
};

function options() {
  const box=$('choices');
  const phase=state.phase;
  const titles={reward:'新しいカードを1枚選ぶ',part:'装備を1つ選ぶ',camp:'海底ドック',
    wreck:'沈没船を発見',shop:'海上交易所',route:'次の航路',lost:'探査艇、大破',won:'最深部に到達！'};
  box.innerHTML='<h2>'+titles[phase]+'</h2>';
  const select=value=>()=>update(choose,value);
  const add=(label,click,disabled=false)=>box.append(button(label,click,disabled));
  const note=text=>{
    const p=document.createElement('p');
    p.textContent=text;
    box.append(p);
  };
  const list=(ids,handler,disabled=false)=>{
    const container=document.createElement('div');
    container.className='cards';
    ids.forEach((id,i)=>container.append(cardView(id,()=>handler(id,i),disabled)));
    box.append(container);
  };
  const parts=shop=>{
    for (const id of state.parts) {
      const [name,detail]=modules[id];
      add(name+'　'+detail+(shop?' ／ 65 G':''),shop?()=>update(buy,'part',id):select(id),shop && state.gold<65);
    }
  };
  if (phase==='reward') {
    note(state.message);
    list(state.offers,id=>update(choose,id));
    add('追加せずに進む',select(-1));
  } else if (phase==='part') parts(false);
  else if (phase==='route') {
    note('水深 '+(state.depth+1)*500+' m　'+regions[Math.floor(state.depth/4)]);
    for(const kind of routes[state.depth]) add(kind+'　'+routeText[kind],select(kind));
  } else if (phase==='wreck') {
    add('金庫を開ける　＋44 G',select('gold'));
    if (state.parts.length) {
      note(modules[state.parts[0]].join(' ／ '));
      add('残骸に突入して装備を回収　船体 −9',select('part'),state.hp<=9);
    }
  } else if (phase==='camp') {
    add('船体を24修理',select('repair'),state.hp>=state.max);
    note('または、改造後のカードを1枚選択');
    const ids=[...new Set(state.deck.filter(id=>id%2===0))];
    list(ids.map(id=>id+1),id=>update(choose,state.deck.indexOf(id-1)));
  } else if (phase==='shop') {
    add('交易を終える',select('leave'));
    parts(true);
    if (state.offers.length) {
      note('カードを購入　1枚28 G');
      list(state.offers,id=>update(buy,'card',id),state.gold<28);
    }
    if (!state.removed && state.deck.length>5) {
      add('カードを1枚撤去　35 G',()=>{
        modal('撤去するカードを選択');
        const container=document.createElement('div');
        container.className='cards';
        state.deck.forEach((id,i)=>container.append(cardView(id,()=>{
          dialog.close();
          update(buy,'remove',i);
        })));
        $('body').append(container);
      },state.gold<35);
    }
  } else {
    note(state.message);
    note('水深 '+state.depth*500+' m　撃破 '+state.wins+'体　共鳴 '+state.pulses+'回');
    note(state.path.join(' → '));
    add('新たな航海に出る',restart);
  }
}

function render() {
  try { localStorage.setItem(saveKey,JSON.stringify(state)); }
  catch { $('error').textContent='このブラウザーでは自動保存できません。'; }
  const fighting=state.phase==='battle';
  $('depth').textContent=regions[region(state)]+'　'+state.depth*500+' m';
  $('gold').textContent=state.gold+' G';
  $('path').innerHTML=routes.map((row,i)=>`<i class="${i<state.depth?'on':''} ${row[0]==='海域主'?'boss':''}"></i>`).join('');
  $('battle').hidden=!fighting;
  $('choices').hidden=fighting;
  $('enemy').hidden=$('plan').hidden=!fighting;
  $('sea').classList.toggle('short',!fighting);
  $('ocean').setAttribute('aria-label',fighting?'探査艇と'+state.b.name:'深海を進む探査艇');
  meter('pilot','探査艇',state.hp,state.max,fighting?state.b.block:0);
  ocean(state,region(state));
  if(fighting) battle();
  else options();
  $('mods').replaceChildren(...state.mods.map(id=>button('◆ '+modules[id][0],()=>modal(...modules[id]))));
}

function restart() {
  state=create();
  render();
  window.scrollTo(0,0);
}

$('end').onclick=()=>update(endTurn);
$('deck').onclick=()=>showPile('デッキ',state.deck);
$('draw').onclick=()=>showPile('山札（種類順）',state.b.draw);
$('discard').onclick=()=>showPile('捨て札',state.b.discard);
$('new').onclick=()=>{
  modal('再出航しますか？','現在の航海を終了して水深500 mからやり直します。');
  $('body').append(button('再出航する',()=>{dialog.close();restart();}));
};
$('guide').onclick=()=>modal('航海の手引き',`全12地点。水深6,000 mの海底の主を倒せばクリアです。船体が0になると航海終了。進行状況はこのブラウザーに自動保存します。

【戦闘】カードを押すと左上の電力を消費して発動。敵の次の行動を見て、攻撃と防壁の配分を決めましょう。

【共鳴】赤から青、青から赤に切り替えるたびに1つ点灯。3つたまると敵に8ダメージと自分に防壁＋5。色と共鳴はターンをまたいで維持されます。

【ターン終了】敵の攻撃は防壁で軽減します。反撃は攻撃を全て防いでも発動し、敵の防壁を無視します。双方の防壁は次の自分の行動開始時に消えます。敵は行動パターンを一巡するたびに攻撃が3増加します。

【手札】残りの手札を捨てて次の5枚を引き、電力は3に戻ります。山札が空なら捨て札を混ぜて引き直します。

【強化】勝利報酬のカードは見送りも可能。装備は所持するだけで効果を発揮します。デッキと装備は次の航海でリセットされます。`);
render();
