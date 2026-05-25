# Interviews – Chapter 39: Azure App Service

## How to Use This File
- 5 detailed questions on Azure App Service architecture, scaling, and deployment.
- Practical examples of troubleshooting and optimization.
- Rapid-fire reference section for quick preparation.

## Questions & Answers

### Q1. Explain the difference between the Standard and Premium App Service Plans.
**Answer:**
*   **Standard (S1-S3):** Production workloads, supports auto-scale (up to 10 instances), deployment slots (5), and daily backups. Uses shared compute infrastructure but dedicated VMs.
*   **Premium (P1v2-P3v3):** High performance, faster processors (Dv2/Dv3 series), supports more instances (up to 30-100), more slots (20), and VNet integration.
*   **Key Differentiator:** Premium is required for advanced networking (Private Endpoints) and higher scale limits.

### Q2. How would you troubleshoot a "502 Bad Gateway" error in App Service?
**Answer:**
1.  **Check Logs:** Look at Log Stream or Application Insights for exceptions.
2.  **Resource Usage:** Check CPU/Memory. If high, the process might be crashing or hanging.
3.  **Application Crash:** Check "Diagnose and solve problems" -> "Application Crashes".
4.  **Startup Time:** If it happens on deployment, the app might be taking too long to start. Increase WEBSITES_CONTAINER_START_TIME_LIMIT.
5.  **Upstream:** If calling a backend, is the backend down?

### Q3. Describe a Blue/Green deployment strategy using App Service Slots.
**Answer:**
1.  Deploy the new version of the code to the "Staging" slot.
2.  Run smoke tests and warm up the application in Staging.
3.  Perform a "Swap" operation. Azure warms up the worker, swaps the VIPs (Virtual IP addresses) or internal routing.
4.  Production traffic now flows to the new code.
5.  If issues arise, swap back immediately (Rollback).

### Q4. How does Auto-Scaling work in App Service?
**Answer:**
Auto-scaling adds or removes VM instances based on rules.
*   **Metric-based:** "If CPU > 70% for 10 mins, add 1 instance."
*   **Time-based:** "At 9 AM, set instances to 5."
*   **Limits:** You define a minimum and maximum instance count to control costs.

### Q5. What is Kudu and how do you use it?
**Answer:**
Kudu is the advanced tools console (SCM) for App Service.
*   **Access:** https://<app-name>.scm.azurewebsites.net
*   **Features:** File browser, PowerShell console, Process Explorer, WebJobs dashboard, Deployment logs.
*   **Use Case:** Debugging file issues, capturing memory dumps, viewing environment variables.
