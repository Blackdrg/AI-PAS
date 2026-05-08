param(
  [string]$Root = (Resolve-Path '.').Path,
  [string]$ReadmeRelative = 'README.md',
  [string]$MdListRelative = 'md_files.txt',
  [string]$SectionHeader = '## 📚 Documentation Index (concatenated)'
)

$ReadmePath = Join-Path $Root $ReadmeRelative
$MdListPath = Join-Path $Root $MdListRelative

if (!(Test-Path $MdListPath)) {
  throw "Required file not found: $MdListPath. Generate it first (md_files.txt)."
}
if (!(Test-Path $ReadmePath)) {
  throw "README not found: $ReadmePath"
}

$DateTag = (Get-Date -Format yyyy-MM-dd)

# Read README as raw string (preserves formatting)
$readmeText = Get-Content -Path $ReadmePath -Raw -ErrorAction Stop

# Build index section
$allMd = Get-Content -Path $MdListPath -ErrorAction Stop

# Exclude README itself
$readmeAbs = $ReadmePath
$allMd = $allMd | Where-Object { $_ -and $_.Trim() -ne '' -and $_ -ne $readmeAbs }

# Exclude nested READMEs already covered elsewhere
$excludeRels = @(
  'admin-frontend/README.md',
  'desktop-electron/README.md',
  'frontend-web/README.md',
  'scripts/README.md',
  'streamlit-dashboard/README.md'
)

$indexBuilder = New-Object System.Text.StringBuilder

$indexBuilder.AppendLine('') | Out-Null
$indexBuilder.AppendLine($SectionHeader) | Out-Null
$indexBuilder.AppendLine('') | Out-Null
$indexBuilder.AppendLine('_Auto-generated from repository .md files on ' + $DateTag + '_') | Out-Null
$indexBuilder.AppendLine('') | Out-Null

foreach ($p in $allMd) {
  $p = $p.Trim()
  if (-not (Test-Path -Path $p)) { continue }

  $rel = $p.Substring($Root.Length + 1).Replace('\\','/')

  if ($excludeRels -contains $rel) { continue }

  $indexBuilder.AppendLine('### `' + $rel + '`') | Out-Null
  $indexBuilder.AppendLine('') | Out-Null
  $indexBuilder.AppendLine((Get-Content -Path $p -Raw)) | Out-Null
  $indexBuilder.AppendLine('') | Out-Null
  $indexBuilder.AppendLine('---') | Out-Null
  $indexBuilder.AppendLine('') | Out-Null
}

$indexSection = $indexBuilder.ToString().TrimEnd() + "`n"

# Replace existing index section if present; otherwise append.
# We match from the section header to end-of-file.
$pattern = [regex]::Escape($SectionHeader) + '([\s\S]*)$'

if ($readmeText -match $pattern) {
  $readmeText = [regex]::Replace($readmeText, $pattern, $indexSection)
} else {
  $readmeText = $readmeText.TrimEnd() + "`n" + $indexSection
}

Set-Content -Path $ReadmePath -Value $readmeText -Encoding utf8

