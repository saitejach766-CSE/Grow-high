param(
  [int]$Port = 8080
)

$Root = [System.IO.Path]::GetFullPath($PSScriptRoot).TrimEnd('\') + '\'
$Prefix = "http://localhost:$Port/"
$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add($Prefix)
$Listener.Start()
Write-Host "CareerOS running at $Prefix (Ctrl+C to stop)"

$MimeTypes = @{
  ".html"  = "text/html; charset=utf-8"
  ".css"   = "text/css; charset=utf-8"
  ".js"    = "application/javascript; charset=utf-8"
  ".json"  = "application/json; charset=utf-8"
  ".svg"   = "image/svg+xml"
  ".png"   = "image/png"
  ".woff2" = "font/woff2"
  ".txt"   = "text/plain; charset=utf-8"
  ".md"    = "text/markdown; charset=utf-8"
}
$AllowedExtensions = [System.Collections.Generic.HashSet[string]]::new([string[]]@(".html", ".css", ".js", ".json", ".svg", ".png", ".woff2", ".txt", ".md"), [System.StringComparer]::OrdinalIgnoreCase)
$CompressibleExtensions = [System.Collections.Generic.HashSet[string]]::new([string[]]@(".html", ".css", ".js", ".json", ".svg"), [System.StringComparer]::OrdinalIgnoreCase)

function Set-SecurityHeaders($Response) {
  $Response.Headers["X-Content-Type-Options"] = "nosniff"
  $Response.Headers["Referrer-Policy"] = "no-referrer"
  $Response.Headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
  $Response.Headers["Cross-Origin-Opener-Policy"] = "same-origin"
  $Response.Headers["Content-Security-Policy"] = "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self';"
}

function Send-Bytes($Request, $Response, [int]$StatusCode, [string]$ContentType, [byte[]]$Bytes, [string]$CacheControl, [bool]$AllowGzip = $false, [bool]$IsHead = $false) {
  Set-SecurityHeaders $Response
  $Response.StatusCode = $StatusCode
  $Response.ContentType = $ContentType
  if ($CacheControl) { $Response.Headers["Cache-Control"] = $CacheControl }

  $OutBytes = $Bytes
  $AcceptEnc = [string]$Request.Headers["Accept-Encoding"]
  if ($AllowGzip -and -not $IsHead -and $Bytes.Length -ge 512 -and $AcceptEnc -match '\bgzip\b') {
    $Ms = New-Object System.IO.MemoryStream
    $Gz = New-Object System.IO.Compression.GzipStream($Ms, [System.IO.Compression.CompressionLevel]::Fastest, $true)
    $Gz.Write($Bytes, 0, $Bytes.Length)
    $Gz.Dispose()
    $OutBytes = $Ms.ToArray()
    $Ms.Dispose()
    $Response.Headers["Content-Encoding"] = "gzip"
    $Response.Headers["Vary"] = "Accept-Encoding"
  }

  $Response.ContentLength64 = $OutBytes.Length
  if (-not $IsHead) {
    $Response.OutputStream.Write($OutBytes, 0, $OutBytes.Length)
  }
  $Response.Close()
}

function Send-Json($Request, $Response, [int]$StatusCode, $Obj, [bool]$IsHead = $false) {
  $Json = ($Obj | ConvertTo-Json -Depth 10 -Compress)
  $Bytes = [System.Text.Encoding]::UTF8.GetBytes($Json)
  Send-Bytes $Request $Response $StatusCode "application/json; charset=utf-8" $Bytes "no-store" $false $IsHead
}

$MaxChatBodyBytes = 20480
$MaxContextChars = 4000
$MaxTurns = 12
$MaxTurnChars = 2000
$RateLimitMap = @{}
$ServerSafetyPrompt = "You are an honest, warm AI career companion for a 15-year-old student in India who just finished Class 10. Never invent cutoff percentages or guaranteed dates; remind the student to verify dates on official websites and consult a school counsellor. Keep answers concise (under 180 words)."

try {
  while ($Listener.IsListening) {
    $CtxTask = $Listener.GetContextAsync()
    while (-not $CtxTask.Wait(200)) {
      if (-not $Listener.IsListening) { break }
    }
    if (-not $Listener.IsListening) { break }
    $Context = $CtxTask.Result

    try {
      $ReqPath = $Context.Request.Url.AbsolutePath.TrimStart('/')
      $Method = $Context.Request.HttpMethod.ToUpperInvariant()

      if ($ReqPath -eq "api/status" -and ($Method -eq "GET" -or $Method -eq "HEAD")) {
        $HasServerKey = -not [string]::IsNullOrWhiteSpace($env:GEMINI_API_KEY)
        Send-Json $Context.Request $Context.Response 200 @{ serverAi = $HasServerKey } ($Method -eq "HEAD")
        continue
      }

      if ($ReqPath -eq "api/chat" -and $Method -eq "POST") {
        $Origin = [string]$Context.Request.Headers["Origin"]
        if ($Origin -and $Origin -ne "http://localhost:$Port" -and $Origin -ne "http://127.0.0.1:$Port") {
          Send-Json $Context.Request $Context.Response 403 @{ error = "Forbidden origin" }
          continue
        }

        $ContentType = [string]$Context.Request.ContentType
        if (-not $ContentType -or $ContentType.ToLowerInvariant().IndexOf("application/json") -eq -1) {
          Send-Json $Context.Request $Context.Response 415 @{ error = "Content-Type must be application/json" }
          continue
        }

        $ClientIp = if ($Context.Request.RemoteEndPoint) { $Context.Request.RemoteEndPoint.Address.ToString() } else { "unknown" }
        $NowUtc = [DateTime]::UtcNow
        if ($RateLimitMap.Count -gt 100) {
          $StaleKeys = @($RateLimitMap.Keys | Where-Object { ($NowUtc - $RateLimitMap[$_]).TotalSeconds -gt 60 })
          foreach ($K in $StaleKeys) { $RateLimitMap.Remove($K) }
        }
        if ($RateLimitMap.ContainsKey($ClientIp) -and ($NowUtc - $RateLimitMap[$ClientIp]).TotalSeconds -lt 2) {
          Send-Json $Context.Request $Context.Response 429 @{ error = "Rate limit exceeded: max 1 request per 2 seconds" }
          continue
        }
        $RateLimitMap[$ClientIp] = $NowUtc

        if ($Context.Request.ContentLength64 -gt $MaxChatBodyBytes) {
          Send-Json $Context.Request $Context.Response 413 @{ error = "Payload too large (max 20 KB)" }
          continue
        }

        $Ms = New-Object System.IO.MemoryStream
        $Buf = New-Object byte[] 4096
        $TooBig = $false
        $TotalRead = 0
        while (($Read = $Context.Request.InputStream.Read($Buf, 0, $Buf.Length)) -gt 0) {
          $TotalRead += $Read
          if ($TotalRead -gt $MaxChatBodyBytes) { $TooBig = $true; break }
          $Ms.Write($Buf, 0, $Read)
        }
        if ($TooBig) {
          $Ms.Dispose()
          Send-Json $Context.Request $Context.Response 413 @{ error = "Payload too large (max 20 KB)" }
          continue
        }
        $BodyRaw = [System.Text.Encoding]::UTF8.GetString($Ms.ToArray())
        $Ms.Dispose()

        $BodyObj = $null
        try { $BodyObj = $BodyRaw | ConvertFrom-Json } catch { $BodyObj = $null }
        if (-not $BodyObj -or -not ($BodyObj.contents -is [System.Collections.IEnumerable]) -or ($BodyObj.contents -is [string])) {
          Send-Json $Context.Request $Context.Response 400 @{ error = "Invalid contents array" }
          continue
        }

        $RawTurns = @($BodyObj.contents)
        if ($RawTurns.Count -eq 0 -or $RawTurns.Count -gt $MaxTurns) {
          Send-Json $Context.Request $Context.Response 400 @{ error = "contents must contain 1 to 12 turns" }
          continue
        }

        $SanitizedContents = @()
        $BadRole = $false
        foreach ($Turn in $RawTurns) {
          $Role = [string]$Turn.role
          if ($Role -ne "user" -and $Role -ne "model") { $BadRole = $true; break }
          $TurnText = ""
          if ($Turn.parts -and @($Turn.parts).Count -gt 0 -and $Turn.parts[0].text) {
            $TurnText = [string]$Turn.parts[0].text
          }
          if ($TurnText.Length -gt $MaxTurnChars) { $TurnText = $TurnText.Substring(0, $MaxTurnChars) }
          $SanitizedContents += @{ role = $Role; parts = @(@{ text = $TurnText }) }
        }
        if ($BadRole) {
          Send-Json $Context.Request $Context.Response 400 @{ error = "Invalid role: only user and model are allowed" }
          continue
        }

        $ApiKey = $env:GEMINI_API_KEY
        if ([string]::IsNullOrWhiteSpace($ApiKey)) {
          Send-Json $Context.Request $Context.Response 503 @{ error = "Server GEMINI_API_KEY not configured" }
          continue
        }

        $CtxStr = if ($BodyObj.studentContext) { [string]$BodyObj.studentContext } else { "" }
        if ($CtxStr.Length -gt $MaxContextChars) { $CtxStr = $CtxStr.Substring(0, $MaxContextChars) }
        $FinalSystem = $ServerSafetyPrompt + $(if ($CtxStr) { "`nStudent context:`n" + $CtxStr } else { "" })

        $Payload = @{
          system_instruction = @{ parts = @(@{ text = $FinalSystem }) }
          contents = $SanitizedContents
        } | ConvertTo-Json -Depth 10 -Compress

        $GemUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"
        $Headers = @{ "x-goog-api-key" = $ApiKey.Trim() }
        $Resp = Invoke-RestMethod -Uri $GemUrl -Method Post -Headers $Headers -ContentType "application/json; charset=utf-8" -Body $Payload
        $Text = $Resp.candidates[0].content.parts[0].text
        if ([string]::IsNullOrWhiteSpace($Text)) {
          Send-Json $Context.Request $Context.Response 502 @{ error = "Empty response from Gemini" }
        } else {
          Send-Json $Context.Request $Context.Response 200 @{ text = $Text.Trim() }
        }
        continue
      }

      if ($Method -ne "GET" -and $Method -ne "HEAD") {
        Send-Json $Context.Request $Context.Response 405 @{ error = "Method not allowed" }
        continue
      }

      if ([string]::IsNullOrWhiteSpace($ReqPath)) { $ReqPath = "index.html" }
      if ($ReqPath.Contains("..") -or ([string]$Context.Request.RawUrl).Contains("..")) {
        Send-Json $Context.Request $Context.Response 403 @{ error = "Forbidden" } ($Method -eq "HEAD")
        continue
      }
      $FullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $ReqPath))
      $Ext = [System.IO.Path]::GetExtension($FullPath).ToLowerInvariant()

      if (-not $FullPath.StartsWith($Root, [System.StringComparison]::OrdinalIgnoreCase) -or -not $AllowedExtensions.Contains($Ext) -or -not (Test-Path $FullPath -PathType Leaf)) {
        $NotFoundBytes = [System.Text.Encoding]::UTF8.GetBytes("Not found")
        Send-Bytes $Context.Request $Context.Response 404 "text/plain; charset=utf-8" $NotFoundBytes "no-store" $false ($Method -eq "HEAD")
        continue
      }

      $ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
      $CacheHdr = if ($Ext -eq ".html" -or $ReqPath -eq "sw.js") { "no-cache" } elseif ($Ext -eq ".woff2") { "public, max-age=31536000, immutable" } else { "public, max-age=3600" }
      $FileBytes = [System.IO.File]::ReadAllBytes($FullPath)
      Send-Bytes $Context.Request $Context.Response 200 $ContentType $FileBytes $CacheHdr $CompressibleExtensions.Contains($Ext) ($Method -eq "HEAD")
    } catch {
      try {
        Send-Json $Context.Request $Context.Response 500 @{ error = "Internal server error" }
      } catch {}
    }
  }
} finally {
  $Listener.Stop()
  $Listener.Close()
}
