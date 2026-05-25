# Chapter 51: Cicd Pipelines - Coding Drills

## 🏋️ Drill 1: CI/CD Pipelines

**Task:** Write a GitHub Actions step to checkout code.



**Solution:**


```yaml
- uses: actions/checkout@v3
```


## 🏋️ Drill 2: Triggers

**Task:** Configure a workflow to run on push to 'main'.



**Solution:**


```yaml
on:
  push:
    branches:
      - main
```

