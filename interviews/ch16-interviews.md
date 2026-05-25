# Interviews – Chapter 16: C# Essentials

## How to Use This File
- 8 targeted interview questions on C# fundamentals
- Detailed answers with practical code examples
- Rapid-fire reference section for quick preparation

## Questions & Answers

### Q1. Explain LINQ and why it's considered type-safe. Give an example of how it prevents errors.

**Answer:** LINQ enables SQL-like queries in C# with compile-time type checking. Imperative loops (foreach) are error-prone: manual iteration, casting, null checks. LINQ is declarative: expresses intent ("get adults, select names"), compiler verifies correctness. Type safety: compiler knows list contains `Person`; accessing `p.Age` is checked at compile time. Try to access non-existent `p.Salary` → compile error.

**Benefits:**
- Compiler catches errors before runtime (null reference, wrong type)
- Composable operators (chain `.Where().Select().OrderBy()`)
- Optimizable (LINQ-to-SQL translates to SQL; efficient)

**Code Example:**
```csharp
var people = new List<Person> { 
  new Person { Name = "Alice", Age = 30 },
  new Person { Name = "Bob", Age = 15 }
};

// Type-safe LINQ
var adultNames = people
  .Where(p => p.Age >= 18)      // Compiler checks: Age exists
  .Select(p => p.Name)          // Compiler checks: Name exists
  .ToList();

// Error caught at compile time (not runtime)
var salaries = people
  .Select(p => p.Salary)        // Compile error: Salary doesn't exist
  .ToList();
```

### Q2. Compare async/await with Task.Run. When would you use each?

**Answer:** `Task.Run` offloads work to thread pool (still blocks a thread). `async/await` releases thread during I/O, reusing it for other work. 

**Task.Run use case:** CPU-intensive work (computation) that would block.
**async/await use case:** I/O operations (network, disk) that are naturally async.

**Scalability difference:** 
- Thread-based: 10,000 concurrent requests = 10,000 threads (~100MB each = 1GB memory)
- Async: 10,000 concurrent requests = ~100 threads (reused; efficient)

**Code Example:**
```csharp
// Task.Run: offload computation
public Task<int> CalculateAsync(int[] data) {
  return Task.Run(() => {
    // CPU-intensive; blocks thread
    return data.Sum(x => ExpensiveCalculation(x));
  });
}

// async/await: release thread during I/O
public async Task<string> FetchDataAsync() {
  // Releases thread; other work happens
  var response = await httpClient.GetAsync("https://api.example.com");
  return await response.Content.ReadAsStringAsync();
}

// Test: 1000 concurrent I/O requests
// async/await: uses ~10 threads (efficient)
// Task.Run: uses ~1000 threads (wasteful)
```

### Q3. What are C# records and why use them over classes?

**Answer:** Records are immutable types with value equality. Auto-implement equality, ToString, GetHashCode. Init-only properties prevent mutation.

**Records benefits:**
- Immutability prevents bugs (object can't change unexpectedly)
- Value equality (two records with same data are equal)
- Less boilerplate (no manual equality code)
- Functional style (create new record instead of mutating)

**Code Example:**
```csharp
// Class: mutable, reference equality, manual ToString
public class PersonClass {
  public string Name { get; set; }
  public int Age { get; set; }
  // Manual Equals, GetHashCode
}

var p1 = new PersonClass { Name = "Alice", Age = 30 };
var p2 = new PersonClass { Name = "Alice", Age = 30 };
p1 == p2; // false (reference equality)

// Record: immutable, value equality, auto ToString
public record Person(string Name, int Age);

var p1 = new Person("Alice", 30);
var p2 = new Person("Alice", 30);
p1 == p2; // true (value equality)

// Create modified copy without mutating
var p3 = p1 with { Age = 31 }; // New record, p1 unchanged
```

### Q4. How do extension methods enable fluent APIs and improve code?

**Answer:** Extension methods add methods to existing types without subclassing. Enable fluent (chainable) APIs.

**LINQ depends on extensions:** All queryable methods are extensions on `IEnumerable`.

**Code Example:**
```csharp
// Extension method: adds Reverse to string
public static string Reverse(this string s) {
  return new string(s.Reverse().ToArray());
}

// Usage
"hello".Reverse(); // "olleh"

// Fluent API: chain extensions
var result = people
  .Where(p => p.Age > 18)      // Extension method
  .OrderBy(p => p.Name)         // Extension method
  .Select(p => p.Name)          // Extension method
  .ToList();                     // Extension method

// Without extensions, would need wrapper:
result = new QueryBuilder(people)
  .Where(p => p.Age > 18)
  .OrderBy(p => p.Name)
  .Build(); // Less readable, verbose
```

### Q5. Explain nullable reference types. How do they prevent null reference exceptions?

**Answer:** Nullable reference types: compiler warns about potential null dereferences. Declare intent: `string` (non-nullable) vs `string?` (nullable). Compiler prevents `nullableString.Length` (might be null).

**Benefits:**
- Prevent NullReferenceException (most common .NET exception)
- Clear intent (is this value always set or might be null?)
- Early detection (compile-time, not runtime)

**Code Example:**
```csharp
#nullable enable

public class User {
  public string Name { get; set; }        // Non-nullable
  public string? MiddleName { get; set; } // Nullable
}

public string GetFullName(User? user) {
  if (user == null) return "Unknown";
  
  return user.Name;        // ✓ Safe; Name is non-nullable
  // return user.MiddleName.Length; // ❌ Compile error: might be null
  
  return user.MiddleName?.Length ?? 0; // ✓ Safe: null-conditional
}
```

### Q6. Compare pattern matching vs if-else chains. When is pattern matching better?

**Answer:** Pattern matching replaces if-else with cleaner syntax. Can check type, properties, conditions in one expression.

**Switch expressions:** More concise than switch statements.

**Code Example:**
```csharp
// if-else chains: verbose
public string Categorize(object obj) {
  if (obj is int i && i > 0) {
    return "Positive int";
  } else if (obj is int && (int)obj < 0) {
    return "Negative int";
  } else if (obj is string s && s.Length > 10) {
    return "Long string";
  }
  return "Other";
}

// Pattern matching: readable
public string Categorize(object obj) => obj switch {
  int i when i > 0 => "Positive int",
  int i when i < 0 => "Negative int",
  string { Length: > 10 } => "Long string",
  _ => "Other"
};

// Complex patterns
public string Describe(Person person) => person switch {
  { Name: "Alice", Age: > 30 } => "Experienced Alice",
  { Age: < 18 } => "Teenager",
  _ => "Adult"
};
```

### Q7. Why are delegates useful? How do lambdas differ from delegates?

**Answer:** Delegate: type-safe function signature. Lambda: anonymous function implementing delegate. Delegates define contracts (callbacks, event handlers); lambdas implement concisely.

**Code Example:**
```csharp
// Delegate: named contract
public delegate int Calculator(int a, int b);

public Calculator Add => (a, b) => a + b;
public Calculator Multiply => (a, b) => a * b;

// Usage
Calculator calc = Add;
int result = calc(2, 3); // 5

// Lambda: inline, one-time use
var numbers = new[] { 1, 2, 3, 4, 5 };
var evens = numbers.Where(x => x % 2 == 0); // Lambda for Where

// Func<T, TResult> is built-in delegate
Func<int, int, int> subtract = (a, b) => a - b;
```

### Q8. Explain readonly and const. What are their differences and use cases?

**Answer:** `const`: compile-time constant, inlined, immutable. `readonly`: runtime constant, set once (often in constructor), can't be changed.

**Key differences:**
- const: compile-time, inlined everywhere (fast); must initialize immediately
- readonly: runtime, reference lookup (slight overhead); can initialize in constructor

**Code Example:**
```csharp
public class Math {
  public const double PI = 3.14159;        // Compile-time; inlined
  public readonly string ApiKey;           // Runtime; set in constructor
  
  public Math(string apiKey) {
    ApiKey = apiKey;                       // Set once
  }
}

// const behavior
var x = Math.PI;  // Compiler replaces with 3.14159 (inlined)

// readonly behavior
var y = Math.ApiKey;                       // Runtime lookup

// Mutation attempts
Math.PI = 3.14;        // ❌ Compile error: const
obj.ApiKey = "new";    // ❌ Compile error: readonly

// Readonly at class level
public static readonly int[] AllowedIds = { 1, 2, 3 };
// AllowedIds = new[] { 4, 5 };  // ❌ Can't reassign
AllowedIds[0] = 99;  // ✓ Can modify contents (reference is readonly, not array)
```

## Rapid-Fire Checks

**Definitions:**
- **LINQ:** Language-Integrated Query; type-safe, declarative data queries
- **async/await:** Async syntax; releases threads during I/O
- **Record:** Immutable type with value equality and auto ToString
- **Extension method:** Adds method to existing type without subclassing
- **Nullable reference types:** Compiler warns about null dereferences
- **Pattern matching:** Check type/properties/conditions in one expression
- **Delegate:** Type-safe function signature
- **Lambda:** Anonymous function implementing delegate

**Trade-offs:**
- **LINQ vs. foreach:** LINQ more readable; foreach lower overhead (negligible)
- **const vs. readonly:** const faster (inlined); readonly more flexible (runtime initialization)
- **Pattern matching vs. if-else:** Pattern matching more readable; if-else more flexible (custom conditions)

**Pitfalls:**
1. Assuming records are always better (use for value types; classes for entities with identity)
2. Mutable readonly fields (readonly is reference-based; contents can change)
3. Neglecting null reference types (enable them; prevents bugs)
4. Overusing extensions (easy to hide logic; keep it discoverable)

## Cross-Links
- **Related chapters:** `ch18-dotnet-core-fundamentals.md` (dependency injection), `ch24-backend-testing.md` (testing C# code)
- **Related labs:** `lab-04-kestrel-configuration/` (C# ASP.NET Core example)
