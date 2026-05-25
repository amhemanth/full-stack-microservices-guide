# Exercise 03.06: Full Production Deployment

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Orchestrate a full stack (Frontend, Backend, DB, Redis) using Docker Compose.

## 📋 Scenario
You need to spin up the entire environment with one command.

## 📝 Requirements
1.  **Postgres**: With persistent volume.
2.  **Redis**: For caching.
3.  **Backend**: .NET API, depends on DB/Redis.
4.  **Frontend**: Nginx serving React/Angular.

## 🚀 Instructions
1.  Create `docker-compose.yml`.
2.  Define services.
3.  Use `environment` variables to pass connection strings.
4.  Use `networks` to isolate backend/db from public.

## ✅ Verification
- `docker-compose up -d`.
- All services healthy.
- Frontend can talk to Backend, Backend can talk to DB.
- Data persists after `docker-compose down` and `up`.
