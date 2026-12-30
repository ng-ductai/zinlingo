@echo off
setlocal DisableDelayedExpansion
title Zinlingo 6.13.1 - Local
set "ZIN_FILE=%~f0"
powershell.exe -NoLogo -NoProfile -Command "$s=[IO.File]::ReadAllText($env:ZIN_FILE); & ([scriptblock]::Create(($s -split '(?m)^# POWERSHELL_START\r?$',2)[1]))"
if errorlevel 1 (
  echo.
  echo Khoi dong chua xong. Xem thong bao phia tren va thu lai.
  pause
  exit /b 1
)
exit /b 0
# POWERSHELL_START
$ErrorActionPreference='Stop'
$ProgressPreference='SilentlyContinue'
$sha='807181ecffd5d75e3731c9747e9d6a66305d190e'
$root=Join-Path $env:LOCALAPPDATA 'Zinlingo\6.13.1'
$src=Join-Path $root 'app'
$project='zinlingo6131'
$envFile=Join-Path $root '.env'
$utf=New-Object System.Text.UTF8Encoding($false)
function Engine {
  try { $os = & docker info --format '{{.OSType}}' 2>$null
    if ($LASTEXITCODE -eq 0) { return $os }
  } catch {}
}
function Invoke-ZinCompose {
  & docker compose --project-name $project --env-file $envFile -f compose.local.yaml -f compose.dev.yaml --profile monitoring @args
  if ($LASTEXITCODE -ne 0) { throw 'Docker Compose failed. Check the first error above, free disk space and local ports.' }
}
function Secret {
  $bytes=New-Object byte[] 32
  $rng=[Security.Cryptography.RandomNumberGenerator]::Create()
  try { $rng.GetBytes($bytes); return [BitConverter]::ToString($bytes).Replace('-','').ToLowerInvariant() }
  finally { $rng.Dispose() }
}
try {
  Write-Host 'ZINLINGO 6.13.1  |  WINDOWS LOCAL' -ForegroundColor Cyan
  New-Item -ItemType Directory -Force -Path $root | Out-Null
  $lock=[IO.File]::Open((Join-Path $root 'run.lock'),'OpenOrCreate','ReadWrite','None')
  $desktop=Join-Path $env:ProgramFiles 'Docker\Docker\Docker Desktop.exe'
  $env:Path="$env:ProgramFiles\Docker\Docker\resources\bin;$env:Path"
  Write-Host '[1/5] Kiem tra Docker Desktop...'
  if (!(Get-Command docker.exe -ErrorAction SilentlyContinue)) {
    Start-Process 'https://www.docker.com/products/docker-desktop/'
    throw 'Hay cai Docker Desktop, mo ung dung roi chay lai file nay.'
  }
  $context=& docker context show
  if ($env:DOCKER_HOST -or $context -notin @('default','desktop-linux')) { throw 'Chon Docker Desktop local (desktop-linux) va bo DOCKER_HOST trong cua so nay.' }
  $endpoint=& docker context inspect $context --format '{{.Endpoints.docker.Host}}'
  if ($endpoint -notlike 'npipe://*') { throw 'Can Docker Desktop local qua Windows named pipe.' }
  if (!(Engine) -and (Test-Path $desktop)) { Start-Process -FilePath $desktop }
  $limit=(Get-Date).AddMinutes(4)
  while (!($os=Engine)) {
    if ((Get-Date) -gt $limit) { throw 'Mo Docker Desktop va doi Engine running.' }
    Start-Sleep 4
  }
  if ($os -ne 'linux') { throw 'Chon Switch to Linux containers trong Docker Desktop.' }
  & docker compose version
  if ($LASTEXITCODE) { throw 'Can Docker Compose V2.' }
  Write-Host '[2/5] Kiem tra ma nguon v6.13.1...'
  if (!(Test-Path $src)) {
    $tmp=Join-Path $root ([guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $tmp | Out-Null
    try {
      [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
      $zip=Join-Path $tmp 'source.zip'
      Invoke-WebRequest -UseBasicParsing -Uri "https://codeload.github.com/ng-ductai/zinlingo/zip/$sha" -OutFile $zip -TimeoutSec 240
      Add-Type -AssemblyName System.IO.Compression.FileSystem
      [IO.Compression.ZipFile]::ExtractToDirectory($zip,$tmp)
      $folder=Join-Path $tmp "zinlingo-$sha"
      if (!(Test-Path "$folder\compose.yaml")) { throw 'Goi tai ve khong dung commit.' }
      [IO.Directory]::Move($folder,$src)
    } finally { Remove-Item -LiteralPath $tmp -Force -Recurse -ErrorAction SilentlyContinue }
  }
  Set-Location -LiteralPath $src
  if ((Get-Content package.json -Raw | ConvertFrom-Json).version -ne '6.13.1') { throw 'Sai phien ban.' }
  $yaml=[IO.File]::ReadAllText("$src\compose.yaml")
  if ($yaml -notmatch 'lingo-runtime:local') { throw 'Sai cau hinh Compose.' }
  [IO.File]::WriteAllText("$src\compose.local.yaml",$yaml.Replace('lingo-runtime:local','zinlingo6131-runtime:local'),$utf)
  if (!(Test-Path $envFile)) {
    $old=& docker volume ls -q --filter "label=com.docker.compose.project=$project"
    if ($LASTEXITCODE -or $old) { throw "Kiem tra Docker va khoi phuc file mat khau goc: $envFile" }
    $config=[IO.File]::ReadAllText("$src\.env.example")
    foreach($key in 'POSTGRES_PASSWORD','JWT_SECRET','ADMIN_PASSWORD','MINIO_ROOT_PASSWORD','GRAFANA_PASSWORD') {
      $config=$config -replace "(?m)^$key=(?=\r?$)",("$key="+(Secret))
    }
    [IO.File]::WriteAllText($envFile,$config,$utf)
  }
  foreach($line in [IO.File]::ReadAllLines($envFile)) {
    if ($line -match '^([A-Z_]+)=') { [Environment]::SetEnvironmentVariable($Matches[1],$null,'Process') }
  }
  $env:BILLING_MODE='off'
  if (!$env:ZIN_PORT) { $env:ZIN_PORT='80' }
  if ($env:ZIN_PORT -notmatch '^[1-9][0-9]{0,4}
  Write-Host '[3/5] Khoi dong ung dung va monitoring. Lan dau co the mat nhieu phut...'
  Invoke-ZinCompose up -d --build
  Write-Host '[4/5] Cho web, API va trang quan tri...'
  $limit=(Get-Date).AddMinutes(4)
  $urls=@($fallback,'http://localhost:4000/health','http://localhost:3000/api/words','http://localhost:3000/','http://localhost:3001/')
  do {
    $pending=@(foreach ($url in $urls) {
      try { Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 5 | Out-Null } catch { $url }
    })
    if (!$pending.Count) { break }
    Start-Sleep 3
  } while ((Get-Date) -lt $limit)
  if ($pending.Count) { Invoke-ZinCompose ps -a; throw "Chua san sang: $pending" }
  Write-Host '[5/5] Zinlingo da san sang!' -ForegroundColor Green
  $running=@(Invoke-ZinCompose ps --services --status running)
  $missing=@(Invoke-ZinCompose config --services | Where-Object { $_ -ne 'init' -and $_ -notin $running })
  if ($missing.Count) { Write-Warning "Dich vu chua chay: $missing" }
  Write-Host "Learn       http://localhost:3000"
  Write-Host "Admin       http://localhost:3001    user: admin"
  Write-Host "Grafana     http://localhost:3002"
  Write-Host "Prometheus  http://localhost:9090"
  Write-Host "MinIO       http://localhost:9001"
  Write-Host "ADMIN_PASSWORD nam trong $envFile (khong chia se file nay)"
  try { Invoke-WebRequest -UseBasicParsing -Uri $portal -TimeoutSec 4 | Out-Null }
  catch { $portal=$fallback }
  Write-Host "Portal      $portal"
  Start-Process $portal
  $choice=Read-Host 'Nhap S roi Enter de dung va giu du lieu. Enter de tiep tuc chay'
  if ($choice -eq 'S') { Invoke-ZinCompose stop }
} catch {
  Write-Host $_.Exception.Message -ForegroundColor Red
  Write-Host "Thu muc: $root"
  exit 1
} finally { if ($lock) { $lock.Dispose() } }
 -or [int]$env:ZIN_PORT -gt 65535) { throw 'Invalid ZIN_PORT' }
  $portal="http://dev.zinlingo.localhost:$env:ZIN_PORT/"
  $fallback="http://127.0.0.1:$env:ZIN_PORT/"
  Invoke-ZinCompose config --quiet
  Write-Host '[3/5] Khoi dong ung dung va monitoring. Lan dau co the mat nhieu phut...'
  Invoke-ZinCompose up -d --build
  Write-Host '[4/5] Cho web, API va trang quan tri...'
  $limit=(Get-Date).AddMinutes(4)
  $urls=@('http://localhost:4000/health','http://localhost:3000/api/words','http://localhost:3000/','http://localhost:3001/')
  do {
    $pending=@(foreach ($url in $urls) {
      try { Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 5 | Out-Null } catch { $url }
    })
    if (!$pending.Count) { break }
    Start-Sleep 3
  } while ((Get-Date) -lt $limit)
  if ($pending.Count) { Invoke-ZinCompose ps -a; throw "Chua san sang: $pending" }
  Write-Host '[5/5] Zinlingo da san sang!' -ForegroundColor Green
  $running=@(Invoke-ZinCompose ps --services --status running)
  $missing=@(Invoke-ZinCompose config --services | Where-Object { $_ -ne 'init' -and $_ -notin $running })
  if ($missing.Count) { Write-Warning "Dich vu chua chay: $missing" }
  Write-Host "Learn       http://localhost:3000"
  Write-Host "Admin       http://localhost:3001    user: admin"
  Write-Host "Grafana     http://localhost:3002"
  Write-Host "Prometheus  http://localhost:9090"
  Write-Host "MinIO       http://localhost:9001"
  Write-Host "ADMIN_PASSWORD nam trong $envFile (khong chia se file nay)"
  Start-Process 'http://localhost:3000/'
  $choice=Read-Host 'Nhap S roi Enter de dung va giu du lieu. Enter de tiep tuc chay'
  if ($choice -eq 'S') { Invoke-ZinCompose stop }
} catch {
  Write-Host $_.Exception.Message -ForegroundColor Red
  Write-Host "Thu muc: $root"
  exit 1
} finally { if ($lock) { $lock.Dispose() } }
