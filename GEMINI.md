# VakyaCast LT — Gemini Agent Rules Pointer

**Single Source of Truth:** Read [AGENTS.md](./AGENTS.md) first (<180 lines).

Load only the domain specs relevant to your task:
- **Broadcast Overlay / Shaders / Video:** `.cursor/rules/01-broadcast-overlay.mdc`
- **Studio / OBS Dock UI (Apple HIG + Material 3):** `.cursor/rules/02-studio-operator-ui.mdc` + `docs/blueprint/DESIGN.md`
- **Bridge Server / Sync / OBS WebSocket:** `.cursor/rules/03-sync-bridge-obs.mdc`
- **Bible / Lyrics / Telugu Typography:** `.cursor/rules/04-telugu-typography.mdc`
- **Testing / Self-Audit / VQA:** `.cursor/rules/05-testing-and-qa.mdc`
- **State Models, FSMs & Decisions:** `docs/blueprint/Data_models.md` + `docs/adr/`

> Never duplicate rules here. Update `AGENTS.md` or the matching `.cursor/rules/*.mdc` file instead.
