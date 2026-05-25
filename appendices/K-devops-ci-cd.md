# Appendix K: DevOps & CI/CD Pipeline Best Practices

## 🚀 CI/CD Pipeline Architecture

```mermaid
graph LR
    A[Developer Push] -->|Git Webhook| B[GitHub Actions]
    B -->|Build| C[Compile Code]
    C -->|Test| D[Run Unit Tests]
    D -->|Scan| E[SAST/Security Scan]
    E -->|Analyze| F[Code Quality]
    F -->|Build Image| G[Docker Image]
    G -->|Push| H[Container Registry]
    H -->|Deploy Dev| I[Dev Environment]
    H -->|Deploy Staging| J[Staging Env]
    H -->|Manual Approve| K[Production]
    style B fill:#90EE90
    style K fill:#FFB6C6
```

---

## 🔧 GitHub Actions Workflow

### Build & Test Pipeline
```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  build-and-test:
    runs-on: ubuntu-latest
    
    steps:
      # Step 1: Checkout code
      - uses: actions/checkout@v3
      
      # Step 2: Setup .NET
      - name: Setup .NET
        uses: actions/setup-dotnet@v3
        with:
          dotnet-version: '8.0.x'
      
      # Step 3: Restore dependencies
      - name: Restore dependencies
        run: dotnet restore
      
      # Step 4: Build
      - name: Build
        run: dotnet build --no-restore --configuration Release
      
      # Step 5: Run unit tests
      - name: Test
        run: dotnet test --no-build --verbosity normal --logger "trx;LogFileName=test-results.trx"
      
      # Step 6: Publish test results
      - name: Publish test results
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: test-results
          path: '**/test-results.trx'
      
      # Step 7: Code coverage
      - name: Generate coverage report
        run: dotnet test /p:CollectCoverage=true /p:CoverageFormat=cobertura
      
      # Step 8: Upload coverage to Codecov
      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage.cobertura.xml
      
      # Step 9: SAST (Static Application Security Testing)
      - name: Run security scan (Snyk)
        uses: snyk/actions/dotnet@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
  
  docker-build:
    needs: build-and-test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Login to Docker Hub
        uses: docker/login-action@v2
        with:
          username: ${{ secrets.DOCKER_USERNAME }}
          password: ${{ secrets.DOCKER_PASSWORD }}
      
      - name: Build and push Docker image
        uses: docker/build-push-action@v4
        with:
          context: .
          push: true
          tags: |
            ${{ secrets.DOCKER_USERNAME }}/myapp:latest
            ${{ secrets.DOCKER_USERNAME }}/myapp:${{ github.sha }}
          cache-from: type=registry,ref=${{ secrets.DOCKER_USERNAME }}/myapp:buildcache
          cache-to: type=registry,ref=${{ secrets.DOCKER_USERNAME }}/myapp:buildcache,mode=max
```

---

## 🎯 Deployment Strategies

### Blue-Green Deployment
```yaml
# Deploy to inactive environment first
# Switch traffic once validated

deploy-blue-green:
  stage: deploy
  script:
    - kubectl apply -f deployment-green.yaml  # Deploy to new environment
    - sleep 30  # Wait for deployment
    - ./health-check.sh http://green.app.local  # Validate
    - kubectl patch service app -p '{"spec":{"selector":{"version":"green"}}}'  # Switch traffic
    - kubectl delete deployment app-blue  # Clean up old
```

### Canary Deployment
```yaml
# Gradually shift traffic to new version

deploy-canary:
  stage: deploy
  script:
    - kubectl apply -f deployment-v2.yaml  # Deploy new version
    - kubectl set weight route app v1=90 v2=10  # 10% to new version
    - sleep 300  # Monitor metrics
    - kubectl set weight route app v1=50 v2=50  # 50/50 split
    - sleep 300
    - kubectl set weight route app v1=0 v2=100  # 100% to new version
```

### Rolling Deployment
```yaml
# Gradually replace old pods with new ones

deploy-rolling:
  stage: deploy
  script:
    - kubectl apply -f deployment.yaml
    - kubectl rollout status deployment/app  # Wait for completion
    # Kubernetes automatically manages: 25% max surge, 25% max unavailable
```

---

## 🔍 Observability in CI/CD

### Monitoring Deployments
```csharp
// Application Insights integration
public void Configure(IApplicationBuilder app)
{
    // Track deployment events
    TelemetryClient telemetry = new();
    telemetry.TrackEvent("DeploymentStarted", 
        new Dictionary<string, string>
        {
            { "Environment", "Production" },
            { "Version", "1.2.0" },
            { "Timestamp", DateTime.UtcNow.ToString() }
        });
}
```

### Health Checks During Deployment
```csharp
builder.Services.AddHealthChecks()
    .AddDbContextCheck<AppDbContext>()
    .AddUrlGroup(new Uri("https://api.trusted.com"), name: "external-api");

app.MapHealthChecks("/health", new HealthCheckOptions
{
    ResponseWriter = UIResponseWriter.WriteHealthCheckUIResponse
});

// Readiness probe (K8s)
app.MapHealthChecks("/health/ready", new HealthCheckOptions
{
    Predicate = (check) => !check.Tags.Contains("live")
});

// Liveness probe (K8s)
app.MapHealthChecks("/health/live", new HealthCheckOptions
{
    Predicate = (check) => check.Tags.Contains("live")
});
```

---

## 🔐 Secret Management in CI/CD

### GitHub Secrets
```yaml
# Store in GitHub Settings > Secrets

- name: Deploy to Azure
  env:
    AZURE_SUBSCRIPTION_ID: ${{ secrets.AZURE_SUBSCRIPTION_ID }}
    AZURE_RESOURCE_GROUP: ${{ secrets.AZURE_RESOURCE_GROUP }}
    DATABASE_PASSWORD: ${{ secrets.DATABASE_PASSWORD }}
  run: |
    az login --service-principal ...
    az deployment group create ...
```

### Rotating Secrets
```bash
# Automated secret rotation every 30 days
0 0 */30 * * /scripts/rotate-secrets.sh

# Example: Rotate database password
az sql server ad-admin update \
  --resource-group mygroup \
  --server myserver \
  --display-name "New Admin" \
  --object-id "<new-object-id>"
```

---

## 🧪 Testing in Pipeline

### Unit Tests
```bash
# Run with coverage threshold
dotnet test --collect:"XPlat Code Coverage" \
  --results-directory "./coverage" \
  --logger "console;verbosity=detailed"

# Fail if coverage below 80%
coverage_percentage=$(cat coverage/coverage.opencover.xml | grep -oP 'sequenceCoverage="\K[^"]*')
if (( $(echo "$coverage_percentage < 80" | bc -l) )); then
  echo "Coverage below 80% threshold"
  exit 1
fi
```

### Integration Tests
```bash
# Start Docker container with test DB
docker run -d \
  -e "ACCEPT_EULA=Y" \
  -e "SA_PASSWORD=TestPassword123!" \
  -p 1433:1433 \
  mcr.microsoft.com/mssql/server:2022-latest

# Run integration tests against test DB
dotnet test --filter "Category=Integration" \
  --configuration Release
```

### Load Testing
```bash
# k6 load test in CI/CD
k6 run --vus 50 --duration 30s load-test.js

# Fail if error rate exceeds 1%
echo "Error rate check..."
```

---

## 📊 CI/CD Metrics

| Metric | Target | How to Measure |
|--------|--------|----------------|
| Build Time | < 5 min | GitHub Actions logs |
| Test Pass Rate | 100% | CI/CD dashboard |
| Code Coverage | > 80% | Coverage reports |
| Deployment Frequency | 1-2x daily | Git commits/deploys |
| Lead Time | < 1 day | Issue → deployment |
| Mean Time to Recovery | < 1 hour | Incident tracking |
| Change Failure Rate | < 15% | Rollback tracking |

---

## ✅ CI/CD Best Practices Checklist

- [ ] Automated testing runs on every commit
- [ ] Code coverage measured and > 80%
- [ ] Security scans (SAST) integrated
- [ ] Docker images built consistently
- [ ] Secrets managed securely (never in code)
- [ ] Deployment manual approval for production
- [ ] Health checks validate post-deployment
- [ ] Rollback capability available
- [ ] Deployment history logged
- [ ] Alerts on failed deployments

---
