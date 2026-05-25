# Exercise 07.07: Analyzing Dumps

**Difficulty:** 🔴 Expert

## 🎯 Goal
Debug a crash "post-mortem" using a crash dump file.

## 📋 Scenario
The app crashed in production at 3 AM. You have the dump file. Why did it crash?

## 📝 Requirements
1.  Create an app that throws `UnhandledException`.
2.  Configure automatic dump collection (or manually collect before crash).
3.  Open dump in VS or `dotnet-dump`.

## 🚀 Instructions
1.  `throw new InvalidOperationException("Boom!");`
2.  Set env var `DOTNET_DbgEnableMiniDump=1`.
3.  Run app -> Crash -> `coredump` created.
4.  `dotnet-dump analyze coredump`.
5.  `clrstack`.
6.  `pe` (Print Exception).

## ✅ Verification
- `pe` should show "System.InvalidOperationException: Boom!".
- `clrstack` should show the method where it was thrown.
