param(
  [string]$EnvFile = ".env.local"
)

if (-not (Test-Path $EnvFile)) {
  Write-Host "$EnvFile not found. Copy .env.local.example -> .env.local and edit it with your secrets, then re-run this script." -ForegroundColor Yellow
  exit 1
}

# Load lines like NAME=VALUE (ignore comments and blank lines)
Get-Content $EnvFile | ForEach-Object {
  if ($_ -and ($_ -notmatch '^\s*#')) {
    $parts = $_ -split '=', 2
    if ($parts.Count -eq 2) {
      $name = $parts[0].Trim()
      $value = $parts[1].Trim()
      if ($value -ne '') { $env:$name = $value }
    }
  }
}

Write-Host "Environment loaded from $EnvFile (sensitive values hidden). Starting server..." -ForegroundColor Green
npm.cmd run dev
