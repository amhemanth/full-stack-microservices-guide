# Chapter 51: Building CI/CD Pipelines

**Time to Read:** 60 minutes
**Difficulty:** 🟡 Intermediate
**Prerequisites:** Chapter 40 (Docker), Chapter 44 (Bicep)
**Labs:** Lab 51

---

## Chapter Overview

Manual deployments are slow, error-prone, and boring. We want to automate everything.

In this chapter, we will build a full **CI/CD Pipeline** using GitHub Actions. We will automate the build, test, and deployment process so that every push to `main` automatically updates our Azure infrastructure and applications.

---

## 🔬 Lab 51: Building CI/CD Pipelines

In this lab, you will create a GitHub Actions workflow to deploy the e-commerce app.

| Step | Description | Est. Time |
| :--- | :--- | :--- |
| **1** | **GitHub Actions Basics** | Create a simple "Hello World" workflow. | 10 min |
| **2** | **Build Pipeline** | Compile code and build Docker images on push. | 20 min |
| **3** | **Test Integration** | Run unit and integration tests in the pipeline. | 15 min |
| **4** | **Deploy Pipeline** | Deploy infrastructure (Bicep) and apps (AKS/ACA). | 25 min |
| **5** | **Environment Protection** | Add manual approval gates for production deployment. | 10 min |

> **[Open Lab 51 Instructions](../../labs/lab-51-cicd-pipelines/README.md)**

---

## CI/CD Pipeline

Continuous Integration (CI):
- Run tests automatically on every commit
- Build artifacts automatically
- Catch issues early

Continuous Deployment (CD):
- Deploy to staging automatically
- Run integration tests
- Deploy to production automatically

---

## Azure DevOps Pipelines

YAML-based pipeline definition:

### Basic Pipeline

```yaml
trigger:
  - main
  - develop

pool:
  vmImage: 'ubuntu-latest'

variables:
  buildConfiguration: 'Release'
  registry: 'myregistry.azurecr.io'
  imageName: 'myapp'

stages:
- stage: Build
  displayName: 'Build and Test'
  jobs:
  - job: BuildAndTest
    displayName: 'Build and Run Tests'
    steps:
    - task: UseDotNet@2
      inputs:
        version: '8.0.x'
    
    - task: DotNetCoreCLI@2
      displayName: 'Restore NuGet packages'
      inputs:
        command: 'restore'
    
    - task: DotNetCoreCLI@2
      displayName: 'Build solution'
      inputs:
        command: 'build'
        arguments: '--configuration $(buildConfiguration) --no-restore'
    
    - task: DotNetCoreCLI@2
      displayName: 'Run unit tests'
      inputs:
        command: 'test'
        arguments: '--configuration $(buildConfiguration) --no-build'
    
    - task: Docker@2
      displayName: 'Build Docker image'
      inputs:
        command: 'build'
        Dockerfile: '**/Dockerfile'
        tags: |
          $(registry)/$(imageName):$(Build.BuildId)
          $(registry)/$(imageName):latest

- stage: Push
  displayName: 'Push to Registry'
  dependsOn: Build
  condition: succeeded()
  jobs:
  - job: PushImage
    steps:
    - task: Docker@2
      displayName: 'Push to ACR'
      inputs:
        command: 'push'
        repository: '$(registry)/$(imageName)'
        tags: |
          $(Build.BuildId)
          latest

- stage: DeployStaging
  displayName: 'Deploy to Staging'
  dependsOn: Push
  condition: succeeded()
  jobs:
  - deployment: DeployStaging
    environment: 'staging'
    strategy:
      runOnce:
        deploy:
          steps:
          - task: KubernetesManifest@0
            inputs:
              action: 'deploy'
              kubernetesServiceConnection: 'myAKS'
              manifests: |
                $(Pipeline.Workspace)/manifests/deployment.yaml
          
          - task: AzureWebAppContainer@1
            inputs:
              azureSubscription: 'mySubscription'
              appName: 'myapp-staging'
              imageName: '$(registry)/$(imageName):$(Build.BuildId)'

- stage: DeployProduction
  displayName: 'Deploy to Production'
  dependsOn: DeployStaging
  condition: succeeded()
  jobs:
  - deployment: DeployProduction
    environment: 'production'
    strategy:
      runOnce:
        deploy:
          steps:
          - task: KubernetesManifest@0
            inputs:
              action: 'deploy'
              kubernetesServiceConnection: 'myAKS'
              manifests: |
                $(Pipeline.Workspace)/manifests/deployment.yaml
```

### Publish Artifacts

```yaml
- task: PublishBuildArtifacts@1
  displayName: 'Publish artifacts'
  inputs:
    PathtoPublish: '$(Build.ArtifactStagingDirectory)'
    ArtifactName: 'drop'
    publishLocation: 'Container'
```

---

## GitHub Actions

GitHub's CI/CD service:

### Workflow YAML

```yaml
name: CI/CD

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup .NET
      uses: actions/setup-dotnet@v3
      with:
        dotnet-version: '8.0.x'
    
    - name: Restore dependencies
      run: dotnet restore
    
    - name: Build
      run: dotnet build --configuration Release --no-restore
    
    - name: Run tests
      run: dotnet test --configuration Release --no-build --verbosity normal
    
    - name: Build Docker image
      run: |
        docker build -t myregistry.azurecr.io/myapp:${{ github.sha }} .
        docker build -t myregistry.azurecr.io/myapp:latest .
    
    - name: Login to Azure Container Registry
      uses: docker/login-action@v2
      with:
        registry: myregistry.azurecr.io
        username: ${{ secrets.REGISTRY_USERNAME }}
        password: ${{ secrets.REGISTRY_PASSWORD }}
    
    - name: Push Docker image
      run: |
        docker push myregistry.azurecr.io/myapp:${{ github.sha }}
        docker push myregistry.azurecr.io/myapp:latest

  deploy-staging:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Deploy to Azure App Service
      uses: azure/webapps-deploy@v2
      with:
        app-name: 'myapp-staging'
        publish-profile: ${{ secrets.AZURE_PUBLISH_PROFILE_STAGING }}
        images: 'myregistry.azurecr.io/myapp:${{ github.sha }}'
    
    - name: Run integration tests
      run: |
        npm install -g newman
        newman run postman-collection.json -e staging.postman_environment.json

  deploy-production:
    needs: deploy-staging
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Deploy to Azure App Service
      uses: azure/webapps-deploy@v2
      with:
        app-name: 'myapp-production'
        publish-profile: ${{ secrets.AZURE_PUBLISH_PROFILE_PRODUCTION }}
        images: 'myregistry.azurecr.io/myapp:${{ github.sha }}'
```

### Using Secrets

```yaml
- name: Login to ACR
  env:
    REGISTRY_USERNAME: ${{ secrets.REGISTRY_USERNAME }}
    REGISTRY_PASSWORD: ${{ secrets.REGISTRY_PASSWORD }}
  run: |
    echo $REGISTRY_PASSWORD | docker login -u $REGISTRY_USERNAME --password-stdin myregistry.azurecr.io
```

---

## Best Practices

### Fast Feedback

✅ Run tests in parallel  
✅ Cache dependencies  
✅ Use smaller Docker images  
✅ Run most critical tests first  

```yaml
- name: Cache NuGet packages
  uses: actions/cache@v3
  with:
    path: ~/.nuget/packages
    key: ${{ runner.os }}-nuget-${{ hashFiles('**/packages.lock.json') }}
    restore-keys: |
      ${{ runner.os }}-nuget-
```

### Safe Deployments

✅ Always deploy to staging first  
✅ Run integration tests before production  
✅ Use blue-green deployments  
✅ Have rollback plan  

### Notifications

```yaml
- name: Notify on failure
  if: failure()
  uses: slackapi/slack-github-action@v1
  with:
    payload: |
      {
        "text": "Pipeline failed for ${{ github.repository }}",
        "blocks": [
          {
            "type": "section",
            "text": {
              "type": "mrkdwn",
              "text": "*Pipeline Failed*\nBranch: ${{ github.ref }}\nCommit: ${{ github.sha }}"
            }
          }
        ]
      }
  env:
    SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK }}
```

---

## Common Pitfalls

### ❌ Slow Pipeline

```yaml
# BAD: Sequential, slow
steps:
  - run: dotnet restore
  - run: dotnet build
  - run: dotnet test
  - run: docker build
  - run: docker push
```

**✅ Fix:** Parallelize

```yaml
# GOOD: Parallel jobs
jobs:
  unit-tests:
    runs-on: ubuntu-latest
  integration-tests:
    runs-on: ubuntu-latest
  build-docker:
    runs-on: ubuntu-latest
```

### ❌ Hardcoded Credentials

```yaml
# BAD
- run: docker login -u myuser -p mypassword
```

**✅ Fix:** Use secrets

```yaml
# GOOD
- run: echo ${{ secrets.DOCKER_PASSWORD }} | docker login -u ${{ secrets.DOCKER_USERNAME }}
```

---

## Interview Q&A

**Q: How would you design a pipeline that deploys to production safely?**

A: Multi-stage pipeline:
1. Build and unit test
2. Deploy to staging
3. Run integration tests
4. Manual approval gate
5. Deploy to production
6. Run smoke tests
7. Rollback on failure

**Q: What's the difference between CI and CD?**

A: CI (Continuous Integration) runs tests automatically. CD (Continuous Deployment) automatically deploys passing code to production. Most teams use CI + manual approval before CD.

**Q: How do you handle secrets in pipelines?**

A: Use platform secrets (GitHub Secrets, Azure Key Vault). Never commit credentials. Rotate regularly. Use service principals instead of personal credentials.

---

## Key Takeaways

- CI automatically tests every commit
- CD automatically deploys passing code
- Use Azure DevOps or GitHub Actions
- Pipeline stages: Build → Test → Staging → Production
- Deploy to staging before production
- Run tests in parallel to speed up feedback
- Use secrets management for credentials
- Always have a rollback plan
- Monitor deployments for issues

---

**Ready for Chapter 48: Health Checks!**


---

## 🧠 Interesting Questions
[Read Chapter 51 Interesting Questions](../../interesting-questions/ch51-interesting.md)

## 🎤 Interview Prep
[Read Chapter 51 Interview Questions](../../interviews/ch51-interviews.md)


---

## Review & Practice

### Deep Dive Questions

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

### Interview Preparation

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



## 💻 Coding Drills
[Start Chapter 51 Coding Drills](../../coding-drills/ch51-coding-drills.md)
