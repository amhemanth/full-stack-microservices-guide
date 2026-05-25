# Lab 53: Security Best Practices Audit

**Estimated Time:** 2-3 hours
**Difficulty:** Intermediate/Advanced

## 🎯 Objectives
- ex-01-security-headers
- ex-02-cors-policies
- ex-03-secrets-management
- ex-04-vulnerability-scanning
- ex-05-penetration-testing-basics

## 📋 Prerequisites
- Previous labs completed
- Azure Subscription (for cloud labs)
- Docker Desktop installed

## 🚀 Instructions

### Step 1: Vulnerability Scanning (SCA)
Software Composition Analysis (SCA) checks your dependencies for known vulnerabilities.
1.  Open a terminal in the `starter` folder.
2.  Run the following command against your Capstone solution:
    ```bash
    dotnet list ../../lab-56-capstone-setup/starter/TechGear.sln package --vulnerable
    ```
3.  **Task:** If any vulnerabilities are found, update the NuGet packages to safe versions.

### Step 2: DevSecOps Automation
1.  Examine the `starter/devsecops-workflow.yml` file.
2.  This is a GitHub Actions workflow that performs three checks:
    *   **Dependency Scan:** Checks for vulnerable NuGet packages.
    *   **SAST (Static Analysis):** Uses DevSkim to find insecure code patterns (e.g., weak crypto).
    *   **Secret Scanning:** Uses TruffleHog to find hardcoded API keys.
3.  **Task:** Copy this file to `.github/workflows/security.yml` in your repository to enable it.

### Step 3: Security Headers
1.  Install the `NWebsec.AspNetCore.Middleware` package in your API project.
2.  Configure `Program.cs` to add headers:
    ```csharp
    app.UseHsts();
    app.UseXContentTypeOptions();
    app.UseReferrerPolicy(opts => opts.NoReferrer());
    app.UseCsp(opts => opts
        .BlockAllMixedContent()
        .DefaultSources(s => s.Self())
    );
    ```

## 📝 Submission
- Commit your changes
- Push to your repository
