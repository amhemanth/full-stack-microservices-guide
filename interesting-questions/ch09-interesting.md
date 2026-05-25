# Interesting Questions – Chapter 9: TypeScript Essentials

## Guidance
- Focus on deep reasoning: why, how, failure modes
- Prefer concrete examples and small calculations
- Use Mermaid diagrams to visualize concepts when useful
- Keep answers concise; link to chapters/labs for depth

## Questions

### 1) Why does TypeScript force you to declare types, and how does that prevent entire categories of bugs?

Answer:
- **Type safety at compile time:** TypeScript catches type mismatches before runtime (e.g., calling `.toUpperCase()` on a number fails compile, not in production)
- **Self-documenting code:** Function signatures show what types are expected and returned (reduces onboarding time, fewer surprises)
- **Refactoring confidence:** Change a type once, compiler finds all affected code (impossible in untyped JavaScript)
- **Trade-off:** Extra verbosity upfront (declarations add lines) but saves debugging hours later

Example:
```typescript
// JavaScript: Bug at runtime
function getUserEmail(user) {
  return user.email.toLowerCase(); // Crashes if user is null
}

// TypeScript: Caught at compile time
function getUserEmail(user: User): string {
  return user.email.toLowerCase(); // Compiler: user might be null
}
```

### 2) What does "structural typing" mean in TypeScript, and why is it different from nominal typing in C#?

Answer:
- **Structural typing:** TypeScript cares about shape, not name. If two objects have same properties/methods, they're compatible types
- **Nominal typing:** C# cares about declared name; two classes with identical structure are incompatible unless one extends the other
- **Advantage of structural:** Flexibility; duck typing safety (if it quacks like a duck, it's a duck)
- **Disadvantage of structural:** Can accidentally treat incompatible things as compatible if shapes match

Example:
```typescript
interface User { name: string; }
interface Person { name: string; }

const user: User = { name: "Alice" };
const person: Person = user; // ✓ OK in TypeScript (same shape)

// In C#: ERROR unless Person extends User
```

### 3) Why does TypeScript distinguish between types and values, and what breaks if you confuse them?

Answer:
- **Types (compile-time):** `interface`, `type`, `class` (shape definitions; erased after compilation)
- **Values (runtime):** `const`, `let`, `var` (actual data; exists in JavaScript)
- **The distinction:** You can use `class` for both (class creates type AND value), but `interface` only type
- **What breaks:** Using `interface` as value causes error: `interface has no runtime representation`

Example:
```typescript
interface Config { apiUrl: string; }
class Logger { } // Creates both type and value

const config: Config = { apiUrl: "..." }; // OK
const logger = new Logger(); // OK (Logger is a value)

// But:
interface User { }
const u = new User(); // ERROR: interface is not a constructor
```

### 4) How do generics enable type-safe reusable code, and what problem do they solve in collections?

Answer:
- **Problem without generics:** Arrays store any type; lose information about what's inside
  - `const users = []; users.push("string"); // Oops, mixed types`
- **Generics solution:** Parameterize types; specify what's inside the collection
  - `const users: Array<User> = []; users.push("string"); // ERROR, caught at compile`
- **Enables reusable functions:** Write once for any type
  - `function first<T>(arr: T[]): T { ... }` works for User[], string[], etc.

Example:
```typescript
// Without generics: lose type info
const items: any[] = [1, "two", 3];
const first = items[0]; // Type is 'any', lost info

// With generics: preserve type
const numbers: Array<number> = [1, 2, 3];
const first: number = numbers[0]; // Type preserved
```

### 5) What does "contravariance" and "covariance" mean, and why does it matter for function parameter types?

Answer:
- **Covariance:** If Dog extends Animal, then Dog[] extends Animal[] (subtypes substitute for supertypes in outputs)
- **Contravariance:** Function parameters are contravariant; a function accepting Animal can replace one accepting Dog
- **Why it matters:** Type safety in callback assignments; passing function that handles more general type is safe
- **Real impact:** Prevents runtime errors in event handlers, map/filter callbacks

Example:
```typescript
class Animal { move() {} }
class Dog extends Animal { bark() {} }

// Covariant return type: OK
function getAnimal(): Dog { return new Dog(); } // Returns subtype, safe
function processAnimal(): Animal { return getAnimal(); } // OK

// Contravariant parameter: function accepting more general type is safe
type AnimalHandler = (a: Animal) => void;
type DogHandler = (d: Dog) => void;

const animalHandler: AnimalHandler = (a) => a.move();
const dogHandler: DogHandler = animalHandler; // OK, animalHandler handles any animal
```

### 6) Why do union types (`string | number`) and intersection types (`A & B`) enable flexible type design?

Answer:
- **Union types:** Value can be one of several types; function must handle all possibilities (defensive programming)
- **Intersection types:** Value must satisfy all constraints simultaneously; combines capabilities
- **Flexibility:** Express "this could be multiple things" or "must be both things" without complex inheritance
- **Safety:** Forces you to narrow (check which type) before unsafe operations

Example:
```typescript
// Union: could be either
type ID = string | number;
function processID(id: ID) {
  if (typeof id === "string") {
    id.toUpperCase(); // Safe: know it's string
  }
}

// Intersection: must be both
type Service = API & Database;
const service: Service = { ...apiMethods, ...dbMethods }; // Must have both
```

### 7) What's the difference between `unknown` and `any`, and why should you never use `any`?

Answer:
- **`any`:** Turns off all type checking; opt-out of TypeScript entirely (defeats purpose)
- **`unknown`:** Type-safe `any`; you must narrow before using (forces defensive checks)
- **Why `any` is dangerous:** Silently propagates type errors; defeats compile-time safety
- **Better approach:** Use `unknown` and narrow, or use conditional types for flexibility

Example:
```typescript
let value: any = "string";
value.toUpperCase(); // ✓ Allowed, but could crash if value was number

let unknown_value: unknown = "string";
unknown_value.toUpperCase(); // ERROR: unknown doesn't have toUpperCase

if (typeof unknown_value === "string") {
  unknown_value.toUpperCase(); // ✓ OK, narrowed to string
}
```

### 8) How do utility types like `Partial<T>`, `Required<T>`, and `Pick<T>` help you create flexible APIs without duplicating type definitions?

Answer:
- **Problem:** Need variations of a type (User, UserUpdate, UserProfile); duplication leads to sync bugs
- **Utility types:** Derive new types from existing; automatic synchronization
- **Examples:**
  - `Partial<User>` = all properties optional (for updates)
  - `Required<User>` = all properties required (opposite)
  - `Pick<User, 'id' | 'name'>` = subset of properties (expose minimal fields)
- **Benefit:** Change User, all derived types update automatically

Example:
```typescript
interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
}

type UserUpdate = Partial<User>; // All properties optional
type UserProfile = Pick<User, 'name' | 'email'>; // Only name, email

// Change User definition; UserUpdate and UserProfile automatically update
```

## References
- Chapter: `chapters/part-01-foundations/ch10-typescript-essentials.md`
- Lab: `labs/lab-02-http-inspector/` (uses TypeScript)
- Standards: TypeScript Handbook (typescriptlang.org)
