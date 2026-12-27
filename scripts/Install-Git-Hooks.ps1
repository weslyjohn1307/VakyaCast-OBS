# Installs a local Git pre-commit hook running fast self-audit (<5s)
$repoRoot = Split-Path -Parent $PSScriptRoot
$hooksDir = Join-Path $repoRoot ".git\hooks"
if (!(Test-Path $hooksDir)) {
    Write-Error "Not a git repository: $repoRoot"
    exit 1
}

$hookPath = Join-Path $hooksDir "pre-commit"
$hookContent = @'
#!/bin/sh
echo "[VakyaCast Pre-Commit] Running fast self-audit..."
node scripts/Run-SelfAudit.mjs --fast
if [ $? -ne 0 ]; then
  echo "[VakyaCast Pre-Commit] BLOCKED: Fix self-audit failures before committing."
  exit 1
fi
'@

[System.IO.File]::WriteAllText($hookPath, $hookContent.Replace("`r`n", "`n"), (New-Object System.Text.UTF8Encoding($false)))
Write-Host "[OK] Installed Git pre-commit hook at $hookPath"
