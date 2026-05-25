# Interviews – Chapter 40: Docker Fundamentals

## Questions & Answers

### Q1. Explain the concept of Docker Layers and Caching.
**Answer:**
Docker images are built from layers. Each instruction (RUN, COPY) creates a new layer. Docker caches these layers. If you change a line in the Dockerfile, only that layer and subsequent layers are rebuilt.
*   **Optimization:** Put stable instructions (installing dependencies) at the top and frequently changing instructions (copying source code) at the bottom to maximize cache hits.

### Q2. How do you minimize the size of a Docker image?
**Answer:**
1.  **Multi-stage builds:** Separate build and runtime environments.
2.  **Minimal Base Images:** Use lpine or distroless images.
3.  **Combine Commands:** Chain RUN commands (pt-get update && apt-get install) to reduce layers.
4.  **.dockerignore:** Exclude unnecessary files.

### Q3. What is the difference between docker run -p and EXPOSE?
**Answer:**
*   EXPOSE in Dockerfile is documentation. It tells users which ports the app listens on but does *not* publish them.
*   docker run -p 8080:80 actually publishes the port, mapping host port 8080 to container port 80.

### Q4. How do containers communicate with each other?
**Answer:**
By default, they don't (unless on the default bridge network, but DNS is limited).
*   **User-defined Bridge Network:** Containers on the same network can resolve each other by container name (DNS).
*   **Host Network:** Container shares the host's network stack.
*   **Overlay Network:** For multi-host communication (Swarm/Kubernetes).

### Q5. What happens to data when a container is deleted?
**Answer:**
Data inside the container's writable layer is lost. To persist data, you must use **Volumes** (managed by Docker) or **Bind Mounts** (mapped to host directory).
