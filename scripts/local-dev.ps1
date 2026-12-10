<#
  Kitchen Control - launcher local para Windows (sin Docker)
  ----------------------------------------------------------
  Levanta un clúster PostgreSQL propio, compila el API y arranca el frontend.

  Uso:
    .\scripts\local-dev.ps1              # arranca todo
    .\scripts\local-dev.ps1 -Stop        # detiene todo
    .\scripts\local-dev.ps1 -PgPort 5433 -WebPort 19920

  Variables/parámetros:
    -PgBin    carpeta con los binarios de PostgreSQL (por defecto se busca en PATH
              y luego en C:\Program Files\PostgreSQL\17\bin)
    -PgData   carpeta del clúster (por defecto %USERPROFILE%\pgdata-kitchen-control)
    -PgPort   puerto de PostgreSQL (por defecto 5433)

  Nota: los logs de API y web quedan en %TEMP%\kitchen-control\.
#>
param(
  [switch]$Stop,
  [string]$PgBin,
  [string]$PgData = (Join-Path $env:USERPROFILE "pgdata-kitchen-control"),
  [int]$PgPort = 5433,
  [int]$ApiPort = 8080,
  [int]$WebPort = 19920,
  [string]$DatabaseUrl
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
if (-not $DatabaseUrl) { $DatabaseUrl = "postgresql://postgres@localhost:$PgPort/kitchen_control" }

function Test-PgBin([string]$bin) {
  if (-not $bin) { return $false }
  $exe = Join-Path $bin "postgres.exe"
  if (-not (Test-Path $exe)) { return $false }
  try {
    $version = & $exe --version 2>$null
    return ($LASTEXITCODE -eq 0 -and "$version" -match "PostgreSQL")
  } catch {
    return $false
  }
}

if (-not $PgBin) {
  $candidates = @()
  $psql = Get-Command psql -ErrorAction SilentlyContinue
  if ($psql) { $candidates += (Split-Path $psql.Source -Parent) }
  Get-ChildItem "C:\Program Files\PostgreSQL" -Directory -ErrorAction SilentlyContinue |
    Sort-Object { [int]($_.Name -replace "\D", "") } -Descending |
    ForEach-Object { $candidates += (Join-Path $_.FullName "bin") }

  foreach ($c in $candidates) {
    if (Test-PgBin $c) { $PgBin = $c; break }
  }
}

if (-not (Test-PgBin $PgBin)) {
  throw "No encuentro binarios de PostgreSQL que funcionen. Pasa -PgBin 'C:\ruta\a\PostgreSQL\17\bin' o usa Docker (pnpm db:docker)."
}

$logDir = Join-Path $env:TEMP "kitchen-control"
New-Item -ItemType Directory -Force -Path $logDir | Out-Null

function Test-Port($port) {
  return [bool](Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue)
}

function Stop-Port($port) {
  Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue |
    ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
}

if ($Stop) {
  Write-Host "Deteniendo API (:$ApiPort) y web (:$WebPort)..."
  Stop-Port $ApiPort
  Stop-Port $WebPort
  $pidFile = Join-Path $PgData "postmaster.pid"
  if (Test-Path $pidFile) {
    Write-Host "Deteniendo PostgreSQL (:$PgPort)..."
    & (Join-Path $PgBin "pg_ctl.exe") -D $PgData stop -m fast | Out-Null
  }
  Write-Host "Listo."
  return
}

# --- PostgreSQL -------------------------------------------------------------
if (Test-Port $PgPort) {
  Write-Host "PostgreSQL ya escucha en el puerto $PgPort"
} else {
  if (-not (Test-Path (Join-Path $PgData "PG_VERSION"))) {
    Write-Host "Creando clúster PostgreSQL en $PgData ..."
    & (Join-Path $PgBin "initdb.exe") -D $PgData -U postgres --auth=trust --encoding=UTF8 | Out-Null
  }
  Write-Host "Arrancando PostgreSQL (:$PgPort)..."
  Start-Process -FilePath (Join-Path $PgBin "postgres.exe") `
    -ArgumentList @("-D", $PgData, "-p", "$PgPort") `
    -WindowStyle Hidden `
    -RedirectStandardOutput "$PgData\stdout.log" `
    -RedirectStandardError "$PgData\server.log" | Out-Null

  $tries = 0
  while (-not (Test-Port $PgPort) -and $tries -lt 30) { Start-Sleep -Milliseconds 500; $tries++ }
  if (-not (Test-Port $PgPort)) { throw "PostgreSQL no arrancó. Revisa $PgData\server.log" }
}

$dbName = "kitchen_control"
& (Join-Path $PgBin "psql.exe") -p $PgPort -h localhost -U postgres -d postgres -tAc `
  "SELECT 1 FROM pg_database WHERE datname='$dbName'" | Out-Null
$exists = & (Join-Path $PgBin "psql.exe") -p $PgPort -h localhost -U postgres -d postgres -tAc `
  "SELECT 1 FROM pg_database WHERE datname='$dbName'"
if (-not $exists) {
  Write-Host "Creando base de datos $dbName ..."
  & (Join-Path $PgBin "createdb.exe") -p $PgPort -h localhost -U postgres $dbName
}

# --- API --------------------------------------------------------------------
if (Test-Port $ApiPort) {
  Write-Host "API ya está corriendo en el puerto $ApiPort"
} else {
  Write-Host "Compilando API..."
  $apiDir = Join-Path $root "artifacts\api-server"
  Push-Location $apiDir
  $env:NODE_ENV = "development"
  node ./build.mjs | Out-Null
  Pop-Location

  Write-Host "Arrancando API (:$ApiPort)..."
  Start-Process -FilePath "powershell" -WindowStyle Minimized `
    -RedirectStandardOutput "$logDir\api.log" -RedirectStandardError "$logDir\api.err.log" `
    -ArgumentList @(
    "-NoExit", "-Command",
    "`$env:PORT='$ApiPort'; `$env:NODE_ENV='development'; `$env:DATABASE_URL='$DatabaseUrl'; Set-Location '$apiDir'; node --enable-source-maps ./dist/index.mjs"
  ) | Out-Null
}

# --- Frontend ---------------------------------------------------------------
if (Test-Port $WebPort) {
  Write-Host "Web ya está corriendo en el puerto $WebPort"
} else {
  Write-Host "Arrancando frontend (:$WebPort)..."
  $webDir = Join-Path $root "artifacts\inventory-control"
  Start-Process -FilePath "powershell" -WindowStyle Minimized `
    -RedirectStandardOutput "$logDir\web.log" -RedirectStandardError "$logDir\web.err.log" `
    -ArgumentList @(
    "-NoExit", "-Command",
    "`$env:PORT='$WebPort'; `$env:BASE_PATH='/'; `$env:API_PROXY_TARGET='http://localhost:$ApiPort'; Set-Location '$webDir'; pnpm exec vite --config vite.config.ts --host 127.0.0.1"
  ) | Out-Null
}

# --- Verificación -----------------------------------------------------------
$tries = 0
while (-not (Test-Port $WebPort) -and $tries -lt 60) { Start-Sleep -Milliseconds 500; $tries++ }
if (Test-Port $WebPort) {
  Write-Host ""
  Write-Host "OK -> Web: http://127.0.0.1:$WebPort"
  Write-Host "OK -> API: http://127.0.0.1:$ApiPort/api/healthz"
  Write-Host ""
  Write-Host "Logs: $logDir"
  Write-Host "Detener todo:  .\scripts\local-dev.ps1 -Stop"
} else {
  Write-Host "La web no respondió todavía. Revisa $logDir\web.err.log"
}
