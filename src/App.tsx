import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { initAmirTemurChess } from './amirTemurEngine.js';
import ArenaPanel from './ArenaPanel';
import Board2D from './Board2D';
import { Lang, getRulesPieces, getSavedLang, saveLang, t } from './i18n.ts';

function getApi() {
  return (window as unknown as { amirTemurChess?: Record<string, (...args: unknown[]) => unknown> }).amirTemurChess;
}

export default function App() {
  const initializedRef = useRef(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [rulesTab, setRulesTab] = useState<'rules' | 'history'>('rules');
  const [arenaOpen, setArenaOpen] = useState(false);
  const [lang, setLang] = useState<Lang>(() => getSavedLang());
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const handleAutoOpenArena = useCallback(() => setArenaOpen(true), []);

  const rulesPieces = useMemo(() => getRulesPieces(lang), [lang]);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    initAmirTemurChess();
  }, []);

  useEffect(() => {
    saveLang(lang);
    document.documentElement.lang = lang;
    getApi()?.setLanguage?.(lang);
  }, [lang]);

  useEffect(() => {
    getApi()?.setRenderPaused?.(viewMode === '2d');
  }, [viewMode]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileSheetOpen(false);
        setRulesOpen(false);
      }
    };
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setMobileSheetOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleRestoreUI = () => {
    const api = getApi();
    if (api?.toggleUI) {
      api.toggleUI(false);
    } else {
      document.body.classList.remove('cinematic-ui-hidden');
      const btnHide = document.getElementById('btn-hide-ui');
      if (btnHide) btnHide.textContent = t(lang, 'hideUI');
    }
  };

  return (
    <>
      <div id="loading-overlay">
        <div className="loader-title">{t(lang, 'brandTitle')}</div>
        <div className="loader-bar-wrap">
          <div className="loader-bar" id="loader-bar"></div>
        </div>
        <div id="loader-text">{t(lang, 'loaderText')}</div>
      </div>

      <div id="canvas-container" style={viewMode === '2d' ? { visibility: 'hidden', pointerEvents: 'none' } : undefined}></div>

      {viewMode === '2d' && <Board2D lang={lang} arenaOpen={arenaOpen} />}

      <button
        type="button"
        className="hud-btn mobile-only-restore-ui"
        id="btn-mobile-show-ui"
        onClick={handleRestoreUI}
        title={t(lang, 'showUITitle')}
      >
        {t(lang, 'showUI')}
      </button>

      <div id="hud-top">
        <div className="hud-group" id="hud-left">
          <div className="brand-pill">
            <span className="akh-badge" title={t(lang, 'akhBadge')}>AKH</span>
            <span className="brand-title">{t(lang, 'brandTitle')}</span>
            <span className="mode-badge brand-sub">{t(lang, 'brandSub')}</span>
          </div>
          <div className="status-pill" id="status-pill">
            <span className="turn-dot" id="turn-dot"></span>
            <span id="turn-text">{t(lang, 'whiteToMove')}</span>
            <span className="mode-badge" id="mode-badge">{t(lang, 'youWhite')}</span>
          </div>
          <div className="lang-switcher" id="lang-switcher" role="group" aria-label="Language">
            {(['uz', 'ru', 'en'] as const).map((code) => (
              <button
                key={code}
                type="button"
                id={`btn-lang-${code}`}
                className={`lang-pill ${lang === code ? 'active' : ''}`}
                onClick={() => setLang(code)}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          className={`hud-btn mobile-controls-trigger ${mobileSheetOpen ? 'active' : ''}`}
          id="btn-mobile-controls"
          aria-expanded={mobileSheetOpen}
          aria-controls="hud-right"
          onClick={() => setMobileSheetOpen((prev) => !prev)}
        >
          {mobileSheetOpen ? t(lang, 'close') : t(lang, 'controls')}
        </button>

        <div
          className={`mobile-sheet-backdrop ${mobileSheetOpen ? 'open' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            setMobileSheetOpen(false);
          }}
          aria-hidden="true"
        ></div>

        <div
          className={`hud-group ${mobileSheetOpen ? 'mobile-sheet-open' : ''}`}
          id="hud-right"
        >
          <div
            className="mobile-sheet-handle-wrap"
            onClick={(e) => {
              e.stopPropagation();
              setMobileSheetOpen(false);
            }}
            aria-hidden="true"
          >
            <div className="mobile-sheet-handle"></div>
          </div>

          <div className="mobile-sheet-header">
            <span className="mobile-sheet-title">{t(lang, 'controls')}</span>
            <button
              type="button"
              className="mobile-sheet-close"
              id="btn-mobile-sheet-close"
              onClick={(e) => {
                e.stopPropagation();
                setMobileSheetOpen(false);
              }}
              aria-label={t(lang, 'close')}
            >
              {t(lang, 'closeX')}
            </button>
          </div>

          <div className="mobile-sheet-section-label">{t(lang, 'gameActions')}</div>

          <button
            type="button"
            className={`hud-btn view-mode-btn ${viewMode === '2d' ? 'active' : ''}`}
            id="btn-view-mode"
            title={t(lang, 'viewToggleTitle')}
            onClick={() => {
              setMobileSheetOpen(false);
              setViewMode((prev) => (prev === '3d' ? '2d' : '3d'));
            }}
          >
            {viewMode === '3d' ? `⊞ ${t(lang, 'view2D')}` : `◈ ${t(lang, 'view3D')}`}
          </button>
          <button
            className={`hud-btn ${arenaOpen ? 'active' : ''}`}
            id="btn-arena"
            title={t(lang, 'arenaBtnTitle')}
            onClick={() => {
              setMobileSheetOpen(false);
              setArenaOpen((prev) => !prev);
            }}
          >
            {t(lang, 'arenaBtn')}
          </button>
          <button
            className="hud-btn"
            id="btn-rules"
            title={t(lang, 'rulesBtnTitle')}
            onClick={() => {
              setMobileSheetOpen(false);
              setRulesOpen(true);
            }}
          >
            {t(lang, 'rulesBtn')}
          </button>
          <button
            className="hud-btn"
            id="btn-side-toggle"
            title={t(lang, 'sideToggleTitle')}
            onClick={() => setMobileSheetOpen(false)}
          >
            {t(lang, 'playBlack')}
          </button>
          <button
            className="hud-btn"
            id="btn-ai-move"
            title={t(lang, 'aiMoveTitle')}
            onClick={() => setMobileSheetOpen(false)}
          >
            {t(lang, 'aiMoveBtn')}
          </button>
          <button
            className="hud-btn"
            id="btn-reset"
            title={t(lang, 'newGameTitle')}
            onClick={() => setMobileSheetOpen(false)}
          >
            {t(lang, 'newGame')}
          </button>

          <div className="hud-divider" aria-hidden="true"></div>
          <div className="mobile-sheet-section-label">
            <span>{t(lang, 'camAngles')}</span>
            <span className="mobile-sheet-section-sub">{t(lang, 'camAnglesSub')}</span>
          </div>

          <button
            className="hud-btn active"
            id="btn-cam-player"
            title={t(lang, 'camPlayerTitle')}
            style={viewMode === '2d' ? { display: 'none' } : undefined}
          >
            {t(lang, 'camPlayer')}
          </button>
          <button
            className="hud-btn"
            id="btn-cam-top"
            title={t(lang, 'camTopTitle')}
            style={viewMode === '2d' ? { display: 'none' } : undefined}
          >
            {t(lang, 'camTop')}
          </button>
          <button
            className="hud-btn"
            id="btn-cam-side"
            title={t(lang, 'camSideTitle')}
            style={viewMode === '2d' ? { display: 'none' } : undefined}
          >
            {t(lang, 'camSide')}
          </button>
          <button
            className="hud-btn"
            id="btn-cam-wide"
            title={t(lang, 'camWideTitle')}
            style={viewMode === '2d' ? { display: 'none' } : undefined}
          >
            {t(lang, 'camWide')}
          </button>

          <div className="hud-divider" aria-hidden="true"></div>
          <div className="mobile-sheet-section-label">{t(lang, 'displaySection')}</div>

          <button
            className="hud-btn"
            id="btn-hide-ui"
            title={t(lang, 'hideUITitle')}
            onClick={() => setMobileSheetOpen(false)}
          >
            {t(lang, 'hideUI')}
          </button>

          <div
            className="mobile-sheet-hint"
            dangerouslySetInnerHTML={{ __html: t(lang, 'touchHint') }}
          />
        </div>
      </div>

      <div id="hud-bottom">
        <div className="bottom-left-stack">
          <div className="piece-info-pill" id="piece-info-pill">
            {t(lang, 'defaultPieceInfo')}
          </div>
          <div
            className="hint-pill"
            id="controls-hint"
            dangerouslySetInnerHTML={{
              __html: t(lang, viewMode === '2d' ? 'desktopHint2D' : 'desktopHint')
            }}
          />
        </div>
        <div className="captured-pill" id="captured-tray"></div>
      </div>

      <ArenaPanel
        open={arenaOpen}
        lang={lang}
        onClose={() => setArenaOpen(false)}
        onAutoOpen={handleAutoOpenArena}
      />

      {rulesOpen && (
        <div
          id="rules-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rules-modal-title"
          onClick={() => setRulesOpen(false)}
        >
          <div className="rules-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="rules-header">
              <div>
                <div className="rules-kicker">✦ {t(lang, 'rulesKicker')} ✦</div>
                <h2 id="rules-modal-title">{t(lang, 'rulesTitle')}</h2>
              </div>
              <button
                type="button"
                className="rules-close-btn"
                id="btn-rules-close"
                onClick={() => setRulesOpen(false)}
                aria-label={t(lang, 'close')}
              >
                ✕
              </button>
            </div>

            <div className="rules-tabs" role="tablist">
              <button
                type="button"
                id="btn-rules-tab-rules"
                role="tab"
                aria-selected={rulesTab === 'rules'}
                className={`rules-tab-btn ${rulesTab === 'rules' ? 'active' : ''}`}
                onClick={() => setRulesTab('rules')}
              >
                {t(lang, 'tabRules')}
              </button>
              <button
                type="button"
                id="btn-rules-tab-history"
                role="tab"
                aria-selected={rulesTab === 'history'}
                className={`rules-tab-btn ${rulesTab === 'history' ? 'active' : ''}`}
                onClick={() => setRulesTab('history')}
              >
                {t(lang, 'tabHistory')}
              </button>
            </div>

            {rulesTab === 'rules' ? (
              <>
                <div className="rules-specials">
                  <div className="rules-special-card">
                    <strong>{t(lang, 'ruleCitadelTitle')}</strong>
                    <span>{t(lang, 'ruleCitadelDesc')}</span>
                  </div>
                  <div className="rules-special-card">
                    <strong>{t(lang, 'ruleStaleTitle')}</strong>
                    <span>{t(lang, 'ruleStaleDesc')}</span>
                  </div>
                  <div className="rules-special-card">
                    <strong>{t(lang, 'ruleSwapTitle')}</strong>
                    <span>{t(lang, 'ruleSwapDesc')}</span>
                  </div>
                  <div className="rules-special-card">
                    <strong>{t(lang, 'rulePromoTitle')}</strong>
                    <span>{t(lang, 'rulePromoDesc')}</span>
                  </div>
                </div>

                <div className="rules-grid">
                  {rulesPieces.map((item) => (
                    <div className="rules-piece-row" key={item.id}>
                      <span
                        className="rules-swatch"
                        style={{ background: item.color, boxShadow: `0 0 8px ${item.color}80` }}
                      />
                      <div>
                        <div className="rules-piece-name">{item.name}</div>
                        <div className="rules-piece-desc">{item.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="rules-history-grid">
                {(['1', '2', '3', '4'] as const).map((n) => (
                  <div className={`rules-history-card ${n === '4' ? 'highlight' : ''}`} key={n}>
                    <div className="rules-history-num">0{n}</div>
                    <div>
                      <h3 className="rules-history-title">{t(lang, `hist${n}Title`)}</h3>
                      <p className="rules-history-body">{t(lang, `hist${n}Body`)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="rules-footer-credit">
              ✦ {t(lang, 'rulesFooterCredit')} ✦
            </div>
          </div>
        </div>
      )}

      <div id="checkmate-overlay" role="status" aria-live="polite">
        <div className="checkmate-banner">
          <div className="checkmate-ornament">✦ &nbsp; {t(lang, 'bannerKicker')} &nbsp; ✦</div>
          <div className="checkmate-crown" id="checkmate-crown">♔</div>
          <div className="checkmate-title" id="checkmate-title">{t(lang, 'checkmateTitle')}</div>
          <div className="checkmate-rule"></div>
          <div className="checkmate-subtitle" id="checkmate-subtitle">
            {t(lang, 'whiteSide')} {t(lang, 'winWord')}
          </div>
          <div className="checkmate-actions">
            <button className="checkmate-btn" id="btn-checkmate-replay">
              {t(lang, 'replayBtn')}
            </button>
            <button className="checkmate-btn" id="btn-checkmate-newgame">
              {t(lang, 'newGame')}
            </button>
            <button className="checkmate-btn secondary" id="btn-checkmate-dismiss">
              {t(lang, 'close')}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
