# Interesting Questions – Chapter 40: Docker Fundamentals

## Guidance
Docker solves the "it works on my machine" problem by packaging apps into containers. Key concepts include Images (blueprints), Containers (instances), and Dockerfiles (recipes).

## Questions & Answers

### Q1. What is the difference between a Docker Image and a Container?
An **Image** is a read-only template with the application code and dependencies. A **Container** is a running instance of that image. You can run multiple containers from the same image.

### Q2. Why are Multi-Stage builds important?
Multi-stage builds allow you to use a large SDK image to build the app (compile, publish) and then copy only the final artifacts to a small Runtime image. This drastically reduces the final image size (e.g., 800MB -> 80MB) and improves security by removing build tools.

### Q3. What is the difference between CMD and ENTRYPOINT?
*   **ENTRYPOINT:** Defines the executable to run. It is not easily overridden.
*   **CMD:** Provides default arguments to the ENTRYPOINT. Can be easily overridden by passing arguments to docker run.
*   *Best Practice:* Use ENTRYPOINT for the main command (dotnet MyApp.dll) and CMD for default args.

### Q4. How does .dockerignore improve build performance?
It prevents unnecessary files (like obj/, in/, .git/) from being sent to the Docker daemon (build context). This speeds up the build and prevents cache invalidation.

### Q5. What is the difference between COPY and ADD?
*   **COPY:** Copies files from the local host to the container. Preferred for most use cases.
*   **ADD:** Can also download files from URLs and extract tarballs automatically. Use only when necessary.
