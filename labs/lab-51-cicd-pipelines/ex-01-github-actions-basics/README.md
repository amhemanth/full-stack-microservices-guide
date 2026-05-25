# Exercise 01: GitHub Actions Basics

## Goal
Create a simple "Hello World" workflow to understand the syntax.

## Steps
1.  Create .github/workflows/hello.yml.
2.  Add content:
    `yaml
    name: Hello World
    on: push
    jobs:
      say-hello:
        runs-on: ubuntu-latest
        steps:
          - name: Print Message
            run: echo "Hello from GitHub Actions!"
    `
3.  Push to GitHub and check the "Actions" tab.
