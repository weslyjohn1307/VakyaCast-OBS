# Security Policy

## Local-Only Offline Architecture
VakyaCast LT runs 100% locally on the church broadcast computer with zero cloud backend, zero user telemetry, and zero external runtime dependencies during live services.

## Local Bridge (`scripts/Bridge-Server.ps1`)
- Binds strictly to loopback (`http://127.0.0.1:8765/` and `http://localhost:8765/`) — never exposed to public network interfaces.
- Enforces file extension allowlists (`.mp4`, `.webm`, `.jpg`, `.jpeg`, `.png`, `.webp`, `.svg`) and sanitized filenames on `POST /upload-background`.
- Persists preferences atomically (`vakyacast_prefs.json.tmp` → `File.Replace`).

## OBS WebSocket 5.x Credentials
- Store OBS WebSocket passwords only in local browser storage / local `vakyacast_prefs.json` (gitignored / never committed to Git).
- Never commit API keys, `.env` files, or personal machine paths — enforced automatically by `scripts/Audit-Architecture.mjs`.
