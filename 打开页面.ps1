# 在 PowerShell 里请用下面方式打开（不要写两段紧挨着的引号路径）
Set-Location $PSScriptRoot
Invoke-Item -LiteralPath (Join-Path $PSScriptRoot "index.html")
