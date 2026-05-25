# Interesting Questions – Chapter 52: Health Checks

## Guidance
Health checks allow orchestrators (Kubernetes, Load Balancers) to know if your app is ready to receive traffic or needs to be restarted.

## Questions & Answers

### Q1. What is the difference between Liveness and Readiness probes?
*   **Liveness:** "Is the app crashed?" If fails -> Restart the container. (Checks: Deadlocks, OOM).
*   **Readiness:** "Can the app serve traffic?" If fails -> Remove from Load Balancer. (Checks: DB connection, Cache warming).

### Q2. What is the "Startup" probe?
A probe that runs only once at startup. It allows slow-starting apps (e.g., loading large ML models) time to initialize without being killed by the Liveness probe.

### Q3. Should a Health Check fail if a dependency is down?
*   **Liveness:** NO. If the DB is down, restarting the web app won't fix it.
*   **Readiness:** YES (usually). If the DB is down, the app can't serve requests, so stop sending traffic. *Nuance:* If the app has a fallback (cached data), it might stay Ready.

### Q4. What is the Health Checks UI?
A library (AspNetCore.HealthChecks.UI) that provides a visual dashboard showing the status (Healthy/Degraded/Unhealthy) and history of all your services and their dependencies.
