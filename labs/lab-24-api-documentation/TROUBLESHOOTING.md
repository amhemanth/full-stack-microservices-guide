# Lab 23 – Troubleshooting Guide (LINQ Queries)

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| `using System.Linq;` is grayed out or missing | LINQ extension methods not in scope | Add `using System.Linq;` at the top of your file; ensure the project targets .NET 6+ or 8. |
| Query returns no results | Filter predicate too strict or wrong property used | Temporarily remove filters or log intermediate values to verify the data and conditions. |
| `InvalidOperationException: Sequence contains no elements` | Calling `First()`/`Single()` on an empty sequence | Use `FirstOrDefault` / `SingleOrDefault` and handle `null`, or guard with `Any()` before querying. |
| Performance seems slow on large collections | Multiple enumerations of the same sequence | Materialize expensive queries once with `ToList()` and reuse the result, or avoid re‑creating large projections in loops. |
| Confusion between query and method syntax | Mixing styles in one query makes it hard to read | Pick one style per query (prefer method syntax in most modern C# code) and use clear line breaks. |
