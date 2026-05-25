# Interviews – Chapter 47: Azure Data Services

## Questions & Answers

### Q1. When would you choose Azure SQL Database vs. SQL Managed Instance?
**Answer:**
*   **Azure SQL Database:** Best for modern cloud-native apps. Fully managed, serverless options, high availability built-in.
*   **SQL Managed Instance:** Best for "Lift and Shift" migrations. Provides near 100% compatibility with on-prem SQL Server (Agent, CLR, cross-database queries), VNet isolation by default.

### Q2. How do you handle database schema migrations in a CI/CD pipeline?
**Answer:**
1.  Generate migration scripts (idempotent) from your ORM (EF Core) or tool (DbUp, Flyway).
2.  In the CD pipeline, use a task (Azure SQL DacpacTask or CLI) to execute the script against the target database.
3.  *Best Practice:* Separate data migration from code deployment. Use feature flags to handle schema changes without downtime.

### Q3. Explain the "Serverless" tier in Azure SQL Database.
**Answer:**
It automatically scales compute based on workload demand and bills per second.
*   **Auto-pause:** Can pause the database during inactive periods (only storage cost) and auto-resume when accessed.
*   **Use Case:** Intermittent, unpredictable workloads or dev/test environments.

### Q4. What is the difference between RPO and RTO?
**Answer:**
*   **RPO (Recovery Point Objective):** How much data can you afford to lose? (e.g., "1 hour of data"). Determined by backup frequency/replication.
*   **RTO (Recovery Time Objective):** How long can you afford to be down? (e.g., "4 hours to restore"). Determined by failover automation and restore speed.
