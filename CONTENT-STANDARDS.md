# 🏆 Content Standards & Quality Guidelines

To ensure a consistent, high-quality learning experience, all content in this book must adhere to the following standards.

## 1. Chapter Structure (`chapters/`)
Every chapter must explain *Why*, *How*, and *What*.

| Section | Description | Requirement |
|---------|-------------|-------------|
| **Title & Metadata** | Clear title matching TOC. | Must match `TABLE-OF-CONTENTS.md`. |
| **Introduction** | Hook the reader. Why does this matter? | 1-2 paragraphs. Real-world problem. |
| **Core Concepts** | The theory. | Use bolding for key terms. |
| **Visuals** | Diagrams to explain flows/architecture. | **At least 1 Mermaid diagram per chapter.** |
| **Implementation** | Practical code examples. | C#/.NET 8 or Angular 18+ snippets. |
| **Best Practices** | Do's and Don'ts. | Bulleted list. |
| **Summary** | Recap key takeaways. | 3-5 bullet points. |

### Example Mermaid Diagram
```mermaid
sequenceDiagram
    Client->>API: POST /orders
    API->>Database: Save Order
    API->>Bus: Publish OrderCreated
    Bus-->>EmailService: Send Confirmation
```

## 2. Lab Structure (`labs/`)
Labs are the core value proposition. They must be "unbreakable" and self-contained.

### Folder Structure
```
lab-XX-topic/
├── README.md           # The main lab instructions (Step-by-Step guide)
├── starter/            # Minimal boilerplate. Mostly a README guiding the user to create the project.
│   └── README.md       # How to start, required files, setup, verification, hints.
├── solution/           # The completed reference implementation.
│   └── README.md       # How to run the solution, architecture overview.
└── TROUBLESHOOTING.md  # Common errors and fixes specific to this lab.
```

### Philosophy: "Builder's Mindset"
- **Do not provide pre-written code files in `starter`** unless absolutely necessary (e.g., large assets, complex config).
- **The reader must create the files.** The lab should guide them: "Run `dotnet new webapi`", "Create a file named `OrderService.cs`", etc.
- **Verification:** Every major step must have a verification command (e.g., "Run the app and check localhost:5000/health").

### README.md Template
- **Scenario:** You are a dev at "E-Commerce Co". The boss wants feature X.
- **Goal:** By the end, you will have a working X.
- **Architecture:** Diagram of what we are building.
- **Step-by-Step:**
    1.  **Action:** "Create the project structure."
    2.  **Command:** `dotnet new classlib -n Domain`
    3.  **Code:** "Add the following class to `Domain/Order.cs`..."
    4.  **Explanation:** Why did we do this?
- **Verification:** "Run `dotnet run`. You should see X."

## 3. Interview & Questions (`interviews/`, `interesting-questions/`)
- **Interviews:** Focus on "How would you explain X to a junior/senior?"
- **Interesting Qs:** Focus on "What happens if X fails?" or deep internals.
- **Format:** Question -> Answer -> Diagram (optional) -> Reference.

## 4. Execution Workflow (The "Vertical Slice")
When updating a topic (e.g., "Microservices"), follow this order:
1.  **Update Chapter:** Ensure theory is solid and diagrams exist.
2.  **Build Lab:** Create the `starter` and `solution` projects. Verify the solution runs.
3.  **Write Instructions:** Write the Lab `README.md` based on the solution.
4.  **Review:** Update Interview/Interesting questions to match the lab's learnings.
