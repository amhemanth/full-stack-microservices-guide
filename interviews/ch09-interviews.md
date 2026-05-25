# Interviews – Chapter 9: TypeScript Essentials

## How to Use This File
- Curate 8 targeted questions for interview preparation
- Provide concise, technically accurate answers with examples
- Where helpful, add Mermaid diagrams for flows
- Link back to chapter sections and labs for hands-on references

## Questions & Answers

### Q1. How does TypeScript's type system prevent bugs that would only be caught at runtime in JavaScript?

- **Answer:** TypeScript performs static type checking at compile time, catching type mismatches before code runs. For example, calling `.toUpperCase()` on a number fails compilation in TypeScript but only crashes at runtime in JavaScript. Type annotations force developers to declare expectations, enabling the compiler to validate all operations against those expectations. This shifts bug discovery from production (expensive, impacts users) to development (cheap, fixed immediately).
  
- **Example:**
```typescript
// JavaScript: Runtime error in production
function getUserAge(user) {
  return user.age + 1; // What if user.age is string?
}

// TypeScript: Compile-time error, caught immediately
function getUserAge(user: { age: number }): number {
  return user.age + 1; // Compiler enforces user.age is number
}
```

- **References:** `chapters/part-01-foundations/ch10-typescript-essentials.md`

### Q2. What is structural typing, and how does it differ from nominal typing in languages like C#?

- **Answer:** TypeScript uses structural typing: two types are compatible if their structure matches, regardless of name. C# uses nominal typing: two types are compatible only if explicitly declared to be (inheritance or interface implementation). Structural typing is more flexible (duck typing with safety) but can lead to accidental type compatibility. A practical difference: in TypeScript, two interfaces with identical properties are compatible; in C#, they're entirely different types unless one implements the other.

- **Example:**
```typescript
// Structural: Compatible because shape matches
interface Dog { bark(): void; }
interface Labrador { bark(): void; } // Different name, same shape
const dog: Dog = new Labrador() as Labrador; // ✓ OK

// C#: Nominal - would be ERROR without explicit inheritance
class Dog { void Bark() {} }
class Labrador { void Bark() {} } // Not compatible, even same shape
Dog dog = new Labrador(); // ✗ Compilation error
```

- **Trade-offs:** Structural is flexible but confusing (accidental compatibility); Nominal is explicit but verbose.

- **References:** `chapters/part-01-foundations/ch10-typescript-essentials.md`, TypeScript Handbook

### Q3. Explain how generics enable type-safe reusable code. What problem do they solve in collections?

- **Answer:** Without generics, collections lose type information—an array of any type is just `any[]`, forcing unsafe access. Generics parameterize types: `Array<T>` specifies what's inside. This preserves type information through the collection, enabling type-safe iteration and preventing mixed-type collections. Generics also enable reusable functions: `function first<T>(arr: T[]): T { return arr[0]; }` works for any type without duplication.

- **Example:**
```typescript
// Without generics: Type information lost
const users: any[] = [{ name: "Alice" }, "oops"]; // Mixed types, undetected
const first = users[0]; // Type is 'any', no autocomplete

// With generics: Type information preserved
const users: Array<{ name: string }> = [{ name: "Alice" }];
const first = users[0]; // Type is `{ name: string }`, autocomplete works
// users.push("oops"); // ✗ Compile error, caught immediately
```

- **References:** `chapters/part-01-foundations/ch10-typescript-essentials.md`

### Q4. What does `unknown` do, and why is it safer than `any`?

- **Answer:** Both represent unknown types, but `any` disables all type checking (defeat TypeScript's purpose), while `unknown` enforces type narrowing—you must prove the type before using it. Using `any` silently propagates errors; using `unknown` forces defensive coding. This is critical in error handlers and API responses where actual type is uncertain.

- **Example:**
```typescript
// Dangerous: any disables checks
let value: any = "string";
value.toUpperCase(); // ✓ Allowed (but could crash if value is number)

// Safe: unknown requires narrowing
let value: unknown = "string";
value.toUpperCase(); // ✗ Error: unknown has no properties
if (typeof value === "string") {
  value.toUpperCase(); // ✓ OK, narrowed to string
}
```

- **Best practice:** Use `unknown` for values you can't guarantee type of; never use `any`.

- **References:** `chapters/part-01-foundations/ch10-typescript-essentials.md`

### Q5. Explain union types and intersection types. When would you use each?

- **Answer:** Union types (`string | number`) mean value is ONE of several types; intersection types (`A & B`) mean value satisfies ALL types simultaneously. Use unions when a value could be multiple things (ID could be username or user ID number); use intersections when combining separate capabilities (user must be both Admin and Auditor roles). Unions require narrowing before unsafe operations; intersections require implementing all properties.

- **Example:**
```typescript
// Union: could be either
type UserID = string | number;
function findUser(id: UserID) {
  if (typeof id === "string") {
    searchDatabase(id); // Safe: know it's string
  } else {
    lookupByNumber(id); // Safe: know it's number
  }
}

// Intersection: must be both
type Admin = { adminPermissions: string[] };
type Auditor = { auditLog: string[] };
type AdminAuditor = Admin & Auditor; // Must have both

const user: AdminAuditor = {
  adminPermissions: ["delete"],
  auditLog: ["action1"]
}; // Must have both properties
```

- **References:** `chapters/part-01-foundations/ch10-typescript-essentials.md`

### Q6. What are utility types, and give examples of `Partial<T>`, `Required<T>`, and `Pick<T>`?

- **Answer:** Utility types derive new types from existing ones, preventing duplication. `Partial<T>` makes all properties optional (useful for partial updates); `Required<T>` makes all properties required (useful for validation); `Pick<T, keys>` selects specific properties (useful for API responses). These enable evolving a type once, with all derived types updating automatically.

- **Example:**
```typescript
interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
}

type UserUpdate = Partial<User>; // All properties optional, for PATCH requests
type UserCreate = Required<User>; // All required, for creation
type UserProfile = Pick<User, "name" | "email">; // Only expose name/email to public API

// If User changes, all three types update automatically
```

- **Common utility types:** `Partial`, `Required`, `Readonly`, `Pick`, `Omit`, `Record`, `Exclude`, `Extract`, `ReturnType`

- **References:** TypeScript Handbook - Utility Types

### Q7. Explain contravariance and covariance. Why does it matter for function parameter types?

- **Answer:** Covariance: if Dog extends Animal, Dog[] is compatible where Animal[] is expected (subtypes substitute for supertypes in outputs). Contravariance: function parameters are contravariant; a function accepting `Animal` can replace one accepting `Dog` (function handling more general type is safe). This prevents runtime errors: if you need to pass a function that processes dogs, a function that processes any animal is safe (it won't break on a dog).

- **Example:**
```typescript
class Animal { move() {} }
class Dog extends Animal { bark() {} }

// Covariant return type
function getAnimal(): Dog { return new Dog(); } // ✓ Returns subtype, safe
const animal: Animal = getAnimal(); // OK, Dog is Animal

// Contravariant parameter
type Callback = (a: Animal) => void;
type DogCallback = (d: Dog) => void;

const animalCallback: Callback = (a: Animal) => a.move();
const dogCallback: DogCallback = animalCallback; // ✓ OK, animalCallback handles any Animal, including Dogs
```

- **Impact:** Enables safe event handler assignments, callback substitution in higher-order functions.

- **References:** TypeScript Handbook - Type Variance

### Q8. Describe your approach to migrating a large JavaScript codebase to TypeScript incrementally without rewriting everything.

- **Answer:** TypeScript supports gradual adoption: enable `strict: false` initially, allowing `.js` and `.ts` to coexist. Migrate files incrementally (highest-impact first), starting with utility files and core domain (database, API clients). Use `// @ts-check` in `.js` files for partial type checking without conversion. Enable stricter compiler options gradually (`strict`, `noImplicitAny`, `strictNullChecks`) as codebase matures. This avoids massive rewrite while gaining type safety benefits immediately.

- **Strategy:**
  1. Enable TypeScript compiler with `skipLibCheck: true` and `allowJs: true`
  2. Start with core utilities and business logic (highest value)
  3. Add JSDoc types (`/** @type {number} */`) for quick coverage
  4. Gradually convert to `.ts` files with proper types
  5. Enable stricter options monthly as codebase matures

- **Benefits:** Type safety increases incrementally; no big-bang rewrite; team learns gradually.

- **References:** `chapters/part-01-foundations/ch10-typescript-essentials.md`, TypeScript Handbook - Migration

## Rapid-Fire Checks

**Definitions:**
- **Type annotation:** Explicit declaration of expected type (`: string`)
- **Type inference:** TypeScript guesses type from value (const x = 5; // number)
- **Structural typing:** Compatibility based on shape, not name
- **Generic constraint:** Limiting what types a generic can accept (`<T extends Animal>`)
- **Variance:** How subtypes relate to supertypes in type compatibility
- **Utility type:** Derived type from existing (Partial, Pick, Omit)
- **Narrowing:** Reducing type from union to specific type (type guard)
- **Discriminated union:** Union where each variant has unique property for narrowing

**Trade-offs:**
- **Strict typing vs. flexibility:** More strict = fewer bugs but more code; looser = faster but riskier
- **Generics vs. `any`:** Generics preserve safety; `any` loses it entirely
- **Nominal vs. structural:** Nominal explicit but verbose; structural flexible but confusing

**Pitfalls:**
1. Using `any` instead of `unknown`—silently propagates type errors
2. Not narrowing union types—accessing properties that don't exist on all variants
3. Forgetting generic constraints—generic too broad, doesn't prevent invalid types
4. Ignoring compiler warnings—treated as errors in strict mode for good reason

## Cross-Links
- **Related chapters:** `ch11-angular-foundations.md` (heavy TypeScript use), `ch02-web-fundamentals.md` (ES6 foundation)
- **Related labs:** `lab-02-http-inspector/` (TypeScript practice), `lab-07-angular-nginx/` (TypeScript in real app)
- **Online resources:** TypeScript Handbook (typescriptlang.org), DefinitelyTyped (types for libraries)
