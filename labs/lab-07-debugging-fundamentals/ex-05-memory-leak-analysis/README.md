# Exercise 07.05: Memory Leak Analysis

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Identify and fix a memory leak using `dotnet-counters` and `dotnet-dump`.

## 📋 Scenario
Your app's memory usage keeps growing until it crashes with `OutOfMemoryException`.

## 📝 Requirements
1.  Create a static list that keeps adding objects forever.
2.  Monitor memory usage.
3.  Capture a dump.
4.  Analyze the dump.

## 🚀 Instructions
1.  `static List<byte[]> _leak = new();`
2.  In a loop, add `new byte[1024]` every 10ms.
3.  Run `dotnet-counters monitor -p <PID> --counters System.Runtime`.
4.  Watch "GC Heap Size" grow.
5.  Run `dotnet-dump collect -p <PID>`.
6.  Run `dotnet-dump analyze <dump_file>`.
7.  Command: `dumpheap -stat`.

## ✅ Verification
- `dumpheap` should show `Byte[]` taking up most of the memory.
- Fix the leak by clearing the list or removing the static reference.
