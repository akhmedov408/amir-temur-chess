import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  GRID_ROWS,
  GRID_COLS,
  MAIN_COL_MIN,
  MAIN_COL_MAX,
  FILE_LETTERS,
  isMainBoard,
  isBlackCitadel,
  isWhiteCitadel,
  isRoyalPiece,
  getPromotionType
} from './tamerlaneRules.js';
import {
  Lang,
  PIECE_BADGE_LETTER,
  formatLocalizedPieceInfo,
  getPawnLabel,
  getPieceLabel,
  getSquareLabel,
  t
} from './i18n.ts';

type BoardTheme = 'samarkand' | 'classic' | 'walnut';
const THEME_STORAGE_KEY = 'amir_temur_2d_theme';

function getSavedTheme(): BoardTheme {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'classic' || raw === 'walnut' || raw === 'samarkand') return raw;
  } catch {
    // ignore storage errors
  }
  return 'samarkand';
}

interface BoardCell {
  type: string;
  color: 'w' | 'b';
  pawnKind?: string | null;
}

interface MoveCoord {
  fromR: number;
  fromC: number;
  toR: number;
  toC: number;
  capture?: boolean;
  kingSwap?: boolean;
}

interface BoardSnapshot {
  playMode: 'ai' | 'local' | 'online';
  aiDifficulty?: 'easy' | 'medium' | 'hard';
  playerColor: 'w' | 'b';
  currentTurn: 'w' | 'b';
  gameOver: boolean;
  inCheck: boolean;
  kingSwapUsed?: { w: boolean; b: boolean };
  capturedPieces?: { w: string[]; b: string[] };
  material?: { whiteMat: number; blackMat: number; diff: number };
  board?: (BoardCell | null)[][];
  lastMove?: MoveCoord | null;
  hintMove?: MoveCoord | null;
}

interface LegalMove {
  r: number;
  c: number;
  capture?: boolean;
  citadelEntry?: boolean;
  kingSwap?: boolean;
}

interface DragState {
  fromR: number;
  fromC: number;
  piece: BoardCell;
  startX: number;
  startY: number;
  x: number;
  y: number;
  active: boolean;
  hoverSq: string | null;
}

const CAP_GLYPH: Record<string, string> = {
  king: '♔',
  prince: '♚',
  vizir: '⛁',
  general: '◈',
  rook: '♜',
  knight: '♞',
  picket: '⟁',
  giraffe: '⇪',
  elephant: '♝',
  camel: '⧗',
  dabbaba: '▣',
  pawn: '♟'
};

function getApi() {
  return (window as unknown as { amirTemurChess?: Record<string, (...args: unknown[]) => unknown> }).amirTemurChess;
}

function RubElHizbWatermark() {
  return (
    <svg viewBox="0 0 64 64" className="sq2d-citadel-star" aria-hidden="true">
      <rect x="14" y="14" width="36" height="36" fill="none" stroke="#f0d27a" strokeWidth="2.2" />
      <rect x="14" y="14" width="36" height="36" fill="none" stroke="#f0d27a" strokeWidth="2.2" transform="rotate(45 32 32)" />
      <circle cx="32" cy="32" r="9" fill="none" stroke="#f0d27a" strokeWidth="1.6" />
    </svg>
  );
}

function PieceSvg2D({ type, color }: { type: string; color: 'w' | 'b' }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const bodyId = `${uid}-body`;
  const accentId = `${uid}-acc`;
  const sheenId = `${uid}-sheen`;
  const isWhite = color === 'w';
  const stroke = isWhite ? '#1d2734' : '#e6c367';
  const hiStroke = isWhite ? '#ffffff' : '#637694';

  return (
    <svg viewBox="0 0 64 64" className="piece2d-svg" aria-hidden="true">
      <defs>
        <linearGradient id={bodyId} x1="0%" y1="0%" x2="100%" y2="100%">
          {isWhite ? (
            <>
              <stop offset="0%" stopColor="#fffdf6" />
              <stop offset="52%" stopColor="#f3ead5" />
              <stop offset="100%" stopColor="#cbb994" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#46546b" />
              <stop offset="48%" stopColor="#263142" />
              <stop offset="100%" stopColor="#121822" />
            </>
          )}
        </linearGradient>
        <linearGradient id={accentId} x1="0%" y1="0%" x2="0%" y2="100%">
          {isWhite ? (
            <>
              <stop offset="0%" stopColor="#f2d680" />
              <stop offset="55%" stopColor="#cfa245" />
              <stop offset="100%" stopColor="#9c7224" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#58e3ec" />
              <stop offset="55%" stopColor="#20a0b0" />
              <stop offset="100%" stopColor="#106270" />
            </>
          )}
        </linearGradient>
        <linearGradient id={sheenId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={hiStroke} stopOpacity="0.65" />
          <stop offset="100%" stopColor={hiStroke} stopOpacity="0" />
        </linearGradient>
      </defs>

      <ellipse cx="32" cy="56.5" rx="20" ry="3.2" fill="rgba(0,0,0,0.22)" />

      {type === 'king' && (
        <g stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
          <path d="M32 6v8" stroke={`url(#${accentId})`} strokeWidth="2.6" />
          <path d="M27 9.5a5.5 5.5 0 0 0 10 0" fill="none" stroke={`url(#${accentId})`} strokeWidth="2.4" />
          <path d="M19 27c0-9 5.5-14 13-14s13 5 13 14l-4.5 13h-17L19 27z" fill={`url(#${bodyId})`} />
          <path d="M25.5 16.5v22M32 14v25M38.5 16.5v22" fill="none" stroke={`url(#${accentId})`} strokeWidth="1.6" />
          <path d="M22 26c1-6 4.5-10 8-11" fill="none" stroke={`url(#${sheenId})`} strokeWidth="2" />
          <rect x="18" y="40" width="28" height="6" rx="2.5" fill={`url(#${accentId})`} />
          <path d="M14.5 52.5h35l-3.5-6.5H18l-3.5 6.5z" fill={`url(#${bodyId})`} />
          <rect x="12.5" y="52.5" width="39" height="4.2" rx="2" fill={`url(#${accentId})`} />
        </g>
      )}

      {type === 'prince' && (
        <g stroke={stroke} strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">
          <path d="M16 40l-3-16.5 11.2 7.2L32 14.5l7.8 16.2L51 23.5 48 40H16z" fill={`url(#${bodyId})`} />
          <circle cx="32" cy="13.5" r="3.4" fill={`url(#${accentId})`} />
          <circle cx="13" cy="22" r="2.7" fill={`url(#${accentId})`} />
          <circle cx="51" cy="22" r="2.7" fill={`url(#${accentId})`} />
          <path d="M24 34l8-11 8 11" fill="none" stroke={`url(#${sheenId})`} strokeWidth="1.8" />
          <rect x="16.5" y="40" width="31" height="5.5" rx="2.2" fill={`url(#${accentId})`} />
          <path d="M14.5 52.5h35l-3.5-7H18l-3.5 7z" fill={`url(#${bodyId})`} />
          <rect x="12.5" y="52.5" width="39" height="4.2" rx="2" fill={`url(#${accentId})`} />
        </g>
      )}

      {type === 'vizir' && (
        <g stroke={stroke} strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">
          <ellipse cx="32" cy="23.5" rx="16.5" ry="12.2" fill={`url(#${bodyId})`} />
          <path d="M16.5 26.5c5.5-5.5 25.5-5.5 31 0" fill="none" stroke={`url(#${accentId})`} strokeWidth="2.3" />
          <path d="M19 19c5.5-4 20.5-4 26 0" fill="none" stroke={`url(#${accentId})`} strokeWidth="1.9" />
          <path d="M32 6.5l3.2 7.5h-6.4L32 6.5z" fill={`url(#${accentId})`} />
          <circle cx="32" cy="22" r="3.6" fill={`url(#${accentId})`} />
          <path d="M21.5 35.5h21l4.5 14H17l4.5-14z" fill={`url(#${bodyId})`} />
          <path d="M25 38l-2 9" fill="none" stroke={`url(#${sheenId})`} strokeWidth="2" />
          <rect x="13" y="49.5" width="38" height="6.5" rx="2.6" fill={`url(#${accentId})`} />
        </g>
      )}

      {type === 'general' && (
        <g stroke={stroke} strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">
          <path d="M15 13l34 35M49 13L15 48" stroke={stroke} strokeWidth="4.6" fill="none" />
          <path d="M15 13l34 35M49 13L15 48" stroke={`url(#${accentId})`} strokeWidth="2" fill="none" />
          <polygon points="32,11 43,27 32,43 21,27" fill={`url(#${bodyId})`} />
          <polygon points="32,17.5 37.5,27 32,36.5 26.5,27" fill={`url(#${accentId})`} stroke="none" />
          <path d="M16.5 49.5h31l3.5 6.5H13l3.5-6.5z" fill={`url(#${bodyId})`} />
        </g>
      )}

      {type === 'rook' && (
        <g stroke={stroke} strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">
          <path d="M14.5 11.5h7.5v6h6v-6h8v6h6v-6h7.5v13.5h-35V11.5z" fill={`url(#${bodyId})`} />
          <path d="M17.5 25h29l-3.2 21.5H20.7L17.5 25z" fill={`url(#${bodyId})`} />
          <path d="M22 27.5l1.6 16" fill="none" stroke={`url(#${sheenId})`} strokeWidth="2" />
          <path d="M26.5 46.5V34a5.5 5.5 0 0 1 11 0v12.5" fill={`url(#${accentId})`} />
          <rect x="14" y="46.5" width="36" height="5" rx="1.6" fill={`url(#${bodyId})`} />
          <rect x="11.5" y="51.5" width="41" height="5" rx="2" fill={`url(#${accentId})`} />
        </g>
      )}

      {type === 'knight' && (
        <g stroke={stroke} strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">
          <path d="M20 47.5c0-9.5 6.5-14 5.5-20-1.2-2.2-4.2-2-7.5-.8l-6.8 2.8-2.2-6.2 9.4-10.2c3-3.2 7-5.2 11.5-5.2l3.2-4.2 4.2 4.2c9.5 3 13.5 13.5 10.5 27.5l-2.2 12.1H20z" fill={`url(#${bodyId})`} />
          <path d="M35 12c6.2 5.2 9 14.5 7 25.5" fill="none" stroke={`url(#${accentId})`} strokeWidth="2.6" />
          <path d="M28 17c-2.5 2.5-5 5-7 7.5" fill="none" stroke={`url(#${sheenId})`} strokeWidth="2" />
          <circle cx="24" cy="18.2" r="2" fill={stroke} stroke="none" />
          <path d="M12.5 26.5l3 1" fill="none" stroke={`url(#${accentId})`} strokeWidth="2" />
          <rect x="13.5" y="47.5" width="37" height="4.8" rx="1.6" fill={`url(#${bodyId})`} />
          <rect x="11.5" y="52.2" width="41" height="4.6" rx="2" fill={`url(#${accentId})`} />
        </g>
      )}

      {type === 'picket' && (
        <g stroke={stroke} strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">
          <line x1="20.5" y1="8.5" x2="20.5" y2="50" stroke={stroke} strokeWidth="3.6" />
          <path d="M20.5 11l28.5 5-8.5 8 8.5 8-28.5-2V11z" fill={`url(#${bodyId})`} />
          <path d="M21.5 15l18 4-5.5 5 5.5 5-18-1" fill={`url(#${accentId})`} stroke="none" />
          <polygon points="20.5,5.5 25,12 16,12" fill={`url(#${accentId})`} />
          <path d="M14.5 50h35l2.5 6.2H12l2.5-6.2z" fill={`url(#${bodyId})`} />
        </g>
      )}

      {type === 'giraffe' && (
        <g stroke={stroke} strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">
          <path d="M22.5 49.5l4-16 8.5-21 11.5 2-2.2 6.2-6 2L33 41.5v8H22.5z" fill={`url(#${bodyId})`} />
          <line x1="36.5" y1="12" x2="35.5" y2="6" stroke={stroke} strokeWidth="2.4" />
          <line x1="40.5" y1="13" x2="41.5" y2="6" stroke={stroke} strokeWidth="2.4" />
          <circle cx="35.5" cy="6" r="2" fill={`url(#${accentId})`} stroke="none" />
          <circle cx="41.5" cy="6" r="2" fill={`url(#${accentId})`} stroke="none" />
          <path d="M21.5 40.5h16.5c4.2 0 7.2 4 7.2 9H17.5c0-5 2-9 4-9z" fill={`url(#${bodyId})`} />
          <circle cx="31.5" cy="29.5" r="2.3" fill={`url(#${accentId})`} stroke="none" />
          <circle cx="35.5" cy="20.5" r="2" fill={`url(#${accentId})`} stroke="none" />
          <circle cx="28.5" cy="36.5" r="1.8" fill={`url(#${accentId})`} stroke="none" />
          <rect x="12.5" y="49.5" width="39" height="6.5" rx="2.2" fill={`url(#${accentId})`} />
        </g>
      )}

      {type === 'elephant' && (
        <g stroke={stroke} strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">
          <ellipse cx="20.5" cy="26" rx="9.5" ry="11.2" fill={`url(#${bodyId})`} />
          <ellipse cx="43.5" cy="26" rx="9.5" ry="11.2" fill={`url(#${bodyId})`} />
          <circle cx="32" cy="23" r="12.2" fill={`url(#${bodyId})`} />
          <path d="M28 29c0 8.5-2.2 15.5 4.2 17.5 5.2 1.2 6.2-3.2 4.2-6.2" fill="none" stroke={stroke} strokeWidth="5.4" />
          <path d="M28 29c0 8.5-2.2 15.5 4.2 17.5 5.2 1.2 6.2-3.2 4.2-6.2" fill="none" stroke={`url(#${bodyId})`} strokeWidth="2.8" />
          <path d="M23.5 31.5l-7.2 7M40.5 31.5l7.2 7" stroke={`url(#${accentId})`} strokeWidth="3.2" fill="none" />
          <polygon points="32,12 36.2,18 32,22.2 27.8,18" fill={`url(#${accentId})`} stroke="none" />
          <rect x="13" y="49.5" width="38" height="6.5" rx="2.2" fill={`url(#${accentId})`} />
        </g>
      )}

      {type === 'camel' && (
        <g stroke={stroke} strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">
          <path d="M12.5 48.5l3-15.5c2-6 7.2-10 11.2-4 4-8 10.2-8 14.2 0 2 4 4.2 6 6.2 4l4-13.2 5.2 1.2-2.2 7-4 1L47 48.5H12.5z" fill={`url(#${bodyId})`} />
          <circle cx="52.5" cy="19.5" r="1.5" fill={stroke} stroke="none" />
          <path d="M19 35.5h23" stroke={`url(#${accentId})`} strokeWidth="3.8" fill="none" />
          <path d="M21 29c2-2 4-2 5 0" fill="none" stroke={`url(#${sheenId})`} strokeWidth="1.8" />
          <rect x="10.5" y="49" width="43" height="6.8" rx="2.4" fill={`url(#${accentId})`} />
        </g>
      )}

      {type === 'dabbaba' && (
        <g stroke={stroke} strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">
          <path d="M14.5 24.5L32 11.5l17.5 13v19.5h-35V24.5z" fill={`url(#${bodyId})`} />
          <path d="M25.5 24.5h13V39h-13V24.5z" fill={`url(#${accentId})`} />
          <line x1="11" y1="31.5" x2="53" y2="31.5" stroke={`url(#${accentId})`} strokeWidth="3.6" />
          <circle cx="21.5" cy="49" r="6.8" fill={`url(#${bodyId})`} />
          <circle cx="42.5" cy="49" r="6.8" fill={`url(#${bodyId})`} />
          <circle cx="21.5" cy="49" r="2.6" fill={`url(#${accentId})`} stroke="none" />
          <circle cx="42.5" cy="49" r="2.6" fill={`url(#${accentId})`} stroke="none" />
        </g>
      )}

      {type === 'pawn' && (
        <g stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
          <circle cx="32" cy="18.2" r="8.8" fill={`url(#${bodyId})`} />
          <path d="M27.5 14.5a5 5 0 0 1 5-2.5" fill="none" stroke={`url(#${sheenId})`} strokeWidth="2" />
          <path d="M22.5 30c0-3 4.2-5 9.5-5s9.5 2 9.5 5l-2 5h-15l-2-5z" fill={`url(#${accentId})`} />
          <path d="M23.5 35h17l6.2 15H17.3l6.2-15z" fill={`url(#${bodyId})`} />
          <rect x="13.5" y="49.8" width="37" height="6.4" rx="2.6" fill={`url(#${accentId})`} />
        </g>
      )}
    </svg>
  );
}

export default function Board2D({ lang, arenaOpen }: { lang: Lang; arenaOpen: boolean }) {
  const [snap, setSnap] = useState<BoardSnapshot>({
    playMode: 'ai',
    playerColor: 'w',
    currentTurn: 'w',
    gameOver: false,
    inCheck: false,
    kingSwapUsed: { w: false, b: false },
    capturedPieces: { w: [], b: [] },
    material: { whiteMat: 0, blackMat: 0, diff: 0 },
    board: undefined,
    lastMove: null,
    hintMove: null
  });
  const [selected, setSelected] = useState<{ r: number; c: number } | null>(null);
  const [legalMoves, setLegalMoves] = useState<LegalMove[]>([]);
  const [manualFlip, setManualFlip] = useState<boolean | null>(null);
  const [theme, setTheme] = useState<BoardTheme>(() => getSavedTheme());
  const [drag, setDrag] = useState<DragState | null>(null);
  const suppressClickRef = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const sync = () => {
      const api = getApi();
      const s = api?.getArenaSnapshot?.() as BoardSnapshot | undefined;
      if (s) setSnap(s);
    };
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent<BoardSnapshot>).detail;
      if (detail) setSnap(detail);
    };
    window.addEventListener('tamerlane:state', handler);
    sync();
    const retry = window.setTimeout(sync, 350);
    return () => {
      window.removeEventListener('tamerlane:state', handler);
      window.clearTimeout(retry);
    };
  }, []);

  useEffect(() => {
    setSelected(null);
    setLegalMoves([]);
    setDrag(null);
  }, [snap.currentTurn, snap.gameOver, snap.playMode]);

  const flipped = manualFlip !== null ? manualFlip : snap.playerColor === 'b';

  const legalMap = useMemo(() => {
    const map = new Map<string, LegalMove>();
    for (const m of legalMoves) {
      map.set(`${m.r},${m.c}`, m);
    }
    return map;
  }, [legalMoves]);

  // Global pointer listeners for smooth drag-and-drop
  useEffect(() => {
    if (!drag) return;
    const onMove = (e: PointerEvent) => {
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      const active = drag.active || Math.hypot(dx, dy) > 5;
      let hoverSq: string | null = null;
      if (active) {
        const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-sq]');
        hoverSq = el?.getAttribute('data-sq') || null;
      }
      setDrag((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY, active, hoverSq } : null));
    };
    const onUp = (e: PointerEvent) => {
      if (drag.active) {
        suppressClickRef.current = true;
        const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-sq]');
        const sqKey = el?.getAttribute('data-sq');
        if (sqKey) {
          const [trStr, tcStr] = sqKey.split('-');
          const tr = Number(trStr);
          const tc = Number(tcStr);
          const move = legalMap.get(`${tr},${tc}`);
          if (move) {
            setSelected(null);
            setLegalMoves([]);
            getApi()?.executeChessMove?.(drag.fromR, drag.fromC, tr, tc, {
              instant: true,
              kingSwap: Boolean(move.kingSwap)
            });
          }
        }
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 40);
      }
      setDrag(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [drag, legalMap]);

  const rowOrder = useMemo(
    () => (flipped ? Array.from({ length: GRID_ROWS }, (_, i) => GRID_ROWS - 1 - i) : Array.from({ length: GRID_ROWS }, (_, i) => i)),
    [flipped]
  );
  const colOrder = useMemo(
    () => (flipped ? Array.from({ length: GRID_COLS }, (_, i) => GRID_COLS - 1 - i) : Array.from({ length: GRID_COLS }, (_, i) => i)),
    [flipped]
  );

  const fileOrder = useMemo(
    () => (flipped ? [...FILE_LETTERS].reverse() : FILE_LETTERS),
    [flipped]
  );

  const updateInfoPill = (text: string) => {
    const pill = document.getElementById('piece-info-pill');
    if (pill) pill.textContent = text;
  };

  const handleHover = (r: number, c: number) => {
    if (isBlackCitadel(r, c)) {
      updateInfoPill(t(lang, 'blackCitadelInfo'));
      return;
    }
    if (isWhiteCitadel(r, c)) {
      updateInfoPill(t(lang, 'whiteCitadelInfo'));
      return;
    }
    const piece = snap.board?.[r]?.[c];
    if (piece) {
      updateInfoPill(formatLocalizedPieceInfo(lang, piece));
    } else if (isMainBoard(r, c)) {
      updateInfoPill(`${t(lang, 'squarePrefix')}: ${getSquareLabel(lang, r, c)}`);
    }
  };

  const handlePointerDown = (e: React.PointerEvent, r: number, c: number) => {
    if (e.button !== 0 || snap.gameOver) return;
    const canMoveSide = snap.playMode === 'local' || snap.currentTurn === snap.playerColor;
    const piece = snap.board?.[r]?.[c];
    if (!canMoveSide || !piece || piece.color !== snap.currentTurn) return;

    const api = getApi();
    if (!api) return;
    const moves = (api.getLegalMoves?.(r, c) as LegalMove[]) || [];
    setSelected({ r, c });
    setLegalMoves(moves);
    updateInfoPill(formatLocalizedPieceInfo(lang, piece));
    setDrag({
      fromR: r,
      fromC: c,
      piece,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      active: false,
      hoverSq: null
    });
  };

  const handleSquareClick = (r: number, c: number) => {
    if (suppressClickRef.current || snap.gameOver) return;
    const api = getApi();
    if (!api) return;

    const canMoveSide = snap.playMode === 'local' || snap.currentTurn === snap.playerColor;

    if (selected) {
      const targetMove = legalMap.get(`${r},${c}`);
      if (targetMove) {
        setSelected(null);
        setLegalMoves([]);
        api.executeChessMove?.(selected.r, selected.c, r, c, {
          instant: true,
          kingSwap: Boolean(targetMove.kingSwap)
        });
        return;
      }
    }

    const piece = snap.board?.[r]?.[c];
    if (!piece) {
      setSelected(null);
      setLegalMoves([]);
      updateInfoPill(t(lang, 'defaultPieceInfo'));
      return;
    }

    updateInfoPill(formatLocalizedPieceInfo(lang, piece));

    if (canMoveSide && piece.color === snap.currentTurn) {
      if (selected && selected.r === r && selected.c === c) {
        setSelected(null);
        setLegalMoves([]);
      } else {
        const moves = (api.getLegalMoves?.(r, c) as LegalMove[]) || [];
        setSelected({ r, c });
        setLegalMoves(moves);
      }
    } else {
      setSelected(null);
      setLegalMoves([]);
    }
  };

  const renderPlayerStrip = (side: 'w' | 'b') => {
    const isActive = !snap.gameOver && snap.currentTurn === side;
    const diff = side === 'w' ? (snap.material?.diff || 0) : -(snap.material?.diff || 0);
    const caps = side === 'w' ? (snap.capturedPieces?.w || []) : (snap.capturedPieces?.b || []);
    const swapAvail = !snap.kingSwapUsed?.[side];
    const name =
      side === 'w'
        ? snap.playMode === 'local'
          ? t(lang, 'p1White')
          : snap.playerColor === 'w'
            ? t(lang, 'youWhiteCard')
            : snap.playMode === 'online'
              ? t(lang, 'oppWhiteCard')
              : t(lang, 'botWhiteCard')
        : snap.playMode === 'local'
          ? t(lang, 'p2Black')
          : snap.playerColor === 'b'
            ? t(lang, 'youBlackCard')
            : snap.playMode === 'online'
              ? t(lang, 'oppBlackCard')
              : t(lang, 'botBlackCard');

    return (
      <div className={`board2d-player-strip ${isActive ? 'active' : ''}`}>
        <div className="b2d-player-left">
          <span className={`b2d-avatar ${side === 'b' ? 'black' : ''}`}>
            {side === 'w' ? '♔' : '♚'}
          </span>
          <span className="b2d-player-name">{name}</span>
          {isActive && <span className="b2d-turn-pulse" />}
          {diff > 0 && <span className="b2d-mat-badge">+{diff}</span>}
        </div>
        <div className="b2d-player-right">
          <div className="b2d-caps-row">
            {caps.slice(-12).map((pt, idx) => (
              <span key={`${pt}-${idx}`} className="b2d-cap-glyph" title={pt}>
                {CAP_GLYPH[pt] || '•'}
              </span>
            ))}
          </div>
          {swapAvail && (
            <span className="b2d-swap-pill" title={t(lang, 'swapAvailTitle')}>
              ⇄1
            </span>
          )}
        </div>
      </div>
    );
  };

  // SVG arrow coordinate helper (13x10 grid mapped to 1300x1000 viewBox)
  const hintArrow = useMemo(() => {
    const h = snap.hintMove;
    if (!h) return null;
    const visualCoord = (r: number, c: number) => {
      const vr = flipped ? GRID_ROWS - 1 - r : r;
      const vc = flipped ? GRID_COLS - 1 - c : c;
      return { x: vc * 100 + 50, y: vr * 100 + 50 };
    };
    const p1 = visualCoord(h.fromR, h.fromC);
    const p2 = visualCoord(h.toR, h.toC);
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    return {
      x1: p1.x + ux * 18,
      y1: p1.y + uy * 18,
      x2: p2.x - ux * 20,
      y2: p2.y - uy * 20,
      tipX: p2.x - ux * 4,
      tipY: p2.y - uy * 4,
      leftX: p2.x - ux * 36 - uy * 18,
      leftY: p2.y - uy * 36 + ux * 18,
      rightX: p2.x - ux * 36 + uy * 18,
      rightY: p2.y - uy * 36 - ux * 18
    };
  }, [snap.hintMove, flipped]);

  const lastMv = snap.lastMove;
  const hintMv = snap.hintMove;
  const topSide: 'w' | 'b' = flipped ? 'w' : 'b';
  const botSide: 'w' | 'b' = flipped ? 'b' : 'w';

  return (
    <div id="board2d-stage" className={`${arenaOpen ? 'with-arena' : ''} theme-${theme}`}>
      <div className="board2d-frame">
        <div className="board2d-toolbar">
          <span className="board2d-badge">✦ {t(lang, 'board2DTitle')} • 10×11 + 2</span>
          <div className="board2d-controls">
            <div className="board2d-theme-group" role="group" aria-label="2D theme">
              {([
                ['samarkand', t(lang, 'themeSamarkand')],
                ['classic', t(lang, 'themeClassic')],
                ['walnut', t(lang, 'themeWalnut')]
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  id={`btn-theme-2d-${id}`}
                  className={`board2d-theme-chip ${theme === id ? 'active' : ''}`}
                  onClick={() => setTheme(id)}
                  title={label}
                >
                  <span className={`theme-swatch theme-swatch-${id}`} />
                  <span className="theme-chip-label">{label}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              id="btn-flip-2d"
              className="board2d-flip-btn"
              onClick={() => setManualFlip((prev) => (prev === null ? !flipped : !prev))}
              title={t(lang, 'flip2D')}
            >
              ⇅ {t(lang, 'flip2D')}
            </button>
          </div>
        </div>

        {renderPlayerStrip(topSide)}

        <div className="board2d-bevel">
          <div className="board2d-grid-wrap">
            {/* Outer left walnut gutter rank coordinates (1-10) */}
            <div className="board2d-gutter-ranks" aria-hidden="true">
              {rowOrder.map((r) => (
                <span key={r}>{GRID_ROWS - r}</span>
              ))}
            </div>

            <div className="board2d-grid-center">
              <div className="board2d-grid" role="grid" aria-label={t(lang, 'board2DTitle')}>
                {rowOrder.map((r) =>
                  colOrder.map((c) => {
                    const main = isMainBoard(r, c);
                    const blackCit = isBlackCitadel(r, c);
                    const whiteCit = isWhiteCitadel(r, c);

                    if (!main && !blackCit && !whiteCit) {
                      return <div key={`${r}-${c}`} className="sq2d-empty" aria-hidden="true" />;
                    }

                    const isLight = (r + c) % 2 === 0;
                    const piece = snap.board?.[r]?.[c] || null;
                    const move = legalMap.get(`${r},${c}`);
                    const isSelected = selected?.r === r && selected?.c === c;
                    const isLast =
                      (lastMv?.fromR === r && lastMv?.fromC === c) ||
                      (lastMv?.toR === r && lastMv?.toC === c);
                    const isHint =
                      (hintMv?.fromR === r && hintMv?.fromC === c) ||
                      (hintMv?.toR === r && hintMv?.toC === c);
                    const isCheckedRoyal =
                      snap.inCheck &&
                      piece &&
                      piece.color === snap.currentTurn &&
                      isRoyalPiece(piece);
                    const isDragOrigin = Boolean(drag?.active && drag.fromR === r && drag.fromC === c);
                    const isDragHover = Boolean(drag?.active && drag.hoverSq === `${r}-${c}` && move);

                    const tooltip = blackCit
                      ? t(lang, 'blackCitadelInfo')
                      : whiteCit
                        ? t(lang, 'whiteCitadelInfo')
                        : piece
                          ? piece.type === 'pawn'
                            ? `${getPawnLabel(lang, piece.pawnKind)} → ${getPieceLabel(lang, getPromotionType(piece.pawnKind))}`
                            : getPieceLabel(lang, piece.type)
                          : getSquareLabel(lang, r, c);

                    const cls = [
                      'sq2d',
                      blackCit || whiteCit ? 'sq2d-citadel' : isLight ? 'sq2d-light' : 'sq2d-dark',
                      isSelected ? 'sq2d-selected' : '',
                      isLast ? 'sq2d-last' : '',
                      isHint ? 'sq2d-hint' : '',
                      isCheckedRoyal ? 'sq2d-check' : '',
                      isDragHover ? 'sq2d-drag-hover' : '',
                      move?.kingSwap ? 'sq2d-swap' : '',
                      move?.citadelEntry ? 'sq2d-citadel-target' : ''
                    ]
                      .filter(Boolean)
                      .join(' ');

                    const pawnBadge =
                      piece?.type === 'pawn' && piece.pawnKind
                        ? PIECE_BADGE_LETTER[lang]?.[piece.pawnKind] || ''
                        : '';

                    return (
                      <button
                        key={`${r}-${c}`}
                        type="button"
                        className={cls}
                        title={tooltip}
                        data-sq={`${r}-${c}`}
                        onPointerDown={(e) => handlePointerDown(e, r, c)}
                        onClick={() => handleSquareClick(r, c)}
                        onMouseEnter={() => handleHover(r, c)}
                      >
                        {(blackCit || whiteCit) && <RubElHizbWatermark />}

                        {(blackCit || whiteCit) && !piece && (
                          <span className="sq2d-citadel-label">
                            {blackCit ? t(lang, 'citadelShortB') : t(lang, 'citadelShortW')}
                          </span>
                        )}

                        {piece && (
                          <span className={`sq2d-piece-wrap ${isDragOrigin ? 'dragging' : ''}`}>
                            <PieceSvg2D type={piece.type} color={piece.color} />
                          </span>
                        )}

                        {pawnBadge && (
                          <span className={`sq2d-pawn-badge ${piece?.color === 'b' ? 'black' : ''}`}>
                            {pawnBadge}
                          </span>
                        )}

                        {move && !move.capture && !move.kingSwap && <span className="sq2d-dot" />}
                        {move && move.capture && !move.kingSwap && <span className="sq2d-capture-ring" />}
                        {move && move.kingSwap && (
                          <span className="sq2d-swap-ring">{t(lang, 'swapBadge')}</span>
                        )}
                      </button>
                    );
                  })
                )}
              </div>

              {hintArrow && (
                <svg className="board2d-arrow-layer" viewBox="0 0 1300 1000" aria-hidden="true">
                  <line
                    x1={hintArrow.x1}
                    y1={hintArrow.y1}
                    x2={hintArrow.x2}
                    y2={hintArrow.y2}
                    stroke="rgba(45, 212, 191, 0.85)"
                    strokeWidth="22"
                    strokeLinecap="round"
                  />
                  <polygon
                    points={`${hintArrow.tipX},${hintArrow.tipY} ${hintArrow.leftX},${hintArrow.leftY} ${hintArrow.rightX},${hintArrow.rightY}`}
                    fill="rgba(45, 212, 191, 0.92)"
                    stroke="rgba(16, 36, 48, 0.65)"
                    strokeWidth="3"
                  />
                </svg>
              )}

              {/* Outer bottom walnut gutter file coordinates (a-k aligned under main 11 columns) */}
              <div className="board2d-gutter-files" aria-hidden="true">
                <span />
                {fileOrder.map((fl) => (
                  <span key={fl}>{fl}</span>
                ))}
                <span />
              </div>
            </div>
          </div>
        </div>

        {renderPlayerStrip(botSide)}
      </div>

      {drag?.active && (
        <div
          className="piece2d-drag-ghost"
          style={{ left: drag.x, top: drag.y }}
          aria-hidden="true"
        >
          <PieceSvg2D type={drag.piece.type} color={drag.piece.color} />
        </div>
      )}
    </div>
  );
}
