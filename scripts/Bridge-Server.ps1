# VakyaCast v2 Cross-Browser Async HTTP Bridge (Port 8765)
# Concurrent multi-request server (inline C# .NET HttpListener pump) so large
# video Range streams NEVER block /sync, /state, /prefs, or video switching!
# Adds POST /upload-background?name=<file> saving directly into ./backgrounds/.
param([switch]$OpenBrowser)

$controlUrl = 'http://127.0.0.1:8765/bible_lower_third_studio.html'
$workspaceRoot = Split-Path -Parent $PSScriptRoot
$baseDir = if (Test-Path (Join-Path $workspaceRoot 'bible_lower_third_studio.html')) { $workspaceRoot } elseif (Test-Path (Join-Path $PSScriptRoot 'bible_lower_third_studio.html')) { $PSScriptRoot } else { 'C:\OBS-VakyaCast' }
$bgDir = Join-Path $baseDir 'backgrounds'
if (!(Test-Path $bgDir)) { try { New-Item -ItemType Directory -Path $bgDir -Force | Out-Null } catch {} }
$prefsFile = Join-Path $baseDir 'vakyacast_prefs.json'

# Disable Windows Console QuickEdit Mode so clicking inside the console NEVER freezes the Bridge!
try {
    $consoleFix = @'
using System;
using System.Runtime.InteropServices;
public static class VakyaCastConsole {
    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern IntPtr GetStdHandle(int nStdHandle);
    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool GetConsoleMode(IntPtr hConsoleHandle, out uint lpMode);
    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool SetConsoleMode(IntPtr hConsoleHandle, uint dwMode);
    public static void DisableQuickEdit() {
        try {
            IntPtr h = GetStdHandle(-10); // STD_INPUT_HANDLE
            uint mode;
            if (GetConsoleMode(h, out mode)) {
                mode &= ~0x0040u; // clear ENABLE_QUICK_EDIT_MODE
                mode |= 0x0080u;  // set ENABLE_EXTENDED_FLAGS
                SetConsoleMode(h, mode);
            }
        } catch {}
    }
}
'@
    if (-not ('VakyaCastConsole' -as [type])) {
        Add-Type -TypeDefinition $consoleFix -Language CSharp
    }
    [VakyaCastConsole]::DisableQuickEdit()
} catch {}

$csharp = @'
using System;
using System.IO;
using System.Net;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Collections.Generic;
using System.Collections.Concurrent;
using System.Linq;

public class VakyaCastAsyncBridge {
    private readonly HttpListener _listener = new HttpListener();
    private readonly string _baseDir;
    private readonly string _fallbackDir;
    private readonly string _bgDir;
    private readonly string _prefsFile;
    private readonly object _stateLock = new object();
    private readonly object _prefsLock = new object();
    private readonly ConcurrentDictionary<int, HttpListenerResponse> _sseClients = new ConcurrentDictionary<int, HttpListenerResponse>();
    private int _sseSeq = 0;
    private string _state = "{\"isLive\":false}";
    private string _prefs = "{}";
    private readonly UTF8Encoding _utf8 = new UTF8Encoding(false);
    private volatile bool _running = false;

    public VakyaCastAsyncBridge(string baseDir, string fallbackDir, string bgDir, string prefsFile) {
        _baseDir = Path.GetFullPath(baseDir);
        _fallbackDir = Path.GetFullPath(fallbackDir);
        _bgDir = Path.GetFullPath(bgDir);
        _prefsFile = prefsFile;
        if (File.Exists(_prefsFile)) {
            try { _prefs = File.ReadAllText(_prefsFile, _utf8); } catch { _prefs = "{}"; }
        }
        if (!Directory.Exists(_bgDir)) {
            try { Directory.CreateDirectory(_bgDir); } catch { }
        }
        _listener.Prefixes.Add("http://localhost:8765/");
        _listener.Prefixes.Add("http://127.0.0.1:8765/");
    }

    public bool TryStart() {
        try {
            int minW, minIO;
            ThreadPool.GetMinThreads(out minW, out minIO);
            if (minW < 32 || minIO < 32) {
                ThreadPool.SetMinThreads(Math.Max(minW, 32), Math.Max(minIO, 32));
            }
            _listener.IgnoreWriteExceptions = true;
            _listener.Start();
            _running = true;
            return true;
        } catch (Exception ex) {
            Console.Error.WriteLine("[Bridge] Start failed: " + ex.Message);
            return false;
        }
    }

    public void RunLoop() {
        while (_running && _listener.IsListening) {
            HttpListenerContext ctx = null;
            try {
                ctx = _listener.GetContext();
            } catch {
                break;
            }
            if (ctx != null) {
                var localCtx = ctx;
                Task.Run(() => HandleRequest(localCtx));
            }
        }
    }

    public void Stop() {
        _running = false;
        try { _listener.Stop(); } catch { }
    }

    private static string JsonEscape(string s) {
        if (s == null) return "";
        return s.Replace("\\", "\\\\").Replace("\"", "\\\"").Replace("\r", "").Replace("\n", "");
    }

    private static string SanitizeFileName(string raw) {
        if (string.IsNullOrWhiteSpace(raw)) return "";
        string name = Path.GetFileName(raw.Trim());
        name = Regex.Replace(name, @"[^a-zA-Z0-9._\-\s]", "_").Trim();
        if (name.Length > 120) name = name.Substring(0, 120);
        return name;
    }

    private static bool IsAllowedMediaExt(string ext) {
        switch (ext.ToLowerInvariant()) {
            case ".mp4": case ".webm": case ".jpg": case ".jpeg": case ".png": case ".webp": case ".svg":
                return true;
            default:
                return false;
        }
    }

    private static string GetMime(string ext) {
        switch (ext.ToLowerInvariant()) {
            case ".json": return "application/json; charset=utf-8";
            case ".js":   return "application/javascript; charset=utf-8";
            case ".mjs":  return "application/javascript; charset=utf-8";
            case ".css":  return "text/css; charset=utf-8";
            case ".mp4":  return "video/mp4";
            case ".webm": return "video/webm";
            case ".png":  return "image/png";
            case ".jpg":
            case ".jpeg": return "image/jpeg";
            case ".webp": return "image/webp";
            case ".svg":  return "image/svg+xml";
            case ".ico":  return "image/x-icon";
            case ".ttf":  return "font/ttf";
            case ".otf":  return "font/otf";
            case ".woff": return "font/woff";
            case ".woff2": return "font/woff2";
            default:      return "text/html; charset=utf-8";
        }
    }

    private void BroadcastSseState(string jsonBody) {
        if (_sseClients.IsEmpty) return;
        string singleLine = (jsonBody ?? "{}").Replace("\r", "").Replace("\n", " ");
        byte[] packet = _utf8.GetBytes("data: " + singleLine + "\n\n");
        foreach (var kv in _sseClients) {
            try {
                var stream = kv.Value.OutputStream;
                stream.Write(packet, 0, packet.Length);
                stream.Flush();
            } catch {
                HttpListenerResponse dead;
                _sseClients.TryRemove(kv.Key, out dead);
                try { kv.Value.Abort(); } catch { }
            }
        }
    }

    private void WriteJson(HttpListenerResponse res, string json, int status = 200) {
        byte[] buf = _utf8.GetBytes(json);
        res.StatusCode = status;
        res.ContentType = "application/json; charset=utf-8";
        res.Headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0";
        res.Headers["Pragma"] = "no-cache";
        res.Headers["Expires"] = "0";
        res.ContentLength64 = buf.Length;
        res.OutputStream.Write(buf, 0, buf.Length);
    }

    private static string ReadBodyCapped(Stream input, int maxBytes) {
        using (var ms = new MemoryStream()) {
            byte[] buf = new byte[16384];
            int total = 0;
            int read;
            while ((read = input.Read(buf, 0, buf.Length)) > 0) {
                total += read;
                if (total > maxBytes) throw new InvalidOperationException("Body exceeds limit");
                ms.Write(buf, 0, read);
            }
            return Encoding.UTF8.GetString(ms.ToArray());
        }
    }

    private void SavePrefsAtomic(string json) {
        try {
            string tmp = _prefsFile + ".tmp";
            File.WriteAllText(tmp, json, _utf8);
            if (File.Exists(_prefsFile)) {
                try { File.Replace(tmp, _prefsFile, null); }
                catch { File.Copy(tmp, _prefsFile, true); File.Delete(tmp); }
            } else {
                File.Move(tmp, _prefsFile);
            }
        } catch { }
    }

    private void HandleRequest(HttpListenerContext ctx) {
        var req = ctx.Request;
        var res = ctx.Response;
        try {
            res.Headers["Access-Control-Allow-Origin"] = "*";
            res.Headers["Access-Control-Allow-Methods"] = "GET, POST, DELETE, OPTIONS";
            res.Headers["Access-Control-Allow-Headers"] = "Content-Type, Range, X-File-Name, Cache-Control, Pragma";
            res.Headers["Access-Control-Allow-Private-Network"] = "true";

            if (req.HttpMethod == "OPTIONS") {
                res.StatusCode = 204;
                res.ContentLength64 = 0;
                return;
            }

            string path = req.Url.AbsolutePath;

            if (path == "/health") {
                WriteJson(res, "{\"ok\":true,\"version\":2,\"async\":true,\"pna\":true,\"bgDir\":\"" + JsonEscape(_bgDir) + "\"}");
                return;
            }

            if (path == "/events") {
                res.StatusCode = 200;
                res.ContentType = "text/event-stream; charset=utf-8";
                res.Headers["Cache-Control"] = "no-store, no-cache, must-revalidate";
                res.Headers["X-Accel-Buffering"] = "no";
                res.SendChunked = true;
                int id = Interlocked.Increment(ref _sseSeq);
                _sseClients[id] = res;
                try {
                    byte[] hello = _utf8.GetBytes(": connected\n\n");
                    res.OutputStream.Write(hello, 0, hello.Length);
                    res.OutputStream.Flush();
                    while (_running) {
                        Thread.Sleep(15000);
                        byte[] ka = _utf8.GetBytes(": keepalive\n\n");
                        res.OutputStream.Write(ka, 0, ka.Length);
                        res.OutputStream.Flush();
                    }
                } catch {
                } finally {
                    HttpListenerResponse removed;
                    _sseClients.TryRemove(id, out removed);
                    try { res.OutputStream.Close(); } catch { }
                    try { res.Close(); } catch { }
                }
                return;
            }

            if (path == "/sync" && req.HttpMethod == "POST") {
                string body = ReadBodyCapped(req.InputStream, 20 * 1024 * 1024);
                lock (_stateLock) { _state = body; }
                BroadcastSseState(body);
                WriteJson(res, "{\"ok\":true}");
                return;
            }

            if (path == "/state") {
                string snap;
                lock (_stateLock) { snap = _state; }
                WriteJson(res, snap);
                return;
            }

            if (path == "/prefs" && req.HttpMethod == "POST") {
                string body = ReadBodyCapped(req.InputStream, 10 * 1024 * 1024);
                lock (_prefsLock) {
                    _prefs = body;
                    SavePrefsAtomic(_prefs);
                }
                WriteJson(res, "{\"ok\":true}");
                return;
            }

            if (path == "/prefs") {
                string snap;
                lock (_prefsLock) { snap = _prefs; }
                WriteJson(res, snap);
                return;
            }

            if (path == "/backgrounds-list" || path == "/backgrounds" || path == "/backgrounds/") {
                var sb = new StringBuilder();
                sb.Append("[");
                if (Directory.Exists(_bgDir)) {
                    var files = Directory.GetFiles(_bgDir)
                        .Select(f => new FileInfo(f))
                        .Where(fi => IsAllowedMediaExt(fi.Extension))
                        .OrderBy(fi => fi.Name)
                        .ToList();
                    for (int i = 0; i < files.Count; i++) {
                        var fi = files[i];
                        string kind = (fi.Extension.Equals(".mp4", StringComparison.OrdinalIgnoreCase) || fi.Extension.Equals(".webm", StringComparison.OrdinalIgnoreCase)) ? "video" : "image";
                        string url = "/backgrounds/" + Uri.EscapeDataString(fi.Name);
                        if (i > 0) sb.Append(",");
                        sb.Append("{\"name\":\"").Append(JsonEscape(fi.Name))
                          .Append("\",\"url\":\"").Append(JsonEscape(url))
                          .Append("\",\"kind\":\"").Append(kind)
                          .Append("\",\"size\":").Append(fi.Length).Append("}");
                    }
                }
                sb.Append("]");
                WriteJson(res, sb.ToString());
                return;
            }

            if (path == "/upload-background" && req.HttpMethod == "POST") {
                string rawName = req.QueryString["name"];
                if (string.IsNullOrEmpty(rawName)) rawName = req.Headers["X-File-Name"];
                string safeName = SanitizeFileName(rawName);
                string ext = Path.GetExtension(safeName);
                if (string.IsNullOrEmpty(safeName) || !IsAllowedMediaExt(ext)) {
                    WriteJson(res, "{\"ok\":false,\"error\":\"Invalid file name or unsupported extension\"}", 400);
                    return;
                }
                if (!Directory.Exists(_bgDir)) Directory.CreateDirectory(_bgDir);
                string destPath = Path.GetFullPath(Path.Combine(_bgDir, safeName));
                if (!destPath.StartsWith(_bgDir, StringComparison.OrdinalIgnoreCase)) {
                    WriteJson(res, "{\"ok\":false,\"error\":\"Path blocked\"}", 403);
                    return;
                }
                long written = 0;
                const long maxBytes = 250L * 1024L * 1024L; // 250 MB safety cap
                using (var fs = new FileStream(destPath, FileMode.Create, FileAccess.Write, FileShare.None)) {
                    byte[] buf = new byte[65536];
                    int read;
                    while ((read = req.InputStream.Read(buf, 0, buf.Length)) > 0) {
                        written += read;
                        if (written > maxBytes) throw new InvalidOperationException("File exceeds 250 MB limit");
                        fs.Write(buf, 0, read);
                    }
                }
                string kind = (ext.Equals(".mp4", StringComparison.OrdinalIgnoreCase) || ext.Equals(".webm", StringComparison.OrdinalIgnoreCase)) ? "video" : "image";
                string url = "/backgrounds/" + Uri.EscapeDataString(safeName);
                WriteJson(res, "{\"ok\":true,\"name\":\"" + JsonEscape(safeName) + "\",\"url\":\"" + JsonEscape(url) + "\",\"kind\":\"" + kind + "\",\"size\":" + written + "}");
                return;
            }

            if (path == "/favicon.ico") {
                string icoPath = Path.Combine(_baseDir, "assets", "vakyacast_studio.ico");
                if (File.Exists(icoPath)) {
                    byte[] icoBytes = File.ReadAllBytes(icoPath);
                    res.ContentType = "image/x-icon";
                    res.ContentLength64 = icoBytes.Length;
                    res.OutputStream.Write(icoBytes, 0, icoBytes.Length);
                } else {
                    res.StatusCode = 204;
                }
                return;
            }

            // Static file serving with strict root sandbox & Range streaming
            string rawRel = Uri.UnescapeDataString(path.TrimStart('/')).Replace('/', Path.DirectorySeparatorChar);
            if (string.IsNullOrEmpty(rawRel)) rawRel = "bible_lower_third_studio.html";

            string file = Path.GetFullPath(Path.Combine(_baseDir, rawRel));
            bool inBase = file.StartsWith(_baseDir, StringComparison.OrdinalIgnoreCase);
            if (!inBase || !File.Exists(file)) {
                string alt = Path.GetFullPath(Path.Combine(_fallbackDir, rawRel));
                if (alt.StartsWith(_fallbackDir, StringComparison.OrdinalIgnoreCase) && File.Exists(alt)) {
                    file = alt;
                } else {
                    res.StatusCode = 404;
                    return;
                }
            }

            string fileExt = Path.GetExtension(file);
            res.ContentType = GetMime(fileExt);
            res.Headers.Add("Accept-Ranges", "bytes");
            res.Headers.Add("Cache-Control", "no-cache");

            using (var fs = new FileStream(file, FileMode.Open, FileAccess.Read, FileShare.ReadWrite)) {
                long total = fs.Length;
                string rangeHdr = req.Headers["Range"];
                const long chunkCap = 4194304L; // 4 MB cap per HTTP 206 chunk

                if (!string.IsNullOrEmpty(rangeHdr)) {
                    var m = Regex.Match(rangeHdr, @"bytes=(\d+)-(\d*)");
                    if (m.Success) {
                        long start = long.Parse(m.Groups[1].Value);
                        long reqEnd = !string.IsNullOrEmpty(m.Groups[2].Value)
                            ? Math.Min(long.Parse(m.Groups[2].Value), total - 1)
                            : (total - 1);
                        long end = Math.Min(reqEnd, start + chunkCap - 1);
                        if (start >= total || start < 0) {
                            res.StatusCode = 416;
                            res.Headers.Add("Content-Range", "bytes */" + total);
                            return;
                        }
                        long len = end - start + 1;
                        res.StatusCode = 206;
                        res.Headers.Add("Content-Range", "bytes " + start + "-" + end + "/" + total);
                        res.ContentLength64 = len;
                        fs.Seek(start, SeekOrigin.Begin);
                        byte[] buf = new byte[65536];
                        long remaining = len;
                        while (remaining > 0) {
                            int toRead = (int)Math.Min(buf.Length, remaining);
                            int read = fs.Read(buf, 0, toRead);
                            if (read <= 0) break;
                            res.OutputStream.Write(buf, 0, read);
                            remaining -= read;
                        }
                        return;
                    }
                }

                res.ContentLength64 = total;
                byte[] fbuf = new byte[65536];
                int fread;
                while ((fread = fs.Read(fbuf, 0, fbuf.Length)) > 0) {
                    res.OutputStream.Write(fbuf, 0, fread);
                }
            }
        } catch {
            // Normal client abort during seek/scrub/reload — ignore cleanly
        } finally {
            try { res.Close(); } catch { }
        }
    }
}
'@

if (-not ('VakyaCastAsyncBridge' -as [type])) {
    Add-Type -TypeDefinition $csharp -Language CSharp -ReferencedAssemblies 'System.Core'
}

$bridge = New-Object VakyaCastAsyncBridge($baseDir, $PSScriptRoot, $bgDir, $prefsFile)
if (-not $bridge.TryStart()) {
    Write-Host '[INFO] VakyaCast HTTP Bridge is already running on Port 8765.' -ForegroundColor Yellow
    if ($OpenBrowser) {
        Write-Host '[INFO] Opening Control Studio in your browser...' -ForegroundColor Green
        Start-Process $controlUrl
    }
    exit 0
}

Write-Host '[READY] VakyaCast v2 Async Bridge (Concurrent Range + Upload)' -ForegroundColor Green
Write-Host '[READY] Control URL:     http://127.0.0.1:8765/bible_lower_third_studio.html' -ForegroundColor Green
Write-Host '[READY] OBS Overlay URL: http://127.0.0.1:8765/bible_lower_third_studio.html?mode=overlay' -ForegroundColor Cyan
Write-Host '[READY] Stage Monitor:   http://127.0.0.1:8765/bible_lower_third_studio.html?mode=stage' -ForegroundColor Magenta
Write-Host ("[READY] Backgrounds Dir: " + $bgDir) -ForegroundColor DarkCyan
if ($OpenBrowser) {
    Start-Process $controlUrl
}

try {
    $bridge.RunLoop()
} finally {
    $bridge.Stop()
}
