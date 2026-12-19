// 星獣は戦闘力を比較し、印は裏向きで構えてから戦闘中に使う。
const definitions = [
  ['火の仔',1,2,'速攻','fox'],
  ['月の雛',1,3,'見張','owl'],
  ['翡翠の精',1,4,'','slime'],
  ['雷牙狼',2,3,'速攻','wolf'],
  ['星の亀',2,4,'護盾','turtle'],
  ['泉の巫女',3,3,'回復','mage'],
  ['影の狩人',3,5,'強襲','wolf'],
  ['古の樹王',3,6,'見張','tree'],
  ['宵の賢者',3,4,'知恵','owl'],
  ['紅蓮竜',5,6,'速攻','dragon'],
  ['氷晶巨兵',4,7,'護盾','golem'],
  ['天星竜',6,10,'貫通','dragon'],
  ['流星弾',3,0,'狙撃','meteor'],
  ['星の雨',4,0,'流星','rain'],
  ['夜明け',1,0,'補給','moon'],
  ['狼煙の印',1,0,'増幅','flare'],
  ['孤月の印',1,0,'結界','shield'],
  ['虚空の印',2,0,'回避','void'],
  ['暁の獅子',4,6,'貫通','lion'],
  ['風読の鷹',2,4,'知恵','bird'],
  ['双子の灯',2,3,'連星','flame'],
  ['星縛り',2,0,'封鎖','chain'],
  ['逆光の印',1,0,'反照','sun'],
  ['鏡の騎士',4,6,'連星','knight']
];
export const effects = {
  '速攻':'召喚したターンから攻撃可能',
  '見張':'防御する時に戦闘力＋2',
  '護盾':'防御して生き残ると、もう一度防御できる',
  '回復':'召喚時に自分のライフを1回復（最大8）',
  '強襲':'攻撃する時に戦闘力＋2',
  '知恵':'召喚時に1枚引く',
  '貫通':'防御した敵を倒して生き残ると相手に1ダメージ',
  '狙撃':'戦闘力5以下の敵1体を破壊',
  '流星':'戦闘力4以下の敵をすべて破壊',
  '補給':'カードを2枚引く',
  '増幅':'攻撃または防御中の味方の戦闘力＋3',
  '結界':'防御中の味方の戦闘力＋5',
  '回避':'防御せずに攻撃を無効化。相手の攻撃権は消費',
  '連星':'味方の星獣が他にいれば戦闘力＋2',
  '封鎖':'敵1体を休息させ、次の相手ターン開始時も行動不能にする',
  '反照':'攻撃側が印を使った時だけ発動可能。防御側の戦闘力＋6'
};
const seals = ['増幅','結界','回避','反照'];
export const cards = definitions.map(([title,cost,power,skill,art],id)=>({
  id,title,cost,power,skill,art,level:1,kind:power?'星獣':seals.includes(skill)?'印':'魔法'
}));
export const decks = [
  {name:'紅蓮の速攻', ids:[0,0,0,2,2,3,3,3,6,6,9,9,12,12,14,15,15,15,17,18,18,19,20,21]},
  {name:'氷壁の守護', ids:[1,1,1,2,4,4,4,5,5,7,7,10,10,11,11,13,14,15,16,16,17,19,21,22]},
  {name:'星詠みの術', ids:[0,1,2,2,3,5,6,8,8,11,12,12,13,15,15,16,17,19,19,20,20,21,22,23]}
];
export function validDeck(ids) {
  return Array.isArray(ids) && ids.length===24 &&
    ids.every(id=>Number.isInteger(id) && cards[id] && ids.filter(n=>n===id).length<=3);
}

function shuffle(pile) {
  for (let i=pile.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [pile[i],pile[j]] = [pile[j],pile[i]];
  }
}

function player(deck,name) {
  if (!validDeck(deck.ids)) throw new Error('デッキ構成が不正です');
  const pile = deck.ids.map(id=>({...cards[id]}));
  shuffle(pile);
  const hand = pile.splice(0,5);
  return {name,deck:deck.name,hp:8,mana:0,charge:0,hand,pile,field:[],seals:[],
    fatigue:0,boosted:false};
}

export function create(deck=decks[0], cpuDeck=decks[Math.floor(Math.random()*decks.length)]) {
  const game = {players:[player(deck,'あなた'),player(cpuDeck,'CPU')],
    turn:0,round:1,log:[],winner:null,battle:null,opening:true};
  const cpu = game.players[1];
  if (!cpu.hand.some(c=>c.power && c.cost<=3)) redraw(cpu);
  cpu.charge = 2;
  start(game);
  return game;
}

function log(game,text) {
  game.log.unshift('R'+game.round+'　'+text);
}

function remove(list,card) {
  list.splice(list.indexOf(card),1);
}

function draw(game,p,count) {
  for (let i=0;i<count && p.hp>0;i++) {
    if (p.pile.length) p.hand.push(p.pile.pop());
    else {
      p.hp -= ++p.fatigue;
      log(game,p.name+' 山札切れ −'+p.fatigue);
    }
  }
}

function redraw(p) {
  const old = p.hand;
  p.hand = p.pile.splice(0,5);
  p.pile.push(...old);
  shuffle(p.pile);
}

function start(game) {
  const p = game.players[game.turn];
  p.mana = Math.min(7,game.round+1) + (game.round<=2 && game.turn===1 ? 1 : 0);
  p.boosted = false;
  for (const card of p.field) {
    card.rest = !!card.frozen;
    card.frozen = false;
    card.sleep = false;
  }
  if (game.round>1) draw(game,p,2);
}

export function actor(game) {
  if (!game.battle || game.battle.phase==='attackSeal') return game.turn;
  return 1-game.turn;
}

export function strength(p,card,attacking) {
  let power = card.power;
  if (card.skill==='連星' && p.field.length>1) power+=2;
  if (attacking ? card.skill==='強襲' : card.skill==='見張') power+=2;
  return power;
}

function reactions(game) {
  const battle = game.battle;
  const me = game.players[actor(game)];
  const actions = [];
  if (battle.phase==='block') {
    for (const card of me.field) if (!card.rest) actions.push({type:'block',card});
    for (const card of me.seals) if (card.skill==='回避') actions.push({type:'seal',card});
  } else {
    for (const card of me.seals) {
      if (card.skill==='増幅' ||
          (battle.phase==='defendSeal' && (card.skill==='結界' ||
            (card.skill==='反照' && battle.boost>0)))) actions.push({type:'seal',card});
    }
  }
  return actions;
}

export function choices(game) {
  if (game.winner!==null) return [];
  if (game.battle) return [...reactions(game),{type:'pass'}];
  const me = game.players[game.turn];
  const enemy = game.players[1-game.turn];
  const actions = [{type:'end'}];
  if (game.opening) actions.push({type:'mulligan'});
  for (const card of me.hand) {
    if (!me.boosted && me.mana<7) actions.push({type:'burn',card});
    if (card.power && card.level<3) {
      const copy = me.hand.find(c=>c!==card && c.id===card.id && c.level===1);
      if (copy) actions.push({type:'merge',card,copy});
    }
    if (card.cost>me.mana) continue;
    if (card.power && me.field.length>=5) continue;
    if (card.kind==='印' && me.seals.length>=2) continue;
    if (card.skill==='流星' && !enemy.field.some(c=>c.power<=4)) continue;
    if (card.skill==='狙撃' || card.skill==='封鎖') {
      for (const target of enemy.field) {
        if (card.skill==='狙撃' ? target.power<=5 : !target.frozen) actions.push({type:'play',card,target});
      }
    } else actions.push({type:'play',card});
  }
  for (const card of me.field) {
    if ((game.round>1 || game.turn===1) && !card.rest && !card.sleep) actions.push({type:'attack',card});
    if (me.charge===5 && card.rest && !card.frozen) actions.push({type:'rally',card});
  }
  if (me.charge===5) actions.push({type:'surge'});
  return actions;
}

function level(card) {
  if (card.level>=3) return;
  card.level++;
  card.power+=2;
  if (card.level===3) {
    card.rest = false;
    card.sleep = false;
  }
}

function play(game,me,enemy,card,target) {
  remove(me.hand,card);
  me.mana -= card.cost;
  if (card.kind==='印') {
    me.seals.push(card);
    log(game,me.name+'が印をセット');
    return;
  }
  log(game,me.name+'　'+card.title+(target?' → '+target.title:''));
  if (card.power) {
    card.sleep = card.level<3 && card.skill!=='速攻';
    card.rest = false;
    me.field.push(card);
  }
  switch (card.skill) {
    case '回復': me.hp = Math.min(8,me.hp+1); break;
    case '知恵': draw(game,me,1); break;
    case '補給': draw(game,me,2); break;
    case '狙撃': remove(enemy.field,target); break;
    case '流星': enemy.field = enemy.field.filter(c=>c.power>4); break;
    case '封鎖': target.rest = target.frozen = true; break;
  }
}

function hit(game,defender) {
  defender.hp--;
  defender.charge = Math.min(5,defender.charge+2);
  log(game,defender.name+'のライフ −1');
}

function clash(game) {
  const {attacker,blocker,boost,shield} = game.battle;
  const offense = game.players[game.turn];
  const defense = game.players[1-game.turn];
  const a = strength(offense,attacker,true)+boost;
  const b = strength(defense,blocker,false)+shield;
  log(game,attacker.title+' '+a+' 対 '+blocker.title+' '+b+'　'+
    (a===b?'相打ち':(a>b?attacker:blocker).title+'の勝利'));
  game.impact = {a,b,attacker,blocker};
  if (a<=b) remove(offense.field,attacker);
  if (a>=b) remove(defense.field,blocker);
  if (a!==b) {
    const survivor = a>b ? attacker : blocker;
    level(survivor);
    if (a>b && attacker.skill==='貫通') hit(game,defense);
    if (b>a && blocker.skill==='護盾') blocker.rest = false;
  }
  game.battle = null;
}

function respond(game,{type,card}) {
  const battle = game.battle;
  const me = game.players[actor(game)];
  if (type==='seal') {
    remove(me.seals,card);
    log(game,me.name+'が'+card.title+'を発動');
    if (card.skill==='回避') {
      game.battle = null;
      return;
    }
  }
  if (battle.phase==='block') {
    if (type==='pass') {
      hit(game,me);
      game.battle = null;
    } else {
      card.rest = true;
      battle.blocker = card;
      battle.phase = 'attackSeal';
    }
  } else if (battle.phase==='attackSeal') {
    if (card) battle.boost = 3;
    battle.phase = 'defendSeal';
  } else {
    if (card) battle.shield = {増幅:3,結界:5,反照:6}[card.skill];
    clash(game);
  }
}

// UI と CPU は同じ合法手リストから選ぶ。選択肢がない応答だけ自動で進める。
export function act(game,action) {
  const move = choices(game).find(a=>a.type===action.type && a.card===action.card && a.target===action.target);
  if (!move) throw new Error('選択できない行動です');
  const {type,card,target,copy} = move;
  const me = game.players[game.turn];
  const enemy = game.players[1-game.turn];
  game.impact = null;
  game.opening = false;
  if (game.battle) respond(game,move);
  else switch (type) {
    case 'mulligan': {
      redraw(me);
      log(game,'初手を交換');
      break;
    }
    case 'end':
      me.charge = Math.min(5,me.charge+1);
      game.turn = 1-game.turn;
      if (!game.turn) game.round++;
      start(game);
      break;
    case 'burn':
      remove(me.hand,card);
      me.boosted = true;
      me.mana++;
      log(game,me.name+'が'+card.title+'を変換　マナ＋1');
      break;
    case 'merge':
      remove(me.hand,copy);
      level(card);
      draw(game,me,1);
      log(game,me.name+'が同名の星獣を合成し1枚引いた');
      break;
    case 'surge':
      me.charge = 0;
      me.mana+=2;
      draw(game,me,2);
      log(game,me.name+'が星脈解放　マナ＋2、2枚引く');
      break;
    case 'rally':
      me.charge = 0;
      card.rest = card.sleep = false;
      log(game,me.name+'が星脈解放　'+card.title+'を再起');
      break;
    case 'play': play(game,me,enemy,card,target); break;
    case 'attack':
      card.rest = true;
      game.battle = {attacker:card,phase:'block',boost:0,shield:0};
      log(game,me.name+'　'+card.title+'で攻撃');
      break;
  }
  while (game.battle && !reactions(game).length) respond(game,{type:'pass'});
  const loser = game.players.findIndex(p=>p.hp<=0);
  if (loser>=0) game.winner = 1-loser;
}
