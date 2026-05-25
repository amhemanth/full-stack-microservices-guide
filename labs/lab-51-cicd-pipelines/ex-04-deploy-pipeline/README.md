# Exercise 04: Deploy Pipeline

## Goal
Build a Docker image and push it to a registry.

## Steps
1.  Add Docker steps:
    ```yaml
    - name: Login to Docker Hub
      uses: docker/login-action@v2
      with:
        username: ${{ secrets.DOCKER_USER }}
        password: ${{ secrets.DOCKER_PASS }}
    
    - name: Build and Push
      run: |
        docker build . -t myapp:${{ github.sha }}
        docker push myapp:${{ github.sha }}
    ```
