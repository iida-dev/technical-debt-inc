export const HUMAN = 1;
export const CPU = -1;
export const BOARD_SIZE = 9;
export const PIECE_TYPES = ['king', 'rook', 'bishop', 'gold', 'silver', 'knight', 'lance', 'pawn'];
export const HAND_TYPES = ['rook', 'bishop', 'gold', 'silver', 'knight', 'lance', 'pawn'];
export const TSUME_PUZZLES = [
  {
    title: '第1問・1手詰',
    hint: '銀を敵陣へ進め、成る手を考えましょう。',
    pieces: [[1, 'king', CPU], [5, 'knight', CPU], [14, 'knight', CPU], [18, 'bishop', HUMAN, true], [19, 'silver', HUMAN], [70, 'king', HUMAN]]
  },
  {
    title: '第2問・1手詰',
    hint: '龍の長い利きを使って、王の逃げ道をふさぎましょう。',
    pieces: [[6, 'gold', HUMAN, true], [8, 'king', CPU], [74, 'rook', HUMAN, true], [75, 'king', HUMAN]]
  },
  {
    title: '第3問・1手詰',
    hint: '成銀を動かして、王手と逃げ道封じを両立させましょう。',
    pieces: [[4, 'king', CPU], [22, 'silver', HUMAN, true], [61, 'king', HUMAN], [76, 'rook', HUMAN]]
  }
];

const MATERIAL = { king: 0, rook: 1000, bishop: 850, gold: 600, silver: 500, knight: 350, lance: 300, pawn: 100 };
const PROMOTED_VALUE = { rook: 300, bishop: 280, gold: 0, silver: 180, knight: 220, lance: 180, pawn: 180 };
const SIZE = BOARD_SIZE;
const indexOf = (row, col) => row * SIZE + col;
const rowOf = square => Math.floor(square / SIZE);
const colOf = square => square % SIZE;
const inside = (row, col) => row >= 0 && row < SIZE && col >= 0 && col < SIZE;
const zone = (side, row) => side === HUMAN ? row <= 2 : row >= 6;

function piece(type, side, promoted = false) {
  return { type, side, promoted };
}

export function createInitialState() {
  const board = Array(SIZE * SIZE).fill(null);
  const backRank = ['lance', 'knight', 'silver', 'gold', 'king', 'gold', 'silver', 'knight', 'lance'];
  backRank.forEach((type, col) => {
    board[indexOf(0, col)] = piece(type, CPU);
    board[indexOf(8, col)] = piece(type, HUMAN);
    board[indexOf(2, col)] = piece('pawn', CPU);
    board[indexOf(6, col)] = piece('pawn', HUMAN);
  });
  board[indexOf(1, 1)] = piece('rook', CPU);
  board[indexOf(1, 7)] = piece('bishop', CPU);
  board[indexOf(7, 1)] = piece('bishop', HUMAN);
  board[indexOf(7, 7)] = piece('rook', HUMAN);
  const state = {
    board,
    hands: { [HUMAN]: emptyHand(), [CPU]: emptyHand() },
    turn: HUMAN,
    history: []
  };
  state.history.push({ key: positionKey(state), side: null, gaveCheck: false });
  return state;
}

export function createPuzzleState(puzzleIndex) {
  const puzzle = TSUME_PUZZLES[puzzleIndex];
  if (!puzzle) throw new RangeError(`Unknown tsume puzzle: ${puzzleIndex}`);
  const board = Array(SIZE * SIZE).fill(null);
  for (const [square, type, side, promoted = false] of puzzle.pieces) {
    board[square] = piece(type, side, promoted);
  }
  const state = {
    board,
    hands: { [HUMAN]: emptyHand(), [CPU]: emptyHand() },
    turn: HUMAN,
    history: []
  };
  state.history.push({ key: positionKey(state), side: null, gaveCheck: false });
  return state;
}

function emptyHand() {
  return Object.fromEntries(HAND_TYPES.map(type => [type, 0]));
}

function directionsFor(piece, side) {
  const forward = side === HUMAN ? -1 : 1;
  const gold = [[forward, -1], [forward, 0], [forward, 1], [0, -1], [0, 1], [-forward, 0]];
  if (piece.type === 'king') return { steps: [-1, 0, 1].flatMap(dr => [-1, 0, 1].filter(dc => dr || dc).map(dc => [dr, dc])) };
  if (piece.type === 'rook') return { slides: [[-1, 0], [1, 0], [0, -1], [0, 1]] };
  if (piece.type === 'bishop') return { slides: [[-1, -1], [-1, 1], [1, -1], [1, 1]] };
  if (piece.type === 'gold' || (piece.promoted && ['silver', 'knight', 'lance', 'pawn'].includes(piece.type))) return { steps: gold };
  if (piece.type === 'silver') return { steps: [[forward, -1], [forward, 0], [forward, 1], [-forward, -1], [-forward, 1]] };
  if (piece.type === 'knight') return { steps: [[forward * 2, -1], [forward * 2, 1]] };
  if (piece.type === 'lance') return { slides: [[forward, 0]] };
  if (piece.type === 'pawn') return { steps: [[forward, 0]] };
  return { steps: [] };
}

function attackedSquares(state, from, currentPiece) {
  const row = rowOf(from);
  const col = colOf(from);
  const { steps = [], slides = [] } = directionsFor(currentPiece, currentPiece.side);
  const result = steps
    .map(([dr, dc]) => [row + dr, col + dc])
    .filter(([r, c]) => inside(r, c))
    .map(([r, c]) => indexOf(r, c));
  for (const [dr, dc] of slides) {
    let r = row + dr;
    let c = col + dc;
    while (inside(r, c)) {
      const target = indexOf(r, c);
      result.push(target);
      if (state.board[target]) break;
      r += dr;
      c += dc;
    }
  }
  return result;
}

function kingSquare(state, side) {
  return state.board.findIndex(currentPiece => currentPiece?.side === side && currentPiece.type === 'king');
}

export function isInCheck(state, side) {
  const king = kingSquare(state, side);
  if (king < 0) return true;
  return state.board.some((currentPiece, from) =>
    currentPiece?.side === -side && attackedSquares(state, from, currentPiece).includes(king)
  );
}

function pseudoMoves(state, side) {
  const moves = [];
  for (let from = 0; from < state.board.length; from++) {
    const currentPiece = state.board[from];
    if (!currentPiece || currentPiece.side !== side) continue;
    for (const to of attackedSquares(state, from, currentPiece)) {
      const target = state.board[to];
      if (target?.side === side || target?.type === 'king') continue;
      const canPromote = currentPiece.type !== 'king' && currentPiece.type !== 'gold' && !currentPiece.promoted &&
        (zone(side, rowOf(from)) || zone(side, rowOf(to)));
      const mustPromote = mustPromoteOnArrival(currentPiece.type, side, rowOf(to));
      if (canPromote && !mustPromote) moves.push({ from, to, promote: false });
      moves.push({ from, to, promote: canPromote });
    }
  }

  const hand = state.hands[side];
  for (const type of HAND_TYPES) {
    if (!hand[type]) continue;
    for (let to = 0; to < state.board.length; to++) {
      if (state.board[to] || mustPromoteOnArrival(type, side, rowOf(to))) continue;
      if (type === 'pawn' && hasUnpromotedPawnInFile(state, side, colOf(to))) continue;
      moves.push({ from: null, to, drop: type, promote: false });
    }
  }
  return moves;
}

function mustPromoteOnArrival(type, side, row) {
  const distanceFromEnd = side === HUMAN ? row : SIZE - 1 - row;
  return ((type === 'pawn' || type === 'lance') && distanceFromEnd === 0) ||
    (type === 'knight' && distanceFromEnd <= 1);
}

function hasUnpromotedPawnInFile(state, side, col) {
  return state.board.some((currentPiece, square) =>
    currentPiece?.side === side && currentPiece.type === 'pawn' && !currentPiece.promoted && colOf(square) === col
  );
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
    board[move.to] = piece(move.drop, side);
  } else {
    const moving = { ...board[move.from], promoted: board[move.from].promoted || move.promote };
    const captured = board[move.to];
    if (captured) {
      hands[side][captured.type]++;
    }
    board[move.from] = null;
    board[move.to] = moving;
  }
  const next = { board, hands, turn: -side, history: state.history || [] };
  next.history = [...next.history, { key: positionKey(next), side, gaveCheck: isInCheck(next, -side) }];
  return next;
}

export function legalMoves(state, side = state.turn, includePawnDropMate = true) {
  const moves = pseudoMoves({ ...state, turn: side }, side).filter(move => {
    const next = applyMove({ ...state, turn: side }, move);
    return !isInCheck(next, side);
  });
  if (!includePawnDropMate) return moves;
  return moves.filter(move => {
    if (move.drop !== 'pawn') return true;
    const next = applyMove({ ...state, turn: side }, move);
    if (!isInCheck(next, -side)) return true;
    return legalMoves(next, -side, false).length > 0;
  });
}

export function positionKey(state) {
  const pieces = state.board.map(currentPiece => currentPiece ?
    `${currentPiece.side === HUMAN ? 'b' : 'w'}${currentPiece.type}${currentPiece.promoted ? '+' : ''}` : '-'
  ).join(',');
  const hands = [HUMAN, CPU].map(side => HAND_TYPES.map(type => state.hands[side][type] || 0).join(',')).join('/');
  return `${pieces}|${hands}|${state.turn}`;
}

function repetitionResult(state) {
  const history = state.history || [];
  const key = positionKey(state);
  const repetitions = [];
  history.forEach((entry, index) => {
    if (entry.key === key) repetitions.push(index);
  });
  if (repetitions.length < 4) return null;
  const interval = history.slice(repetitions[repetitions.length - 4] + 1);
  for (const side of [HUMAN, CPU]) {
    const checks = interval.filter(entry => entry.side === side);
    if (checks.length && checks.every(entry => entry.gaveCheck)) return { winner: -side, draw: false };
  }
  return { winner: null, draw: true };
}

export function isDrawByRepetition(state) {
  return repetitionResult(state)?.draw === true;
}

export function getWinner(state) {
  if (kingSquare(state, HUMAN) < 0) return CPU;
  if (kingSquare(state, CPU) < 0) return HUMAN;
  const repetition = repetitionResult(state);
  if (repetition) return repetition.winner;
  if (legalMoves(state).length > 0) return null;
  return state.turn === HUMAN ? CPU : HUMAN;
}

function evaluate(state) {
  let score = 0;
  for (let square = 0; square < state.board.length; square++) {
    const currentPiece = state.board[square];
    if (!currentPiece) continue;
    const row = rowOf(square);
    const advance = currentPiece.side === HUMAN ? 8 - row : row;
    const value = MATERIAL[currentPiece.type] + (currentPiece.promoted ? PROMOTED_VALUE[currentPiece.type] : 0);
    const positional = currentPiece.type === 'king' ? -Math.abs(4 - colOf(square)) * 2 : advance * (currentPiece.type === 'pawn' ? 3 : 1);
    score += currentPiece.side * (value + positional);
  }
  for (const side of [HUMAN, CPU]) {
    for (const type of HAND_TYPES) score += side * MATERIAL[type] * 0.9 * state.hands[side][type];
  }
  return score * state.turn;
}

function moveOrder(state, move) {
  const captured = move.from === null ? null : state.board[move.to];
  return (captured ? MATERIAL[captured.type] + (captured.promoted ? PROMOTED_VALUE[captured.type] : 0) : 0) +
    (move.promote ? PROMOTED_VALUE[state.board[move.from]?.type] || 0 : 0);
}

function orderedMoves(state, moves) {
  return moves.sort((a, b) => moveOrder(state, b) - moveOrder(state, a));
}

function search(state, depth, alpha, beta) {
  const repetition = repetitionResult(state);
  if (repetition) return repetition.winner === null ? 0 : (repetition.winner === state.turn ? 100000 : -100000);
  const moves = legalMoves(state);
  if (moves.length === 0) return -100000 - depth;
  if (depth === 0) return evaluate(state);
  let best = -Infinity;
  for (const move of orderedMoves(state, moves)) {
    const score = -search(applyMove(state, move), depth - 1, -beta, -alpha);
    best = Math.max(best, score);
    alpha = Math.max(alpha, score);
    if (alpha >= beta) break;
  }
  return best;
}

export function chooseCpuMove(state, depth = 2) {
  const moves = orderedMoves(state, legalMoves(state, CPU));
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
