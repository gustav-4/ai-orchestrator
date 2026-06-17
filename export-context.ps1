$Root = Get-Location
$OutputFile = Join-Path $Root "project-context.txt"

$IgnoredDirs = @(
    "node_modules",
    ".git",
    "dist",
    "build",
    ".next",
    ".nuxt",
    "coverage",
    ".turbo",
    ".cache",
    ".vscode",
    ".idea",
    "__pycache__",
    ".pytest_cache",
    ".venv",
    "venv"
)

$IgnoredFiles = @(
    "project-context.txt",
    "export-context.ps1",
    "package-lock.json",
    "yarn.lock",
    "pnpm-lock.yaml",
    "poetry.lock",
    "Pipfile.lock"
)

$IgnoredExtensions = @(
    ".png",
    ".jpg",
    ".jpeg",
    ".gif",
    ".webp",
    ".ico",
    ".mp4",
    ".mov",
    ".zip",
    ".tar",
    ".gz",
    ".db",
    ".sqlite",
    ".log",
    ".pyc",
    ".exe",
    ".dll"
)

$ImportantExtensions = @(
    ".py",
    ".js",
    ".jsx",
    ".ts",
    ".tsx",
    ".json",
    ".md",
    ".css",
    ".scss",
    ".html",
    ".yml",
    ".yaml",
    ".toml",
    ".prisma",
    ".graphql",
    ".gql",
    ".cjs",
    ".mjs",
    ".java",
    ".kt",
    ".swift",
    ".go",
    ".rs",
    ".php",
    ".rb",
    ".cs",
    ".sql",
    ".xml"
)

$ImportantFiles = @(
    "package.json",
    "tsconfig.json",
    "vite.config.js",
    "vite.config.ts",
    "next.config.js",
    "next.config.mjs",
    "tailwind.config.js",
    "postcss.config.js",
    "eslint.config.js",
    ".eslintrc",
    ".eslintrc.json",
    ".prettierrc",
    "README.md",
    "Dockerfile",
    "docker-compose.yml",
    ".env.example",
    "requirements.txt",
    "pyproject.toml",
    "Pipfile",
    "manage.py",
    "settings.py"
)

function Is-IgnoredDir($Name) {
    return $IgnoredDirs -contains $Name
}

function Is-IgnoredFile($File) {
    $Name = $File.Name
    $Ext = $File.Extension.ToLower()

    if ($IgnoredFiles -contains $Name) {
        return $true
    }

    if ($Name -eq ".env") {
        return $true
    }

    if ($IgnoredExtensions -contains $Ext) {
        return $true
    }

    return $false
}

function Is-IncludedFile($File) {
    $Name = $File.Name
    $Ext = $File.Extension.ToLower()

    if ($ImportantFiles -contains $Name) {
        return $true
    }

    if ($ImportantExtensions -contains $Ext) {
        return $true
    }

    return $false
}

function Write-Tree($Path, $Prefix = "") {
    $Items = Get-ChildItem -LiteralPath $Path -Force | Where-Object {
        if ($_.PSIsContainer) {
            -not (Is-IgnoredDir $_.Name)
        } else {
            -not (Is-IgnoredFile $_)
        }
    } | Sort-Object @{Expression={$_.PSIsContainer};Descending=$true}, Name

    foreach ($Item in $Items) {
        if ($Item.PSIsContainer) {
            Add-Content -Path $OutputFile -Value "$Prefix$($Item.Name)/" -Encoding UTF8
            Write-Tree $Item.FullName "$Prefix  "
        } else {
            Add-Content -Path $OutputFile -Value "$Prefix$($Item.Name)" -Encoding UTF8
        }
    }
}

function Get-IncludedFiles($Path) {
    $Files = @()

    $Items = Get-ChildItem -LiteralPath $Path -Force

    foreach ($Item in $Items) {
        if ($Item.PSIsContainer) {
            if (-not (Is-IgnoredDir $Item.Name)) {
                $Files += Get-IncludedFiles $Item.FullName
            }
        } else {
            if ((-not (Is-IgnoredFile $Item)) -and (Is-IncludedFile $Item)) {
                $Files += $Item
            }
        }
    }

    return $Files
}

if (Test-Path $OutputFile) {
    Remove-Item $OutputFile
}

Add-Content -Path $OutputFile -Value "# PROJECT CONTEXT EXPORT" -Encoding UTF8
Add-Content -Path $OutputFile -Value "" -Encoding UTF8
Add-Content -Path $OutputFile -Value "Root: $Root" -Encoding UTF8
Add-Content -Path $OutputFile -Value "Generated: $(Get-Date -Format o)" -Encoding UTF8
Add-Content -Path $OutputFile -Value "" -Encoding UTF8

Add-Content -Path $OutputFile -Value "## PROJECT TREE" -Encoding UTF8
Add-Content -Path $OutputFile -Value "" -Encoding UTF8
Add-Content -Path $OutputFile -Value '```text' -Encoding UTF8
Write-Tree $Root
Add-Content -Path $OutputFile -Value '```' -Encoding UTF8
Add-Content -Path $OutputFile -Value "" -Encoding UTF8

$Files = Get-IncludedFiles $Root

Add-Content -Path $OutputFile -Value "## FILES" -Encoding UTF8
Add-Content -Path $OutputFile -Value "" -Encoding UTF8

foreach ($File in $Files) {
    $RelativePath = Resolve-Path -LiteralPath $File.FullName -Relative

    Add-Content -Path $OutputFile -Value "" -Encoding UTF8
    Add-Content -Path $OutputFile -Value "--- FILE: $RelativePath ---" -Encoding UTF8
    Add-Content -Path $OutputFile -Value "" -Encoding UTF8
    Add-Content -Path $OutputFile -Value '```text' -Encoding UTF8

    try {
        $Content = Get-Content -LiteralPath $File.FullName -Raw -Encoding UTF8
        Add-Content -Path $OutputFile -Value $Content -Encoding UTF8
    } catch {
        Add-Content -Path $OutputFile -Value "[Could not read file as UTF-8]" -Encoding UTF8
    }

    Add-Content -Path $OutputFile -Value '```' -Encoding UTF8
}

Add-Content -Path $OutputFile -Value "" -Encoding UTF8
Add-Content -Path $OutputFile -Value "## SECURITY NOTES" -Encoding UTF8
Add-Content -Path $OutputFile -Value "" -Encoding UTF8
Add-Content -Path $OutputFile -Value "- .env files were intentionally excluded." -Encoding UTF8
Add-Content -Path $OutputFile -Value "- Dependency folders, build outputs, binary files, databases and logs were excluded." -Encoding UTF8
Add-Content -Path $OutputFile -Value "- If environment variables are required, provide a sanitized .env.example." -Encoding UTF8

Write-Host ""
Write-Host "Fertig."
Write-Host "Die Datei wurde erstellt:"
Write-Host $OutputFile
Write-Host ""
Write-Host "Anzahl exportierter Dateien:"
Write-Host $Files.Count
