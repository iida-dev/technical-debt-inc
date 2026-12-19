import test from 'node:test';
import assert from 'node:assert/strict';
import {cards, decks, create, actor, act, choices, validDeck} from './duel.js';
import {decide} from './cpu.js';

const card = id=>({...cards[id]});

function use(game,type,source) {
  const action = choices(game).find(a=>a.type===type && (!source || source===a.card));
  assert.ok(action, type);
  act(game,action);
}

test('a defensive seal can reverse the attacker’s boost, consuming both seals',()=>{
  const game = create();
  const [player,cpu] = game.players;
  game.round = 2;
  player.field = [card(6)];
  cpu.field = [card(7)];
  player.seals = [card(15)];
  cpu.seals = [card(22)];
  use(game,'attack');
  assert.equal(actor(game),1);
  use(game,'block');
  assert.equal(actor(game),0);
  use(game,'seal');
  assert.equal(actor(game),1);
  use(game,'seal');
  assert.equal(game.battle,null);
  assert.equal(player.field.length,0);
  assert.equal(cpu.field[0].level,2);
  assert.equal(cpu.seals.length+player.seals.length,0);
  assert.equal(game.impact.a,10);
  assert.equal(game.impact.b,14);
});

test('an evaded attack consumes the attack and returns control to the attacker',()=>{
  const game = create();
  game.round = 2;
  const [player,cpu] = game.players;
  player.field = [card(11)];
  cpu.seals = [card(17)];
  use(game,'attack');
  use(game,'seal');
  assert.equal(cpu.hp,8);
  assert.equal(player.field[0].rest,true);
  assert.equal(actor(game),0);
  assert.equal(game.battle,null);
});

test('merging two cards, then winning a fight at level two grants one more attack',()=>{
  const game = create();
  const [player,cpu] = game.players;
  player.hand = [card(2),card(2)];
  cpu.field = [card(0)];
  use(game,'merge');
  assert.equal(player.hand.length,2);
  use(game,'play',player.hand[0]);
  assert.ok(!choices(game).some(a=>a.type==='attack'));
  use(game,'end');
  use(game,'end');
  use(game,'attack');
  use(game,'block');
  assert.equal(player.field[0].level,3);
  use(game,'attack');
  assert.equal(cpu.hp,7);
  assert.ok(!choices(game).some(a=>a.type==='attack'));
});

test('the CPU completes all preset matchups using legal moves',()=>{
  assert.equal(validDeck(Array(24).fill(0)),false);
  for (const a of decks) for (const b of decks) {
    const game = create(a,b);
    let steps = 0;
    while (game.winner===null) {
      assert.ok(++steps<500);
      act(game,decide(game));
      for (const p of game.players) {
        assert.ok(p.mana>=0 && p.field.length<=5 && p.seals.length<=2);
      }
    }
  }
});
