# Chapter 47: Provisioning Azure Data Services

**Time to Read:** 45 minutes
**Difficulty:** 🟡 Intermediate
**Prerequisites:** Chapter 46 (Identity & Access Management)
**Labs:** Lab 47

---

## Chapter Overview

We've covered compute (App Service, AKS) and networking. Now let's focus on the stateful part of our application: the data. Azure offers fully managed versions of SQL Server, Redis, and more.

In this chapter, we will provision and configure **Azure SQL Database** and **Azure Cache for Redis** for production use, focusing on performance tiers, backups, and security.

---

## 🔬 Lab 47: Provisioning Azure Data Services

In this lab, you will provision the data layer for the e-commerce app.

| Step | Description | Est. Time |
| :--- | :--- | :--- |
| **1** | **Azure SQL Database** | Provision a SQL Server and Database (DTU vs vCore). | 20 min |
| **2** | **Azure Cache for Redis** | Provision a Redis instance. | 15 min |
| **3** | **Firewall Rules** | Configure server-level firewall rules (initially). | 10 min |
| **4** | **Connection Strings** | Construct connection strings and test connectivity. | 15 min |
| **5** | **Import Data** | Use `sqlcmd` or SSMS to deploy the schema and seed data. | 20 min |

> **[Open Lab 47 Instructions](../../labs/lab-47-azure-data-services/README.md)**

---

## 📚 Core Concepts

### 1. Azure SQL Database
*   **DTU Model:** Bundled measure of compute and storage. Good for simple workloads.
*   **vCore Model:** Independent scaling of compute and storage. Good for flexibility and hybrid benefit.
*   **Serverless:** Auto-scales compute based on workload. Pauses during inactivity.

### 2. Azure Cache for Redis
*   **Basic:** No SLA, single node. Dev/Test only.
*   **Standard:** SLA, two nodes (primary/replica). Production.
*   **Premium:** Higher throughput, clustering, persistence, VNet support.

### 3. Azure Storage
*   **Blob Storage:** For unstructured data (images, logs).
*   **Redundancy:**
    *   **LRS (Locally Redundant):** 3 copies in one datacenter.
    *   **ZRS (Zone Redundant):** 3 copies across availability zones.
    *   **GRS (Geo-Redundant):** Replicated to a secondary region.

---

## ➡️ Next Steps

This concludes Part 6: Cloud & Azure. We have a fully deployed, secure, and scalable application in the cloud.

In **Part 7: Operations & Observability**, we will learn how to monitor it and keep it running smoothly, starting with **Chapter 48: Implementing Structured Logging**.

---

## Key Takeaways
- **Managed Services** reduce operational overhead (backups, patching).
- **DTU vs vCore:** Choose the right purchasing model for your workload.
- **Redundancy:** Configure storage redundancy based on your RPO/RTO requirements.
- **Security:** Always use firewalls and VNet integration for data services.

```bash
# Create failover group
az sql failover-group create \
  --resource-group mygroup \
  --server myserver \
  --partner-server myserver-secondary \
  --failover-group-name myfailovergroup \
  --add-db mydb
```

---

## Cosmos DB

Globally distributed, multi-model NoSQL database.

### Create Cosmos DB

```bash
# Create Cosmos account
az cosmosdb create \
  --resource-group mygroup \
  --name mycosmosdb \
  --kind GlobalDocumentDB \
  --default-consistency-level Eventual \
  --locations regionName=eastus failoverPriority=0 \
  --locations regionName=westus failoverPriority=1
```

### Data Models

#### SQL API (Document Database)

```json
{
  "id": "user-123",
  "name": "John Smith",
  "email": "john@example.com",
  "addresses": [
    {
      "street": "123 Main St",
      "city": "Boston"
    }
  ]
}
```

#### Graph API

```
User --follows--> User
       --likes--> Post
       --comments--> Comment
```

#### Table API

```
Key-Value pairs, like Azure Storage Tables
Fast lookups, good for time series
```

### C# Cosmos DB

```csharp
// Connect to Cosmos DB
var client = new CosmosClient(
    accountEndpoint: "https://mycosmosdb.documents.azure.com:443/",
    authKeyOrResourceToken: "primary-key"
);

var container = client.GetContainer("mydb", "users");

// Insert document
var user = new User { Id = "user-123", Name = "John" };
await container.CreateItemAsync(user);

// Query documents
var query = "SELECT * FROM c WHERE c.email = 'john@example.com'";
var iterator = container.GetItemQueryIterator<User>(query);

var results = new List<User>();
while (iterator.HasMoreResults) {
    var response = await iterator.ReadNextAsync();
    results.AddRange(response);
}

// Update document
user.Name = "Jane";
await container.UpsertItemAsync(user);
```

---

## Azure Storage

Massively scalable cloud storage.

### Blob Storage

Large unstructured data (files, videos, backups):

```csharp
// Connect to Blob Storage
var containerClient = new BlobContainerClient(
    new Uri("https://mystg.blob.core.windows.net/mycontainer"),
    new DefaultAzureCredential()
);

// Upload blob
await containerClient.UploadBlobAsync("myfile.txt", 
    File.OpenRead("myfile.txt"), 
    overwrite: true);

// Download blob
BlobClient blobClient = containerClient.GetBlobClient("myfile.txt");
await blobClient.DownloadAsync();

// List blobs
await foreach (BlobItem blob in containerClient.GetBlobsAsync()) {
    Console.WriteLine(blob.Name);
}

// Delete blob
await blobClient.DeleteAsync();
```

### Queue Storage

Message queue for asynchronous communication:

```csharp
// Connect to Queue Storage
var queueClient = new QueueClient(
    new Uri("https://mystg.queue.core.windows.net/myqueue"),
    new DefaultAzureCredential()
);

// Send message
await queueClient.SendMessageAsync("Order #12345 created");

// Receive messages
QueueMessage[] messages = await queueClient.ReceiveMessagesAsync(
    maxMessages: 10,
    visibilityTimeout: TimeSpan.FromMinutes(5)
);

foreach (QueueMessage message in messages) {
    Console.WriteLine(message.Body);
    
    // Process message...
    
    // Delete message
    await queueClient.DeleteMessageAsync(message.MessageId, message.PopReceipt);
}
```

### File Shares

SMB shares for data:

```bash
# Create file share
az storage share create \
  --account-name mystg \
  --name myshare

# Upload file
az storage file upload \
  --account-name mystg \
  --share-name myshare \
  --source myfile.txt

# Mount on VM (Linux)
# mount -t cifs //mystg.file.core.windows.net/myshare /mnt/azure
```

---

## Data Backup & Recovery

### Azure SQL Backup

Automatic backups:
- Full: Weekly
- Differential: Daily
- Transaction logs: Every 5-10 minutes

```bash
# Point-in-time restore
az sql db restore \
  --resource-group mygroup \
  --server myserver \
  --name mydb-restored \
  --source-name mydb \
  --restore-point-in-time 2024-01-15T14:30:00Z
```

### Cosmos DB Backup

```bash
# Create backup
az cosmosdb backup create \
  --resource-group mygroup \
  --account-name mycosmosdb \
  --backup-type "Continuous"

# Restore from backup
az cosmosdb restore \
  --resource-group mygroup \
  --account-name mycosmosdb-restored \
  --source-account mycosmosdb \
  --restore-timestamp 2024-01-15T14:30:00Z
```

---

## Replication & Disaster Recovery

### Geo-Replication

```
Primary Region (Active)
↓ Continuous replication
Secondary Region (Standby)
↓ Failover if primary down
Service continues in secondary
```

### Read Replicas

```bash
# Create read replica for SQL Database
az sql db replica create \
  --resource-group mygroup \
  --server myserver \
  --name mydb \
  --replica-name mydb-replica \
  --partner-server secondary-server \
  --partner-resource-group secondary-group
```

---

## Performance Tuning

### Indexing Strategy

```sql
-- Create index on frequently filtered column
CREATE INDEX idx_email ON Users(Email);

-- Composite index
CREATE INDEX idx_region_status ON Users(Region, Status);

-- Check missing indexes
SELECT * FROM sys.dm_db_missing_index_details;
```

### Query Optimization

```csharp
// Use prepared statements to avoid N+1 queries
var users = await container.GetItemQueryIterator<User>(
    "SELECT * FROM c WHERE c.region = @region",
    new QueryDefinition("SELECT * FROM c WHERE c.region = @region")
        .WithParameter("@region", "US-East")
);

// Specify projection (don't select all columns)
var query = "SELECT c.id, c.name FROM c";  // Not SELECT *
```

---

## Monitoring

### Azure Monitor Metrics

```bash
# Monitor CPU usage
az monitor metrics list \
  --resource /subscriptions/{subscription}/resourceGroups/mygroup/providers/Microsoft.Sql/servers/myserver/databases/mydb \
  --metric cpu_percent \
  --interval PT1M \
  --start-time 2024-01-15T00:00:00Z \
  --end-time 2024-01-15T01:00:00Z
```

### Query Store

```sql
-- Monitor query execution statistics
SELECT TOP 10
    qt.query_text_id,
    qt.query_sql_text,
    rs.avg_cpu_time,
    rs.avg_logical_io_reads,
    rs.execution_count
FROM sys.query_store_query q
JOIN sys.query_store_query_text qt ON q.query_text_id = qt.query_text_id
JOIN sys.query_store_runtime_stats rs ON q.query_id = rs.query_id
ORDER BY rs.avg_cpu_time DESC;
```

---

## Interview Q&A

**Q: When would you use Cosmos DB instead of SQL Database?**

A: Cosmos for unstructured data, multi-region, flexible schema. SQL for relational, ACID, strong consistency.

**Q: What's the difference between Eventually Consistent and Strong Consistency in Cosmos DB?**

A: Eventually: reads immediately return, might be stale. Strong: reads always fresh, higher latency.

**Q: How does geo-replication help with disaster recovery?**

A: Data replicated to secondary region. If primary region fails, automatic or manual failover to secondary.

**Q: What's the difference between a backup and a replica?**

A: Backup: snapshot in time, restored to a point. Replica: continuously updated copy, used for failover.

---

## Common Pitfalls

### ❌ No Backup Strategy

```
Problem: Database corrupted or deleted
No recovery point
Data loss
```

**✅ Fix:** Automated backups with retention

```bash
# Set SQL Database backup retention
az sql db short-term-retention-policy update \
  --resource-group mygroup \
  --server myserver \
  --database mydb \
  --retention-days 35  # Keep 35 days of backups
```

### ❌ Single Region Deployment

```
Problem: Data center outage in region
Application and data unavailable
Extended downtime
```

**✅ Fix:** Geo-replication to secondary region

```bash
az cosmosdb update \
  --resource-group mygroup \
  --name mycosmosdb \
  --locations regionName=eastus failoverPriority=0 \
  --locations regionName=westus failoverPriority=1
```

### ❌ No Monitoring

```
Problem: Slow queries undetected
Application performance degrades
Users complain, then investigate
```

**✅ Fix:** Monitor key metrics

```bash
# Set up alerts for high CPU
az monitor metrics alert create \
  --resource /subscriptions/.../databases/mydb \
  --condition "avg cpu_percent > 80" \
  --window-size 5m \
  --evaluation-frequency 1m
```

---

## Key Takeaways

- Azure SQL for relational data with ACID guarantees
- Cosmos DB for distributed, flexible schema NoSQL
- Azure Storage for unstructured data at massive scale
- Automatic backups protect against data loss
- Geo-replication provides disaster recovery and high availability
- Read replicas allow scaled read access
- Indexing and query optimization critical for performance
- Always monitor database health and performance
- Test backup and restore procedures regularly
- Use managed services to minimize operations burden

---

**Part 6 Complete! Ready for Part 7: Operations & DevOps!**


---

## 🧠 Interesting Questions
[Read Chapter 47 Interesting Questions](../../interesting-questions/ch47-interesting.md)

## 🎤 Interview Prep
[Read Chapter 47 Interview Questions](../../interviews/ch47-interviews.md)


---

## Review & Practice

### Deep Dive Questions

## Guidance
Azure offers fully managed data services that handle backups, patching, and high availability. Choosing the right service and tier is key to performance and cost.

## Questions & Answers

### Q1. What is the difference between DTU and vCore purchasing models in Azure SQL?
*   **DTU (Database Transaction Unit):** A bundled measure of CPU, Memory, and I/O. Simple, pre-configured performance tiers (Basic, Standard, Premium). Good for steady workloads.
*   **vCore:** Allows you to independently scale Compute and Storage. Offers more flexibility, higher limits, and the ability to use Azure Hybrid Benefit (bring your own license).

### Q2. What is Azure Cache for Redis used for?
It is an in-memory data store used to improve application performance by caching frequently accessed data (session state, API responses, reference data). It reduces load on the primary database and lowers latency.

### Q3. What are the redundancy options for Azure Storage?
*   **LRS (Locally Redundant):** 3 copies in the same datacenter. (Cheapest, protects against disk failure).
*   **ZRS (Zone Redundant):** 3 copies across different Availability Zones in the same region. (Protects against datacenter failure).
*   **GRS (Geo-Redundant):** Replicated to a secondary paired region. (Protects against regional disaster).

### Q4. What is Cosmos DB?
A globally distributed, multi-model NoSQL database service. It offers single-digit millisecond latency, automatic indexing, and multiple consistency levels. It supports APIs for SQL (Core), MongoDB, Cassandra, Gremlin, and Table.

### Interview Preparation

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



## 💻 Coding Drills
[Start Chapter 47 Coding Drills](../../coding-drills/ch47-coding-drills.md)
