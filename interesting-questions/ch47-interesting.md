# Interesting Questions – Chapter 47: Azure Data Services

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
