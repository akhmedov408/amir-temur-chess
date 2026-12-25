// =========================================================================
// Amir Temur Shaxmati (Shatranji Kabir / Tamerlane Chess) — Sof Qoidalar Moduli
// Doska: 10 qator x 11 ustun asosiy (110 katak) + 2 ta Qal'a (jami 112 katak)
// =========================================================================

export const GRID_ROWS = 10;
export const GRID_COLS = 13;
export const MAIN_COL_MIN = 1;
export const MAIN_COL_MAX = 11;

// Qora Qal'a: a9 ning chap yonida (r=1, c=0)
// Oq Qal'a:   k2 ning o'ng yonida (r=8, c=12)
export const BLACK_CITADEL = { r: 1, c: 0 };
export const WHITE_CITADEL = { r: 8, c: 12 };

export const BASE_GLB_TYPES = ['pawn', 'rook', 'knight', 'bishop', 'queen', 'king'];

export const PIECE_META = {
  king: {
    name: 'Shoh',
    historicalName: 'Shah',
    shortDesc: 'Istalgan tomonga 1 katak. Raqib Qal’asiga kirsa — durang. Shohda o‘yinda 1 marta o‘z figurasi bilan joy almashishi mumkin.',
    baseModel: 'king',
    scale: [1.04, 1.06, 1.04],
    accentHex: 0xd8b152,
    value: 20000,
    height: 0.50,
    isLeaper: false
  },
  prince: {
    name: 'Shahzoda',
    historicalName: 'Shahzoda / Prince',
    shortDesc: 'Shoh piyodasi oxirgi qatorga yetganda hosil bo‘ladi. Shoh kabi 1 katak har tomonga yuradi va raqib Qal’asiga kira oladi.',
    baseModel: 'king',
    scale: [0.94, 0.96, 0.94],
    accentHex: 0x2a9d8f,
    value: 950,
    height: 0.46,
    isLeaper: false
  },
  vizir: {
    name: 'Vazir',
    historicalName: 'Vazir / Wazir',
    shortDesc: 'Faqat vertikal yoki gorizontal bo‘ylab 1 katak yuradi.',
    baseModel: 'queen',
    scale: [0.90, 0.92, 0.90],
    accentHex: 0x1e8f9e,
    value: 220,
    height: 0.44,
    isLeaper: false
  },
  general: {
    name: 'General',
    historicalName: 'Farzin / Ferz',
    shortDesc: 'Faqat diagonal bo‘ylab 1 katak yuradi.',
    baseModel: 'queen',
    scale: [0.90, 0.90, 0.90],
    accentHex: 0x9b2c32,
    value: 210,
    height: 0.43,
    isLeaper: false
  },
  rook: {
    name: 'Rux',
    historicalName: 'Rukh',
    shortDesc: 'Vertikal va gorizontal bo‘ylab istalgan masofaga yuradi.',
    baseModel: 'rook',
    scale: [0.98, 1.0, 0.98],
    accentHex: 0xc9a24b,
    value: 550,
    height: 0.40,
    isLeaper: false
  },
  knight: {
    name: 'Ot',
    historicalName: 'Faras / Asp',
    shortDesc: '2×1 “G” shaklida sakrab yuradi (boshqa figuralar ustidan o‘tadi).',
    baseModel: 'knight',
    scale: [0.98, 0.98, 0.98],
    accentHex: 0xc9a24b,
    value: 340,
    height: 0.43,
    isLeaper: true
  },
  picket: {
    name: 'Tal’ia',
    historicalName: 'Qorovul / Talia',
    shortDesc: 'Diagonal bo‘ylab kamida 2 katak yuradi (1 katakda to‘xtay olmaydi, sakramaydi).',
    baseModel: 'bishop',
    scale: [0.96, 1.0, 0.96],
    accentHex: 0x1e56a0,
    value: 360,
    height: 0.43,
    isLeaper: false
  },
  giraffe: {
    name: 'Zarofa',
    historicalName: 'Zurafa / Giraffe',
    shortDesc: 'Avval 1 katak diagonal, so‘ngra kamida 3 katak to‘g‘ri tashqariga yuradi (sakramaydi).',
    baseModel: 'bishop',
    scale: [0.94, 1.18, 0.94],
    accentHex: 0x217a6b,
    value: 460,
    height: 0.50,
    isLeaper: false
  },
  elephant: {
    name: 'Fil',
    historicalName: 'Fil / Alfil',
    shortDesc: 'Diagonal bo‘ylab roppa-rosa 2 katak sakrab yuradi.',
    baseModel: 'rook',
    scale: [1.02, 0.92, 1.02],
    accentHex: 0xc07a32,
    value: 240,
    height: 0.38,
    isLeaper: true
  },
  camel: {
    name: 'Tuya',
    historicalName: 'Shutur / Camel',
    shortDesc: '3×1 shaklida sakrab yuradi (1 katak bir tomonga, 3 katak yon tomonga).',
    baseModel: 'knight',
    scale: [0.96, 1.10, 0.96],
    accentHex: 0xa66a38,
    value: 310,
    height: 0.47,
    isLeaper: true
  },
  dabbaba: {
    name: 'Dabboba',
    historicalName: 'Harbiy mashina / War Engine',
    shortDesc: 'Vertikal yoki gorizontal bo‘ylab roppa-rosa 2 katak sakrab yuradi.',
    baseModel: 'rook',
    scale: [0.92, 0.80, 0.92],
    accentHex: 0x8c3b2b,
    value: 260,
    height: 0.34,
    isLeaper: true
  },
  pawn: {
    name: 'Piyoda',
    historicalName: 'Piyoda / Baydaq',
    shortDesc: 'Oldinga 1 katak yuradi, diagonal oldinga uradi (2 katak sakrash yo‘q). Oxirida o‘z figurasiga aylanadi.',
    baseModel: 'pawn',
    scale: [0.90, 0.90, 0.90],
    accentHex: 0xc9a24b,
    value: 100,
    height: 0.31,
    isLeaper: false
  }
};

export const PAWN_KIND_LABELS = {
  pawn: 'Piyodalar piyodasi',
  dabbaba: 'Dabboba piyodasi',
  camel: 'Tuya piyodasi',
  elephant: 'Fil piyodasi',
  general: 'General piyodasi',
  king: 'Shoh piyodasi',
  vizir: 'Vazir piyodasi',
  giraffe: 'Zarofa piyodasi',
  picket: 'Tal’ia piyodasi',
  knight: 'Ot piyodasi',
  rook: 'Rux piyodasi'
};

export const FILE_LETTERS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k'];

// Har bir o'yinchida 28 tadan figura (jami 56 ta)
const WHITE_ROW_1_TYPES = {
  1: 'elephant',
  3: 'camel',
  5: 'dabbaba',
  7: 'dabbaba',
  9: 'camel',
  11: 'elephant'
};

const WHITE_ROW_2_TYPES = [
  'rook', 'knight', 'picket', 'giraffe', 'general', 'king', 'vizir', 'giraffe', 'picket', 'knight', 'rook'
];

const WHITE_PAWN_KINDS = [
  'pawn', 'dabbaba', 'camel', 'elephant', 'general', 'king', 'vizir', 'giraffe', 'picket', 'knight', 'rook'
];

const BLACK_ROW_1_TYPES = {
  1: 'elephant',
  3: 'camel',
  5: 'dabbaba',
  7: 'dabbaba',
  9: 'camel',
  11: 'elephant'
};

const BLACK_ROW_2_TYPES = [
  'rook', 'knight', 'picket', 'giraffe', 'vizir', 'king', 'general', 'giraffe', 'picket', 'knight', 'rook'
];

const BLACK_PAWN_KINDS = [
  'rook', 'knight', 'picket', 'giraffe', 'vizir', 'king', 'general', 'elephant', 'camel', 'dabbaba', 'pawn'
];

export const INITIAL_SETUP = (() => {
  const list = [];

  // Qoralar (r = 0, 1, 2)
  for (const [cStr, type] of Object.entries(BLACK_ROW_1_TYPES)) {
    list.push({ color: 'b', type, pawnKind: null, r: 0, c: Number(cStr) });
  }
  for (let i = 0; i < 11; i++) {
    list.push({ color: 'b', type: BLACK_ROW_2_TYPES[i], pawnKind: null, r: 1, c: MAIN_COL_MIN + i });
    list.push({ color: 'b', type: 'pawn', pawnKind: BLACK_PAWN_KINDS[i], r: 2, c: MAIN_COL_MIN + i });
  }

  // Oqlar (r = 7, 8, 9)
  for (let i = 0; i < 11; i++) {
    list.push({ color: 'w', type: 'pawn', pawnKind: WHITE_PAWN_KINDS[i], r: 7, c: MAIN_COL_MIN + i });
    list.push({ color: 'w', type: WHITE_ROW_2_TYPES[i], pawnKind: null, r: 8, c: MAIN_COL_MIN + i });
  }
  for (const [cStr, type] of Object.entries(WHITE_ROW_1_TYPES)) {
    list.push({ color: 'w', type, pawnKind: null, r: 9, c: Number(cStr) });
  }

  return list;
})();

export function isMainBoard(r, c) {
  return r >= 0 && r < GRID_ROWS && c >= MAIN_COL_MIN && c <= MAIN_COL_MAX;
}

export function isBlackCitadel(r, c) {
  return r === BLACK_CITADEL.r && c === BLACK_CITADEL.c;
}

export function isWhiteCitadel(r, c) {
  return r === WHITE_CITADEL.r && c === WHITE_CITADEL.c;
}

export function isCitadelSquare(r, c) {
  return isBlackCitadel(r, c) || isWhiteCitadel(r, c);
}

export function isValidSquare(r, c) {
  return isMainBoard(r, c) || isCitadelSquare(r, c);
}

export function isRoyalPiece(piece) {
  return Boolean(piece && (piece.type === 'king' || piece.type === 'prince'));
}

export function canEnterSquare(piece, nr, nc) {
  if (!isValidSquare(nr, nc)) return false;
  if (isMainBoard(nr, nc)) return true;
  if (!isRoyalPiece(piece)) return false;
  // Oq shoh/shahzoda faqat Qora Qal'aga (1,0) kira oladi; Qora shoh/shahzoda faqat Oq Qal'aga (8,12)
  if (piece.color === 'w' && isBlackCitadel(nr, nc)) return true;
  if (piece.color === 'b' && isWhiteCitadel(nr, nc)) return true;
  return false;
}

export function createEmptyBoard() {
  return Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(null));
}

export function createInitialTamerlaneBoard() {
  const board = createEmptyBoard();
  for (const item of INITIAL_SETUP) {
    board[item.r][item.c] = {
      type: item.type,
      color: item.color,
      pawnKind: item.pawnKind,
      hasMoved: false
    };
  }
  return board;
}

export function getPromotionType(pawnKind) {
  if (pawnKind === 'king') return 'prince';
  if (pawnKind === 'pawn' || !pawnKind) return 'general';
  return pawnKind;
}

export function squareLabel(r, c) {
  if (isBlackCitadel(r, c)) return 'Qora Qal’a';
  if (isWhiteCitadel(r, c)) return 'Oq Qal’a';
  if (!isMainBoard(r, c)) return '';
  const file = FILE_LETTERS[c - MAIN_COL_MIN];
  const rank = GRID_ROWS - r;
  return `${file}${rank}`;
}

export function getPseudoMovesForPiece(r, c, board) {
  const piece = board[r]?.[c];
  if (!piece) return [];
  const moves = [];
  const { type, color } = piece;

  const tryAdd = (nr, nc, { allowEmpty = true, allowCapture = true } = {}) => {
    if (!canEnterSquare(piece, nr, nc)) return false;
    const target = board[nr][nc];
    if (!target) {
      if (allowEmpty) {
        moves.push({
          r: nr,
          c: nc,
          capture: false,
          citadelEntry: isCitadelSquare(nr, nc)
        });
      }
      return true;
    }
    if (target.color !== color) {
      if (allowCapture) {
        moves.push({
          r: nr,
          c: nc,
          capture: true,
          citadelEntry: isCitadelSquare(nr, nc)
        });
      }
      return false;
    }
    return false;
  };

  if (type === 'pawn') {
    const dir = color === 'w' ? -1 : 1;
    // Boshlang'ich 2 katak sakrash va en passant yo'q
    if (isMainBoard(r + dir, c) && !board[r + dir][c]) {
      moves.push({ r: r + dir, c, capture: false });
    }
    for (const dc of [-1, 1]) {
      const nr = r + dir;
      const nc = c + dc;
      if (isMainBoard(nr, nc)) {
        const target = board[nr][nc];
        if (target && target.color !== color) {
          moves.push({ r: nr, c: nc, capture: true });
        }
      }
    }
  } else if (type === 'king' || type === 'prince') {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr !== 0 || dc !== 0) {
          tryAdd(r + dr, c + dc);
        }
      }
    }
  } else if (type === 'vizir') {
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      tryAdd(r + dr, c + dc);
    }
  } else if (type === 'general') {
    for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      tryAdd(r + dr, c + dc);
    }
  } else if (type === 'knight') {
    const jumps = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
    for (const [dr, dc] of jumps) tryAdd(r + dr, c + dc);
  } else if (type === 'elephant') {
    // Diagonal 2 katak sakrash
    for (const [dr, dc] of [[-2, -2], [-2, 2], [2, -2], [2, 2]]) {
      tryAdd(r + dr, c + dc);
    }
  } else if (type === 'camel') {
    // 3×1 sakrash
    const jumps = [[-3, -1], [-3, 1], [-1, -3], [-1, 3], [1, -3], [1, 3], [3, -1], [3, 1]];
    for (const [dr, dc] of jumps) tryAdd(r + dr, c + dc);
  } else if (type === 'dabbaba') {
    // Vertikal / gorizontal 2 katak sakrash
    for (const [dr, dc] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) {
      tryAdd(r + dr, c + dc);
    }
  } else if (type === 'rook') {
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      for (let step = 1; step < 12; step++) {
        if (!tryAdd(r + dr * step, c + dc * step)) break;
      }
    }
  } else if (type === 'picket') {
    // Diagonal bo'ylab kamida 2 katak (1-katak bo'sh bo'lishi shart, lekin u yerda to'xtay olmaydi)
    for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      for (let step = 1; step < 12; step++) {
        const nr = r + dr * step;
        const nc = c + dc * step;
        if (!isMainBoard(nr, nc)) break;
        const target = board[nr][nc];
        if (step === 1) {
          if (target) break; // 1-katakda to'siq bo'lsa o'ta olmaydi
          continue;
        }
        if (!target) {
          moves.push({ r: nr, c: nc, capture: false });
        } else if (target.color !== color) {
          moves.push({ r: nr, c: nc, capture: true });
          break;
        } else {
          break;
        }
      }
    }
  } else if (type === 'giraffe') {
    // Avval 1 katak diagonal (bo'sh bo'lishi shart), so'ngra kamida 3 katak to'g'ri tashqariga (sakramaydi)
    for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      const midR = r + dr;
      const midC = c + dc;
      if (!isMainBoard(midR, midC)) continue;
      if (board[midR][midC]) continue; // diagonal qadam band bo'lsa bloklanadi

      const orthDirs = [[dr, 0], [0, dc]];
      for (const [odr, odc] of orthDirs) {
        for (let step = 1; step < 12; step++) {
          const nr = midR + odr * step;
          const nc = midC + odc * step;
          if (!isMainBoard(nr, nc)) break;
          const target = board[nr][nc];
          if (step < 3) {
            if (target) break; // dastlabki 2 to'g'ri katak bo'sh bo'lishi shart
            continue;
          }
          if (!target) {
            moves.push({ r: nr, c: nc, capture: false });
          } else if (target.color !== color) {
            moves.push({ r: nr, c: nc, capture: true });
            break;
          } else {
            break;
          }
        }
      }
    }
  }

  return moves;
}

export function getRoyals(color, board) {
  const royals = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const p = board[r][c];
      if (p && p.color === color && isRoyalPiece(p)) {
        royals.push({ r, c, piece: p });
      }
    }
  }
  return royals;
}

export function isSquareAttacked(tr, tc, byColor, board) {
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const p = board[r][c];
      if (p && p.color === byColor) {
        const oppMoves = getPseudoMovesForPiece(r, c, board);
        if (oppMoves.some((m) => m.r === tr && m.c === tc)) {
          return true;
        }
      }
    }
  }
  return false;
}

export function isRoyalInCheck(color, board) {
  const royals = getRoyals(color, board);
  if (royals.length === 0) return true;
  if (royals.length > 1) return false; // Ko'p shoh (Shoh + Shahzoda) bor paytda biri urilishi mumkin
  const oppColor = color === 'w' ? 'b' : 'w';
  return isSquareAttacked(royals[0].r, royals[0].c, oppColor, board);
}

export function checkCitadelDraw(board) {
  const bc = board[BLACK_CITADEL.r]?.[BLACK_CITADEL.c];
  if (bc && bc.color === 'w' && isRoyalPiece(bc)) return true;
  const wc = board[WHITE_CITADEL.r]?.[WHITE_CITADEL.c];
  if (wc && wc.color === 'b' && isRoyalPiece(wc)) return true;
  return false;
}

function getRegularLegalMovesForPiece(r, c, board) {
  const piece = board[r]?.[c];
  if (!piece) return [];
  const pseudo = getPseudoMovesForPiece(r, c, board);
  const legal = [];

  for (const m of pseudo) {
    const savedTarget = board[m.r][m.c];
    board[m.r][m.c] = piece;
    board[r][c] = null;

    const royals = getRoyals(piece.color, board);
    let safe = true;
    if (royals.length === 0) {
      safe = false;
    } else if (royals.length === 1) {
      const oppColor = piece.color === 'w' ? 'b' : 'w';
      safe = !isSquareAttacked(royals[0].r, royals[0].c, oppColor, board);
    }

    board[r][c] = piece;
    board[m.r][m.c] = savedTarget;
    if (safe) legal.push(m);
  }

  return legal;
}

function getKingSwapMovesForRoyal(r, c, board, kingSwapUsed) {
  const piece = board[r]?.[c];
  if (!piece || !isRoyalPiece(piece)) return [];
  if (kingSwapUsed?.[piece.color]) return [];

  const royals = getRoyals(piece.color, board);
  if (royals.length !== 1) return [];

  const oppColor = piece.color === 'w' ? 'b' : 'w';
  const inCheck = isSquareAttacked(r, c, oppColor, board);

  // Shohni almashtirish shoh ostida bo'lganda yoki oddiy yurish qolmaganda (pat/motdan qutulish) ruxsat etiladi
  let hasAnyRegular = false;
  if (!inCheck) {
    outer: for (let rr = 0; rr < GRID_ROWS; rr++) {
      for (let cc = 0; cc < GRID_COLS; cc++) {
        const p = board[rr][cc];
        if (p && p.color === piece.color && getRegularLegalMovesForPiece(rr, cc, board).length > 0) {
          hasAnyRegular = true;
          break outer;
        }
      }
    }
    if (hasAnyRegular) return [];
  }

  const swapMoves = [];
  for (let rr = 0; rr < GRID_ROWS; rr++) {
    for (let cc = 0; cc < GRID_COLS; cc++) {
      if (rr === r && cc === c) continue;
      if (!isMainBoard(rr, cc)) continue;
      const ally = board[rr][cc];
      if (!ally || ally.color !== piece.color) continue;

      // Joy almashishni simulyatsiya qilib, shoh yangi joyda xavfsiz ekanini tekshirish
      board[rr][cc] = piece;
      board[r][c] = ally;
      const safe = !isSquareAttacked(rr, cc, oppColor, board);
      board[r][c] = piece;
      board[rr][cc] = ally;

      if (safe) {
        swapMoves.push({ r: rr, c: cc, capture: false, kingSwap: true });
      }
    }
  }
  return swapMoves;
}

export function getLegalMovesForPiece(r, c, board, kingSwapUsed = { w: false, b: false }) {
  const piece = board[r]?.[c];
  if (!piece) return [];
  const regular = getRegularLegalMovesForPiece(r, c, board);
  if (isRoyalPiece(piece) && !kingSwapUsed?.[piece.color]) {
    const swaps = getKingSwapMovesForRoyal(r, c, board, kingSwapUsed);
    return [...regular, ...swaps];
  }
  return regular;
}

export function getAllLegalMoves(color, board, kingSwapUsed = { w: false, b: false }) {
  const all = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const p = board[r][c];
      if (p && p.color === color) {
        const moves = getLegalMovesForPiece(r, c, board, kingSwapUsed);
        for (const m of moves) {
          all.push({
            fromR: r,
            fromC: c,
            toR: m.r,
            toC: m.c,
            capture: Boolean(m.capture),
            citadelEntry: Boolean(m.citadelEntry),
            kingSwap: Boolean(m.kingSwap)
          });
        }
      }
    }
  }
  return all;
}

export function evaluateGameStatus(board, turn, kingSwapUsed = { w: false, b: false }) {
  if (checkCitadelDraw(board)) {
    return { status: 'citadel_draw', winner: null, defeated: null, inCheck: false };
  }
  const legalMoves = getAllLegalMoves(turn, board, kingSwapUsed);
  const inCheck = isRoyalInCheck(turn, board);
  if (legalMoves.length === 0) {
    const oppColor = turn === 'w' ? 'b' : 'w';
    if (inCheck) {
      return { status: 'checkmate', winner: oppColor, defeated: turn, inCheck: true };
    }
    // Amir Temur shaxmatida pat holatiga tushgan o'yinchi YUTQAZADI
    return { status: 'stalemate_loss', winner: oppColor, defeated: turn, inCheck: false };
  }
  return { status: 'playing', winner: null, defeated: null, inCheck };
}

export function formatPieceInfo(piece) {
  if (!piece) return '';
  const colorLabel = piece.color === 'w' ? 'Oq' : 'Qora';
  if (piece.type === 'pawn' && piece.pawnKind) {
    const pkLabel = PAWN_KIND_LABELS[piece.pawnKind] || 'Piyoda';
    const promoType = getPromotionType(piece.pawnKind);
    const promoName = PIECE_META[promoType]?.name || 'General';
    return `${colorLabel} ${pkLabel} — Oldinga 1 katak, diagonal uradi. Oxirida ${promoName} bo‘ladi.`;
  }
  const meta = PIECE_META[piece.type];
  if (!meta) return '';
  return `${colorLabel} ${meta.name} (${meta.historicalName}) — ${meta.shortDesc}`;
}
