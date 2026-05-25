# Chapter 60: Interview Preparation

1. **Deployment Strategies**
   - *Scenario*: How do you deploy a new version without downtime?
   - *Key Points*:
     - **Rolling Update**: Gradually replace pods (Kubernetes default).
     - **Blue/Green**: Spin up a parallel environment, switch traffic.
     - **Canary**: Route a small % of traffic to the new version to test stability.

2. **Troubleshooting Production**
   - *Scenario*: Users report "500 Internal Server Error" on checkout. How do you debug?
   - *Key Points*:
     - Check Gateway logs for the specific service failing.
     - Check Application Insights/ELK for the exception stack trace.
     - Correlate logs using the Request ID.
     - Check resource usage (CPU/Memory) on the pods.
