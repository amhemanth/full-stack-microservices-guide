# Interviews – Chapter 51: CI/CD Pipelines

## Questions & Answers

### Q1. Describe a robust CI/CD pipeline for a Microservice.
**Answer:**
1.  **CI (Pull Request):** Compile, Unit Tests, Linting.
2.  **CI (Merge to Main):** Build Docker Image, Push to Registry (tagged with commit SHA), Publish Helm Chart.
3.  **CD (Dev):** Deploy to Dev cluster. Run Integration Tests.
4.  **CD (Staging):** Deploy to Staging. Run E2E/Performance Tests.
5.  **CD (Prod):** Manual Approval -> Deploy to Prod (Canary/Blue-Green).

### Q2. How do you handle database migrations in CD?
**Answer:**
*   **Option A:** Run migration tool (Flyway/DbUp) as a step in the pipeline before code deployment.
*   **Option B:** Run migration as an "Init Container" in Kubernetes.
*   **Crucial:** Migrations must be backward-compatible (e.g., add column, don't rename) to avoid breaking the running app during deployment.

### Q3. What is "Infrastructure as Code" in the context of CI/CD?
**Answer:**
Storing pipeline definitions (YAML) in the git repository alongside the code.
*   *Benefit:* Version control for the build process. You can test changes to the pipeline in a branch.

### Q4. How do you rollback a failed deployment?
**Answer:**
*   **Revert:** Redeploy the *previous* known good artifact (Docker tag).
*   **Automated:** If health checks fail immediately after deployment, the CD system (like ArgoCD) can auto-rollback.
*   **Feature Flags:** Turn off the broken feature without redeploying.
