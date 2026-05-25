# Lab 41 – Troubleshooting (Event Sourcing)

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| Replay produces wrong state | Event ordering or versioning issues | Store and replay events with proper sequence numbers and idempotency. |
