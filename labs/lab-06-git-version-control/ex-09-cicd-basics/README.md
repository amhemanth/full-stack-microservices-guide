# Exercise 06.09: CI/CD Basics with GitHub Actions

## 🎯 Goal
Learn how to automate your build and test process. You will create a GitHub Actions workflow that automatically compiles your code and runs tests whenever you push to `main`.

## 🔍 Scenario
Your team is growing. Yesterday, a developer pushed code that didn't compile, breaking the build for everyone. You need to stop this from happening again by implementing **Continuous Integration (CI)**.

## 🛠️ Steps

### 1. Create the Workflow File
In your repository root, create the folder structure:
`.github/workflows/ci.yml`

### 2. Define the Workflow
Paste the following YAML configuration:

```yaml
name: .NET Build & Test

on:
  push:
    branches: [ "main" ]
  pull_request:
    branches: [ "main" ]

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
    - uses: actions/checkout@v3
    
    - name: Setup .NET
      uses: actions/setup-dotnet@v3
      with:
        dotnet-version: 8.0.x
        
    - name: Restore dependencies
      run: dotnet restore
      
    - name: Build
      run: dotnet build --no-restore
      
    - name: Test
      run: dotnet test --no-build --verbosity normal
```

### 3. Trigger the Build
1.  Commit the file: `git add .github && git commit -m "Add CI pipeline"`
2.  Push to GitHub: `git push origin main`
3.  Go to your repository on GitHub -> **Actions** tab.
4.  Watch the build run! 🟢

### 4. Break the Build (Intentionally)
1.  Open a C# file and delete a semicolon `;`.
2.  Commit and push.
3.  Watch the Action fail 🔴.
4.  This proves your safety net is working!

## 🧠 Concept Check
1.  **Triggers:** What does `on: pull_request` do? (Runs the check *before* code is merged).
2.  **Runners:** What is `ubuntu-latest`? (A virtual machine hosted by GitHub).
3.  **Steps:** Why do we `restore` before `build`? (To download NuGet packages).

## 📝 Challenge
Add a step to the workflow that prints "Deploying to Staging..." only if the build succeeds and the branch is `main`.
