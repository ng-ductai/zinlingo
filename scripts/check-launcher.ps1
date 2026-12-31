$ErrorActionPreference = 'Stop'
$src = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'Zinlingo-6.16.0-Windows.cmd'))
$parts = $src -split '(?m)^# POWERSHELL_START\r?$'
if ($parts.Count -ne 2 -or $src -match '(?<!\r)\n') { throw 'Invalid CMD wrapper or line endings' }
$null = [scriptblock]::Create($parts[1])
if ([regex]::Matches($src, 'Invoke-ZinCompose up -d').Count -ne 1) { throw 'Invalid startup sequence' }
