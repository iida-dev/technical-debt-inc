const tileTypes = Array.from({ length: 34 }, (_, tile) => tile);
const players = ['あなた（東）', 'CPU（南）', 'CPU（西）', 'CPU（北）'];
const labels = ['萬', '筒', '索'];
const colors = ['man', 'pin', 'sou', 'jihai'];
const label = tile => tile < 27 ? `${tile % 9 + 1}${labels[Math.floor(tile / 9)]}` : '東南西北白發中'[tile - 27];
const countTiles = hand => {
  const counts = Array(34).fill(0);
  for (const tile of hand) counts[tile]++;
  return counts;
};

function removeSets(counts) {
  const tile = counts.findIndex(count => count);
  if (tile < 0) return true;
  if (counts[tile] >= 3) {
    counts[tile] -= 3;
    const complete = removeSets(counts);
    counts[tile] += 3;
    if (complete) return true;
  }
  if (tile >= 27 || tile % 9 >= 7 || !counts[tile + 1] || !counts[tile + 2]) return false;
  const rest = counts.slice();
  for (let i = tile; i < tile + 3; i++) rest[i]--;
  return removeSets(rest);
}

function isWinning(hand) {
  if (hand.length !== 14) return false;
  const counts = countTiles(hand);
  if (counts.filter(count => count === 2).length === 7) return true;
  return counts.some((count, tile) => {
    if (count < 2) return false;
    const rest = counts.slice();
    rest[tile] -= 2;
    return removeSets(rest);
  });
}

function waits(hand) {
  const counts = countTiles(hand);
  return tileTypes.filter(tile => counts[tile] < 4 && isWinning([...hand, tile]));
}

function nextDora(tile) {
  if (tile < 27) return tile % 9 === 8 ? tile - 8 : tile + 1;
  if (tile === 30) return 27;
  return tile === 33 ? 31 : tile + 1;
}

function yakuFor(hand, player, tsumo) {
  const counts = countTiles(hand);
  const yaku = [];
  if (tsumo) yaku.push(['門前清自摸和', 1]);
  if (player === 0 && riichi) yaku.push(['リーチ', 1]);
  if (hand.every(tile => tile < 27 && tile % 9 !== 0 && tile % 9 !== 8)) yaku.push(['タンヤオ', 1]);
  if (counts.filter(count => count === 2).length === 7) yaku.push(['七対子', 2]);
  if (counts.filter(count => count === 3).length === 4) yaku.push(['対々和', 2]);
  for (const tile of [31, 32, 33]) {
    if (counts[tile] >= 3) yaku.push([`役牌 ${label(tile)}`, 1]);
  }
  if (counts[27] >= 3) yaku.push(['場風 東', 1]);
  if (counts[27 + player] >= 3) yaku.push([`自風 ${label(27 + player)}`, 1]);
  const suits = new Set(hand.filter(tile => tile < 27).map(tile => Math.floor(tile / 9)));
  if (suits.size === 1) yaku.push(hand.some(tile => tile >= 27) ? ['混一色', 3] : ['清一色', 6]);
  return yaku;
}

function canRon(player, tile) {
  if (player === 0 && passedRon) return false;
  const waiting = waits(hands[player]);
  return waiting.includes(tile) &&
    !rivers[player].some(discard => waiting.includes(discard)) &&
    yakuFor([...hands[player], tile], player, false).length > 0;
}

const element = id => document.getElementById(id);
const buttons = Object.fromEntries(['Deal', 'Draw', 'Riichi', 'Tsumo', 'Ron', 'Pass'].map(name => [name, element(`btn${name}`)]));
const message = text => { element('message').textContent = text; };
const sortHand = hand => hand.sort((a, b) => a - b);
let wall = [];
let hands = [[], [], [], []];
let rivers = [[], [], [], []];
let scores = [25000, 25000, 25000, 25000];
let indicator;
let player = 0;
let phase = 'idle';
let drawn = null;
let selected = null;
let pendingRon;
let riichi = false;
let declaring = false;
let passedRon = false;
let latest = null;

function displayedHand() {
  return drawn === null ? hands[0] : [...hands[0], drawn];
}

function riichiDiscards(hand) {
  return hand.map((_, index) => index).filter(index => waits(hand.filter((_, i) => i !== index)).length);
}

function render() {
  const hand = displayedHand();
  const legalRiichi = phase === 'discard' && !riichi && wall.length >= 4 && scores[0] >= 1000
    ? riichiDiscards(hand) : [];
  buttons.Deal.disabled = !['idle', 'ended'].includes(phase);
  buttons.Deal.textContent = phase === 'ended' ? 'もう一局' : '配牌';
  buttons.Draw.disabled = phase !== 'draw';
  buttons.Riichi.disabled = !legalRiichi.length;
  buttons.Riichi.textContent = declaring ? '宣言を取り消す' : 'リーチ';
  buttons.Tsumo.disabled = phase !== 'discard' || !isWinning(hand);
  buttons.Ron.disabled = buttons.Pass.disabled = phase !== 'ron';
  element('remainCount').textContent = wall.length;
  element('doraDisplay').textContent = indicator === undefined ? '–' : label(indicator);

  element('playersBox').replaceChildren(...players.map((name, seat) => {
    const box = document.createElement('section');
    box.className = 'pbox' + (seat === player && !['idle', 'ended'].includes(phase) ? ' active' : '');
    const title = document.createElement('div');
    title.className = 'pname';
    title.textContent = name + (seat === 0 && riichi ? '・リーチ' : '');
    const score = document.createElement('div');
    score.className = 'pscore';
    score.textContent = `${scores[seat].toLocaleString()}点`;
    const river = document.createElement('div');
    river.className = 'river';
    river.setAttribute('aria-label', name + 'の捨て牌');
    for (const [index, tile] of rivers[seat].entries()) {
      const discard = document.createElement('span');
      const isLatest = latest?.seat === seat && index === rivers[seat].length - 1;
      discard.className = 'river-tile' + (isLatest ? ' latest' : '');
      discard.textContent = label(tile);
      river.append(discard);
    }
    box.append(title, score, river);
    return box;
  }));

  element('hand').replaceChildren(...hand.map((tile, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `tile ${colors[Math.floor(tile / 9)]}`;
    if (index === 13) button.classList.add('drawn');
    if (selected === index) button.classList.add('selected');
    button.textContent = label(tile);
    button.setAttribute('aria-pressed', String(selected === index));
    button.disabled = phase !== 'discard' || (riichi && index !== 13) ||
      (declaring && !legalRiichi.includes(index));
    button.addEventListener('click', () => {
      if (selected === index) {
        discardHuman(index);
        return;
      }
      selected = index;
      render();
      element('hand').children[index].focus();
    });
    return button;
  }));
}

function deal() {
  wall = tileTypes.flatMap(tile => Array(4).fill(tile));
  for (let i = wall.length - 1; i > 0; i--) {
    const other = Math.floor(Math.random() * (i + 1));
    [wall[i], wall[other]] = [wall[other], wall[i]];
  }
  [indicator] = wall.splice(0, 14);
  hands = players.map(() => sortHand(wall.splice(0, 13)));
  rivers = players.map(() => []);
  scores = players.map(() => 25000);
  drawn = selected = pendingRon = latest = null;
  riichi = declaring = passedRon = false;
  element('resultBox').classList.remove('show');
  nextTurn(0);
}

function end(title, detail = '') {
  phase = 'ended';
  element('resultTitle').textContent = title;
  element('resultDetail').textContent = detail;
  element('resultBox').classList.add('show');
  message('「もう一局」で新しい対局を開始できます。');
  render();
}

function win(winner, hand, from = null) {
  const yaku = yakuFor(hand, winner, from === null);
  const dora = hand.filter(tile => tile === nextDora(indicator)).length;
  const han = yaku.reduce((total, [, value]) => total + value, dora);
  const payment = han * 1000;
  const payers = from === null ? players.map((_, seat) => seat).filter(seat => seat !== winner) : [from];
  for (const payer of payers) scores[payer] -= payment;
  const points = payment * payers.length + (riichi ? 1000 : 0);
  scores[winner] += points;
  end(`${players[winner]}の${from === null ? 'ツモ' : 'ロン'}`,
    `${points.toLocaleString()}点（簡易計算）｜ ${yaku.map(([name, value]) => `${name} ${value}翻`).join('、')} ｜ ドラ ${dora}枚`);
}

function nextTurn(seat) {
  if (!wall.length) {
    end('流局', '山の牌がなくなりました。');
    return;
  }
  player = seat;
  phase = seat === 0 ? 'draw' : 'cpu';
  message(seat === 0 ? 'あなたの番です。「ツモ」を押してください。' : `${players[seat]}が打牌中…`);
  render();
  if (seat !== 0) window.setTimeout(() => cpuTurn(seat), 350);
}

function afterDiscard(seat, tile, skipHuman = false) {
  for (let offset = 1; offset < players.length; offset++) {
    const claimant = (seat + offset) % players.length;
    if ((claimant === 0 && skipHuman) || !canRon(claimant, tile)) continue;
    if (claimant !== 0) {
      win(claimant, [...hands[claimant], tile], seat);
      return;
    }
    pendingRon = { seat, tile };
    player = 0;
    phase = 'ron';
    message(`${players[seat]}の${label(tile)}でロンできます。`);
    render();
    return;
  }
  nextTurn((seat + 1) % players.length);
}

function drop(seat, tile) {
  rivers[seat].push(tile);
  latest = { seat };
  afterDiscard(seat, tile);
}

function discardHuman(index) {
  const hand = displayedHand().slice();
  const [tile] = hand.splice(index, 1);
  hands[0] = sortHand(hand);
  drawn = selected = null;
  if (declaring) {
    scores[0] -= 1000;
    riichi = true;
    declaring = false;
  }
  drop(0, tile);
}

function cpuTurn(seat) {
  const hand = [...hands[seat], wall.pop()];
  if (isWinning(hand)) {
    win(seat, hand);
    return;
  }
  const counts = countTiles(hand);
  const value = tile => {
    const paired = counts[tile] - 1;
    if (tile >= 27) return paired * 4;
    const rank = tile % 9;
    const near = [-2, -1, 1, 2].reduce((sum, offset) =>
      sum + (rank + offset >= 0 && rank + offset < 9 ? counts[tile + offset] * (3 - Math.abs(offset)) : 0), 0);
    return paired * 4 + near + (rank > 0 && rank < 8 ? 1 : 0);
  };
  const discard = riichiDiscards(hand)[0] ?? hand.reduce((worst, tile, index) =>
    value(tile) < value(hand[worst]) ? index : worst, 0);
  const [tile] = hand.splice(discard, 1);
  hands[seat] = sortHand(hand);
  drop(seat, tile);
}

buttons.Deal.addEventListener('click', deal);
buttons.Draw.addEventListener('click', () => {
  drawn = wall.pop();
  if (!riichi) passedRon = false;
  phase = 'discard';
  message('捨てる牌を選び、もう一度押して確定してください。');
  render();
});
buttons.Riichi.addEventListener('click', () => {
  declaring = !declaring;
  selected = null;
  message(declaring ? 'リーチする捨て牌を選んでください。' : '捨てる牌を選んでください。');
  render();
});
buttons.Tsumo.addEventListener('click', () => win(0, displayedHand()));
buttons.Ron.addEventListener('click', () => win(0, [...hands[0], pendingRon.tile], pendingRon.seat));
buttons.Pass.addEventListener('click', () => {
  const { seat, tile } = pendingRon;
  pendingRon = null;
  passedRon = true;
  afterDiscard(seat, tile, true);
});

render();
