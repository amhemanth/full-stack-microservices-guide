# Scripts Documentation

This folder contains automation scripts to help manage the book's content and labs.

## Available Scripts

### 1. `generate_lab_scripts.py`
*   **Language**: Python
*   **Purpose**: Generates the `setup-lab.ps1` PowerShell script for every lab folder.
*   **Usage**:
    `ash
    python scripts/generate_lab_scripts.py
    ` 
*   **Details**: 
    *   It iterates through all `lab-*` folders.
    *   It detects the lab type (Console, WebAPI, Angular, MAUI) based on the name.
    *   It writes a custom `setup-lab.ps1` file to that folder.
    *   For **Lab 16**, it injects specific C# code.

### 2. `clean-labs.ps1`
*   **Language**: PowerShell
*   **Purpose**: Cleans up lab directories to save space or reset state.
*   **Usage**:
    *   **Clean Build Artifacts** (Default):
        `powershell
        ./scripts/clean-labs.ps1
        ` 
        Removes `bin` and `obj` folders from all labs.
    *   **Full Reset**:
        `powershell
        ./scripts/clean-labs.ps1 -Reset
        ` 
        Removes `starter` and `solution` folders from all labs.

### 3. `setup-lab.ps1` (Inside each lab folder)
*   **Language**: PowerShell
*   **Purpose**: Sets up the specific lab environment.
*   **Usage**: Run `./setup-lab.ps1` inside a lab folder.
*   **Details**:
    *   Deletes existing `starter`/`solution` folders.
    *   Runs `dotnet new` or `ng new` to create projects.
    *   Restores dependencies.
