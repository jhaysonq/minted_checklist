param(
    [int]$Port = 47891
)

$ErrorActionPreference = "Stop"

# ============================================================================
# Minted Checklist - Local Adobe Illustrator Bridge (Windows PowerShell)
# Listens ONLY on 127.0.0.1:<Port> so minted_checklist.html can:
#   - Auto-open extracted .ai files in Adobe Illustrator
#   - Close active / previous .ai files in Adobe Illustrator
#   - Browse for the full DA Proof Directory OS path in 1 click
# Zero external dependencies - uses built-in Windows PowerShell + Illustrator COM.
# ============================================================================

Add-Type -AssemblyName System.Windows.Forms | Out-Null

$script:LastResolvedBaseDir = ""

function Escape-JsString {
    param([string]$Text)
    if ($null -eq $Text) { return "" }
    $s = $Text -replace '\\', '/'
    $s = $s -replace "'", "\'"
    $s = $s -replace "`r", ""
    $s = $s -replace "`n", "\n"
    return $s
}

function Get-IllustratorApp {
    param([bool]$LaunchIfClosed = $false)
    try {
        return [Runtime.InteropServices.Marshal]::GetActiveObject("Illustrator.Application")
    } catch {
        if (-not $LaunchIfClosed) {
            return $null
        }
        try {
            return New-Object -ComObject Illustrator.Application
        } catch {
            return $null
        }
    }
}

function Get-OpenIllustratorDocs {
    param($AiApp)
    $docs = @()
    if ($null -eq $AiApp) { return $docs }
    try {
        $js = 'var names=[]; for(var i=0;i<app.documents.length;i++){names.push(app.documents[i].name);} names.join("||");'
        $raw = $AiApp.DoJavaScript($js)
        if (-not [string]::IsNullOrEmpty($raw)) {
            $docs = @($raw -split '\|\|' | Where-Object { $_ -ne "" })
        }
    } catch {
        try {
            $count = $AiApp.Documents.Count
            for ($i = 1; $i -le $count; $i++) {
                $docs += [string]$AiApp.Documents.Item($i).Name
            }
        } catch {}
    }
    return $docs
}

function Close-IllustratorDocs {
    param(
        $AiApp,
        [string]$Scope = "active",
        [string]$SaveMode = "prompt"
    )
    if ($null -eq $AiApp) { return 0 }

    $saveOpt = "SaveOptions.PROMPTTOSAVECHANGES"
    if ($SaveMode -eq "save") {
        $saveOpt = "SaveOptions.SAVECHANGES"
    } elseif ($SaveMode -eq "discard") {
        $saveOpt = "SaveOptions.DONOTSAVECHANGES"
    }

    if ($Scope -eq "all") {
        $js = @"
(function(){
  var closed = 0;
  var prev = app.userInteractionLevel;
  if ("$SaveMode" !== "prompt") { app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS; }
  try {
    for (var i = app.documents.length - 1; i >= 0; i--) {
      try { app.documents[i].close($saveOpt); closed++; } catch(e) {}
    }
  } finally {
    app.userInteractionLevel = prev;
  }
  return String(closed);
})();
"@
    } else {
        $js = @"
(function(){
  if (app.documents.length === 0) return "0";
  var prev = app.userInteractionLevel;
  if ("$SaveMode" !== "prompt") { app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS; }
  try {
    app.activeDocument.close($saveOpt);
    return "1";
  } catch(e) {
    return "0";
  } finally {
    app.userInteractionLevel = prev;
  }
})();
"@
    }

    try {
        $res = $AiApp.DoJavaScript($js)
        $n = 0
        [void][int]::TryParse([string]$res, [ref]$n)
        return $n
    } catch {
        return 0
    }
}

function Resolve-SafeAiPath {
    param(
        [string]$BaseDir,
        [string]$ProofDirName,
        [string]$RelPath
    )
    if ([string]::IsNullOrWhiteSpace($RelPath)) { return $null }
    if ($RelPath -notmatch '\.ai$') { return $null }
    if ($RelPath -match '(^|[\\/])\.\.([\\/]|$)') { return $null }

    $cleanRel = ($RelPath -replace '/', '\').TrimStart('\')

    $candidateBases = New-Object System.Collections.Generic.List[string]
    if (-not [string]::IsNullOrWhiteSpace($BaseDir)) {
        $candidateBases.Add($BaseDir.TrimEnd('\', '/'))
    }
    if (-not [string]::IsNullOrWhiteSpace($script:LastResolvedBaseDir)) {
        $candidateBases.Add($script:LastResolvedBaseDir)
    }

    if (-not [string]::IsNullOrWhiteSpace($ProofDirName)) {
        $roots = @(
            [Environment]::GetFolderPath("Desktop"),
            [Environment]::GetFolderPath("MyDocuments"),
            (Join-Path $env:USERPROFILE "Downloads"),
            (Join-Path $env:USERPROFILE "OneDrive\Desktop"),
            (Join-Path $env:USERPROFILE "OneDrive\Documents"),
            $env:USERPROFILE
        ) | Where-Object { -not [string]::IsNullOrWhiteSpace($_) } | Select-Object -Unique

        foreach ($r in $roots) {
            $candidateBases.Add((Join-Path $r $ProofDirName))
        }
    }

    foreach ($b in ($candidateBases | Select-Object -Unique)) {
        if (-not (Test-Path -LiteralPath $b -PathType Container)) { continue }
        $full = Join-Path $b $cleanRel
        if (Test-Path -LiteralPath $full -PathType Leaf) {
            $script:LastResolvedBaseDir = $b
            return @{ FullPath = $full; BaseDir = $b }
        }
    }
    return $null
}

function Show-NativeFolderPicker {
    param([string]$InitialPath = "")
    $owner = New-Object System.Windows.Forms.Form
    $owner.TopMost = $true
    $owner.StartPosition = "CenterScreen"
    $owner.Width = 1
    $owner.Height = 1
    $owner.ShowInTaskbar = $false

    $dlg = New-Object System.Windows.Forms.FolderBrowserDialog
    $dlg.Description = "Select your DA Proof Directory (destination folder for extracted .ai files)"
    $dlg.ShowNewFolderButton = $true
    if (-not [string]::IsNullOrWhiteSpace($InitialPath) -and (Test-Path -LiteralPath $InitialPath -PathType Container)) {
        $dlg.SelectedPath = $InitialPath
    }
    try {
        $result = $dlg.ShowDialog($owner)
        if ($result -eq [System.Windows.Forms.DialogResult]::OK -and -not [string]::IsNullOrWhiteSpace($dlg.SelectedPath)) {
            return $dlg.SelectedPath
        }
        return $null
    } finally {
        $dlg.Dispose()
        $owner.Dispose()
    }
}

function Send-HttpJson {
    param(
        $Stream,
        [int]$StatusCode,
        [string]$StatusText,
        $Payload
    )
    $bodyBytes = [byte[]]@()
    if ($StatusCode -ne 204 -and $null -ne $Payload) {
        $json = $Payload | ConvertTo-Json -Depth 6 -Compress
        $bodyBytes = [System.Text.Encoding]::UTF8.GetBytes($json)
    }

    $headerText =
        "HTTP/1.1 $StatusCode $StatusText`r`n" +
        "Access-Control-Allow-Origin: *`r`n" +
        "Access-Control-Allow-Methods: GET, POST, OPTIONS`r`n" +
        "Access-Control-Allow-Headers: Content-Type`r`n" +
        "Access-Control-Allow-Private-Network: true`r`n" +
        "Content-Type: application/json; charset=utf-8`r`n" +
        "Content-Length: $($bodyBytes.Length)`r`n" +
        "Connection: close`r`n`r`n"

    $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($headerText)
    $Stream.Write($headerBytes, 0, $headerBytes.Length)
    if ($bodyBytes.Length -gt 0) {
        $Stream.Write($bodyBytes, 0, $bodyBytes.Length)
    }
    $Stream.Flush()
}

function Read-HttpRequest {
    param($Stream)
    $ms = New-Object System.IO.MemoryStream
    $buf = New-Object byte[] 4096
    $headerEnd = -1
    $contentLength = 0

    while ($true) {
        $read = $Stream.Read($buf, 0, $buf.Length)
        if ($read -le 0) { break }
        $ms.Write($buf, 0, $read)
        $allBytes = $ms.ToArray()
        if ($headerEnd -lt 0) {
            $rawSoFar = [System.Text.Encoding]::ASCII.GetString($allBytes)
            $idx = $rawSoFar.IndexOf("`r`n`r`n")
            if ($idx -ge 0) {
                $headerEnd = $idx + 4
                $headerPart = $rawSoFar.Substring(0, $idx)
                if ($headerPart -match '(?im)^Content-Length:\s*(\d+)') {
                    $contentLength = [int]$Matches[1]
                }
            }
        }
        if ($headerEnd -ge 0 -and ($allBytes.Length - $headerEnd) -ge $contentLength) {
            break
        }
    }

    $totalBytes = $ms.ToArray()
    $ms.Dispose()
    if ($headerEnd -lt 0) { return $null }

    $headerStr = [System.Text.Encoding]::ASCII.GetString($totalBytes, 0, $headerEnd - 4)
    $lines = $headerStr -split "`r`n"
    $reqParts = $lines[0] -split ' '
    if ($reqParts.Length -lt 2) { return $null }

    $method = $reqParts[0].ToUpperInvariant()
    $rawPath = ($reqParts[1] -split '\?')[0].ToLowerInvariant()
    $bodyObj = @{}

    if ($contentLength -gt 0 -and ($totalBytes.Length - $headerEnd) -ge $contentLength) {
        $bodyStr = [System.Text.Encoding]::UTF8.GetString($totalBytes, $headerEnd, $contentLength)
        if (-not [string]::IsNullOrWhiteSpace($bodyStr)) {
            $bodyObj = $bodyStr | ConvertFrom-Json
        }
    }

    return @{
        Method = $method
        Path   = $rawPath
        Body   = $bodyObj
    }
}

$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $Port)
try {
    $listener.Start()
} catch {
    Write-Host "[ERROR] Could not bind to 127.0.0.1:$Port - another bridge instance may already be running." -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Yellow
    exit 1
}

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  Minted Checklist - Local Illustrator Bridge (Windows)" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  Listening on : http://127.0.0.1:$Port/ (localhost only)" -ForegroundColor Green
Write-Host "  Keep this window open while using minted_checklist.html."
Write-Host "  Press Ctrl+C to stop."
Write-Host ""

try {
    while ($true) {
        $client = $listener.AcceptTcpClient()
        try {
            $client.ReceiveTimeout = 5000
            $client.SendTimeout = 5000
            $stream = $client.GetStream()
            $req = Read-HttpRequest -Stream $stream
            if ($null -eq $req) { continue }

            $method = $req.Method
            $path = $req.Path
            $body = $req.Body

            if ($method -eq "OPTIONS") {
                Send-HttpJson -Stream $stream -StatusCode 204 -StatusText "No Content" -Payload $null
                continue
            }

            if ($method -eq "GET" -and $path -eq "/status") {
                $ai = Get-IllustratorApp -LaunchIfClosed $false
                $running = ($null -ne $ai) -or ($null -ne (Get-Process -Name "Illustrator" -ErrorAction SilentlyContinue))
                $openDocs = Get-OpenIllustratorDocs -AiApp $ai
                Send-HttpJson -Stream $stream -StatusCode 200 -StatusText "OK" -Payload @{
                    ok                 = $true
                    version            = "1.0"
                    platform           = "windows"
                    illustratorRunning = [bool]$running
                    openDocs           = @($openDocs)
                    lastBaseDir        = $script:LastResolvedBaseDir
                }
                continue
            }

            if ($method -eq "POST" -and $path -eq "/pick-folder") {
                $initPath = ""
                if ($body -and $body.PSObject.Properties["initialPath"]) {
                    $initPath = [string]$body.initialPath
                }
                Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Opening native folder picker..."
                $picked = Show-NativeFolderPicker -InitialPath $initPath
                if ($picked) {
                    $script:LastResolvedBaseDir = $picked
                    Write-Host "  -> Selected: $picked" -ForegroundColor Green
                    Send-HttpJson -Stream $stream -StatusCode 200 -StatusText "OK" -Payload @{ ok = $true; path = $picked }
                } else {
                    Send-HttpJson -Stream $stream -StatusCode 200 -StatusText "OK" -Payload @{ ok = $false; cancelled = $true }
                }
                continue
            }

            if ($method -eq "POST" -and $path -eq "/close-ai") {
                $scope = if ($body -and $body.PSObject.Properties["scope"] -and $body.scope) { [string]$body.scope } else { "active" }
                $saveMode = if ($body -and $body.PSObject.Properties["saveMode"] -and $body.saveMode) { [string]$body.saveMode } else { "prompt" }

                $ai = Get-IllustratorApp -LaunchIfClosed $false
                if ($null -eq $ai) {
                    Send-HttpJson -Stream $stream -StatusCode 200 -StatusText "OK" -Payload @{
                        ok       = $true
                        closed   = 0
                        openDocs = @()
                        message  = "Adobe Illustrator is not running."
                    }
                    continue
                }
                $closedCount = Close-IllustratorDocs -AiApp $ai -Scope $scope -SaveMode $saveMode
                $remaining = Get-OpenIllustratorDocs -AiApp $ai
                Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Closed $closedCount .ai document(s) (scope=$scope, saveMode=$saveMode)." -ForegroundColor Yellow
                Send-HttpJson -Stream $stream -StatusCode 200 -StatusText "OK" -Payload @{
                    ok       = $true
                    closed   = $closedCount
                    openDocs = @($remaining)
                }
                continue
            }

            if ($method -eq "POST" -and $path -eq "/open-ai") {
                $baseDir = if ($body -and $body.PSObject.Properties["baseDir"]) { [string]$body.baseDir } else { "" }
                $proofDirName = if ($body -and $body.PSObject.Properties["proofDirName"]) { [string]$body.proofDirName } else { "" }
                $closePrev = if ($body -and $body.PSObject.Properties["closePrevious"]) { [bool]$body.closePrevious } else { $false }
                $saveMode = if ($body -and $body.PSObject.Properties["saveMode"] -and $body.saveMode) { [string]$body.saveMode } else { "prompt" }
                $relPaths = @()
                if ($body -and $body.PSObject.Properties["relativePaths"] -and $body.relativePaths) {
                    $relPaths = @($body.relativePaths)
                }

                $opened = New-Object System.Collections.Generic.List[string]
                $errors = New-Object System.Collections.Generic.List[string]
                $resolvedFiles = New-Object System.Collections.Generic.List[string]
                $resolvedBase = $baseDir

                foreach ($rp in $relPaths) {
                    $found = Resolve-SafeAiPath -BaseDir $baseDir -ProofDirName $proofDirName -RelPath ([string]$rp)
                    if ($null -ne $found) {
                        $resolvedFiles.Add($found.FullPath)
                        $resolvedBase = $found.BaseDir
                    } else {
                        $errors.Add("Could not locate file on disk: $rp (set full DA Proof Directory path in Folder Settings)")
                    }
                }

                $closedCount = 0
                if ($resolvedFiles.Count -gt 0) {
                    $ai = Get-IllustratorApp -LaunchIfClosed $true
                    if ($null -ne $ai) {
                        if ($closePrev) {
                            $closedCount = Close-IllustratorDocs -AiApp $ai -Scope "all" -SaveMode $saveMode
                        }
                        foreach ($fullPath in $resolvedFiles) {
                            try {
                                $jsPath = Escape-JsString -Text $fullPath
                                $ai.DoJavaScript("app.open(new File('$jsPath'));") | Out-Null
                                $opened.Add([System.IO.Path]::GetFileName($fullPath))
                                Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Opened in Illustrator: $fullPath" -ForegroundColor Green
                            } catch {
                                try {
                                    Start-Process -FilePath $fullPath
                                    $opened.Add([System.IO.Path]::GetFileName($fullPath))
                                } catch {
                                    $errors.Add("Failed to open $fullPath : $($_.Exception.Message)")
                                }
                            }
                        }
                        $openDocs = Get-OpenIllustratorDocs -AiApp $ai
                    } else {
                        foreach ($fullPath in $resolvedFiles) {
                            try {
                                Start-Process -FilePath $fullPath
                                $opened.Add([System.IO.Path]::GetFileName($fullPath))
                                Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Opened via OS association: $fullPath" -ForegroundColor Green
                            } catch {
                                $errors.Add("Failed to open $fullPath : $($_.Exception.Message)")
                            }
                        }
                        $openDocs = @()
                    }
                } else {
                    $aiCur = Get-IllustratorApp -LaunchIfClosed $false
                    $openDocs = Get-OpenIllustratorDocs -AiApp $aiCur
                }

                Send-HttpJson -Stream $stream -StatusCode 200 -StatusText "OK" -Payload @{
                    ok              = ($opened.Count -gt 0)
                    opened          = @($opened)
                    closed          = $closedCount
                    resolvedBaseDir = $resolvedBase
                    openDocs        = @($openDocs)
                    errors          = @($errors)
                }
                continue
            }

            Send-HttpJson -Stream $stream -StatusCode 404 -StatusText "Not Found" -Payload @{ ok = $false; error = "Not found" }
        } catch {
            Write-Host "[ERROR] $($_.Exception.Message)" -ForegroundColor Red
            try {
                if ($stream) {
                    Send-HttpJson -Stream $stream -StatusCode 500 -StatusText "Internal Server Error" -Payload @{ ok = $false; error = $_.Exception.Message }
                }
            } catch {}
        } finally {
            try { $client.Close() } catch {}
        }
    }
} finally {
    $listener.Stop()
}
