# Lab 47 – Troubleshooting (Azure Service Bus)

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| Messages land in dead‑letter queue | Max delivery count or processing errors exceeded | Inspect DLQ reason, fix handler, and re‑submit messages. |
