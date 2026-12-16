$ErrorActionPreference = 'Stop'

$extDir = $PSScriptRoot
$repoRoot = Split-Path -Parent $extDir
$manifestPath = Join-Path $extDir "manifest.json"
$manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
$version = $manifest.version

$distDir = Join-Path $repoRoot "dist"
New-Item -ItemType Directory -Force -Path $distDir | Out-Null

$zipName = "job-applicator-autofill-v$version.zip"
$zipPath = Join-Path $distDir $zipName
if (Test-Path -LiteralPath $zipPath) {
    Remove-Item -LiteralPath $zipPath -Force
}

$stageDir = Join-Path ([System.IO.Path]::GetTempPath()) ("ja-cws-stage-" + [Guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Force -Path $stageDir | Out-Null

try {
    $runtimeFiles = @(
        "manifest.json",
        "background.js",
        "content.js",
        "matcher.js",
        "popup.html",
        "popup.js",
        "popup.css",
        "hud.css",
        "welcome.html",
        "welcome.js",
        "welcome.css",
        "default-profile.json"
    )
    foreach ($file in $runtimeFiles) {
        $src = Join-Path $extDir $file
        if (-not (Test-Path -LiteralPath $src)) {
            throw "Missing required extension file: $src"
        }
        Copy-Item -LiteralPath $src -Destination (Join-Path $stageDir $file)
    }

    $iconsSrc = Join-Path $extDir "icons"
    if (-not (Test-Path -LiteralPath $iconsSrc)) {
        throw "Missing icons directory: $iconsSrc"
    }
    Copy-Item -LiteralPath $iconsSrc -Destination (Join-Path $stageDir "icons") -Recurse

    Compress-Archive -Path (Join-Path $stageDir "*") -DestinationPath $zipPath -CompressionLevel Optimal
    $sizeKb = [Math]::Round((Get-Item -LiteralPath $zipPath).Length / 1KB, 1)
    Write-Host "Created Chrome Web Store package: $zipPath ($sizeKb KB)" -ForegroundColor Green
}
finally {
    if (Test-Path -LiteralPath $stageDir) {
        Remove-Item -LiteralPath $stageDir -Recurse -Force
    }
}
