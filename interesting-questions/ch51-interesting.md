# Interesting Questions – Chapter 51: CI/CD Pipelines

## Guidance
CI/CD automates the software delivery process. Continuous Integration (CI) builds and tests code. Continuous Deployment (CD) releases it to production.

## Questions & Answers

### Q1. What is the difference between Continuous Delivery and Continuous Deployment?
*   **Continuous Delivery:** Code is automatically built, tested, and prepared for release. The final push to production is *manual* (approval button).
*   **Continuous Deployment:** Code is automatically released to production as soon as it passes all tests. No human intervention.

### Q2. What is a Build Artifact?
The output of the CI process (e.g., a compiled .dll, a Docker image, a ZIP file). It is versioned and immutable. The *same* artifact is deployed to Dev, Staging, and Prod to ensure consistency.

### Q3. What are Quality Gates?
Checkpoints in the pipeline that must be passed before proceeding.
*   *Examples:* Unit tests pass, Code coverage > 80%, No critical vulnerabilities found (SonarQube), Approval from QA lead.

### Q4. What is a Self-Hosted Agent?
A build server that you manage (instead of using the cloud provider's shared agents).
*   *Use Case:* You need access to private network resources (on-prem DB), specialized hardware (GPU), or software that isn't on the hosted agents.
