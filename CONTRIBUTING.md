# Contributing to AKH • Amir Temur Shaxmati

Thank you for your interest in improving **Amir Temur Shaxmati (Shatranji Kabir)**!

## Requirements

- **Node.js** 20+ (CI uses Node 22)
- Modern WebGL-capable browser (Chrome, Edge, Firefox, Safari)

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000/`.

## Project Structure

```text
src/
├── App.tsx                 # Top HUD, Rules & History modal, 2D/3D switcher
├── ArenaPanel.tsx          # Chess.com-style Game Panel (Bot, Local, Online, Timers)
├── Board2D.tsx             # 2D SVG board with drag-and-drop, 3 themes & hint arrows
├── i18n.ts                 # UZ / RU / EN translations & Shatranji Kabir history
├── tamerlaneRules.js       # Pure 10×11 + 2 Citadels game rules engine
├── tamerlanePieces.js      # 12 custom-sculpted 3D Timurid warrior pieces
├── samarkandPalace.js      # Samarkand palace, GLSL fire, lanterns & Zarhal rim
├── wizardChessEngine.js    # Three.js renderer, camera, AI & move choreography
├── arenaOnline.js          # Serverless BroadcastChannel + PeerJS P2P client
├── chessAudio.js           # Synthesized Web Audio chess sound effects
└── styles.css              # Samarkand navy/gold/turquoise UI styling
test/
├── applet.test.mjs         # HUD integrity & GLB asset checks
└── tamerlaneRules.test.mjs # Core Tamerlane Chess rule tests
```

## Before Opening a Pull Request

1. Never commit secrets, `.env` files, `node_modules/`, or `dist/`.
2. Run all checks locally:
   ```bash
   node --test test/applet.test.mjs test/tamerlaneRules.test.mjs
   npm run lint
   npm run build
   ```
3. Keep all 3 languages (`uz`, `ru`, `en`) updated in `src/i18n.ts` whenever adding UI text.
