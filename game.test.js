import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HUMAN, CPU, createInitialState, legalMoves, applyMove, getWinner, chooseCpuMove
} from './game.js';

test('starts with the standard 3 by 4 setup and legal first moves', () => {
  const state = createInitialState();
  assert.equal(state.board.length, 12);
  assert.equal(state.board.filter(Boolean).length, 8);
  assert.equal(state.turn, HUMAN);
  assert.deepEqual(legalMoves(state).map(move => [move.from, move.to]), [[7, 4], [10, 6], [10, 8], [11, 8]]);
});

test('captured pieces change sides and can be dropped back onto the board', () => {
  let state = createInitialState();
  state.board[4] = { side: CPU, type: 'chick' };
  state.board[1] = null;
  state = { ...state, turn: HUMAN };
  state = applyMove(state, { from: 7, to: 4 });
  assert.equal(state.hands[HUMAN].chick, 1);
  state.turn = HUMAN;
  const drop = legalMoves(state).find(move => move.from === null && move.drop === 'chick');
  assert.ok(drop);
  state = applyMove(state, drop);
  assert.equal(state.board[drop.to].side, HUMAN);
  assert.equal(state.hands[HUMAN].chick, undefined);
});

test('promotes a chick on the far rank and returns captured hens as chicks', () => {
  let state = createInitialState();
  state.board[7] = null;
  state.board[4] = { side: HUMAN, type: 'chick' };
  state.board[1] = { side: CPU, type: 'hen' };
  state.turn = HUMAN;
  state = applyMove(state, { from: 4, to: 1 });
  assert.deepEqual(state.board[1], { side: HUMAN, type: 'hen' });
  assert.equal(state.hands[HUMAN].chick, 1);
});

test('does not allow a move that leaves the lion attacked', () => {
  const state = createInitialState();
  state.board[4] = { side: CPU, type: 'giraffe' };
  state.board[7] = null;
  const moves = legalMoves(state, HUMAN);
  assert.ok(!moves.some(move => move.from === 10 && move.to === 7));
});

test('disallows a chick drop in a file that already has an unpromoted chick', () => {
  const state = createInitialState();
  state.hands[HUMAN].chick = 1;
  const drops = legalMoves(state, HUMAN).filter(move => move.from === null && move.drop === 'chick');
  assert.ok(drops.every(move => move.to % 3 !== 1));
});

test('wins when the lion reaches the far rank and the opponent cannot capture it', () => {
  const state = createInitialState();
  state.board = Array(12).fill(null);
  state.board[1] = { side: HUMAN, type: 'lion' };
  state.board[10] = { side: CPU, type: 'lion' };
  state.turn = CPU;
  assert.equal(getWinner(state), HUMAN);
});

test('the CPU can select a legal response', () => {
  let state = createInitialState();
  state = applyMove(state, legalMoves(state)[0]);
  const move = chooseCpuMove(state);
  assert.ok(legalMoves(state, CPU).some(candidate => candidate.from === move.from && candidate.to === move.to));
  assert.equal(getWinner(state), null);
});
