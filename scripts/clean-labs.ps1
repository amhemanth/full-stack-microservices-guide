<#
.SYNOPSIS
    Cleans up lab directories by removing build artifacts or entire project folders.

.DESCRIPTION
    This script iterates through all lab directories and removes 'bin' and 'obj' folders
    to save disk space. Use the -Reset switch to completely remove 'starter' and 'solution'
    folders, returning the labs to their initial state (requiring setup-lab.ps1 to be run again).

.PARAMETER Reset
    If specified, completely removes 'starter' and 'solution' directories instead of just cleaning build artifacts.

.EXAMPLE
    .\clean-labs.ps1
    Removes bin/obj folders from all labs.

.EXAMPLE
    .\clean-labs.ps1 -Reset
    Removes starter/solution folders from all labs.
#>
param (
    [Switch]$Reset
)

$labsDir = Join-Path $PSScriptRoot "..\labs"
$labFolders = Get-ChildItem -Path $labsDir -Directory -Filter "lab-*"

Write-Host "Cleaning up labs in $labsDir..." -ForegroundColor Cyan

foreach ($lab in $labFolders) {
    Write-Host "Processing $($lab.Name)..." -NoNewline

    if ($Reset) {
        # Deep clean: Remove starter and solution folders
        $starterPath = Join-Path $lab.FullName "starter"
        $solutionPath = Join-Path $lab.FullName "solution"

        if (Test-Path $starterPath) {
            Remove-Item $starterPath -Recurse -Force -ErrorAction SilentlyContinue
            Write-Host " [Removed starter]" -NoNewline -ForegroundColor Yellow
        }
        if (Test-Path $solutionPath) {
            Remove-Item $solutionPath -Recurse -Force -ErrorAction SilentlyContinue
            Write-Host " [Removed solution]" -NoNewline -ForegroundColor Yellow
        }
    }
    else {
        # Standard clean: Remove bin and obj folders
        $binFolders = Get-ChildItem -Path $lab.FullName -Recurse -Directory -Filter "bin" -ErrorAction SilentlyContinue
        $objFolders = Get-ChildItem -Path $lab.FullName -Recurse -Directory -Filter "obj" -ErrorAction SilentlyContinue
        
        $count = 0
        foreach ($folder in $binFolders) {
            Remove-Item $folder.FullName -Recurse -Force -ErrorAction SilentlyContinue
            $count++
        }
        foreach ($folder in $objFolders) {
            Remove-Item $folder.FullName -Recurse -Force -ErrorAction SilentlyContinue
            $count++
        }
        
        if ($count -gt 0) {
            Write-Host " [Cleaned $count build folders]" -NoNewline -ForegroundColor Green
        }
    }
    
    Write-Host "" # New line
}

Write-Host "Cleanup complete!" -ForegroundColor Cyan
