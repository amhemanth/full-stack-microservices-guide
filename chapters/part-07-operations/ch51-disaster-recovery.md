# Chapter 51: Disaster Recovery & Business Continuity

**Time to Read:** 4-5 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 43 (Data Services)

---

## Learning Objectives

By the end of this chapter, you will be able to:

1. **Design** disaster recovery strategies (RTO/RPO)
2. **Implement** backups, replication, and failover
3. **Explain** different DR patterns and trade-offs
4. **Troubleshoot** recovery processes
5. **Optimize** backup and failover mechanisms
6. **Apply** business continuity planning

---

## RTO and RPO

**RTO (Recovery Time Objective):** How long can you be down?
```
Example: 1 hour RTO = must be recovered within 1 hour
```

**RPO (Recovery Point Objective):** How much data can you lose?
```
Example: 15 minutes RPO = can lose up to 15 minutes of data
```

These drive your backup/replication strategy:

| Requirement | Strategy |
|---|---|
| RTO 1h, RPO 15m | Hourly automated backups |
| RTO 30m, RPO 1m | Real-time replication |
| RTO 5m, RPO 0m | Active-active failover |

---

## Backup Strategies

### Azure SQL Automated Backups

```bash
# Configure backup retention
az sql db backup short-term-retention-policy update \
  --resource-group myRg \
  --server myserver \
  --database mydb \
  --retention-days 30

# Configure long-term backups (separate storage)
az sql db ltr-backup-policies set \
  --resource-group myRg \
  --server myserver \
  --database mydb \
  --weekly-retention "P4W" \
  --monthly-retention "P12M" \
  --yearly-retention "P5Y"
```

### Point-in-Time Restore

```bash
# Restore to specific time
az sql db restore \
  --resource-group myRg \
  --server myserver \
  --name mydb \
  --dest-name mydb-restored \
  --time "2025-12-02T10:00:00Z"
```

### Manual Backups

```bash
# Create on-demand backup
az sql db backup-create \
  --resource-group myRg \
  --server myserver \
  --database mydb
```

---

## Replication

### Geo-Replication (Read Replicas)

For read-heavy workloads:

```bash
# Create read replica in different region
az sql db replica create \
  --resource-group myRg \
  --server myserver \
  --name mydb \
  --partner-server replica-server \
  --partner-resource-group replicaRg
```

### Active-Active Geo-Replication

Bidirectional replication:

```bash
# Enable bidirectional replication
az sql failover-group create \
  --name myFailoverGroup \
  --partner-resource-group replicaRg \
  --partner-server replica-server \
  --resource-group myRg \
  --server myserver \
  --add-db mydb \
  --failover-policy Automatic \
  --grace-period 1
```

### Failover

```bash
# Manual failover to secondary
az sql failover-group set-primary \
  --name myFailoverGroup \
  --resource-group myRg \
  --server replica-server

# Automatic failover with health checks
# Happens automatically if primary goes down
```

---

## Application-Level Replication

For critical data:

```csharp
public class ReplicatedRepository<T> where T : class
{
    private readonly IDbContext _primary;
    private readonly IDbContext _replica;

    public async Task<T> GetByIdAsync(int id)
    {
        try
        {
            // Try primary first
            return await _primary.Set<T>().FindAsync(id);
        }
        catch
        {
            // Fall back to replica
            return await _replica.Set<T>().FindAsync(id);
        }
    }

    public async Task AddAsync(T entity)
    {
        // Write to both
        _primary.Add(entity);
        _replica.Add(entity);
        
        await Task.WhenAll(
            _primary.SaveChangesAsync(),
            _replica.SaveChangesAsync()
        );
    }
}
```

---

## Backup Management

### Retention Policies

```bash
# Delete old backups
az sql db backup delete \
  --resource-group myRg \
  --server myserver \
  --database mydb \
  --backup-name <backup-id>

# Archive to cold storage
az storage blob copy start \
  --source-account-name backup \
  --source-container backups \
  --source-blob database.bak \
  --destination-account-name archive \
  --destination-container old-backups \
  --destination-blob database-2025.bak
```

### Testing Backups

Always verify backups can be restored:

```bash
# Test restore to temporary database
az sql db restore \
  --resource-group myRg \
  --server myserver \
  --name mydb \
  --dest-name mydb-test \
  --time "2025-12-01T00:00:00Z"

# Run tests on restored database
# Verify data integrity

# Delete test database
az sql db delete \
  --resource-group myRg \
  --server myserver \
  --name mydb-test
```

---

## Disaster Recovery Patterns

### Pattern 1: Pilot Light

Keep minimal replica running in standby:

```
Production (Primary):
  Full resources
  
Secondary:
  Minimal resources
  Warm (can quickly scale)
  
Failover:
  Scale secondary to full capacity
  Update DNS
  RTO: 15-30 minutes
```

### Pattern 2: Warm Standby

Replica always running at reduced capacity:

```
Production: 10 instances
Secondary: 3 instances
Total cost: 130%

Failover: 5 minutes (already partially scaled)
RTO: 5-10 minutes
```

### Pattern 3: Hot-Standby / Active-Active

Both sites fully active:

```
Site A: 10 instances
Site B: 10 instances
Total cost: 200%

Failover: < 1 minute (just update DNS)
RTO: < 1 minute
RPO: Near zero
```

---

## Disaster Recovery Runbook

```markdown
# DR Runbook - Database Failure

## Detection
- Alert: Database connectivity error
- Check: Primary database status
- Verify: Replication lag

## Failover Procedure

### Step 1: Assess (5 min)
- [ ] Database truly unavailable (not transient)
- [ ] Failover needed? (>10 min recovery ETA)
- [ ] Notify stakeholders

### Step 2: Promote Secondary (5 min)
- [ ] Execute: az sql failover-group set-primary
- [ ] Verify: Replication stopped
- [ ] Check: All data present

### Step 3: Update Application (2 min)
- [ ] Update connection string to new primary
- [ ] Restart application instances
- [ ] Verify: Connections successful

### Step 4: Validate (5 min)
- [ ] Run health checks
- [ ] Test critical transactions
- [ ] Monitor error rates

## Recovery
- [ ] Restore primary database
- [ ] Re-establish replication
- [ ] Failback when ready
```

---

## Common Pitfalls

### ❌ Never Testing Backups

```
Backup successful ≠ Backup usable
```

**✅ Fix:** Test restores

```bash
# Schedule monthly restore tests
az sql db restore ... --dest-name test-db
# Run verification
# Delete test-db
```

### ❌ RPO Too Tight

```
RPO: 1 second
Cost: Very high (synchronous replication)
Benefit: Minimal
```

**✅ Fix:** Choose realistic RPO

```
Most apps fine with:
- RPO 15 minutes (hourly backups)
- RPO 5 minutes (more frequent backups)
- RPO < 1 minute only if critical
```

---

## Interview Q&A

**Q: Your database is down. You have 1-hour RTO. What do you do?**

A: Execute DR plan:
1. Assess if primary recoverable (5 min)
2. If not, failover to secondary (5 min)
3. Update application connection (2 min)
4. Verify functionality (10 min)
5. Monitor (ongoing)
Total: ~30 minutes (meets 1-hour RTO)

**Q: What's the difference between RPO and RTO?**

A: RPO = acceptable data loss (how far back can backups go). RTO = how long to be down. RTO is service impact, RPO is data loss.

**Q: How would you test DR without downtime?**

A: Use parallel environment:
1. Restore backup to test database
2. Run full test suite
3. Simulate failover (read from test DB)
4. Delete test database

---

## Key Takeaways

- RTO = acceptable downtime
- RPO = acceptable data loss
- Choose DR pattern based on RTO/RPO
- Automated backups aren't enough - test them
- Geo-replication for read-heavy workloads
- Active-active for lowest RTO/RPO
- Document and practice failover procedures
- Monitor replication lag
- Regular DR drills required
- Backup is insurance - test it

---

**Congratulations! You've completed Part 7: Operations!**

**Next: Part 8 - Capstone & Interviews**
