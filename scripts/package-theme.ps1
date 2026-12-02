# Packages the 7 Shopify theme folders from repo root into a Shopify-compliant ZIP
param(
  [string]$RootDir = (Join-Path $PSScriptRoot ".."),
  [string]$OutZip = (Join-Path $PSScriptRoot "..\shopify-pod-theme.zip")
)

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$root = (Resolve-Path $RootDir).Path
$out = [System.IO.Path]::GetFullPath($OutZip)
if (Test-Path $out) { Remove-Item $out -Force }

$themeFolders = @("assets", "config", "layout", "locales", "sections", "snippets", "templates")
$zip = [System.IO.Compression.ZipFile]::Open($out, [System.IO.Compression.ZipArchiveMode]::Create)
try {
  foreach ($folder in $themeFolders) {
    $dir = Join-Path $root $folder
    if (-not (Test-Path $dir)) { continue }
    Get-ChildItem -Path $dir -Recurse -File | ForEach-Object {
      $rel = $_.FullName.Substring($root.Length + 1).Replace('\', '/')
      [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
        $zip, $_.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal
      ) | Out-Null
    }
  }
} finally {
  $zip.Dispose()
}

$sizeKb = [Math]::Round((Get-Item $out).Length / 1024, 1)
Write-Host "Packaged $out ($sizeKb KB)"
