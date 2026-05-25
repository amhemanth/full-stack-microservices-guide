# Lab 25 – Troubleshooting (Dependency Injection)

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| `Unable to resolve service` at runtime | Service not registered or wrong lifetime | Register the interface/implementation in `Program.cs` with correct scope. |
