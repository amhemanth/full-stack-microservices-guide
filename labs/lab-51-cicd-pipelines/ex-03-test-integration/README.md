# Exercise 03: Docker Build

## Goal
Build a Docker image in the pipeline.

## Steps
1.  Add a step to build the image:
    ```yaml
    - name: Docker Build
      run: docker build . -t myapp:${{ github.sha }}
    ```
2.  (Optional) Login to Docker Hub/ACR and push:
    ```yaml
    - name: Login
      uses: docker/login-action@v2
      with:
        username: ${{ secrets.DOCKER_USER }}
        password: ${{ secrets.DOCKER_PASS }}
    - name: Push
      run: docker push myapp:${{ github.sha }}
    ```
