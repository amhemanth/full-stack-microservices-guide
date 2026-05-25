# Exercise 38.04: Multi-Tenancy

##  Goal
Serve multiple tenants (clients) from the same application.

##  Instructions

### 1. Database per Tenant
Use the Sharding strategy (Ex 03) but map TenantId (from Header/Subdomain) to a Connection String.

### 2. Single Database (Discriminator)
Add TenantId column to EVERY table.
Use EF Core Global Query Filters.
`csharp
modelBuilder.Entity<Order>().HasQueryFilter(o => o.TenantId == _currentTenantId);
`

##  Verification
- Set TenantId=1. Create Order.
- Set TenantId=2. List Orders. Should be empty.
