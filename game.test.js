import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HUMAN, CPU, HAND_TYPES, createInitialState, legalMoves, applyMove, getWinner,
  isInCheck, isDrawByRepetition, positionKey, chooseCpuMove
} from './game.js';

const emptyState = () => ({
  board: Array(81).fill(null),
  hands: {
    [HUMAN]: Object.fromEntries(HAND_TYPES.map(type => [type, 0])),
    [CPU]: Object.fromEntries(HAND_TYPES.map(type => [type, 0]))
  },
  turn: HUMAN,
  history: []
});
const put = (state, row, col, type, side, promoted = false) => {
  state.board[row * 9 + col] = { type, side, promoted };
};

test('starts with the standard 9 by 9 shogi setup and nine legal pawn moves', () => {
  const state = createInitialState();
  assert.equal(state.board.length, 81);
  assert.equal(state.board.filter(Boolean).length, 40);
  assert.equal(state.board[0].type, 'lance');
  assert.equal(state.board[4].type, 'king');
  assert.equal(state.board[10].type, 'rook');
  assert.equal(state.board[16].type, 'bishop');
  assert.equal(state.board[64].type, 'bishop');
  assert.equal(state.board[70].type, 'rook');
  const pawnMoves = legalMoves(state)
    .filter(move => move.from >= 54 && move.from <= 62)
    .map(move => [move.from, move.to]);
  assert.deepEqual(pawnMoves, Array.from({ length: 9 }, (_, col) => [54 + col, 45 + col]));
});

test('supports shogi movement directions for both sides', () => {
  const state = emptyState();
  put(state, 8, 8, 'king', HUMAN);
  put(state, 0, 0, 'king', CPU);
  put(state, 4, 4, 'knight', HUMAN);
  put(state, 4, 3, 'pawn', CPU);
  put(state, 4, 5, 'pawn', CPU);
  const moves = legalMoves(state, HUMAN);
  assert.ok(moves.some(move => move.from === 40 && move.to === 21));
  assert.ok(moves.some(move => move.from === 40 && move.to === 23));
  assert.ok(!moves.some(move => move.from === 40 && move.to === 47));
});

test('dragon and horse gain one-step moves while retaining their sliding moves', () => {
  for (const [type, targets, illegal] of [
    ['rook', [30, 32, 48, 50, 4, 36], 20],
    ['bishop', [31, 39, 41, 49, 10, 16], 22]
  ]) {
    const state = emptyState();
    put(state, 8, 3, 'king', HUMAN);
    put(state, 0, 5, 'king', CPU);
    put(state, 4, 4, type, HUMAN, true);
    const destinations = legalMoves(state).filter(move => move.from === 40).map(move => move.to);
    assert.ok(targets.every(square => destinations.includes(square)));
    assert.ok(!destinations.includes(illegal));
  }
});

test('allows optional promotion in the enemy camp and forces promotion on the last rank', () => {
  const state = emptyState();
  put(state, 8, 4, 'king', HUMAN);
  put(state, 0, 4, 'king', CPU);
  put(state, 3, 3, 'silver', HUMAN);
  put(state, 1, 2, 'pawn', HUMAN);
  const moves = legalMoves(state, HUMAN);
  assert.deepEqual(
    moves.filter(move => move.from === 30 && move.to === 21).map(move => move.promote).sort(),
    [false, true]
  );
  assert.ok(moves.some(move => move.from === 11 && move.to === 2 && move.promote));
  assert.ok(!moves.some(move => move.from === 11 && move.to === 2 && !move.promote));
});

test('captured promoted pieces return to hand unpromoted and can be dropped', () => {
  const state = emptyState();
  put(state, 8, 8, 'king', HUMAN);
  put(state, 0, 0, 'king', CPU);
  put(state, 4, 4, 'rook', HUMAN);
  put(state, 4, 2, 'pawn', CPU, true);
  const capture = legalMoves(state).find(move => move.from === 40 && move.to === 38);
  assert.ok(capture);
  const afterCapture = applyMove(state, capture);
  assert.equal(afterCapture.hands[HUMAN].pawn, 1);
  afterCapture.turn = HUMAN;
  const drop = legalMoves(afterCapture).find(move => move.from === null && move.drop === 'pawn');
  assert.ok(drop);
  assert.equal(applyMove(afterCapture, drop).board[drop.to].type, 'pawn');
});

test('enforces nifu and dead-rank restrictions on drops', () => {
  const state = emptyState();
  put(state, 8, 8, 'king', HUMAN);
  put(state, 0, 0, 'king', CPU);
  put(state, 5, 4, 'pawn', HUMAN);
  state.hands[HUMAN].pawn = 1;
  state.hands[HUMAN].knight = 1;
  const moves = legalMoves(state);
  assert.ok(!moves.some(move => move.drop === 'pawn' && move.to % 9 === 4));
  assert.ok(!moves.some(move => move.drop === 'pawn' && Math.floor(move.to / 9) === 0));
  assert.ok(!moves.some(move => move.drop === 'knight' && Math.floor(move.to / 9) <= 1));
});

test('rejects moves that leave the king in check', () => {
  const state = emptyState();
  put(state, 8, 4, 'king', HUMAN);
  put(state, 0, 0, 'king', CPU);
  put(state, 4, 4, 'rook', CPU);
  put(state, 6, 4, 'silver', HUMAN);
  state.turn = HUMAN;
  assert.equal(isInCheck(state, HUMAN), false);
  const moves = legalMoves(state);
  assert.ok(!moves.some(move => move.from === 58 && [48, 50, 65, 67].includes(move.to)));
});

test('rejects pawn-drop checkmate and recognizes fourfold repetition draws', () => {
  const mate = emptyState();
  put(mate, 0, 4, 'king', CPU);
  put(mate, 8, 8, 'king', HUMAN);
  put(mate, 1, 2, 'gold', HUMAN);
  put(mate, 2, 3, 'gold', HUMAN);
  put(mate, 1, 6, 'gold', HUMAN);
  put(mate, 2, 5, 'gold', HUMAN);
  mate.hands[HUMAN].pawn = 1;
  const pawnDropMate = legalMoves(mate).find(move => move.drop === 'pawn' && move.to === 13);
  assert.equal(pawnDropMate, undefined);

  const repeated = emptyState();
  put(repeated, 8, 8, 'king', HUMAN);
  put(repeated, 0, 0, 'king', CPU);
  const key = positionKey(repeated);
  repeated.history = Array.from({ length: 4 }, () => ({ key, side: HUMAN, gaveCheck: false }));
  assert.equal(isDrawByRepetition(repeated), true);
  assert.equal(getWinner(repeated), null);
});

test('CPU selects one of its legal moves', () => {
  const state = createInitialState();
  const move = chooseCpuMove({ ...state, turn: CPU });
  assert.ok(legalMoves(state, CPU).some(candidate =>
    candidate.from === move.from && candidate.to === move.to && candidate.promote === move.promote
  ));
  assert.equal(getWinner(state), null);
});
