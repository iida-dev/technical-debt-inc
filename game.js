export const HUMAN = 1;
export const CPU = -1;
export const PIECE_TYPES = ['lion', 'giraffe', 'elephant', 'chick', 'hen'];

const VALUES = { lion: 1000, giraffe: 7, elephant: 6, hen: 5, chick: 2 };
const SIZE = 3;
const ROWS = 4;

const indexOf = (row, col) => row * SIZE + col;
const coordinates = index => [Math.floor(index / SIZE), index % SIZE];
const inside = (row, col) => row >= 0 && row < ROWS && col >= 0 && col < SIZE;

function offsets(piece, side) {
  const forward = side === HUMAN ? -1 : 1;
  if (piece.type === 'lion') {
    return [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  }
  if (piece.type === 'giraffe') return [[-1, 0], [0, -1], [0, 1], [1, 0]];
  if (piece.type === 'elephant') return [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  if (piece.type === 'hen' || piece.promoted) {
    return [[forward, -1], [forward, 0], [forward, 1], [0, -1], [0, 1], [-forward, 0]];
  }
  return [[forward, 0]];
}

export function createInitialState() {
  const board = Array(ROWS * SIZE).fill(null);
  board[indexOf(0, 0)] = { side: CPU, type: 'giraffe' };
  board[indexOf(0, 1)] = { side: CPU, type: 'lion' };
  board[indexOf(0, 2)] = { side: CPU, type: 'elephant' };
  board[indexOf(1, 1)] = { side: CPU, type: 'chick' };
  board[indexOf(2, 1)] = { side: HUMAN, type: 'chick' };
  board[indexOf(3, 0)] = { side: HUMAN, type: 'elephant' };
  board[indexOf(3, 1)] = { side: HUMAN, type: 'lion' };
  board[indexOf(3, 2)] = { side: HUMAN, type: 'giraffe' };
  return {
    board,
    hands: { [HUMAN]: {}, [CPU]: {} },
    turn: HUMAN
  };
}

function attackSquares(state, from, piece) {
  const [row, col] = coordinates(from);
  return offsets(piece, piece.side)
    .map(([dr, dc]) => [row + dr, col + dc])
    .filter(([r, c]) => inside(r, c))
    .map(([r, c]) => indexOf(r, c));
}

function isAttacked(state, square, bySide) {
  return state.board.some((piece, from) =>
    piece?.side === bySide && attackSquares(state, from, piece).includes(square)
  );
}

function findLion(state, side) {
  return state.board.findIndex(piece => piece?.side === side && piece.type === 'lion');
}

function pseudoMoves(state, side) {
  const moves = [];
  for (let from = 0; from < state.board.length; from++) {
    const piece = state.board[from];
    if (!piece || piece.side !== side) continue;
    for (const to of attackSquares(state, from, piece)) {
      if (state.board[to]?.side !== side) moves.push({ from, to });
    }
  }

  const hand = state.hands[side];
  for (const type of PIECE_TYPES) {
    if (!hand[type]) continue;
    for (let to = 0; to < state.board.length; to++) {
      if (state.board[to]) continue;
      const [row, col] = coordinates(to);
      if (type === 'chick') {
        const lastRow = side === HUMAN ? 0 : ROWS - 1;
        if (row === lastRow) continue;
        const hasChickInFile = state.board.some((piece, square) =>
          piece?.side === side && piece.type === 'chick' && !piece.promoted && square % SIZE === col
        );
        if (hasChickInFile) continue;
      }
      moves.push({ from: null, to, drop: type });
    }
  }
  return moves;
}

export function applyMove(state, move) {
  const board = state.board.slice();
  const hands = {
    [HUMAN]: { ...state.hands[HUMAN] },
    [CPU]: { ...state.hands[CPU] }
  };
  const side = state.turn;
  if (move.from === null) {
    hands[side][move.drop]--;
    if (hands[side][move.drop] === 0) delete hands[side][move.drop];
    board[move.to] = { side, type: move.drop };
  } else {
    const piece = { ...board[move.from] };
    const captured = board[move.to];
    if (captured) {
      const capturedType = captured.type === 'hen' || captured.promoted ? 'chick' : captured.type;
      hands[side][capturedType] = (hands[side][capturedType] || 0) + 1;
    }
    board[move.from] = null;
    const [row] = coordinates(move.to);
    const lastRow = side === HUMAN ? 0 : ROWS - 1;
    if (piece.type === 'chick' && row === lastRow) piece.type = 'hen';
    board[move.to] = piece;
  }
  return { board, hands, turn: -side };
}

export function legalMoves(state, side = state.turn) {
  const moves = pseudoMoves(state, side);
  return moves.filter(move => {
    const next = applyMove({ ...state, turn: side }, move);
    const ownLion = findLion(next, side);
    if (ownLion < 0) return true;
    return !isAttacked(next, ownLion, -side);
  });
}

export function getWinner(state) {
  for (const side of [HUMAN, CPU]) {
    const lion = findLion(state, side);
    if (lion < 0) return -side;
    const [row] = coordinates(lion);
    const farRow = side === HUMAN ? 0 : ROWS - 1;
    if (row !== farRow) continue;
    if (state.turn === side) return side;
    const canCaptureLion = legalMoves(state, state.turn).some(move => move.to === lion);
    if (!canCaptureLion) return side;
  }
  return null;
}

function evaluate(state) {
  const winner = getWinner(state);
  if (winner !== null) return winner === state.turn ? 10000 : -10000;
  let score = 0;
  for (let square = 0; square < state.board.length; square++) {
    const piece = state.board[square];
    if (!piece) continue;
    const [row, col] = coordinates(square);
    let value = VALUES[piece.type] || 0;
    if (piece.type === 'lion') value += (3 - Math.abs(1 - col)) * 0.1;
    if (piece.type === 'chick') value += (piece.side === HUMAN ? 3 - row : row) * 0.45;
    score += piece.side * value;
  }
  for (const side of [HUMAN, CPU]) {
    for (const [type, count] of Object.entries(state.hands[side])) {
      score += side * VALUES[type] * count * 0.85;
    }
  }
  return score * state.turn;
}

function orderMoves(state, moves) {
  return moves.sort((a, b) => moveValue(state, b) - moveValue(state, a));
}

function moveValue(state, move) {
  const captured = state.board[move.to];
  const promoted = move.from !== null &&
    state.board[move.from]?.type === 'chick' &&
    (state.turn === HUMAN ? move.to < SIZE : move.to >= SIZE * (ROWS - 1));
  return (captured ? (VALUES[captured.type] || 0) * 2 : 0) +
    (captured?.type === 'lion' ? 10000 : 0) + (promoted ? 3 : 0) + (move.drop ? 0.1 : 0);
}

function search(state, depth, alpha, beta) {
  const winner = getWinner(state);
  if (winner !== null) return winner === state.turn ? 10000 + depth : -10000 - depth;
  if (depth === 0) return evaluate(state);
  const moves = orderMoves(state, legalMoves(state));
  if (!moves.length) return -state.turn * 9000;
  let best = -Infinity;
  for (const move of moves) {
    const score = -search(applyMove(state, move), depth - 1, -beta, -alpha);
    best = Math.max(best, score);
    alpha = Math.max(alpha, score);
    if (alpha >= beta) break;
  }
  return best;
}

export function chooseCpuMove(state, depth = 3) {
  const moves = orderMoves(state, legalMoves(state, CPU));
  if (!moves.length) return null;
  let bestScore = -Infinity;
  let bestMoves = [];
  for (const move of moves) {
    const score = -search(applyMove({ ...state, turn: CPU }, move), depth - 1, -Infinity, Infinity);
    if (score > bestScore) {
      bestScore = score;
      bestMoves = [move];
    } else if (score === bestScore) {
      bestMoves.push(move);
    }
  }
  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}
