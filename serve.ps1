# SAJILAK local server (Windows PowerShell 5.1+ / PowerShell 7). No install needed.
# Run from this folder:   powershell -ExecutionPolicy Bypass -File .\serve.ps1
# Then open:              http://localhost:8765/
param([string]$root = $PSScriptRoot, [int]$port = 8765)
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:$port/")
$l.Start()
Write-Host "SAJILAK running at http://localhost:$port/  (Ctrl+C to stop)"
$types = @{ '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.json'='application/json'; '.md'='text/markdown; charset=utf-8';
  '.svg'='image/svg+xml'; '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.webp'='image/webp'; '.ico'='image/x-icon'; '.mp4'='video/mp4'; '.webm'='video/webm'; '.vtt'='text/vtt; charset=utf-8' }
$full = [IO.Path]::GetFullPath($root)
while ($l.IsListening) {
  $c = $l.GetContext()
  $p = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath.TrimStart('/'))
  if ($p -eq '') { $p = 'index.html' }
  $f = [IO.Path]::GetFullPath((Join-Path $root $p))
  if ($f.StartsWith($full) -and (Test-Path $f -PathType Leaf)) {   # never serve files outside this folder
    $b = [IO.File]::ReadAllBytes($f)
    $ext = [IO.Path]::GetExtension($f).ToLower()
    $c.Response.ContentType = $(if ($types[$ext]) { $types[$ext] } else { 'application/octet-stream' })
    $c.Response.Headers.Add('Cache-Control', 'no-store')
    $c.Response.OutputStream.Write($b, 0, $b.Length)
  } else { $c.Response.StatusCode = 404 }
  $c.Response.Close()
}
