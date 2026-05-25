# Chapter 43: Azure Data Services

**Time to Read:** 4-5 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 4 (Database Fundamentals)  
**Labs:** Lab 43

---

## Learning Objectives

By the end of this chapter, you will be able to:

1. **Choose** appropriate Azure data services (SQL, Cosmos, Storage)
2. **Design** databases for high availability and disaster recovery
3. **Implement** backup and restore strategies
4. **Configure** replication and failover for business continuity
5. **Optimize** query performance and indexing
6. **Monitor** database health and performance

---

## Azure Data Services Architecture

```mermaid
graph TB
    A["Application"] -->|SQL Queries| B["Azure SQL Database<br/>(Relational)"]
    A -->|Document Queries| C["Cosmos DB<br/>(NoSQL)"]
    A -->|Blob Storage| D["Azure Storage<br/>(Unstructured)"]
    A -->|Cache| E["Azure Cache<br/>for Redis"]
    
    B -->|Geo-replication| B1["Secondary Region"]
    C -->|Automatic Replication| C1["Multiple Regions"]
    D -->|Geo-redundant| D1["Secondary Region"]
    
    style A fill:#2496ED
    style B fill:#17A2B8
    style C fill:#9932CC
    style D fill:#FFA500
    style E fill:#DC3545
```

---

## Azure SQL Database

Fully managed relational database.

### Create Azure SQL Database

```bash
# Create resource group
az group create --name mygroup --location eastus

# Create SQL server
az sql server create \
  --resource-group mygroup \
  --name myserver \
  --admin-user sqladmin \
  --admin-password MyPassword123!

# Create SQL database
az sql db create \
  --resource-group mygroup \
  --server myserver \
  --name mydb \
  --service-objective S1  # Standard tier
```

### Elastic Pools

Share resources across multiple databases:

```bash
# Create elastic pool
az sql elastic-pool create \
  --resource-group mygroup \
  --server myserver \
  --name mypool \
  --edition Standard \
  --dtu 400 \
  --db-dtu-min 10 \
  --db-dtu-max 100

# Add database to pool
az sql db create \
  --resource-group mygroup \
  --server myserver \
  --name mydb \
  --elastic-pool-name mypool
```

### High Availability

```
Automatic failover groups:
Primary Region → Secondary Region
If primary fails, automatic failover
Read-only replica available
```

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
