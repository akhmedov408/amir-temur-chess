import { useEffect, useMemo, useRef, useState } from 'react';
import { createArenaOnlineClient } from './arenaOnline.js';
import { Lang, t } from './i18n.ts';

interface MoveEntry {
  ply: number;
  color: 'w' | 'b';
  text: string;
}

interface ArenaSnapshot {
  playMode: 'ai' | 'local' | 'online';
  aiDifficulty: 'easy' | 'medium' | 'hard';
  autoFlipLocal: boolean;
  playerColor: 'w' | 'b';
  currentTurn: 'w' | 'b';
  gameOver: boolean;
  gameEndStatus: string | null;
  inCheck: boolean;
  kingSwapUsed: { w: boolean; b: boolean };
  capturedByWhite: number;
  capturedByBlack: number;
  capturedPieces: { w: string[]; b: string[] };
  moveLog: MoveEntry[];
  material: { whiteMat: number; blackMat: number; diff: number };
  canUndo: boolean;
  soundEnabled: boolean;
}

interface TimeControl {
  id: string;
  label: string;
  baseSec: number;
  incSec: number;
}

const TIME_CONTROLS: TimeControl[] = [
  { id: 'inf', label: '∞', baseSec: 0, incSec: 0 },
  { id: '3+2', label: '3+2', baseSec: 180, incSec: 2 },
  { id: '10+0', label: '10+0', baseSec: 600, incSec: 0 },
  { id: '15+10', label: '15+10', baseSec: 900, incSec: 10 }
];

const PIECE_GLYPH: Record<string, string> = {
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

function fmtClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function getApi() {
  return (window as unknown as { amirTemurChess?: Record<string, (...args: unknown[]) => unknown> }).amirTemurChess;
}

export default function ArenaPanel({
  open,
  lang,
  onClose,
  onAutoOpen
}: {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onAutoOpen: () => void;
}) {
  const [snap, setSnap] = useState<ArenaSnapshot>({
    playMode: 'ai',
    aiDifficulty: 'medium',
    autoFlipLocal: false,
    playerColor: 'w',
    currentTurn: 'w',
    gameOver: false,
    gameEndStatus: null,
    inCheck: false,
    kingSwapUsed: { w: false, b: false },
    capturedByWhite: 0,
    capturedByBlack: 0,
    capturedPieces: { w: [], b: [] },
    moveLog: [],
    material: { whiteMat: 0, blackMat: 0, diff: 0 },
    canUndo: false,
    soundEnabled: true
  });

  const [tcId, setTcId] = useState('inf');
  const [clockSec, setClockSec] = useState<{ w: number; b: number }>({ w: 0, b: 0 });
  const prevPlyRef = useRef(0);

  // Onlayn xona holati
  const [onlineCode, setOnlineCode] = useState('');
  const [joinInput, setJoinInput] = useState('');
  const [onlineStatus, setOnlineStatus] = useState('');
  const [onlineConnected, setOnlineConnected] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState('');
  const [incomingDraw, setIncomingDraw] = useState(false);

  const tc = useMemo(
    () => TIME_CONTROLS.find((t) => t.id === tcId) || TIME_CONTROLS[0],
    [tcId]
  );

  const onlineClientRef = useRef<ReturnType<typeof createArenaOnlineClient> | null>(null);
  const moveListEndRef = useRef<HTMLDivElement | null>(null);

  // Engine hodisalarini tinglash
  useEffect(() => {
    const sync = () => {
      const api = getApi();
      if (api?.getArenaSnapshot) {
        const s = api.getArenaSnapshot() as ArenaSnapshot;
        if (s) setSnap(s);
      }
    };
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent<ArenaSnapshot>).detail;
      if (detail) setSnap(detail);
    };
    window.addEventListener('tamerlane:state', handler);
    const id = window.setTimeout(sync, 450);
    return () => {
      window.removeEventListener('tamerlane:state', handler);
      window.clearTimeout(id);
    };
  }, []);

  // Yurish sodir bo'lganda increment qo'shish va skrollni pastga tushirish
  useEffect(() => {
    const newPly = snap.moveLog.length;
    if (newPly > prevPlyRef.current && tc.baseSec > 0 && tc.incSec > 0) {
      const last = snap.moveLog[newPly - 1];
      if (last) {
        setClockSec((prev) => ({
          ...prev,
          [last.color]: prev[last.color] + tc.incSec
        }));
      }
    } else if (newPly === 0 && prevPlyRef.current > 0 && tc.baseSec > 0) {
      setClockSec({ w: tc.baseSec, b: tc.baseSec });
    }
    prevPlyRef.current = newPly;
    moveListEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [snap.moveLog, tc.baseSec, tc.incSec]);

  // Shaxmat taymeri
  useEffect(() => {
    if (tc.baseSec <= 0 || snap.gameOver || snap.moveLog.length === 0) return;
    const timer = window.setInterval(() => {
      setClockSec((prev) => {
        const turn = snap.currentTurn;
        const nextVal = Math.max(0, prev[turn] - 1);
        if (nextVal === 0 && prev[turn] > 0) {
          getApi()?.declareTimeOut?.(turn);
        }
        return { ...prev, [turn]: nextVal };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [tc.baseSec, snap.currentTurn, snap.gameOver, snap.moveLog.length]);

  // Onlayn klientni yaratish va ?join= havolasini tekshirish
  useEffect(() => {
    const client = createArenaOnlineClient({
      onStatus: (msg: string) => setOnlineStatus(msg),
      onConnected: ({ roomCode, myColor }: { roomCode: string; myColor: 'w' | 'b' }) => {
        setOnlineConnected(true);
        setOnlineCode(roomCode);
        getApi()?.setPlayMode?.('online', { color: myColor, reset: true });
      },
      onDisconnected: (reason: string) => {
        setOnlineConnected(false);
        setOnlineStatus(reason);
      },
      onMessage: (msg: Record<string, unknown>) => {
        const api = getApi();
        if (!api) return;
        if (msg.type === 'move') {
          api.applyOnlineMove?.(msg.fromR, msg.fromC, msg.toR, msg.toC, Boolean(msg.kingSwap));
        } else if (msg.type === 'reset') {
          api.resetChessBoard?.(true, false);
        } else if (msg.type === 'resign') {
          api.resignGame?.(msg.loserColor);
        } else if (msg.type === 'draw_offer') {
          setIncomingDraw(true);
        } else if (msg.type === 'draw_accept') {
          setIncomingDraw(false);
          api.declareDraw?.(t(lang, 'opponentDrawAccepted'));
        }
      }
    });
    onlineClientRef.current = client;

    const params = new URLSearchParams(window.location.search);
    const joinParam = params.get('join');
    if (joinParam) {
      setJoinInput(joinParam.toUpperCase());
      onAutoOpen();
      window.setTimeout(() => {
        client.joinRoom(joinParam);
        getApi()?.setPlayMode?.('online', { color: 'b', reset: true });
      }, 700);
    }

    return () => {
      client.disconnect();
      onlineClientRef.current = null;
    };
  }, [onAutoOpen]);

  // Engine dan onlayn yurishlarni uzatish
  useEffect(() => {
    const api = getApi();
    if (!api?.setOnlineMoveHandler) return;
    api.setOnlineMoveHandler((payload: Record<string, unknown>) => {
      onlineClientRef.current?.send({ type: 'move', ...payload });
    });
  }, [snap.playMode, onlineCode]);

  const handleSelectMode = (mode: 'ai' | 'local' | 'online') => {
    if (mode !== 'online') {
      onlineClientRef.current?.disconnect();
      setOnlineConnected(false);
      setOnlineCode('');
    }
    getApi()?.setPlayMode?.(mode, { reset: mode !== 'online' });
  };

  const handleSelectTc = (control: TimeControl) => {
    setTcId(control.id);
    setClockSec({ w: control.baseSec, b: control.baseSec });
  };

  const handleCreateOnline = async () => {
    getApi()?.setPlayMode?.('online', { color: 'w', reset: true });
    const res = await onlineClientRef.current?.createRoom();
    if (res?.roomCode) {
      setOnlineCode(res.roomCode);
      setJoinInput(res.roomCode);
    }
  };

  const handleJoinOnline = async () => {
    const res = await onlineClientRef.current?.joinRoom(joinInput);
    if (res?.roomCode) {
      setOnlineCode(res.roomCode);
      getApi()?.setPlayMode?.('online', { color: 'b', reset: true });
    }
  };

  const handleCopyInvite = async () => {
    if (!onlineCode) return;
    const url = `${window.location.origin}${window.location.pathname}?join=${encodeURIComponent(onlineCode)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedMsg(t(lang, 'linkCopied'));
    } catch {
      setCopiedMsg(url);
    }
    window.setTimeout(() => setCopiedMsg(''), 2500);
  };

  // 2 ustunli yurishlar jadvali
  const moveRows = useMemo(() => {
    const rows: { num: number; w?: MoveEntry; b?: MoveEntry }[] = [];
    for (let i = 0; i < snap.moveLog.length; i += 2) {
      rows.push({
        num: Math.floor(i / 2) + 1,
        w: snap.moveLog[i],
        b: snap.moveLog[i + 1]
      });
    }
    return rows;
  }, [snap.moveLog]);

  const evalPct = Math.max(8, Math.min(92, 50 + snap.material.diff * 2.4));

  const renderPlayerCard = (side: 'w' | 'b') => {
    const isActive = !snap.gameOver && snap.currentTurn === side;
    const diff = side === 'w' ? snap.material.diff : -snap.material.diff;
    const caps = side === 'w' ? snap.capturedPieces.w : snap.capturedPieces.b;
    const swapAvail = !snap.kingSwapUsed[side];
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
      <div className={`arena-player-card ${isActive ? 'active' : ''}`}>
        <div className="arena-player-left">
          <span className={`arena-avatar ${side === 'b' ? 'black' : ''}`}>
            {side === 'w' ? '♔' : '♚'}
          </span>
          <div className="arena-player-meta">
            <div className="arena-player-name">
              {name}
              {diff > 0 && <span className="arena-mat-badge">+{diff}</span>}
            </div>
            <div className="arena-caps-row">
              {caps.slice(-10).map((t, idx) => (
                <span key={`${t}-${idx}`} className="arena-cap-glyph" title={t}>
                  {PIECE_GLYPH[t] || '•'}
                </span>
              ))}
              {swapAvail && <span className="arena-swap-tag" title={t(lang, 'swapAvailTitle')}>⇄1</span>}
            </div>
          </div>
        </div>
        {tc.baseSec > 0 && (
          <div className={`arena-clock ${isActive ? 'running' : ''} ${clockSec[side] <= 30 ? 'low' : ''}`}>
            {fmtClock(clockSec[side])}
          </div>
        )}
      </div>
    );
  };

  if (!open) return null;

  return (
    <aside id="arena-panel" aria-label={t(lang, 'arenaTitle')}>
      <div className="arena-header">
        <div>
          <div className="arena-kicker">✦ {t(lang, 'arenaKicker')} ✦</div>
          <h3 className="arena-title">{t(lang, 'arenaTitle')}</h3>
        </div>
        <button type="button" className="arena-close" id="btn-arena-close" onClick={onClose} aria-label={t(lang, 'close')}>
          ✕
        </button>
      </div>

      {/* 3 ta o'yin rejimi */}
      <div className="arena-mode-tabs">
        <button
          type="button"
          id="btn-arena-mode-ai"
          className={snap.playMode === 'ai' ? 'active' : ''}
          onClick={() => handleSelectMode('ai')}
        >
          {t(lang, 'modeAi')}
        </button>
        <button
          type="button"
          id="btn-arena-mode-local"
          className={snap.playMode === 'local' ? 'active' : ''}
          onClick={() => handleSelectMode('local')}
        >
          {t(lang, 'modeLocal')}
        </button>
        <button
          type="button"
          id="btn-arena-mode-online"
          className={snap.playMode === 'online' ? 'active' : ''}
          onClick={() => handleSelectMode('online')}
        >
          {t(lang, 'modeOnline')}
        </button>
      </div>

      {/* Rejim sozlamalari */}
      {snap.playMode === 'ai' && (
        <div className="arena-sub-row">
          <span className="arena-sub-label">{t(lang, 'diffLabel')}</span>
          <div className="arena-chip-group">
            {([
              ['easy', t(lang, 'diffEasy')],
              ['medium', t(lang, 'diffMedium')],
              ['hard', t(lang, 'diffHard')]
            ] as const).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                className={`arena-chip ${snap.aiDifficulty === id ? 'active' : ''}`}
                onClick={() => getApi()?.setAiDifficulty?.(id)}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      )}

      {snap.playMode === 'local' && (
        <div className="arena-sub-row">
          <label className="arena-toggle-label">
            <input
              type="checkbox"
              checked={snap.autoFlipLocal}
              onChange={(e) => getApi()?.setAutoFlipLocal?.(e.target.checked)}
            />
            {t(lang, 'autoFlip')}
          </label>
        </div>
      )}

      {snap.playMode === 'online' && (
        <div className="arena-online-box">
          <div className="arena-online-status">
            <span className={`arena-dot ${onlineConnected ? 'on' : ''}`} />
            <span>{onlineStatus || t(lang, 'onlinePrompt')}</span>
          </div>
          <div className="arena-online-actions">
            <button type="button" id="btn-arena-create-room" className="arena-primary-btn" onClick={handleCreateOnline}>
              {t(lang, 'createRoom')}
            </button>
            {onlineCode && (
              <button type="button" id="btn-arena-copy-link" className="arena-chip active" onClick={handleCopyInvite}>
                {t(lang, 'copyLink')}
              </button>
            )}
          </div>
          {onlineCode && (
            <div className="arena-code-badge">
              <span>{t(lang, 'codeLabel')}</span> <strong>{onlineCode}</strong>
            </div>
          )}
          {copiedMsg && <div className="arena-copied">{copiedMsg}</div>}
          <div className="arena-join-row">
            <input
              type="text"
              id="arena-join-input"
              placeholder="TEMUR-1234"
              value={joinInput}
              onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
            />
            <button type="button" id="btn-arena-join-room" className="arena-chip" onClick={handleJoinOnline}>
              {t(lang, 'joinBtn')}
            </button>
          </div>
          {incomingDraw && (
            <div className="arena-draw-offer">
              <span>{t(lang, 'drawOfferMsg')}</span>
              <div>
                <button
                  type="button"
                  className="arena-chip active"
                  onClick={() => {
                    setIncomingDraw(false);
                    onlineClientRef.current?.send({ type: 'draw_accept' });
                    getApi()?.declareDraw?.(t(lang, 'agreedDrawReason'));
                  }}
                >
                  {t(lang, 'acceptBtn')}
                </button>
                <button type="button" className="arena-chip" onClick={() => setIncomingDraw(false)}>
                  {t(lang, 'declineBtn')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Vaqt nazorati (taymer) */}
      <div className="arena-sub-row">
        <span className="arena-sub-label">{t(lang, 'timerLabel')}</span>
        <div className="arena-chip-group">
          {TIME_CONTROLS.map((c) => (
            <button
              key={c.id}
              type="button"
              id={`btn-arena-tc-${c.id}`}
              className={`arena-chip ${tcId === c.id ? 'active' : ''}`}
              onClick={() => handleSelectTc(c)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* O'yinchi kartalari va material chizig'i */}
      {renderPlayerCard(snap.playerColor === 'w' ? 'b' : 'w')}
      <div className="arena-eval-bar" title={t(lang, 'materialTitle')}>
        <div className="arena-eval-white" style={{ width: `${evalPct}%` }} />
      </div>
      {renderPlayerCard(snap.playerColor === 'w' ? 'w' : 'b')}

      {/* 2 ustunli yurishlar tarixi */}
      <div className="arena-movelist-wrap">
        <div className="arena-movelist-head">{t(lang, 'moveListHead')}</div>
        <div className="arena-movelist" id="arena-movelist">
          {moveRows.length === 0 ? (
            <div className="arena-movelist-empty">{t(lang, 'noMovesYet')}</div>
          ) : (
            moveRows.map((row) => (
              <div className="arena-move-row" key={row.num}>
                <span className="arena-move-num">{row.num}.</span>
                <span className="arena-move-cell">{row.w?.text || ''}</span>
                <span className="arena-move-cell">{row.b?.text || ''}</span>
              </div>
            ))
          )}
          <div ref={moveListEndRef} />
        </div>
      </div>

      {/* Tezkor amallar */}
      <div className="arena-toolbar">
        <button
          type="button"
          id="btn-arena-undo"
          className="arena-tool-btn"
          disabled={!snap.canUndo}
          onClick={() => getApi()?.undoLastMove?.()}
          title={t(lang, 'undoTitle')}
        >
          {t(lang, 'undoBtn')}
        </button>
        <button
          type="button"
          id="btn-arena-hint"
          className="arena-tool-btn"
          disabled={snap.gameOver}
          onClick={() => getApi()?.showHintMove?.()}
          title={t(lang, 'hintTitle')}
        >
          {t(lang, 'hintBtn')}
        </button>
        <button
          type="button"
          id="btn-arena-draw"
          className="arena-tool-btn"
          disabled={snap.gameOver}
          onClick={() => {
            if (snap.playMode === 'online' && onlineConnected) {
              onlineClientRef.current?.send({ type: 'draw_offer' });
              setOnlineStatus(t(lang, 'drawSent'));
            } else {
              getApi()?.declareDraw?.(t(lang, 'agreedDrawReason'));
            }
          }}
        >
          {t(lang, 'drawBtn')}
        </button>
        <button
          type="button"
          id="btn-arena-resign"
          className="arena-tool-btn danger"
          disabled={snap.gameOver}
          onClick={() => {
            const loser = snap.playMode === 'online' ? snap.playerColor : snap.currentTurn;
            if (snap.playMode === 'online' && onlineConnected) {
              onlineClientRef.current?.send({ type: 'resign', loserColor: loser });
            }
            getApi()?.resignGame?.(loser);
          }}
        >
          {t(lang, 'resignBtn')}
        </button>
        <button
          type="button"
          id="btn-arena-sound"
          className={`arena-tool-btn ${snap.soundEnabled ? 'active' : ''}`}
          onClick={() => getApi()?.setSoundEnabled?.(!snap.soundEnabled)}
        >
          {snap.soundEnabled ? t(lang, 'soundOn') : t(lang, 'soundOff')}
        </button>
      </div>
    </aside>
  );
}
