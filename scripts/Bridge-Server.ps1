# VakyaCast Cross-Browser HTTP Sync Bridge (Port 8765) — /sync, /state, /prefs, /backgrounds-list & static files
param([switch]$OpenBrowser)

$controlUrl = 'http://127.0.0.1:8765/bible_lower_third_studio.html'
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add('http://localhost:8765/')
$l.Prefixes.Add('http://127.0.0.1:8765/')
try {
    $l.Start()
} catch {
    Write-Host '[INFO] VakyaCast HTTP Bridge is already running on Port 8765.' -ForegroundColor Yellow
    if ($OpenBrowser) {
        Write-Host '[INFO] Opening Control Studio in your browser...' -ForegroundColor Green
        Start-Process $controlUrl
    }
    exit 0
}

$baseDir = if (Test-Path (Join-Path $PSScriptRoot 'bible_lower_third_studio.html')) { $PSScriptRoot } else { 'C:\OBS-VakyaCast' }
$bgDir = Join-Path $baseDir 'backgrounds'
if (!(Test-Path $bgDir)) { try { New-Item -ItemType Directory -Path $bgDir -Force | Out-Null } catch {} }

$state = '{"isLive":false}'
$prefsFile = Join-Path $baseDir 'vakyacast_prefs.json'
$prefs = if (Test-Path $prefsFile) { [System.IO.File]::ReadAllText($prefsFile) } else { '{}' }
$utf8 = New-Object System.Text.UTF8Encoding($false)

Write-Host '[READY] Control URL:     http://127.0.0.1:8765/bible_lower_third_studio.html' -ForegroundColor Green
Write-Host '[READY] OBS Overlay URL: http://127.0.0.1:8765/bible_lower_third_studio.html?mode=overlay' -ForegroundColor Cyan
Write-Host ("[READY] Backgrounds Dir: " + $bgDir) -ForegroundColor DarkCyan
if ($OpenBrowser) {
    Start-Process $controlUrl
}

while ($l.IsListening) {
    $ctx = $l.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response
    $res.Headers.Add('Access-Control-Allow-Origin', '*')
    $res.Headers.Add('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    $res.Headers.Add('Access-Control-Allow-Headers', 'Content-Type, Range')

    if ($req.HttpMethod -eq 'OPTIONS') {
        $res.StatusCode = 200
        $res.Close()
        continue
    }

    if ($req.Url.AbsolutePath -eq '/sync' -and $req.HttpMethod -eq 'POST') {
        $sr = New-Object System.IO.StreamReader($req.InputStream, [System.Text.Encoding]::UTF8)
        $state = $sr.ReadToEnd()
        $buf = $utf8.GetBytes('{"ok":true}')
        $res.ContentType = 'application/json'
        $res.OutputStream.Write($buf, 0, $buf.Length)
        $res.Close()
        continue
    }
    if ($req.Url.AbsolutePath -eq '/state') {
        $buf = $utf8.GetBytes($state)
        $res.ContentType = 'application/json'
        $res.OutputStream.Write($buf, 0, $buf.Length)
        $res.Close()
        continue
    }
    if ($req.Url.AbsolutePath -eq '/prefs' -and $req.HttpMethod -eq 'POST') {
        $sr = New-Object System.IO.StreamReader($req.InputStream, [System.Text.Encoding]::UTF8)
        $prefs = $sr.ReadToEnd()
        try { [System.IO.File]::WriteAllText($prefsFile, $prefs, $utf8) } catch {}
        $buf = $utf8.GetBytes('{"ok":true}')
        $res.ContentType = 'application/json'
        $res.OutputStream.Write($buf, 0, $buf.Length)
        $res.Close()
        continue
    }
    if ($req.Url.AbsolutePath -eq '/prefs') {
        $buf = $utf8.GetBytes($prefs)
        $res.ContentType = 'application/json'
        $res.OutputStream.Write($buf, 0, $buf.Length)
        $res.Close()
        continue
    }
    if ($req.Url.AbsolutePath -eq '/backgrounds-list') {
        $items = @()
        if (Test-Path $bgDir) {
            $files = Get-ChildItem -Path $bgDir -File | Where-Object { $_.Extension -match '^\.(mp4|webm|jpg|jpeg|png|webp|svg)$' } | Sort-Object Name
            foreach ($f in $files) {
                $kind = if ($f.Extension -match '^\.(mp4|webm)$') { 'video' } else { 'image' }
                $items += [PSCustomObject]@{
                    name = $f.Name
                    url  = '/backgrounds/' + [System.Uri]::EscapeDataString($f.Name)
                    kind = $kind
                    size = $f.Length
                }
            }
        }
        $json = if ($items.Count -eq 0) { '[]' } elseif ($items.Count -eq 1) { '[' + ($items[0] | ConvertTo-Json -Compress) + ']' } else { ($items | ConvertTo-Json -Compress) }
        $buf = $utf8.GetBytes($json)
        $res.ContentType = 'application/json; charset=utf-8'
        $res.OutputStream.Write($buf, 0, $buf.Length)
        $res.Close()
        continue
    }

    if ($req.Url.AbsolutePath -eq '/favicon.ico') {
        $icoPath = Join-Path $baseDir 'assets\vakyacast_studio.ico'
        if (Test-Path $icoPath -PathType Leaf) {
            $icoBytes = [System.IO.File]::ReadAllBytes($icoPath)
            $res.ContentType = 'image/x-icon'
            $res.ContentLength64 = $icoBytes.Length
            $res.OutputStream.Write($icoBytes, 0, $icoBytes.Length)
        } else {
            $res.StatusCode = 204
        }
        $res.Close()
        continue
    }

    $rawPath = [System.Uri]::UnescapeDataString($req.Url.AbsolutePath.TrimStart('/'))
    $file = Join-Path $baseDir $rawPath
    if (!(Test-Path $file)) { $file = Join-Path $PSScriptRoot $rawPath }
    if (Test-Path $file -PathType Leaf) {
        $ext = [System.IO.Path]::GetExtension($file).ToLowerInvariant()
        $mime = switch ($ext) {
            '.json' { 'application/json; charset=utf-8' }
            '.js'   { 'application/javascript; charset=utf-8' }
            '.css'  { 'text/css; charset=utf-8' }
            '.mp4'  { 'video/mp4' }
            '.webm' { 'video/webm' }
            '.png'  { 'image/png' }
            '.jpg'  { 'image/jpeg' }
            '.jpeg' { 'image/jpeg' }
            '.webp' { 'image/webp' }
            '.svg'  { 'image/svg+xml' }
            default { 'text/html; charset=utf-8' }
        }
        $res.ContentType = $mime
        $res.Headers.Add('Accept-Ranges', 'bytes')
        $res.Headers.Add('Cache-Control', 'no-cache')
        $fs = $null
        try {
            $fs = [System.IO.File]::Open($file, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, [System.IO.FileShare]::ReadWrite)
            $total = $fs.Length
            $rangeHdr = $req.Headers['Range']
            $chunkCap = 4194304 # 4 MB max chunk per HTTP 206 response (prevents RAM spikes & stalls on large loop videos)
            if ($rangeHdr -and $rangeHdr -match 'bytes=(\d+)-(\d*)') {
                $start = [int64]$matches[1]
                $reqEnd = if ($matches[2]) { [Math]::Min([int64]$matches[2], $total - 1) } else { $total - 1 }
                $end = [Math]::Min($reqEnd, $start + $chunkCap - 1)
                if ($start -ge $total -or $start -lt 0) {
                    $res.StatusCode = 416
                    $res.Headers.Add('Content-Range', "bytes */$total")
                } else {
                    $len = $end - $start + 1
                    $res.StatusCode = 206
                    $res.Headers.Add('Content-Range', "bytes $start-$end/$total")
                    $res.ContentLength64 = $len
                    $fs.Seek($start, [System.IO.SeekOrigin]::Begin) | Out-Null
                    $buf = New-Object byte[] 65536
                    $remaining = $len
                    while ($remaining -gt 0) {
                        $toRead = [Math]::Min($buf.Length, $remaining)
                        $read = $fs.Read($buf, 0, $toRead)
                        if ($read -le 0) { break }
                        $res.OutputStream.Write($buf, 0, $read)
                        $remaining -= $read
                    }
                }
            } else {
                $res.ContentLength64 = $total
                $buf = New-Object byte[] 65536
                while (($read = $fs.Read($buf, 0, $buf.Length)) -gt 0) {
                    $res.OutputStream.Write($buf, 0, $read)
                }
            }
        } catch {
            # Client aborted range seek (normal during video loop/scrub) — ignore cleanly
        } finally {
            if ($fs) { $fs.Dispose() }
        }
    } else {
        $res.StatusCode = 404
    }
    $res.Close()
}
