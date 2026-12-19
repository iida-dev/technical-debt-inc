import {create,choices,act,actor,decks,cards,effects,strength,validDeck} from './duel.js';
import {decide} from './cpu.js';
import {artwork} from './art.js';

const $ = id => document.getElementById(id);
const dialog = document.querySelector('dialog');
const storageKey = 'star-duel-build-v1';
let saved;
try {
  const ids = JSON.parse(localStorage.getItem(storageKey));
  if (validDeck(ids)) saved = {name:'マイデッキ',ids};
} catch { /* 保存が使えないブラウザーでも対戦を続けられる */ }
let deck = saved || decks[0];
let game = create(deck);
let selected = null;
let targeting = false;
let timer;

function button(text,handler) {
  const node = document.createElement('button');
  node.textContent = text;
  node.onclick = handler;
  return node;
}

function modal(title, text='') {
  dialog.classList.remove('editor');
  dialog.querySelector('h2').textContent = title;
  $('content').textContent = text;
  $('content').scrollTop = 0;
  if (!dialog.open) dialog.showModal();
}

function begin(next) {
  clearTimeout(timer);
  deck = next;
  game = create(deck);
  dialog.close();
  clearSelection();
}

function deckMenu() {
  const ended = game.winner!==null;
  modal(ended ? (game.winner===0?'勝利！':'敗北…') : 'デッキを選んで再戦',
    ended ? '第'+game.round+'ラウンド　ライフ '+game.players.map(p=>Math.max(0,p.hp)).join(' 対 ')+'\n'+game.log[0]
      : 'デッキを選ぶと今の対戦は終了します。');
  $('content').append(button('同じデッキで再戦',()=>begin(deck)));
  for (const item of saved ? [...decks,saved] : decks) {
    if (item!==deck) $('content').append(button(item.name,()=>begin(item)));
  }
}

function edit() {
  modal('デッキ編集');
  dialog.classList.add('editor');
  let ids = [...(saved || deck).ids];
  const tools = document.createElement('div');
  tools.className = 'tools';
  const count = document.createElement('b');
  const save = button('保存',()=>{
    saved = {name:'マイデッキ',ids:[...ids]};
    modal('マイデッキ','「再戦」からいつでも選択できます。');
    try { localStorage.setItem(storageKey,JSON.stringify(ids)); }
    catch { $('content').textContent = 'このページを開いている間だけ使用できます。'; }
    $('content').append(button('このデッキで新しい対戦を開始',()=>begin(saved)));
  });
  const select = document.createElement('select');
  select.setAttribute('aria-label','構築のベース');
  const bases = saved ? [...decks,saved] : decks;
  for (const item of bases) select.add(new Option(item.name));
  select.selectedIndex = bases.indexOf(saved || deck);
  select.onchange = ()=>{
    ids = [...bases[select.selectedIndex].ids];
    refresh();
  };
  tools.append(select,count,save);
  $('content').append(tools);
  const rows = cards.map(card=>{
    const row = document.createElement('div');
    row.className = 'entry';
    const description = document.createElement('div');
    description.innerHTML = `<b>${card.title}　◆${card.cost}　${card.power || card.kind}</b><br>${effects[card.skill] || '通常の星獣'}`;
    const remove = button('−',()=>{ ids.splice(ids.indexOf(card.id),1); refresh(); });
    const add = button('＋',()=>{ ids.push(card.id); refresh(); });
    const quantity = document.createElement('b');
    row.append(artwork(card),description,remove,quantity,add);
    $('content').append(row);
    return {remove,add,quantity};
  });
  function refresh() {
    count.textContent = ids.length+' / 24';
    save.disabled = !validDeck(ids);
    rows.forEach(({remove,add,quantity},id)=>{
      const n = ids.filter(i=>i===id).length;
      quantity.textContent = n;
      remove.disabled = n===0;
      add.disabled = n>=3 || ids.length>=24;
    });
  }
  refresh();
}

function clearSelection() {
  selected = null;
  targeting = false;
  render();
}

function execute(action) {
  const hp = game.players.map(p=>p.hp);
  act(game,action);
  clearSelection();
  for (const [index,p] of game.players.entries()) {
    const loss = hp[index]-p.hp;
    if (loss>0) {
      const damage = document.createElement('strong');
      damage.className = 'damage';
      damage.textContent = '−'+loss;
      $(index?'cpu':'human').querySelector('.life').append(damage);
    }
  }
  if (game.impact) {
    const {a,b,attacker,blocker} = game.impact;
    const result = document.createElement('div');
    result.className = 'impact';
    const outcome = a===b?'相打ち':(a>b?attacker:blocker).title+' 勝利';
    result.append(artwork(attacker),a+'  ×  '+b+'　'+outcome,artwork(blocker));
    $('arena').append(result);
    setTimeout(()=>result.remove(),1050);
  }
  if (game.winner!==null) deckMenu();
  else if (actor(game)===1) timer = setTimeout(cpuStep,game.impact ? 1100 : 620);
}
function cpuStep() {
  if (dialog.open) {
    timer = setTimeout(cpuStep,250);
    return;
  }
  execute(decide(game));
}

function showCard(card,zone,options) {
  const hits = targeting && options.find(a=>a.card===selected && a.target===card);
  const actions = options.filter(a=>a.card===card);
  const node = button('',()=>{
    if (hits) return execute(hits);
    selected = selected===card ? null : card;
    targeting = false;
    render();
  });
  node.className = 'card';
  const battle = game.battle;
  const inPlay = zone!=='hand';
  let attribute = card.skill || card.kind;
  if (inPlay && card.frozen) attribute = '封鎖';
  else if (inPlay && card.rest) attribute = '休息';
  else if (inPlay && card.sleep) attribute = '防御可';
  node.innerHTML = `<b class="cost">${card.cost}</b><strong>${card.title}</strong>
    <small>${attribute}</small>
    ${card.power ? '<div class="stats"><span>Lv.'+card.level+'</span><b>'+card.power+'</b></div>' : '<div class="type">'+card.kind+'</div>'}`;
  node.prepend(artwork(card));
  node.title = effects[card.skill] || '通常の星獣';
  node.classList.toggle('ready',actions.some(a=>a.type!=='burn'));
  node.classList.toggle('selected',card===selected);
  node.classList.toggle('rest',!!card.rest);
  node.classList.toggle('focus',card===battle?.attacker || card===battle?.blocker);
  if (actions.some(action=>action.type==='block')) {
    node.querySelector('.stats b').textContent = strength(game.players[0],card,false);
    node.querySelector('small').textContent = '防御';
  }
  if (hits) node.classList.add('target');
  return node;
}

function leader(p,options) {
  const mine = p===game.players[0];
  const row = $(mine?'human':'cpu');
  row.innerHTML = `<div class="identity"><b>${p.name}</b><small>${p.deck}</small></div>
    <div class="life"><b>♥ ${Math.max(0,p.hp)}</b><div>${'<i></i>'.repeat(Math.max(0,p.hp))}</div></div>
    <div class="mana">◆ ${p.mana}<small>マナ</small></div>
    <div class="charge">✦ ${p.charge}/5<small>星脈</small></div>
    <div class="seals"></div><small>山札 ${p.pile.length}<br>手札 ${p.hand.length}</small>`;
  const area = row.querySelector('.seals');
  for (let i=0;i<2;i++) {
    const seal = p.seals[i];
    if (mine && seal) {
      const node = button(seal.title,()=>{
        selected = seal;
        targeting = false;
        render();
      });
      if (options.some(a=>a.card===seal)) node.className = 'live';
      area.append(node);
    } else {
      const slot = document.createElement('span');
      slot.textContent = seal?'◆ 伏せ':'印';
      if (seal) slot.className = 'hiddenSeal';
      area.append(slot);
    }
  }
}

function prompt() {
  const b = game.battle;
  if (game.winner!==null) return game.winner===0?'勝利！':'敗北…';
  if (b) {
    const attack = strength(game.players[game.turn],b.attacker,true)+b.boost;
    if (!b.blocker) return b.attacker.title+'（'+attack+'）の攻撃　'+(actor(game)?'CPUが防御を選択中':'防御を選択');
    const guard = strength(game.players[1-game.turn],b.blocker,false);
    return '攻撃 '+attack+' 対 防御 '+guard+'　'+(actor(game)?'CPU思考中':'印を発動？');
  }
  if (game.turn===1) return 'CPUのターン';
  if (targeting) return '対象の敵を選択';
  return game.round===1?'あなたのターン・先攻初回は攻撃不可':'あなたのターン';
}

function controls(options) {
  const moves = $('moves');
  moves.replaceChildren();
  const battle = game.battle;
  const end = options.find(a=>a.type==='end' || a.type==='pass');
  $('end').disabled = !end && !selected;
  $('end').textContent = selected ? '選択解除' : !battle?'ターン終了 ▸':battle.blocker?'印を温存':'ライフで受ける';
  $('end').onclick = selected ? clearSelection : ()=>execute(end);
  for (const [id,type] of [['swap','mulligan'],['surge','surge']]) {
    const move = options.find(a=>a.type===type);
    $(id).disabled = !move;
    $(id).onclick = ()=>execute(move);
  }
  $('swap').hidden = !game.opening;
  $('surge').textContent = '星脈解放 ＋2枚・◆2';
  if (!selected) {
    $('detail').textContent = game.log[0] || '手札を選んで召喚・合成・マナ変換。初手は一度だけ交換できます。';
    if (battle) {
      for (const option of options.filter(a=>a.card)) {
        const text = option.type==='block' ?
          option.card.title+'で防御 '+strength(game.players[0],option.card,false) :
          option.card.title+'を発動';
        moves.append(button(text,()=>execute(option)));
      }
    }
    return;
  }
  const card = selected;
  $('detail').textContent = card.title+'　'+(effects[card.skill] || '通常の星獣');
  if (targeting) return;
  if (card.power && game.players[0].field.includes(card)) {
    const player = game.players[0];
    $('detail').textContent += '　攻撃時 '+strength(player,card,true)+' / 防御時 '+strength(player,card,false);
  }
  const labels = {burn:'マナ変換 ＋1',merge:'合成 ＋1枚',attack:'攻撃宣言',block:'防御',seal:'印を発動',
    rally:'星脈解放・再起',play:card.power?'召喚':card.kind==='印'?'伏せる':'魔法を使う'};
  const types = new Set();
  for (const action of options.filter(a=>a.card===card).reverse()) {
    if (types.has(action.type)) continue;
    types.add(action.type);
    moves.append(button(labels[action.type],()=>{
      if (action.target) { targeting = true; render(); }
      else execute(action);
    }));
  }
  moves.append(button('戻る',clearSelection));
}

function render() {
  const [human,cpu] = game.players;
  const options = actor(game)===0 ? choices(game) : [];
  $('turn').textContent = 'R '+game.round;
  $('status').textContent = prompt();
  $('arena').classList.toggle('responding',!!game.battle && actor(game)===0);
  leader(human,options);
  leader(cpu,options);
  for(const [zone,list] of [['opponent',cpu.field],['own',human.field],['hand',human.hand]]) {
    $(zone).replaceChildren(...list.map(card=>showCard(card,zone,options)));
    if (zone!=='hand') {
      for(let i=list.length;i<5;i++){
        const slot = document.createElement('div');
        slot.className = 'slot';
        slot.textContent = '✧';
        $(zone).append(slot);
      }
    }
  }
  controls(options);
}

$('edit').onclick = edit;
$('new').onclick = deckMenu;
$('history').onclick = ()=>modal('対戦ログ', game.log.join('\n') || 'まだ行動がありません。');
$('rules').onclick = ()=>modal('星脈戦線のルール',`相手のライフ8を先に削り切れば勝利。攻撃が通ると1ダメージです。

【手札】最初の行動前に初手5枚を一度だけ引き直せます。2ラウンド目から毎ターン2枚引きます。山札が空だと引くたびに1、2、3…ダメージ。

【マナ ◆】毎ターン2から最大7まで1ずつ増えて回復します。後攻CPUは最初の2ターンに追加で1マナ。手札1枚を捨ててマナ＋1（毎ターン1回、7未満の時）。

【召喚・合成】場は5体まで。デッキは24枚、同名カードは3枚まで。手札の同じ星獣を重ねると戦闘力＋2、1枚ドロー。戦闘に勝ってもレベルが上がり、Lv.3になった瞬間に再起します。Lv.3で召喚した星獣は速攻を得ます。

【攻防】カード右下の数字は戦闘力です。先攻の初回と召喚直後は攻撃できません。攻撃と防御で休息し、次の自分のターンに復帰。召喚直後でも防御できます。防御側がブロックする星獣を選び、弱い方が破壊されます。同値なら相打ちです。

【印】手札からコストを払って2枚まで伏せます。防御決定後、攻撃側→防御側の順に各1枚まで発動可能。効果はその戦闘限り。回避は防御決定前に使います。

【星脈 ✦】ターン終了で＋1、攻撃によるライフ減少で＋2。後攻は2から開始。5消費で2枚引いてマナ＋2、または休息中の味方1体を選んで再起。

${Object.entries(effects).map(([key,text])=>key+'　'+text).join('\n')}`);
render();
