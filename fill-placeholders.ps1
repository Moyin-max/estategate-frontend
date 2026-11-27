# Fills EMPTY pages (nobody is working on them) with a simple "coming soon" page.
# Run from the project root in PowerShell:  .\fill-placeholders.ps1
# It skips any file that already has content.

$files = @(
  "src/pages/auth/signup.html",
  "src/pages/auth/splash.html",
  "src/pages/guard/log-exit.html",
  "src/pages/guard/visitor-approved.html",
  "src/pages/resident/approve-visitor.html",
  "src/pages/resident/create-pass.html",
  "src/pages/resident/dashboard.html",
  "src/pages/resident/history.html",
  "src/pages/resident/qr-pass.html"
)

foreach ($f in $files) {
  if ((Test-Path $f) -and ((Get-Item $f).Length -eq 0)) {
    $name = (Get-Item $f).BaseName -replace '-', ' '
    $html = @"
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>EstateGate - $name</title>
  <link rel="stylesheet" href="../../css/style.css">
  <style>
    .soon { min-height: 100vh; display: grid; place-items: center; text-align: center; padding: 24px; }
    .soon h1 { font-size: 28px; text-transform: capitalize; margin: 16px 0 8px; }
    .soon p { color: var(--muted); margin-bottom: 20px; }
    .soon .brand { justify-content: center; margin-bottom: 0; }
  </style>
</head>
<body>
  <main class="soon">
    <div>
      <div class="brand"><span class="brand-logo">E</span> EstateGate</div>
      <h1>$name</h1>
      <p>This page is coming soon.</p>
      <a class="btn" href="/src/pages/auth/login.html">Back to log in</a>
    </div>
  </main>
</body>
</html>
"@
    Set-Content -Path $f -Value $html -Encoding UTF8
    Write-Host "Filled  $f"
  } else {
    Write-Host "Skipped $f (missing or already has content)"
  }
}
