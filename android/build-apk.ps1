<#
  Construye la APK de "Control de Inventario" sin Gradle.

  Requisitos:
    - JDK 17+ en JAVA_HOME (o en el PATH)
    - Android SDK con build-tools 34 y platforms/android-34

  Uso:
    .\android\build-apk.ps1
    .\android\build-apk.ps1 -Sdk "C:\ruta\android-sdk"

  Genera: android\build\ControlInventario.apk
#>
param(
  [string]$Sdk = $(if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { Join-Path $env:LOCALAPPDATA "Android\Sdk" }),
  [string]$BuildToolsVersion = "34.0.0",
  [string]$Platform = "android-34"
)

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot                            # android/
$repo = Split-Path -Parent $PSScriptRoot         # raíz del repo

$buildTools = Join-Path $Sdk "build-tools\$BuildToolsVersion"
$androidJar = Join-Path $Sdk "platforms\$Platform\android.jar"
foreach ($tool in @("aapt2.exe", "d8.bat", "zipalign.exe", "apksigner.bat")) {
  if (-not (Test-Path (Join-Path $buildTools $tool))) {
    throw "Falta $tool en $buildTools. Instala: sdkmanager `"build-tools;$BuildToolsVersion`" `"platforms;$Platform`""
  }
}
if (-not (Test-Path $androidJar)) { throw "Falta android.jar en $androidJar" }

if (-not $env:JAVA_HOME) {
  $java = Get-Command java -ErrorAction SilentlyContinue
  if ($java) { $env:JAVA_HOME = Split-Path (Split-Path $java.Source -Parent) -Parent }
}
if (-not $env:JAVA_HOME) { throw "Define JAVA_HOME con un JDK 17+" }

$javac = Join-Path $env:JAVA_HOME "bin\javac.exe"
$jar = Join-Path $env:JAVA_HOME "bin\jar.exe"
$keytool = Join-Path $env:JAVA_HOME "bin\keytool.exe"

$work = Join-Path $root "build"
$resZip = Join-Path $work "resources.zip"
$baseApk = Join-Path $work "base.apk"
$alignedApk = Join-Path $work "aligned.apk"
$outApk = Join-Path $work "ControlInventario.apk"
$genDir = Join-Path $work "gen"
$classesDir = Join-Path $work "classes"
$dexDir = Join-Path $work "dex"
$classesJar = Join-Path $work "classes.jar"
$keystore = Join-Path $root "debug.keystore"

Remove-Item -Recurse -Force $work -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force -Path $work, $genDir, $classesDir, $dexDir | Out-Null

# --- 1. frontend compilado -> assets/www -------------------------------------
$webDist = Join-Path $repo "artifacts\inventory-control\dist\public"
if (-not (Test-Path (Join-Path $webDist "index.html"))) {
  throw "No existe $webDist. Compila primero: pnpm --filter @workspace/inventory-control run build (con VITE_LOCAL_MODE=true)"
}
$assets = Join-Path $root "app\assets\www"
Remove-Item -Recurse -Force (Join-Path $root "app\assets") -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force -Path $assets | Out-Null
Copy-Item "$webDist\*" $assets -Recurse -Force
Write-Host "assets: $((Get-ChildItem $assets -Recurse -File | Measure-Object).Count) archivos"

# --- 2. recursos --------------------------------------------------------------
& (Join-Path $buildTools "aapt2.exe") compile --dir (Join-Path $root "app\res") -o $resZip
if ($LASTEXITCODE -ne 0) { throw "aapt2 compile falló" }

& (Join-Path $buildTools "aapt2.exe") link `
  -o $baseApk `
  -I $androidJar `
  --manifest (Join-Path $root "app\AndroidManifest.xml") `
  -R $resZip `
  --java $genDir `
  --min-sdk-version 29 `
  --target-sdk-version 34 `
  --auto-add-overlay
if ($LASTEXITCODE -ne 0) { throw "aapt2 link falló" }

# --- 3. compilar Java ---------------------------------------------------------
$sources = @()
$sources += Get-ChildItem (Join-Path $root "app\src") -Recurse -Filter *.java | Select-Object -ExpandProperty FullName
$sources += Get-ChildItem $genDir -Recurse -Filter *.java | Select-Object -ExpandProperty FullName

& $javac -encoding UTF-8 -classpath $androidJar -d $classesDir @sources
if ($LASTEXITCODE -ne 0) { throw "javac falló" }

& $jar cf $classesJar -C $classesDir .
if ($LASTEXITCODE -ne 0) { throw "jar falló" }

# --- 4. dex -------------------------------------------------------------------
& (Join-Path $buildTools "d8.bat") --lib $androidJar --min-api 29 --release --output $dexDir $classesJar
if ($LASTEXITCODE -ne 0) { throw "d8 falló" }

# --- 5. meter assets y classes.dex en el APK --------------------------------
# aapt2 en Windows escribe las rutas de -A con "\", así que los assets se
# agregan a mano con separadores "/" (lo que espera Android).
Add-Type -AssemblyName System.IO.Compression.FileSystem
$assetsRoot = Join-Path $root "app\assets"
$zip = [System.IO.Compression.ZipFile]::Open($baseApk, "Update")
try {
  foreach ($file in Get-ChildItem $assetsRoot -Recurse -File) {
    $relative = $file.FullName.Substring($assetsRoot.Length + 1).Replace("\", "/")
    $entryName = "assets/$relative"
    $previous = $zip.GetEntry($entryName)
    if ($previous) { $previous.Delete() }
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
      $zip, $file.FullName, $entryName,
      [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
  }

  $existing = $zip.GetEntry("classes.dex")
  if ($existing) { $existing.Delete() }
  [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
    $zip, (Join-Path $dexDir "classes.dex"), "classes.dex",
    [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
} finally {
  $zip.Dispose()
}

# --- 6. alinear y firmar ------------------------------------------------------
& (Join-Path $buildTools "zipalign.exe") -f -p 4 $baseApk $alignedApk
if ($LASTEXITCODE -ne 0) { throw "zipalign falló" }

if (-not (Test-Path $keystore)) {
  Write-Host "Generando keystore de desarrollo..."
  & $keytool -genkeypair -v -keystore $keystore -alias kitchencontrol `
    -keyalg RSA -keysize 2048 -validity 10000 `
    -storepass android -keypass android `
    -dname "CN=Kitchen Control, OU=App, O=Kitchen Control, L=Panama, C=PA" | Out-Null
  if ($LASTEXITCODE -ne 0) { throw "keytool falló" }
}

& (Join-Path $buildTools "apksigner.bat") sign `
  --ks $keystore --ks-pass pass:android --key-pass pass:android `
  --ks-key-alias kitchencontrol `
  --out $outApk $alignedApk
if ($LASTEXITCODE -ne 0) { throw "apksigner falló" }

& (Join-Path $buildTools "apksigner.bat") verify --verbose $outApk | Select-Object -First 6

Write-Host ""
Write-Host "APK: $outApk"
Write-Host "Tamaño: $([Math]::Round((Get-Item $outApk).Length / 1MB, 2)) MB"
