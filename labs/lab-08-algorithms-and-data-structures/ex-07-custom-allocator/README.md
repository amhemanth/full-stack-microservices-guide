# Exercise 08.07: Custom Allocator (ArrayPool)

**Difficulty:** 🔴 Expert

## 🎯 Goal
Reduce Garbage Collection (GC) pressure by reusing memory.

## 📋 Scenario
Your high-performance web server processes 100k requests/sec. Each request allocates a `byte[4096]` buffer. This causes frequent Gen 0 GCs.

## 📝 Requirements
1.  Benchmark `new byte[4096]` in a loop.
2.  Benchmark `ArrayPool<byte>.Shared.Rent(4096)` and `Return()`.
3.  Measure GC collections.

## 🚀 Instructions
1.  Use `BenchmarkDotNet` or a simple loop with `GC.CollectionCount(0)`.
2.  **Scenario A**: `var b = new byte[4096];`
3.  **Scenario B**: `var b = ArrayPool<byte>.Shared.Rent(4096); try { ... } finally { ArrayPool<byte>.Shared.Return(b); }`

## ✅ Verification
- Scenario B should have near-zero GC collections.
- Scenario A should have thousands.
