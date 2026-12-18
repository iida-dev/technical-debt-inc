const cards = [
  // 名前、コスト、攻撃、体力、能力、イラスト
  ['火の仔',1,1,1,'速攻','fox'],
  ['月の雛',1,1,3,'守護','owl'],
  ['翡翠の精',1,2,2,'','slime'],
  ['雷牙狼',2,2,1,'速攻','wolf'],
  ['星の亀',2,1,5,'守護','turtle'],
  ['泉の巫女',2,2,2,'回復','mage'],
  ['影の狩人',3,4,3,'','wolf'],
  ['古の樹王',3,2,6,'守護','tree'],
  ['宵の賢者',3,2,3,'知恵','owl'],
  ['紅蓮竜',4,4,3,'速攻','dragon'],
  ['氷晶巨兵',4,3,7,'守護','golem'],
  ['天星竜',5,7,6,'','dragon'],
  ['流星弾',2,0,0,'火力','meteor'],
  ['星の雨',4,0,0,'全体','rain'],
  ['夜明け',2,0,0,'補給','moon']
];
export const effects = {
  '速攻':'召喚したターンから攻撃可能',
  '守護':'敵は守護を優先して攻撃',
  '回復':'召喚時に自分のHPを3回復',
  '知恵':'召喚時に1枚引く',
  '火力':'敵1体か相手本体に3ダメージ',
  '全体':'敵の星獣すべてに2ダメージ',
  '補給':'カードを2枚引く'
};
export const decks = [
  {name:'紅蓮の速攻', ids:[0,0,1,2,3,3,6,9,12,14]},
  {name:'氷壁の守護', ids:[1,2,4,4,5,7,8,10,11,13]},
  {name:'星詠みの術', ids:[0,1,2,5,6,8,11,12,13,14]}
];

function player(deck, name) {
  const pile = [...deck.ids,...deck.ids].map(id => {
    const [title,cost,attack,hp,skill,art] = cards[id];
    return {title,cost,attack,hp,skill,art,id};
  });
  for (let i=pile.length-1; i>0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [pile[i],pile[j]] = [pile[j],pile[i]];
  }
  // 初手には必ず1コストを含める
  const hand = pile.splice(pile.findIndex(card=>card.cost===1),1);
  hand.push(...pile.splice(0,3));
  return {name,deck:deck.name,hp:20,max:0,mana:0,hand,pile,field:[],fatigue:0};
}

export function create(deck=0, cpuDeck=Math.floor(Math.random()*decks.length)) {
  const game = {players:[player(decks[deck],'あなた'),player(decks[cpuDeck],'CPU')],
    turn:0, round:1, log:[], winner:null};
  start(game);
  return game;
}

function draw(p) {
  if (!p.pile.length) {
    p.fatigue++;
    p.hp -= p.fatigue;
  } else p.hand.push(p.pile.pop());
}

function start(game) {
  const p = game.players[game.turn];
  p.max = Math.min(8,p.max+1);
  p.mana = p.max;
  for (const card of p.field) card.ready = true;
  if (game.round>1 || game.turn===1) draw(p);
}

export function choices(game) {
  if (game.winner!==null) return [];
  const me = game.players[game.turn];
  const enemy = game.players[1-game.turn];
  const actions = [];
  for (const card of me.hand) {
    if (card.cost>me.mana) continue;
    if (card.hp && me.field.length>=5) continue;
    if (card.skill==='全体' && !enemy.field.length) continue;
    if (card.skill==='火力') {
      for (const target of [...enemy.field,enemy]) actions.push({card,target});
    } else actions.push({card});
  }
  const guards = enemy.field.filter(c=>c.skill==='守護');
  for (const card of me.field) {
    if (!card.ready) continue;
    for (const target of guards.length ? guards : [...enemy.field,enemy]) {
      actions.push({card,target,attack:true});
    }
  }
  return actions;
}

export function act(game, action) {
  if (game.winner!==null) return;
  const me = game.players[game.turn];
  const enemy = game.players[1-game.turn];
  if (!action) {
    game.turn = 1-game.turn;
    if (!game.turn) game.round++;
    start(game);
  } else {
    const {card,target,attack} = action;
    const text = me.name+'：'+card.title;
    if (attack) {
      card.ready = false;
      target.hp -= card.attack;
      if (target!==enemy) card.hp -= target.attack;
    } else {
      me.mana -= card.cost;
      me.hand.splice(me.hand.indexOf(card),1);
      if (card.hp) {
        card.ready = card.skill==='速攻';
        me.field.push(card);
      }
      if (card.skill==='回復') me.hp = Math.min(20,me.hp+3);
      if (card.skill==='知恵') draw(me);
      if (card.skill==='補給') { draw(me); draw(me); }
      if (card.skill==='火力') target.hp -= 3;
      if (card.skill==='全体') enemy.field.forEach(c=>c.hp-=2);
    }
    game.log.unshift(text+(target?' → '+(target.title || target.name)+' −'+(attack?card.attack:3):''));
    for (const p of game.players) p.field = p.field.filter(c=>c.hp>0);
  }
  const loser = game.players.findIndex(p=>p.hp<=0);
  if (loser>=0) game.winner = 1-loser;
}

export function decide(game) {
  const enemy = game.players[1-game.turn];
  const me = game.players[game.turn];
  function score({card,target,attack}) {
    if (target) {
      const damage = attack ? card.attack : 3;
      if (target===enemy) {
        if (damage>=enemy.hp) return 1000;
        return attack ? damage+2 : enemy.hp<=6 ? 5 : 0;
      }
      const kill = damage>=target.hp;
      const loss = attack && card.hp<=target.attack;
      return (kill ? 9+target.attack : damage) - (loss ? card.attack+2 : 0);
    }
    if (card.skill==='全体') return enemy.field.reduce((s,c)=>s+(c.hp<=2 ? 9 : 2),0);
    if (card.skill==='補給') return me.pile.length<2 ? -1 : me.hand.length<=2 ? 8 : 1;
    return 3+card.cost+(card.skill==='速攻'?2:0);
  }
  let best, value = 0;
  for (const action of choices(game)) {
    const points = score(action);
    if (points>value) { best = action; value = points; }
  }
  return best;
}
