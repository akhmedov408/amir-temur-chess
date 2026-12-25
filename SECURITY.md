# Security & Privacy Policy (Xavfsizlik va Maxfiylik)

**AKH • Amir Temur Shaxmati (Shatranji Kabir)** is designed with a **zero-secret, client-side static architecture**.

## Security Guarantees

- **No API Keys or Secrets:** The repository contains zero API keys, server tokens, passwords, or database credentials. The unused `@google/genai` package has been removed from `package.json`.
- **No Backend Database or User Tracking:** All game state, preferences (`language`, `2D theme`), and local room state remain strictly inside the user's browser (`localStorage` / memory).
- **Serverless Multiplayer:** Online play uses browser-native `BroadcastChannel` (same browser tabs) and peer-to-peer WebRTC (`PeerJS`). Room codes (`TEMUR-XXXX`) are ephemeral session identifiers with no account data.
- **GitHub Safeguards:** `.gitignore` blocks `.env`, `.env.*`, `*.pem`, `*.key`, `*.secret*`, and `secrets/`.

## Supported Versions

| Version | Supported |
| --- | --- |
| `1.x` (`main`) | ✅ Active |

## Reporting a Vulnerability

If you discover a security issue or unintended exposure, please **do not post sensitive details publicly**. Report it privately via:
- GitHub Security Advisories: `Security → Advisories → Report a vulnerability` on this repository.
