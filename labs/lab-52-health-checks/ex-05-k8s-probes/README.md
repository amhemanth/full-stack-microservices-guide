# Exercise 05: K8s Probes

## Goal
Configure Liveness and Readiness probes for Kubernetes.

## Steps
1.  Define two endpoints: /health/live and /health/ready.
2.  **Liveness:** Checks if app is crashed (basic check).
3.  **Readiness:** Checks dependencies (DB, Cache).
4.  Update deployment.yaml to use these probes.
