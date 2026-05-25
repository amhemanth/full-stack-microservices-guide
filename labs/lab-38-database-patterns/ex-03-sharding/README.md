# Exercise 38.03: Sharding

##  Goal
Split data across multiple databases (Shards) based on a key (e.g., TenantId or Region).

##  Instructions

### 1. Sharding Strategy
Decide on a Shard Key (e.g., CustomerId).
- Customers 1-1000 -> DB_Shard_A
- Customers 1001-2000 -> DB_Shard_B

### 2. Connection Factory
Create a factory that returns the correct connection string based on the key.
`csharp
public string GetConnectionString(int customerId)
{
    return customerId <= 1000 ? _connA : _connB;
}
`

### 3. Dynamic Context
Configure DbContext to accept a connection string in the constructor.

##  Verification
- Create Customer 1 (Shard A).
- Create Customer 1001 (Shard B).
- Verify they exist in different physical databases.
