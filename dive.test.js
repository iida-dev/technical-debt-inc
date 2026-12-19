import test from 'node:test';
import assert from 'node:assert/strict';
import {create,play,endTurn,choose,buy} from './dive.js';

test('resonance survives a turn boundary and triggers on the third color change',()=>{
  const s=create();
  s.b.hand=[0,2,0];
  s.b.draw=[0,0,0,0,2];
  play(s,0);
  play(s,0);
  play(s,0);
  assert.equal(s.b.charge,2);
  endTurn(s);
  assert.equal(s.hp,64);
  assert.equal(s.b.block,0);
  play(s,0);
  assert.equal(s.b.hp,14);
  assert.equal(s.b.block,11);
  assert.equal(s.b.charge,0);
});

test('one-use equipment leaves combat circulation, including on a reshuffle',()=>{
  const s=create();
  s.b.hand=[15];
  s.b.draw=[];
  s.b.discard=[0,2];
  play(s,0);
  assert.deepEqual(s.b.hand.sort(),[0,2]);
  assert.equal(s.b.energy,4);
  assert.deepEqual(s.b.discard,[]);
});

test('a reward can only be taken once, and a purchase cannot overdraw funds',()=>{
  const s=create();
  s.b.hp=1;
  s.b.hand=[0];
  play(s,0);
  const id=s.offers[0];
  choose(s,id);
  choose(s,id);
  assert.equal(s.deck.length,11);
  choose(s,'沈没船');
  choose(s,'gold');
  choose(s,'交易');
  const part=s.parts[0];
  buy(s,'part',part);
  buy(s,'part',part);
  buy(s,'part',s.parts[0]);
  assert.equal(s.gold,42);
  assert.deepEqual(s.mods,[part]);
  buy(s,'remove',0);
  assert.equal(s.gold,7);
  assert.equal(s.deck.length,10);
});

test('lethal damage ends the run before a counterattack can win',()=>{
  const s=create();
  s.hp=1;
  s.b.counter=100;
  endTurn(s);
  assert.equal(s.phase,'lost');
  assert.equal(s.wins,0);
});
