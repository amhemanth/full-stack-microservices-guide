# Chapter 41: Docker Compose - Coding Drills

## 🏋️ Drill 1: Docker Compose

**Task:** Write a `docker-compose.yml` service definition for a Redis container.



**Solution:**


```yaml
services:
  redis:
    image: redis:alpine
    ports:
      - "6379:6379"
```


## 🏋️ Drill 2: Networking

**Task:** How do services in docker-compose talk to each other?



**Solution:**


By service name. e.g., The web app connects to `redis` (the service name) as the hostname.

