# Exercise 03.08: Zero Downtime Deployment

**Difficulty:** 🔴 Expert

## 🎯 Goal
Perform a Blue/Green deployment without dropping a single request.

## 📋 Scenario
You are deploying v2. Users shouldn't see a 502 Bad Gateway during the switch.

## 📝 Requirements
1.  Run "Blue" (v1) on port 8081.
2.  Run "Green" (v2) on port 8082.
3.  Nginx points to Blue.
4.  Switch Nginx to Green.
5.  Reload Nginx.

## 🚀 Instructions
1.  Start Blue.
2.  Start Green (wait for health check).
3.  Update Nginx config: `proxy_pass http://green;`.
4.  `nginx -s reload`.
5.  Stop Blue.

## ✅ Verification
- Run a load test (e.g., `k6` or `Apache Bench`) during the reload.
- Ensure 0 failed requests.
