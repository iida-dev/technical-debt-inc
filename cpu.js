import {actor,choices,strength} from './duel.js';

function best(actions,score) {
  let choice, high = -Infinity;
  for (const action of actions) {
    const value = score(action);
    if (value>high) {
      choice = action;
      high = value;
    }
  }
  return choice;
}

function defend(game,actions,me) {
  const {attacker,blocker,phase,boost} = game.battle;
  const offense = game.players[game.turn];
  const defense = game.players[1-game.turn];
  const attack = strength(offense,attacker,true)+boost;
  if (phase==='block') {
    const bonus = me.seals.some(c=>c.skill==='結界') ? 5 : me.seals.some(c=>c.skill==='増幅') ? 3 : 0;
    const danger = me.hp<=1+offense.field.filter(c=>!c.rest && !c.sleep).length;
    return best(actions,({type,card})=>{
      if (type==='pass') return danger ? -100 : 0;
      if (type==='seal') return danger ? 9 : 2;
      const power = strength(me,card,false);
      if (power>attack) return 16+(card.skill==='護盾'?3:0)-power/10;
      if (power+bonus>attack) return 11-power/10;
      if (power===attack) return 5+attacker.cost-card.cost;
      if (attacker.skill==='貫通') return -110;
      return danger ? 1-card.cost : -card.cost;
    });
  }
  const guard = strength(defense,blocker,false);
  const margin = phase==='attackSeal' ? attack-guard : guard-attack;
  return best(actions,({type,card})=>{
    if (type==='pass') return 0;
    const extra = {増幅:3,結界:5,反照:6}[card.skill];
    if (margin>0 || margin+extra<0) return -1;
    return (margin+extra===0?2:6)-extra/10;
  });
}

export function decide(game) {
  const side = actor(game);
  const me = game.players[side];
  const enemy = game.players[1-side];
  const actions = choices(game);
  if (game.battle) return defend(game,actions,me);
  const blockers = enemy.field.filter(c=>!c.rest);
  const wall = Math.max(0,...blockers.map(c=>strength(enemy,c,false)));
  const attackers = actions.filter(a=>a.type==='attack');
  const lethal = attackers.length>=enemy.hp+blockers.length;
  const canBoost = me.seals.some(c=>c.skill==='増幅');
  const needMana = me.hand.some(c=>c.cost===me.mana+1 && c.power && me.field.length<5);
  const canPlay = actions.some(a=>a.type==='play' && a.card.power);
  return best(actions,({type,card,target})=>{
    switch (type) {
      case 'mulligan': return me.hand.some(c=>c.power && c.cost<=2) ? -1 : 90;
      case 'end': return 0;
      case 'merge': return me.pile.length>1 && (card.level===2 || me.field.length>1 || me.hand.length>=4) ? 35 : -1;
      case 'surge': return me.pile.length>=2 && me.hand.length<=3 && !lethal ? 12 : -1;
      case 'rally': return !blockers.length || strength(me,card,true)>=wall ? 9+card.power : -1;
      case 'burn':
        if (!needMana || canPlay || me.hand.length<2 || card.cost===me.mana+1) return -1;
        return 4-card.cost/3-card.level;
      case 'attack': {
        const attack = strength(me,card,true);
        if (lethal || !wall) return 50+attack;
        if (attack>wall) return 10+attack;
        if (canBoost && attack+3>wall) return 8+attack;
        if (attack===wall && me.field.length>=enemy.field.length) return 4;
        return -1;
      }
      case 'play':
        if (card.skill==='狙撃') return 8+target.power;
        if (card.skill==='封鎖') return target.rest ? -1 : 4+target.power;
        if (card.skill==='流星') return enemy.field.filter(c=>c.power<=4).length*10;
        if (card.skill==='補給') return me.pile.length>=2 && me.hand.length<5 ? 5 : -1;
        if (card.kind==='印') return (card.skill==='増幅' && attackers.length && wall ? 22 : 6);
        if (card.skill==='知恵' && !me.pile.length && me.fatigue+1>=me.hp) return -1;
        return 5+card.power+(card.skill==='速攻'?3:0)+(card.skill==='回復' && me.hp<8?3:0);
    }
  });
}
