import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GRID_ROWS,
  GRID_COLS,
  BLACK_CITADEL,
  WHITE_CITADEL,
  isMainBoard,
  isCitadelSquare,
  isValidSquare,
  createEmptyBoard,
  createInitialTamerlaneBoard,
  getPseudoMovesForPiece,
  getLegalMovesForPiece,
  getAllLegalMoves,
  getPromotionType,
  checkCitadelDraw,
  evaluateGameStatus
} from '../src/tamerlaneRules.js';

test('Doskada aniq 112 ta haqiqiy katak (110 asosiy + 2 Qal’a) mavjud', () => {
  let validCount = 0;
  let mainCount = 0;
  let citadelCount = 0;
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      if (isValidSquare(r, c)) validCount++;
      if (isMainBoard(r, c)) mainCount++;
      if (isCitadelSquare(r, c)) citadelCount++;
    }
  }
  assert.equal(mainCount, 110);
  assert.equal(citadelCount, 2);
  assert.equal(validCount, 112);
  assert.equal(isValidSquare(0, 0), false);
  assert.equal(isValidSquare(9, 12), false);
  assert.equal(isValidSquare(BLACK_CITADEL.r, BLACK_CITADEL.c), true);
  assert.equal(isValidSquare(WHITE_CITADEL.r, WHITE_CITADEL.c), true);
});

test('Boshlang‘ich joylashuvda 28 oq + 28 qora = 56 figura va 11 xil piyoda bor', () => {
  const board = createInitialTamerlaneBoard();
  let whiteCount = 0;
  let blackCount = 0;
  const whitePawnKinds = new Set();
  const blackPawnKinds = new Set();

  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const p = board[r][c];
      if (!p) continue;
      if (p.color === 'w') {
        whiteCount++;
        if (p.type === 'pawn') whitePawnKinds.add(p.pawnKind);
      } else {
        blackCount++;
        if (p.type === 'pawn') blackPawnKinds.add(p.pawnKind);
      }
    }
  }

  assert.equal(whiteCount, 28);
  assert.equal(blackCount, 28);
  assert.equal(whitePawnKinds.size, 11);
  assert.equal(blackPawnKinds.size, 11);
  assert.equal(board[8][6].type, 'king');
  assert.equal(board[8][6].color, 'w');
  assert.equal(board[1][6].type, 'king');
  assert.equal(board[1][6].color, 'b');
  assert.equal(board[7][6].pawnKind, 'king');
  assert.equal(board[2][6].pawnKind, 'king');
});

test('Fil, Tuya, Dabboba, Vazir, General va Piyoda yurishlari to‘g‘ri ishlaydi', () => {
  const board = createEmptyBoard();

  // Fil (diagonal 2 sakrash, to'siq ustidan o'tadi)
  board[5][5] = { type: 'elephant', color: 'w' };
  board[4][4] = { type: 'pawn', color: 'w', pawnKind: 'pawn' };
  const eMoves = getPseudoMovesForPiece(5, 5, board);
  assert.equal(eMoves.length, 4);
  assert.ok(eMoves.some((m) => m.r === 3 && m.c === 3));

  // Tuya (3x1 sakrash)
  board[5][5] = { type: 'camel', color: 'w' };
  const cMoves = getPseudoMovesForPiece(5, 5, board);
  assert.equal(cMoves.length, 8);
  assert.ok(cMoves.some((m) => m.r === 2 && m.c === 4));
  assert.ok(cMoves.some((m) => m.r === 6 && m.c === 8));

  // Dabboba (2 orthogonal sakrash)
  board[5][5] = { type: 'dabbaba', color: 'w' };
  board[4][5] = { type: 'pawn', color: 'b', pawnKind: 'pawn' };
  const dMoves = getPseudoMovesForPiece(5, 5, board);
  assert.equal(dMoves.length, 4);
  assert.ok(dMoves.some((m) => m.r === 3 && m.c === 5));

  // Vazir (1 orthogonal) va General (1 diagonal)
  const vgBoard = createEmptyBoard();
  vgBoard[5][5] = { type: 'vizir', color: 'w' };
  assert.equal(getPseudoMovesForPiece(5, 5, vgBoard).length, 4);
  assert.ok(getPseudoMovesForPiece(5, 5, vgBoard).every((m) => Math.abs(m.r - 5) + Math.abs(m.c - 5) === 1));

  vgBoard[5][5] = { type: 'general', color: 'w' };
  assert.equal(getPseudoMovesForPiece(5, 5, vgBoard).length, 4);
  assert.ok(getPseudoMovesForPiece(5, 5, vgBoard).every((m) => Math.abs(m.r - 5) === 1 && Math.abs(m.c - 5) === 1));

  // Piyoda boshlang'ich qatordan ham 2 katak yurmaydi
  const pBoard = createEmptyBoard();
  pBoard[7][5] = { type: 'pawn', color: 'w', pawnKind: 'rook' };
  const pMoves = getPseudoMovesForPiece(7, 5, pBoard);
  assert.deepEqual(pMoves, [{ r: 6, c: 5, capture: false }]);
});

test('Tal’ia (camida 2 diagonal) va Zarofa (1 diagonal + camida 3 to‘g‘ri) bloklari ishlaydi', () => {
  const board = createEmptyBoard();
  board[5][5] = { type: 'picket', color: 'w' };
  board[4][4] = { type: 'pawn', color: 'w', pawnKind: 'pawn' }; // (4,4) band -> shu yo'nalish yopiladi
  const picketMoves = getPseudoMovesForPiece(5, 5, board);
  // 1-katakdagi kataklar hech qachon chiqmasligi shart
  assert.ok(picketMoves.every((m) => Math.abs(m.r - 5) >= 2 && Math.abs(m.c - 5) >= 2));
  // (-1,-1) yo'nalish bloklangan
  assert.ok(!picketMoves.some((m) => m.r === 3 && m.c === 3));
  // (+1,+1) yo'nalish ochiq
  assert.ok(picketMoves.some((m) => m.r === 7 && m.c === 7));

  const gBoard = createEmptyBoard();
  gBoard[5][5] = { type: 'giraffe', color: 'w' };
  const gMoves = getPseudoMovesForPiece(5, 5, gBoard);
  // (5,5) -> diag (4,4) -> orth (-1,0) >=3: (1,4), (0,4)
  assert.ok(gMoves.some((m) => m.r === 1 && m.c === 4));
  assert.ok(gMoves.some((m) => m.r === 0 && m.c === 4));
  // 1 yoki 2 to'g'ri kataklar (3,4), (2,4) chiqmasligi shart
  assert.ok(!gMoves.some((m) => m.r === 3 && m.c === 4));
  assert.ok(!gMoves.some((m) => m.r === 2 && m.c === 4));

  // Diagonal qadam (4,4) ga to'siq qo'ysak, shu diagonal tarmoq butunlay yopiladi
  gBoard[4][4] = { type: 'pawn', color: 'w', pawnKind: 'pawn' };
  const gBlockedDiag = getPseudoMovesForPiece(5, 5, gBoard);
  assert.ok(!gBlockedDiag.some((m) => m.r === 1 && m.c === 4));

  // To'g'ri yo'lning 2-katagi (2,4) ga to'siq qo'ysak, (1,4) ga o'ta olmaydi
  gBoard[4][4] = null;
  gBoard[2][4] = { type: 'pawn', color: 'b', pawnKind: 'pawn' };
  const gBlockedOrth = getPseudoMovesForPiece(5, 5, gBoard);
  assert.ok(!gBlockedOrth.some((m) => m.r === 1 && m.c === 4));
});

test('Piyoda aylanishi to‘g‘ri figuraga ko‘tariladi', () => {
  assert.equal(getPromotionType('king'), 'prince');
  assert.equal(getPromotionType('pawn'), 'general');
  assert.equal(getPromotionType('knight'), 'knight');
  assert.equal(getPromotionType('rook'), 'rook');
  assert.equal(getPromotionType('giraffe'), 'giraffe');
});

test('Qal’a durangi va kirish cheklovlari to‘g‘ri ishlaydi', () => {
  const board = createEmptyBoard();
  board[1][1] = { type: 'king', color: 'w' };
  board[8][11] = { type: 'rook', color: 'b' };

  const wKingMoves = getLegalMovesForPiece(1, 1, board, { w: true, b: true });
  assert.ok(wKingMoves.some((m) => m.r === 1 && m.c === 0 && m.citadelEntry));

  // Oddiy figura (rux) raqib qal'asiga kira olmaydi
  const bRookMoves = getLegalMovesForPiece(8, 11, board, { w: true, b: true });
  assert.ok(!bRookMoves.some((m) => m.r === 8 && m.c === 12));

  // Oq shoh o'z qal'asiga kira olmaydi
  const ownCitadelBoard = createEmptyBoard();
  ownCitadelBoard[8][11] = { type: 'king', color: 'w' };
  const ownMoves = getLegalMovesForPiece(8, 11, ownCitadelBoard, { w: true, b: true });
  assert.ok(!ownMoves.some((m) => m.r === 8 && m.c === 12));

  // Oq shoh Qora Qal'aga kirsa — durang
  board[1][0] = { type: 'king', color: 'w' };
  board[1][1] = null;
  assert.equal(checkCitadelDraw(board), true);
  assert.equal(evaluateGameStatus(board, 'b', { w: true, b: true }).status, 'citadel_draw');
});

test('Pat — mag‘lubiyat sifatida baholanadi', () => {
  const board = createEmptyBoard();
  // Oq shoh (9,1) burchakda, shoh ostida EMAS, lekin barcha qo'shni kataklar hujum ostida
  board[9][1] = { type: 'king', color: 'w' };
  board[7][2] = { type: 'rook', color: 'b' }; // c-ustunni yopadi (9,2), (8,2)
  board[8][3] = { type: 'rook', color: 'b' }; // 8-qatorni yopadi (8,1), (8,2)
  board[0][11] = { type: 'king', color: 'b' };

  const status = evaluateGameStatus(board, 'w', { w: true, b: true });
  assert.equal(status.status, 'stalemate_loss');
  assert.equal(status.winner, 'b');
  assert.equal(status.defeated, 'w');
});

test('Shohni almashtirish (King Swap) faqat 1 marta ishlaydi', () => {
  const board = createEmptyBoard();
  board[9][1] = { type: 'king', color: 'w' };
  board[9][5] = { type: 'rook', color: 'w' }; // xavfsiz do'stona figura
  board[0][1] = { type: 'rook', color: 'b' }; // b-ustunda shoh!
  board[0][2] = { type: 'rook', color: 'b' }; // c-ustunni yopadi
  board[0][11] = { type: 'king', color: 'b' };

  // kingSwap ishlatilmagan bo'lsa, rux bilan almashish mavjud
  const movesWithSwap = getLegalMovesForPiece(9, 1, board, { w: false, b: false });
  assert.ok(movesWithSwap.some((m) => m.r === 9 && m.c === 5 && m.kingSwap));

  // kingSwap ishlatilgan bo'lsa, almashish chiqmaydi — bu shoh va mot!
  const movesNoSwap = getLegalMovesForPiece(9, 1, board, { w: true, b: false });
  assert.ok(!movesNoSwap.some((m) => m.kingSwap));
  assert.equal(getAllLegalMoves('w', board, { w: true, b: false }).length, 0);
  assert.equal(evaluateGameStatus(board, 'w', { w: true, b: false }).status, 'checkmate');
});
