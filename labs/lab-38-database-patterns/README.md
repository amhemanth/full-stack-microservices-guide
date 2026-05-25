# Lab 38: Database Patterns (Polyglot Persistence)

## 🧐 Scenario
In a Monolith, we usually have one giant SQL Database.
In Microservices, we follow the **Database per Service** pattern.
*   **Catalog Service**: Needs complex queries and relationships -> **SQL** (Postgres/SQL Server).
*   **Order Service**: Needs high transaction throughput -> **SQL** or **NoSQL** (Document DB).
*   **Basket Service**: Needs fast key-value access -> **Redis**.

Sharing a database creates tight coupling. If Catalog changes a table schema, Order service might break.

## 🎯 Goal
By the end of this lab, you will:
1.  Configure **Catalog.API** to use its own SQLite database (`catalog.db`).
2.  Configure **Order.API** to use its own SQLite database (`orders.db`).
3.  Understand why we don't share tables.

## 🏗️ Architecture

```mermaid
graph TD
    subgraph "Catalog Service"
    API1[Catalog API] --> DB1[(Catalog DB)]
    end
    
    subgraph "Order Service"
    API2[Order API] --> DB2[(Orders DB)]
    end
    
    API1 -.->|NO DIRECT ACCESS| DB2
```

## ⏱️ Estimated Time: 30 Minutes

---

## 🚀 Step 1: Setup
1.  Copy the `solution` from Lab 31 (CQRS).
2.  Add `Order.API` (from Lab 29) if it's missing.

## 💻 Step 2: Configure Catalog Database
Open `Catalog.API/Program.cs`.
We will use EF Core with SQLite.

```csharp
builder.Services.AddDbContext<CatalogContext>(options =>
    options.UseSqlite("Data Source=catalog.db"));
```

## 💻 Step 3: Configure Order Database
Open `Order.API/Program.cs`.
Notice it uses a **different connection string**.

```csharp
builder.Services.AddDbContext<OrderContext>(options =>
    options.UseSqlite("Data Source=orders.db"));
```

## 💻 Step 4: Run and Verify
1.  Run both services.
2.  Create a Product in Catalog.
3.  Create an Order in Order Service.
4.  **Check the files:**
    *   Go to the `solution` folder.
    *   You will see `catalog.db` AND `orders.db`.
    *   They are physically separate files.

## 🧠 Discussion: Cross-Service Queries
"But wait, how do I get the Product Name for an Order if they are in different databases?"
**You cannot write a JOIN query.**
Options:
1.  **API Composition:** The Gateway calls Catalog to get names and Order to get IDs, then combines them.
2.  **Data Duplication:** When an Order is created, save the `ProductName` in the `Orders` table (Snapshotting).
3.  **Eventual Consistency:** Use events to replicate Product data into a Read Model in the Order Service.

---

## 🏁 Conclusion
You have implemented **Database per Service**.
*   **Decoupling:** Services can evolve independently.
*   **Polyglot:** You could easily swap `orders.db` for MongoDB without touching Catalog.
*   **Next:** In Part 6, we move to the **Cloud** (Docker, Azure, Serverless).
3.  **Step 3:** Use `solution/` if you get stuck.

## Validation
- CLI commands to verify endpoints or behavior
- Expected outputs and status codes

## Troubleshooting
- Common issues and quick fixes
- Links to deeper references if needed

## Related Labs
- lab-YY – related topic
- lab-ZZ – prerequisite or follow-up

