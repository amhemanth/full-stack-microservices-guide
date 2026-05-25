# Exercise 03.03: Load Balancing Strategies

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Simulate Round-Robin load balancing using Nginx.

## 📋 Scenario
You have 3 instances of your app. You want to distribute traffic evenly.

## 📝 Requirements
1.  Run 3 instances of a "WhoAmI" app (returns its own ID/Port).
2.  Configure Nginx as a load balancer.
3.  Send 10 requests.

## 🚀 Instructions
1.  Create `docker-compose.yml`.
2.  Service `app`: replicas: 3.
3.  Service `nginx`: depends_on `app`.
4.  Nginx config:
    ```nginx
    upstream backend {
      server app:80;
    }
    server {
      location / { proxy_pass http://backend; }
    }
    ```

## ✅ Verification
- `curl http://localhost` 10 times.
- You should see responses from different container IDs (Round Robin).
