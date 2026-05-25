# Lab 40: Docker Fundamentals

##  Scenario
"It works on my machine" is the most common excuse in software development.
Docker solves this by packaging the OS, Runtime, and Application into a single artifact: the **Container Image**.
In this lab, we will containerize our Catalog API and Angular Frontend.

##  Goal
1.  Write a **Multi-Stage Dockerfile** for .NET.
2.  Write a **Nginx Dockerfile** for Angular.
3.  Build and Run containers locally.
4.  Connect them using a **Docker Network**.
5.  Optimize image size.

##  Architecture
`mermaid
graph LR
    subgraph "Docker Host"
    Frontend[Container: Frontend (Nginx)] -->|HTTP| API[Container: API (.NET)]
    API -->|TCP| SQL[Container: SQL Server]
    end
`

##  Estimated Time: 45 Minutes

##  Prerequisites
*   Docker Desktop installed and running.

##  Exercises
| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Dockerfile API](ex-01-dockerfile-api/README.md) | Multi-stage build for .NET. |
| **Ex 02** | [Dockerfile Frontend](ex-02-dockerfile-frontend/README.md) | Serve Angular with Nginx. |
| **Ex 03** | [Build & Run](ex-03-build-run/README.md) | Build images and start containers. |
| **Ex 04** | [Networking](ex-04-networking/README.md) | Connect containers via bridge network. |
| **Ex 05** | [Optimization](ex-05-optimization/README.md) | Reduce image size with .dockerignore. |
