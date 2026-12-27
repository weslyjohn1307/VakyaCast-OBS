# VakyaCast LT — 1-Click Seamless Worship Video Loop Baker (FFmpeg)
# Converts any downloaded video (Isaac Rees, Story Loop, Life.Church, Pexels, Pixabay)
# into a zero-flashbang 2s crossfade seamless 1080p30 OBS-safe H.264 loop in C:\OBS-VakyaCast\backgrounds\.
#
# Usage:
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\Bake-Seamless-Loop.ps1 -InputFile "clip.mp4" [-OutName "01_worship_loop.mp4"] [-CrossfadeSec 2]

param(
    [Parameter(Mandatory = $true)]
    [string]$InputFile,
    [string]$OutName = "",
    [double]$CrossfadeSec = 2.0,
    [string]$OutDir = "C:\OBS-VakyaCast\backgrounds"
)

$ErrorActionPreference = "Stop"

if (!(Test-Path $InputFile)) {
    Write-Error "Input video not found: $InputFile"
    exit 1
}

$ffmpeg = Get-Command ffmpeg -ErrorAction SilentlyContinue
$ffprobe = Get-Command ffprobe -ErrorAction SilentlyContinue
if (-not $ffmpeg -or -not $ffprobe) {
    Write-Error "FFmpeg & FFprobe are required on PATH. Install via: winget install Gyan.FFmpeg"
    exit 1
}

if (!(Test-Path $OutDir)) {
    New-Item -ItemType Directory -Path $OutDir -Force | Out-Null
}

$durRaw = & ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$InputFile"
$duration = [double]::Parse($durRaw.Trim(), [System.Globalization.CultureInfo]::InvariantCulture)
if ($duration -lt ($CrossfadeSec * 2.5)) {
    $CrossfadeSec = [math]::Max(0.5, [math]::Round($duration / 4.0, 2))
}

$offset = [math]::Round($duration - ($CrossfadeSec * 2.0), 3)
if ([string]::IsNullOrWhiteSpace($OutName)) {
    $stem = [System.IO.Path]::GetFileNameWithoutExtension($InputFile) -replace '[^a-zA-Z0-9._\-]', '_'
    $OutName = "${stem}_seamless_1080p30.mp4"
}
$outPath = Join-Path $OutDir $OutName

$fadeStr = $CrossfadeSec.ToString([System.Globalization.CultureInfo]::InvariantCulture)
$offStr  = $offset.ToString([System.Globalization.CultureInfo]::InvariantCulture)
$filter  = "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30,split[a][b];[a]trim=start=$fadeStr,setpts=PTS-STARTPTS[main];[b]trim=start=0:end=$fadeStr,setpts=PTS-STARTPTS[head];[main][head]xfade=transition=fade:duration=$fadeStr:offset=$offStr,format=yuv420p"

Write-Host "[VakyaCast Loop Baker] Input: $InputFile (${duration}s) -> $outPath (xfade=${fadeStr}s @ ${offStr}s)"
& ffmpeg -y -i "$InputFile" -an -vf "$filter" -c:v libx264 -preset slow -crf 22 -g 30 -movflags +faststart "$outPath"
if ($LASTEXITCODE -ne 0) {
    Write-Error "FFmpeg failed with exit code $LASTEXITCODE"
    exit $LASTEXITCODE
}

$mb = [math]::Round((Get-Item $outPath).Length / 1MB, 2)
Write-Host "[SUCCESS] Seamless OBS-safe loop ready: $outPath ($mb MB)"
