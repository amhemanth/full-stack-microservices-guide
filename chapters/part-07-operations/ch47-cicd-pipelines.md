# Chapter 47: CI/CD Pipelines

**Time to Read:** 5-6 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 8 (Git), Chapter 36 (Docker)

---

## Learning Objectives

By the end of this chapter, you will be able to:

1. **Design** CI/CD pipelines for reliable deployments
2. **Implement** pipelines with Azure DevOps and GitHub Actions
3. **Explain** build, test, and deployment stages
4. **Troubleshoot** pipeline failures and performance issues
5. **Optimize** pipeline execution time
6. **Apply** best practices for safe deployments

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
