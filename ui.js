import {create, choices, act, decide, decks, effects} from './duel.js';
import {artwork} from './art.js';

const $ = id => document.getElementById(id);
const dialog = document.querySelector('dialog');
let game = create();
let selected = null;
let timer;

function modal(title, text) {
  dialog.querySelector('h2').textContent = title;
  $('content').textContent = text;
  if (!dialog.open) dialog.showModal();
}

function deckMenu() {
  modal(game.winner===null ? 'デッキを選んで対戦' : game.winner===0?'勝利！':'敗北…',
    (game.winner===null?'新しい対戦を始めます。':game.round+'ターンで決着。')+' CPUのデッキはランダムです。');
  decks.forEach((deck,index)=>{
    const button = document.createElement('button');
    button.textContent = deck.name+'　'+['速攻で押し切る','守護で守り大型を召喚','魔法とドローで戦う'][index];
    button.onclick = ()=>{
      clearTimeout(timer);
      selected = null;
      game = create(index);
      dialog.close();
      render();
    };
    $('content').append(button);
  });
}

function execute(action) {
  selected = null;
  act(game,action);
  render();
  if (game.winner!==null) deckMenu();
  else if (game.turn===1) timer = setTimeout(cpuStep,650);
}
function cpuStep() {
  if (dialog.open) {
    timer = setTimeout(cpuStep,300);
    return;
  }
  execute(decide(game));
}

function render() {
  const [human,cpu] = game.players;
  const active = game.winner===null && game.turn===0;
  const options = active ? choices(game) : [];
  const targets = options.filter(a=>a.card===selected);
  const findTarget = target => targets.find(a=>a.target===target);
  $('turn').textContent = 'TURN '+game.round;
  $('end').disabled = !active;
  $('end').textContent = selected ? '選択解除' : 'ターン終了 ▸';
  $('status').textContent = game.winner!==null ? (game.winner===0?'あなたの勝利':'CPUの勝利') :
    !active ? (game.log[0]?.startsWith('CPU')?game.log[0]:'CPUのターン') :
    selected ? '光る攻撃先を選択' : options.length ? 'あなたのターン' : 'ターンを終了しよう';
  $('detail').textContent = selected ? selected.title+'　'+(effects[selected.skill] || '相手の星獣とは同時にダメージを与え合う') :
    game.log[0] || '手札から光るカードを選んで召喚しよう。';
  for (const p of [human,cpu]) {
    const row = $(p===human?'human':'cpu');
    row.innerHTML = `<button class="hp">${p.name}　♥ ${Math.max(0,p.hp)}</button>
      <span class="deck">${p.deck}</span><b>◆ ${p.mana}/${p.max}</b>
      <span>山札 ${p.pile.length}　手札 ${p.hand.length}</span>`;
    const button = row.querySelector('button');
    const hit = findTarget(p);
    button.disabled = !hit;
    if (hit) button.onclick = ()=>execute(hit);
  }

  function display(card, zone) {
    const button = document.createElement('button');
    button.className = 'card';
    button.innerHTML = `<b class="cost">${card.cost}</b><strong>${card.title}</strong>
      <small>${card.skill || '星獣'}</small>
      ${card.hp ? '<span class="atk">'+card.attack+'</span><span class="life">'+card.hp+'</span>' : '<small>魔法</small>'}`;
    button.prepend(artwork(card));
    button.title = effects[card.skill] || '通常の星獣';
    const action = options.find(a=>a.card===card);
    const hit = findTarget(card);
    button.disabled = !action && !hit;
    if (hit) button.classList.add('target');
    if (card===selected) button.classList.add('selected');
    if (zone==='own' && !card.ready) button.classList.add('rest');
    button.onclick = ()=>{
      if (hit) return execute(hit);
      if (!action.target) return execute(action);
      selected = selected===card ? null : card;
      render();
    };
    return button;
  }
  for(const [zone,cards] of [['opponent',cpu.field],['own',human.field],['hand',human.hand]]) {
    $(zone).replaceChildren(...cards.map(card=>display(card,zone)));
    if (zone!=='hand') {
      for(let i=cards.length;i<5;i++){
        const slot = document.createElement('div');
        slot.className = 'slot';
        slot.textContent = '✧';
        $(zone).append(slot);
      }
    }
  }
}

$('end').onclick = ()=>{
  if (selected) { selected = null; render(); }
  else execute();
};
$('new').onclick = deckMenu;
$('history').onclick = ()=>modal('対戦ログ', game.log.join('\n') || 'まだ行動がありません。');
$('rules').onclick = ()=>modal('遊び方',`あなたが先攻。相手のHPを先に0にすれば勝利です。

◆ はマナ。毎ターン上限が1増え、最大8まで全回復します。手札の光るカードを押すと左上のコストを払い、星獣を召喚するか魔法を使います。場は5体まで。

左下が攻撃力、右下が体力。召喚した星獣は次の自分のターンから毎ターン1回攻撃できます。自分の星獣を選び、光った敵かCPUのHPを押します。星獣同士の戦闘では互いに攻撃力分のダメージを受けます。

${Object.entries(effects).map(([key,text])=>key+'　'+text).join('\n')}

魔法は守護を無視します。先攻の初回を除きターン開始時に1枚引きます。空の山札から引くたびに1、2、3…とダメージが増えます。`);
render();
