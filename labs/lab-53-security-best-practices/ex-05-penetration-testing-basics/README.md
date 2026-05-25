# Exercise 05: Dependency Scanning

## Goal
Find vulnerable NuGet packages.

## Steps
1.  Run the command:
    `ash
    dotnet list package --vulnerable
    `
2.  If any packages appear, update them to the patched version.
3.  Add this check to your CI pipeline (Lab 51).
