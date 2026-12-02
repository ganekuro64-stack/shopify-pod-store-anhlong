# Packages theme/ into a Shopify-compliant ZIP (forward slashes, root folders at ZIP root)
param(
  [string]$SourceDir = (Join-Path $PSScriptRoot "..\theme"),
  [string]$OutZip = (Join-Path $PSScriptRoot "..\shopify-pod-theme.zip")
)

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$src = (Resolve-Path $SourceDir).Path
$out = [System.IO.Path]::GetFullPath($OutZip)
if (Test-Path $out) { Remove-Item $out -Force }

$zip = [System.IO.Compression.ZipFile]::Open($out, [System.IO.Compression.ZipArchiveMode]::Create)
try {
  Get-ChildItem -Path $src -Recurse -File | ForEach-Object {
    $rel = $_.FullName.Substring($src.Length + 1).Replace('\', '/')
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
      $zip, $_.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal
    ) | Out-Null
  }
} finally {
  $zip.Dispose()
}

$sizeKb = [Math]::Round((Get-Item $out).Length / 1024, 1)
Write-Host "Packaged $out ($sizeKb KB)"
