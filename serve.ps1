param(
  [int]$Port = 8080,
  [string]$Root = $PSScriptRoot
)

$listener = New-Object System.Net.HttpListener
$prefix = "http://localhost:$Port/"
$listener.Prefixes.Add($prefix)
$listener.Start()
Write-Output "Serving $Root at $prefix"

$mimeMap = @{
  '.html' = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.js'   = 'application/javascript; charset=utf-8'
  '.png'  = 'image/png'
  '.jpg'  = 'image/jpeg'
  '.jpeg' = 'image/jpeg'
  '.svg'  = 'image/svg+xml'
  '.ico'  = 'image/x-icon'
  '.mp4'  = 'video/mp4'
}

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response

    try {
      $relPath = [System.Uri]::UnescapeDataString($req.Url.AbsolutePath.TrimStart('/'))
      if ([string]::IsNullOrWhiteSpace($relPath)) { $relPath = 'index.html' }
      $fullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $relPath))

      if (-not $fullPath.StartsWith([System.IO.Path]::GetFullPath($Root), [System.StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path $fullPath -PathType Leaf)) {
        $res.StatusCode = 404
        $res.Close()
        continue
      }

      $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
      $res.ContentType = if ($mimeMap.ContainsKey($ext)) { $mimeMap[$ext] } else { 'application/octet-stream' }
      $res.AddHeader('Accept-Ranges', 'bytes')

      $fileInfo = Get-Item $fullPath
      $totalLen = $fileInfo.Length
      $rangeHeader = $req.Headers['Range']

      $fs = [System.IO.File]::OpenRead($fullPath)
      try {
        if ($rangeHeader -and $rangeHeader -match 'bytes=(\d+)-(\d*)') {
          $start = [int64]$Matches[1]
          $end = if ($Matches[2]) { [int64]$Matches[2] } else { $totalLen - 1 }
          if ($end -ge $totalLen) { $end = $totalLen - 1 }
          $chunkLen = $end - $start + 1

          $res.StatusCode = 206
          $res.AddHeader('Content-Range', "bytes $start-$end/$totalLen")
          $res.ContentLength64 = $chunkLen
          $fs.Position = $start

          $buf = New-Object byte[] 65536
          $rem = $chunkLen
          while ($rem -gt 0) {
            $toRead = [int][Math]::Min($buf.Length, $rem)
            $read = $fs.Read($buf, 0, $toRead)
            if ($read -le 0) { break }
            $res.OutputStream.Write($buf, 0, $read)
            $rem -= $read
          }
        } else {
          $res.StatusCode = 200
          $res.ContentLength64 = $totalLen
          $fs.CopyTo($res.OutputStream)
        }
      } finally {
        $fs.Close()
      }
    } catch {
      # Client disconnected mid-stream (common for video range probes)
    } finally {
      try { $res.Close() } catch {}
    }
  }
} finally {
  $listener.Stop()
}
