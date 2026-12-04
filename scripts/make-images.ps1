# Renders og-image.png (1200x630), apple-touch-icon.png (180x180) and icon-48/192/512.png into src/static.
# Windows PowerShell + System.Drawing; run once, outputs are committed.
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $root 'src\static'

function New-Color($hex) { [System.Drawing.ColorTranslator]::FromHtml($hex) }

# --- Open Graph card ---
$bmp = New-Object System.Drawing.Bitmap 1200, 630
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = 'AntiAlias'; $g.TextRenderingHint = 'AntiAliasGridFit'
$g.Clear((New-Color '#FAFAF7'))
$ink = New-Object System.Drawing.SolidBrush (New-Color '#1A1A1A')
$muted = New-Object System.Drawing.SolidBrush (New-Color '#6B6B6B')
$accent = New-Object System.Drawing.SolidBrush (New-Color '#6B5BFF')
$line = New-Object System.Drawing.Pen (New-Color '#E6E4DD'), 2
$g.FillRectangle($ink, 80, 80, 64, 64)
$fMark = New-Object System.Drawing.Font 'Segoe UI', 24, ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)
$sf = New-Object System.Drawing.StringFormat; $sf.Alignment = 'Center'; $sf.LineAlignment = 'Center'
$g.DrawString('SK', $fMark, (New-Object System.Drawing.SolidBrush (New-Color '#FAFAF7')), (New-Object System.Drawing.RectangleF 80, 80, 64, 64), $sf)
$fEyebrow = New-Object System.Drawing.Font 'Consolas', 20, ([System.Drawing.FontStyle]::Regular), ([System.Drawing.GraphicsUnit]::Pixel)
$dot = [string][char]0x00B7
$g.DrawString("PRODUCT MANAGER  $dot  AI & GENAI PRODUCTS  $dot  CSPO", $fEyebrow, $muted, 170, 100)
$fName = New-Object System.Drawing.Font 'Segoe UI Semibold', 112, ([System.Drawing.FontStyle]::Regular), ([System.Drawing.GraphicsUnit]::Pixel)
$g.DrawString('Sumana Kasturi', $fName, $ink, 68, 210)
$fSub = New-Object System.Drawing.Font 'Segoe UI', 40, ([System.Drawing.FontStyle]::Regular), ([System.Drawing.GraphicsUnit]::Pixel)
$g.DrawString('builds AI-powered products.', $fSub, $muted, 80, 350)
$g.DrawLine($line, 80, 470, 1120, 470)
$fStat = New-Object System.Drawing.Font 'Segoe UI Semibold', 34, ([System.Drawing.FontStyle]::Regular), ([System.Drawing.GraphicsUnit]::Pixel)
$fLab = New-Object System.Drawing.Font 'Consolas', 16, ([System.Drawing.FontStyle]::Regular), ([System.Drawing.GraphicsUnit]::Pixel)
$stats = @(@('~$24K/yr','SAAS COST SAVED'), @('~30%','HIGHER HIRE QUALITY'), @('2 mo','SHIPPED EARLY'), @('70%','FEWER MISSED DEADLINES'))
$x = 80
foreach ($s in $stats) { $g.DrawString($s[0], $fStat, $ink, $x, 495); $g.DrawString($s[1], $fLab, $muted, ($x + 3), 548); $x += 265 }
$g.FillEllipse($accent, 1100, 96, 22, 22)
$fUrl = New-Object System.Drawing.Font 'Consolas', 18, ([System.Drawing.FontStyle]::Regular), ([System.Drawing.GraphicsUnit]::Pixel)
$sfR = New-Object System.Drawing.StringFormat; $sfR.Alignment = 'Far'
$g.DrawString('sumanakasturi.com', $fUrl, $accent, (New-Object System.Drawing.RectangleF 600, 98, 480, 30), $sfR)
$bmp.Save((Join-Path $out 'og-image.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()

# --- Apple touch icon ---
$ic = New-Object System.Drawing.Bitmap 180, 180
$g = [System.Drawing.Graphics]::FromImage($ic)
$g.SmoothingMode = 'AntiAlias'; $g.TextRenderingHint = 'AntiAliasGridFit'
$g.Clear((New-Color '#1A1A1A'))
$fI = New-Object System.Drawing.Font 'Segoe UI', 72, ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)
$g.DrawString('SK', $fI, (New-Object System.Drawing.SolidBrush (New-Color '#FAFAF7')), (New-Object System.Drawing.RectangleF 0, 4, 180, 180), $sf)
$g.FillEllipse($accent, 136, 26, 18, 18)
$ic.Save((Join-Path $out 'apple-touch-icon.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $ic.Dispose()
# --- Square app icons (favicon.ico source + web manifest) ---
foreach ($n in 48, 192, 512) {
  $ic = New-Object System.Drawing.Bitmap $n, $n
  $g = [System.Drawing.Graphics]::FromImage($ic)
  $g.SmoothingMode = 'AntiAlias'; $g.TextRenderingHint = 'AntiAliasGridFit'
  $g.Clear((New-Color '#1A1A1A'))
  $k = $n / 180
  $fI = New-Object System.Drawing.Font 'Segoe UI', (72 * $k), ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)
  $g.DrawString('SK', $fI, (New-Object System.Drawing.SolidBrush (New-Color '#FAFAF7')), (New-Object System.Drawing.RectangleF 0, (4 * $k), $n, $n), $sf)
  $g.FillEllipse($accent, (136 * $k), (26 * $k), (18 * $k), (18 * $k))
  $ic.Save((Join-Path $out "icon-$n.png"), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $ic.Dispose()
}
Write-Output 'images written'
