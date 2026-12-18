<#
.SYNOPSIS
PowerShell runner for standalone skill repository web-storybook-visual-documentation.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/web-storybook-visual-documentation'
)

$ErrorActionPreference = 'Stop'
$SkillId = '017'
$SkillSlug = 'web-storybook-visual-documentation'
$RepoUrl = 'https://github.com/vbc-official/web-storybook-visual-documentation.git'

$RequiredInputs = @(
    @{ Field = 'Storybook & Framework Version'; Detail = 'Storybook version (e.g., 8.x), renderer (`@storybook/react-vite`, `nextjs`, `vue3-vite`), and styling setup.' },
    @{ Field = 'Target Components'; Detail = 'Components to document, including complex stateful widgets (dialogs, comboboxes, forms, tables).' },
    @{ Field = 'Global Decorators'; Detail = 'Required theme providers, i18n/RTL wrappers, router mocks, or MSW API handlers.' },
    @{ Field = 'Testing & CI Goals'; Detail = 'Whether `play` interaction tests, `addon-a11y` assertions, or visual snapshots run in CI.' }
)
$Checklist = @(
    'Configured `.storybook/main.ts` and `.storybook/preview.ts` with theme/RTL toolbars.',
    'CSF 3.0 `*.stories.tsx` files covering variants, edge cases, and `autodocs`.',
    'Automated `play` interaction tests and `@storybook/addon-a11y` verification.',
    'Passing `storybook build` and headless story test run.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Storybook Component Catalogs and Interaction Stories'
            Category = 'Frontend & Web Engineering'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
