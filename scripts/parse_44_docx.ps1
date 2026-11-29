Add-Type -AssemblyName System.IO.Compression.FileSystem

$folder = "C:\Users\maiva\OneDrive\Máy tính\Nội dung đưa vào công cụ\Nội dung đưa vào công cụ"
$outJson = "d:\CODE\Phần mềm hỗ trợ học sinh\trolyhotro\src\data\scenarios_v2.json"

function Get-ParaText($pNode, $ns) {
  $texts = $pNode.SelectNodes(".//w:t", $ns) | ForEach-Object { $_.InnerText }
  return ($texts -join "").Trim()
}

function Parse-Table($tblNode, $ns) {
  $rows = @()
  foreach ($tr in $tblNode.SelectNodes("./w:tr", $ns)) {
    $cells = @()
    foreach ($tc in $tr.SelectNodes("./w:tc", $ns)) {
      $cellParas = @()
      foreach ($p in $tc.SelectNodes(".//w:p", $ns)) {
        $t = Get-ParaText $p $ns
        if ($t) { $cellParas += $t }
      }
      $cells += ($cellParas -join "`n")
    }
    if ($cells.Count -gt 0) {
      $rows += ,$cells
    }
  }
  if ($rows.Count -eq 0) { return $null }
  $headers = $rows[0]
  $bodyRows = if ($rows.Count -gt 1) { @($rows[1..($rows.Count - 1)]) } else { @() }
  return @{
    type = "table"
    headers = $headers
    rows = $bodyRows
  }
}

function Split-ButtonLabels($text) {
  # Handle cases like "Nút bấm · Kết thúc hướng dẫnNút bấm · Nhắn riêng cho cô qua khung chat"
  $parts = $text -split "(?=Nút bấm\s*[·:\-])" | ForEach-Object { $_.Trim() } | Where-Object { $_ }
  $labels = @()
  foreach ($pt in $parts) {
    $clean = ($pt -replace "^Nút bấm\s*[·:\-]\s*", "").Trim()
    if ($clean) { $labels += $clean }
  }
  return $labels
}

function Parse-DocxScenario($filePath) {
  $zip = [System.IO.Compression.ZipFile]::OpenRead($filePath)
  $entry = $zip.Entries | Where-Object { $_.FullName -eq "word/document.xml" }
  $stream = $entry.Open()
  $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::UTF8)
  $xmlStr = $reader.ReadToEnd()
  $reader.Close(); $stream.Close(); $zip.Dispose()

  [xml]$xml = $xmlStr
  $ns = New-Object System.Xml.XmlNamespaceManager($xml.NameTable)
  $ns.AddNamespace("w", "http://schemas.openxmlformats.org/wordprocessingml/2006/main")

  $body = $xml.DocumentElement.SelectSingleNode("w:body", $ns)
  $titleLines = @()
  $screens = @()
  $currentScreen = $null
  $inRevealBlock = $false

  foreach ($node in $body.ChildNodes) {
    if ($node.LocalName -eq "p") {
      $line = Get-ParaText $node $ns
      if (-not $line) { continue }

      if ($line -match "^Màn hình\s+(\d+)\.\s*(.+)$") {
        if ($currentScreen -ne $null) {
          $screens += $currentScreen
        }
        $inRevealBlock = $false
        $currentScreen = [ordered]@{
          screenNumber = [int]$matches[1]
          title = $matches[2].Trim()
          blocks = @()
          buttons = @()
          revealBlocks = @()
        }
      } elseif ($currentScreen -eq $null) {
        $titleLines += $line
      } elseif ($line -match "^Nút bấm\s*[·:\-]") {
        $btns = Split-ButtonLabels $line
        foreach ($b in $btns) {
          $currentScreen.buttons += $b
        }
      } elseif ($line -match "^Nội dung hiện sau khi bấm") {
        $inRevealBlock = $true
      } else {
        $block = @{ type = "text"; content = $line }
        if ($inRevealBlock) {
          $currentScreen.revealBlocks += $block
        } else {
          $currentScreen.blocks += $block
        }
      }
    } elseif ($node.LocalName -eq "tbl" -and $currentScreen -ne $null) {
      $tbl = Parse-Table $node $ns
      if ($tbl -ne $null) {
        if ($inRevealBlock) {
          $currentScreen.revealBlocks += $tbl
        } else {
          $currentScreen.blocks += $tbl
        }
      }
    }
  }
  if ($currentScreen -ne $null) {
    $screens += $currentScreen
  }

  return @{
    titleLines = $titleLines
    screens = $screens
  }
}

$files = Get-ChildItem -LiteralPath $folder -Recurse -Filter "*.docx" | Where-Object { -not $_.Name.StartsWith("~$") } | Sort-Object FullName

$result = @()
$idx = 1
foreach ($f in $files) {
  $rel = $f.FullName.Substring($folder.Length + 1)
  $parsed = Parse-DocxScenario $f.FullName
  $rawTitle = if ($parsed.titleLines.Count -gt 0) { $parsed.titleLines[-1] } else { [System.IO.Path]::GetFileNameWithoutExtension($f.Name) }
  $firstTitle = if ($parsed.titleLines.Count -gt 0) { $parsed.titleLines[0] } else { $rawTitle }

  $result += [ordered]@{
    idx = $idx
    relPath = $rel
    fileName = $f.Name
    firstTitleLine = $firstTitle
    headerLines = $parsed.titleLines
    screens = $parsed.screens
  }
  $idx++
}

$jsonOut = $result | ConvertTo-Json -Depth 12
[System.IO.File]::WriteAllText($outJson, $jsonOut, [System.Text.UTF8Encoding]::new($false))
Write-Output "Parsed $($result.Count) docx files -> $outJson"
