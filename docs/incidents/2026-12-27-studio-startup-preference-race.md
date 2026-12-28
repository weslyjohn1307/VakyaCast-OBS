# Studio Startup Preference Race
- Symptom: first Present during startup aired the stale local verse while the reference field still showed the default verse.
- Cause: the Studio boot loader dismissed before asynchronous IndexedDB and Bridge preference hydration completed.
- Fix: hold the loader until preference hydration settles and reject presentation actions while the startup gate is locked.
- Regression: Tier 4 E2E delays Bridge prefs, seeds stale local John 3:16, and verifies no live overlay before John 15:4 hydrates.
- Verification: full self-audit passed 7/7 stages and visible Chrome Studio/overlay/stage rehearsal passed on 2026-12-27.
