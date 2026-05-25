# Lab 24 Solution Notes

Use this README to describe the finished reference implementation once you complete the exercises.

## Verification Commands
```cmd
cd labs\lab-24-csharp-async-linq\solution
 dotnet restore
 dotnet test
```

## Expected Features
- `PersonRecord` implements value equality, `with` expressions, and deconstruction (tests cover all cases).
- `OrderClassifier` uses advanced pattern matching to assign categories.
- `WeatherService` exposes async streams with cancellation support.
- `LinqExtensions` implements `ChunkBy`, `Median`, etc., and tests cover edge cases.

## Stretch Implementations
Document any BenchmarkDotNet runs, analyzers, or performance tweaks you add so learners can compare their work.
