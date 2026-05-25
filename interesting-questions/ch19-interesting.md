# Interesting Questions – Chapter 19: Building GraphQL APIs with HotChocolate

## Guidance
- Focus on deep reasoning: why, how, failure modes
- Prefer concrete examples and small calculations
- Use Mermaid diagrams to visualize protocols and flows when useful
- Keep answers concise; link to chapters/labs for depth

## Questions

### 1) REST vs. GraphQL: When would you strictly prefer REST over GraphQL?
Answer:
- **Caching:** REST leverages standard HTTP caching (ETags, Cache-Control) effectively at the browser and CDN level. GraphQL requires custom caching strategies since most requests are POST.
- **Simple APIs:** For simple CRUD applications with flat data structures, REST is often simpler to implement and debug.
- **File Uploads:** Handling binary data is natively supported in REST (multipart/form-data), whereas GraphQL often requires workarounds or separate endpoints.
- **Error Handling:** REST uses standard HTTP status codes (404, 500), while GraphQL typically returns 200 OK with an "errors" array, requiring different monitoring approaches.

### 2) What is the "N+1 Problem" in GraphQL and how do you solve it?
Answer:
- **Problem:** Fetching a list of items (e.g., Orders) and then making a separate database query for a related field (e.g., Customer) for *each* item. 1 initial query + N child queries.
- **Solution:** Use **DataLoaders**.
- **Mechanism:** DataLoaders batch requests. Instead of executing N queries immediately, it collects IDs in a short time window (tick) and executes one batch query (`WHERE ID IN (...)`), then distributes results back to the resolvers.

### 3) How does Schema Stitching differ from Apollo Federation?
Answer:
- **Schema Stitching:** A gateway manually merges multiple schemas into one. It's often imperative and centralized.
- **Federation:** A declarative approach where subgraphs (microservices) define how they extend entities. The gateway automatically composes the supergraph. Federation is generally preferred for distributed teams.
