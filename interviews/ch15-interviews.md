# Interviews – Chapter 15: Frontend Testing

## How to Use This File
- 8 targeted questions for interview preparation
- Practical testing strategies and examples
- Real-world scenarios and best practices

## Questions & Answers

### Q1. Why is component isolation important for unit testing?

- **Answer:** Isolated unit test: test component alone, mock all dependencies. Failure → bug in component (not dependency). Fast (mocks are instant), pinpointed (know exactly what failed). Integration test: test component + real services, slower, harder to debug (multiple failure points). Strategy: unit test all components in isolation; separately test services; integration test critical paths (login → checkout). Unit tests run in seconds; integration in minutes; E2E in tens of minutes.

- **Example:**
```typescript
// Isolated: mock UserService
TestBed.configureTestingModule({
  declarations: [UserDetailComponent],
  providers: [
    { provide: UserService, useValue: { getUser: () => of({id: 1, name: 'Test'}) } }
  ]
});

// Test component; service mocked; fast and pinpointed
it('should display user', () => {
  const component = TestBed.createComponent(UserDetailComponent);
  component.detectChanges();
  expect(component.nativeElement.textContent).toContain('Test');
});
```

- **References:** `chapters/part-02-frontend/ch16-frontend-testing.md`

### Q2. Distinguish between mocks and stubs. When would you use each?

- **Answer:** Stub: fake implementation returning hardcoded values (UserService.getUser returns {id: 1}). Use to provide input to test. Mock: tracks method calls (was getUser called? with what args?). Use to verify interactions. Stub answers "what happens if service returns X?"; Mock answers "was service called correctly?". Example: Test search component—stub searchService to return results (test rendering); mock to verify search() called with term "react".

- **Example:**
```typescript
// Stub: hardcoded response
const userServiceStub = {
  getUser: () => of({ id: 1, name: 'Test' })
};

// Mock: tracks calls
class MockUserService {
  getUser = jasmine.createSpy().and.returnValue(of({ id: 1 }));
}

// Use stub for input verification
it('should render user', () => {
  // ... with stub
  expect(component.user.name).toBe('Test');
});

// Use mock for interaction verification
it('should call getUser on init', () => {
  // ... with mock
  expect(userService.getUser).toHaveBeenCalledWith(123);
});
```

- **References:** `chapters/part-02-frontend/ch16-frontend-testing.md`

### Q3. What makes E2E testing valuable despite slower execution?

- **Answer:** E2E tests run in real browser, real backend, real deployment. Unit tests mock everything; service unit tests might pass, but services don't work together. E2E catches: component calls wrong API, API returns wrong data, database transaction fails, deployment misconfigured. Slower (real browser startup, real API calls) but catches integration bugs unit tests miss. Strategy: many unit tests (fast), few E2E tests for critical flows (login, checkout, payment).

- **Example:**
```typescript
// Unit test: each passes
// userService.getUsers() returns []
// userListComponent renders empty list

// E2E test: finds the bug
// Navigate to /users
// Page blank (API returns error) → caught by E2E, missed by unit

// Strategy:
// 100 unit tests (components, services)
// 10 integration tests (multi-component workflows)
// 5 E2E tests (full user flows: signup, login, purchase)
```

- **References:** `chapters/part-02-frontend/ch16-frontend-testing.md`

### Q4. How do you test async behavior without slowing down tests?

- **Answer:** Problem: async test waits for promise/timeout; test slow (milliseconds add up). Solutions: (1) `fakeAsync`/`tick`: simulate time without waiting, (2) `async`/`whenStable`: wait for promises elegantly, (3) Marble testing: describe observable without time. Pick: `fakeAsync` for timers, `async` for promises, marble for complex observables. Result: tests run instantly, no waits.

- **Example:**
```typescript
// Slow: real wait
it('should load users', (done) => {
  setTimeout(() => {
    expect(component.users).toBeDefined();
    done();
  }, 1000);
});

// Fast: fakeAsync
it('should load users', fakeAsync(() => {
  component.loadUsers();
  tick(1000); // Simulate 1s passage, no real wait
  expect(component.users).toBeDefined();
}));

// Marble testing for observables
it('should debounce search', () => {
  const input = hot('--a-b-c----|');
  const expected = '---a---b---c';
  expect(search(input)).toBeObservable(expected);
});
```

- **References:** `chapters/part-02-frontend/ch16-frontend-testing.md`

### Q5. Why is code coverage important but insufficient?

- **Answer:** Coverage metric: "80% of lines executed". Sounds good but incomplete. Mistake: execute line without asserting correctly. Example: test calls function, doesn't check result; 100% covered but buggy. Better metric: mutation testing (change code; test should fail). Coverage helps identify untested code; meaningful tests ensure correct behavior. Aim: 70-80% coverage for most code, focus on critical paths (authentication, payments).

- **Example:**
```typescript
// 100% covered but bad test
it('should calculate sum', () => {
  sum(2, 3); // Calls function, doesn't assert
  expect(true).toBe(true); // Assertion is useless
});

// Better: assert result
it('should calculate sum', () => {
  expect(sum(2, 3)).toBe(5);
});

// Coverage metric: both 100%; second test much better
```

- **References:** `chapters/part-02-frontend/ch16-frontend-testing.md`

### Q6. How do you test user interactions without testing implementation details?

- **Answer:** Bad: test clicks specific DOM element by CSS class (`.btn-primary`); refactor CSS → test breaks. Good: test behavior (clicking button submits form, shows results); don't care how implemented. Use semantic queries (getByRole, getByText) instead of CSS classes. Benefit: tests survive refactoring, verify what user sees not how code works.

- **Example:**
```typescript
// Bad: implementation detail
it('should submit', () => {
  fixture.debugElement.query(By.css('.btn-primary')).nativeElement.click();
  // Breaks if CSS class changes
});

// Good: behavior
it('should submit form when submit button clicked', () => {
  const submitBtn = fixture.debugElement.query(By.css('button[type="submit"]'));
  submitBtn.nativeElement.click();
  expect(component.submitted).toBe(true);
});

// Better: semantic query (Testing Library approach)
it('should submit', () => {
  const submitBtn = getByRole('button', { name: /submit/i });
  userEvent.click(submitBtn);
  expect(screen.getByText(/saved/i)).toBeInTheDocument();
});
```

- **References:** `chapters/part-02-frontend/ch16-frontend-testing.md`

### Q7. What patterns prevent brittle tests that break on refactoring?

- **Answer:** Brittle: test too specific about implementation (test private methods, DOM structure). Refactor logic → 10 tests break (overly coupled). Patterns: (1) Test behavior, not implementation, (2) Avoid testing private methods, (3) Use semantic queries (not CSS), (4) Test public API, (5) One behavior per test (not 5 things). Result: refactor codebase with confidence; tests guide changes.

- **Example:**
```typescript
// Brittle: tests private methods, DOM structure
it('should set isLoading when fetching', () => {
  component.startLoading(); // Private method
  expect(component.isLoading).toBe(true);
});

// Resilient: tests behavior
it('should show loading spinner while fetching', () => {
  component.fetch();
  expect(screen.getByRole('progressbar')).toBeInTheDocument();
  tick(1000);
  expect(screen.queryByRole('progressbar')).toBeNull();
});

// Refactor implementation; behavior test still passes
```

- **References:** `chapters/part-02-frontend/ch16-frontend-testing.md`

### Q8. How do you balance test coverage with maintainability?

- **Answer:** Over-testing: 100% coverage; test every branch; 1000 tests for 100 lines (unmaintainable, slow). Under-testing: low coverage; miss bugs; regressions in production. Sweet spot: 70-80% coverage for most features, 95%+ for critical (payments, auth, user data). Focus on meaningful tests: user workflows, error handling, edge cases. Maintainability: tests should be clear, DRY (don't repeat setup), easy to understand. Rule: test should be easier to maintain than code it tests.

- **Recommendation:**
```typescript
// Coverage target:
// Critical (auth, payments, user data): 95%
// Important (business logic): 80%
// UI details (styling, animations): 20-50%

// Maintainability:
// Use factories for test setup (reduce duplication)
// Group related tests in describe blocks
// Use clear test names (describe what's tested)
// Extract mocks to reusable fixtures

beforeEach(() => {
  userService = createMockUserService(); // Reusable mock factory
});

it('should fetch users on init', () => {
  // Test; clear, maintainable
});
```

- **References:** `chapters/part-02-frontend/ch16-frontend-testing.md`

## Rapid-Fire Checks

**Definitions:**
- **Unit test:** Test component/service in isolation
- **Integration test:** Test multiple components together
- **E2E test:** Test entire app in real browser
- **Stub:** Fake implementation with hardcoded values
- **Mock:** Spy on method calls
- **Code coverage:** % of code executed by tests
- **Brittle test:** Breaks on refactoring (overly specific)
- **Semantic query:** Find element by role/text (not CSS class)

**Trade-offs:**
- **Unit vs. integration vs. E2E:** Unit fast, integration medium, E2E slow; use all three
- **High coverage vs. maintainability:** Too much coverage = unmaintainable; focus on meaningful tests
- **Test behavior vs. implementation:** Behavior testing more resilient; implementation testing breaks on refactoring

**Pitfalls:**
1. Only unit tests—miss integration bugs
2. 100% coverage—unmaintainable, brittle
3. Testing implementation details—breaks on refactoring
4. No tests for error cases—miss critical bugs
5. Slow tests—developers skip running them locally

## Cross-Links
- **Related chapters:** `ch11-angular-foundations.md` (component structure), `ch15-http-api-integration.md` (testing HTTP)
- **Related labs:** `lab-07-angular-nginx/` (real app testing examples)
- **Testing tools:** Jasmine, Karma, Cypress, Jest, Testing Library
