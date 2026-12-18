Set-Location -LiteralPath $PSScriptRoot
$ErrorActionPreference="Stop"
Add-Type -AssemblyName System.Drawing
$null=New-Item -Type Directory -Force -Path labelpng
$labels = Get-Content -LiteralPath labels.json -Raw -Encoding utf8 | ConvertFrom-Json
function Write-Project065Label([string]$filename,[string]$top,[string]$bottom,[string]$color){
  $bmp=[System.Drawing.Bitmap]::new(48,48)
  $g=[System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode='AntiAlias'
  $g.TextRenderingHint='AntiAliasGridFit'
  $g.Clear([Drawing.Color]::Transparent)
  $path=[Drawing.Drawing2D.GraphicsPath]::new()
  $path.AddArc(2,2,14,14,180,90)
  $path.AddArc(32,2,14,14,270,90)
  $path.AddArc(32,32,14,14,0,90)
  $path.AddArc(2,32,14,14,90,90)
  $path.CloseFigure()
  $accent=[Drawing.ColorTranslator]::FromHtml($color)
  $body=[Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(16,23,43))
  $brush=[Drawing.SolidBrush]::new($accent)
  $pen=[Drawing.Pen]::new($accent,3)
  $g.FillPath($body,$path)
  $g.DrawPath($pen,$path)
  $fmt=[Drawing.StringFormat]::new()
  $fmt.Alignment='Center'
  $fmt.LineAlignment='Center'
  $font=[Drawing.Font]::new('Arial',$(if($top.Length -gt 3){13}else{18}),[Drawing.FontStyle]::Bold,[Drawing.GraphicsUnit]::Pixel)
  $font2=[Drawing.Font]::new('Arial',$(if($bottom.Length -gt 4){10}else{12}),[Drawing.FontStyle]::Bold,[Drawing.GraphicsUnit]::Pixel)
  $g.DrawString($top,$font,$brush,[Drawing.PointF]::new(24,16),$fmt)
  $g.DrawString($bottom,$font2,[Drawing.Brushes]::White,[Drawing.PointF]::new(24,33),$fmt)
  $bmp.Save((Join-Path $PSScriptRoot "labelpng\$filename.png"),[Drawing.Imaging.ImageFormat]::Png)
  foreach($d in @($font,$font2,$fmt,$pen,$brush,$body,$path,$g,$bmp)){$d.Dispose()}
}
foreach($l in $labels){Write-Project065Label $l[0] $l[1] $l[2] $l[3]}
Write-Project065Label icon '065' 'AIO' '#42EC93'
$art = [ordered]@{}
Get-ChildItem -LiteralPath 'labelpng' -Filter '*.png' | Sort-Object Name | ForEach-Object {
  $art[$_.BaseName] = [System.Convert]::ToBase64String([System.IO.File]::ReadAllBytes($_.FullName))
}
[System.IO.File]::WriteAllText((Join-Path $PSScriptRoot 'label-art.json'),($art | ConvertTo-Json),[System.Text.UTF8Encoding]::new($false))
