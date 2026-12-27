# VakyaCast LT — Sunday Live Emergency Recovery Runbook (1-Page)

> **Stay calm.** Every broadcast failure below recovers in **< 15 seconds** without restarting OBS Studio.

## 1. Wrong Graphic Stuck on Church TV (Immediate Panic Clear)
1. Click inside VakyaCast Studio/Dock and press **`Escape`** once.
2. That atomically clears Bible + Lyrics + Media + Title and returns OBS to `Center Stage`.
3. If OBS WebSocket is disconnected, manually click `Center Stage` in OBS Scenes.

## 2. Chrome Studio Clicks Not Updating OBS Overlay (Bridge Disconnected)
1. Check the header status dot: if red/offline, double-click **`VakyaCast Bridge`** on the Desktop (or run `C:\OBS-VakyaCast\Start-Browser-To-OBS-Bridge.bat`).
2. Verify in Chrome: open `http://127.0.0.1:8765/health` → must show `{"ok":true,"version":2,"async":true,"pna":true}`.
3. **Fallback (Zero-Bridge):** Operate directly inside the **OBS Custom Browser Dock (`Bible`)** — it syncs over same-process `BroadcastChannel` even if the Bridge is off!

## 3. OBS Overlay Looks Blank or Frozen
1. In OBS Sources, right-click **`VakyaCast Bible Overlay`** → **Properties** → click **`Refresh cache of current page`**.
2. Confirm URL is `file:///C:/OBS-VakyaCast/bible_lower_third_studio.html?mode=overlay`, Width `1920`, Height `1080`, **`Shutdown source when not visible` = UNCHECKED**, **`Refresh browser when scene becomes active` = UNCHECKED**.
3. Press **`PRESENT`** (`Enter`) in Studio (remember: overlay boots safely hidden until a live command fires!).

## 4. OBS Encoding Lag / High GPU Load
1. Switch backdrop from heavy custom video to **Sanctuary Matte / Solid** or **Low-Motion Shader** in `Look` tab.
2. Confirm opaque videos use blend mode **`Normal`** (automatically pauses hidden WebGL behind the video).
3. Close any duplicate extra browser preview tabs open to `?mode=overlay`.

## 5. OBS WebSocket Shows `Auth Required (4009)`
1. In OBS: **Tools → WebSocket Server Settings → Show Connect Info** → copy Server Password.
2. In VakyaCast: **`Tools ▾ → OBS Settings`** → paste password → click **Connect**.

## 6. Emergency Rollback to Clean Installed Build
Run from `d:\Vakya_Cast` (or church repo copy):
```powershell
git log -n 5 --oneline
scripts\Setup-VakyaCast-OBS.bat --no-pause
```
Then refresh the OBS Browser Source cache once.
