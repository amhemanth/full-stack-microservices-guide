# Interesting Questions – Chapter 15: Frontend Testing

## Guidance
- Focus on deep reasoning: why, how, failure modes
- Prefer concrete examples and small calculations
- Use Mermaid diagrams to visualize concepts when useful
- Keep answers concise; link to chapters/labs for depth

## Questions

### 1) Why is component isolation important for unit testing?

Answer:
- **Isolation:** Test component in isolation; mock dependencies (services, child components)
- **Benefit:** Component test fails → bug in component (not in dependency); fast debugging
- **vs integration test:** Test component + real services; slower; harder to debug (multiple potential failures)
- **Trade-off:** Unit test doesn't catch service bugs; but fast and pinpointed
- **Strategy:** Unit test components; separately test services; integration test critical flows

### 2) How do mocks and stubs differ in testing strategy?

Answer:
- **Stub:** Fake implementation returning hardcoded values (UserService.getUser() returns {id: 1, name: 'Test'})
- **Mock:** Tracks what methods called (userService.getUser was called 2 times; called with userId 123)
- **When to use:** Stub for behavior verification (test component renders user); Mock for interaction verification (test component calls getUser)
- **Example:** Test search component; stub searchService.search() to return results; mock to verify search() was called with term "react"

### 3) What makes E2E testing valuable despite slower execution?

Answer:
- **E2E (End-to-End):** Test entire user flow in real browser; real backend; real deployment
- **Catches:** Integration bugs unit tests miss (component works, service works, but together broken)
- **Slower:** Real browser startup, real API calls; 1 E2E test = 100 unit tests time
- **Strategy:** Few E2E tests for critical flows (login → checkout); many unit tests for details
- **Example:** Unit test each component; E2E test user signs up, logs in, buys product (real flow)

### 4) How do you test async behavior without slowing down tests?

Answer:
- **Problem:** Async API calls make tests slow (wait for response)
- **fakeAsync/tick:** Simulate passage of time; resolve promises instantly
- **async/whenStable:** Alternative; wait for promises; cleaner than fakeAsync
- **Observables:** Use marble testing (RxJS testing utilities); describe observable emissions without time passing
- **Benefit:** Tests run in milliseconds instead of seconds

### 5) Why is code coverage important but not the whole story?

Answer:
- **Coverage metric:** "80% of lines tested"; sounds good but incomplete
- **Gap:** Can execute line without asserting correctly (test doesn't verify behavior)
- **Example:** Test calls function, but doesn't check result; 100% covered but buggy
- **Better metric:** Mutation testing (change code; test should fail); reveals weak assertions
- **Strategy:** Aim for high coverage (detect untested code) but focus on meaningful tests (behavior, not just execution)

### 6) How do you test user interactions without testing implementation details?

Answer:
- **Bad:** Test clicks specific DOM element by CSS class; refactor DOM → test breaks
- **Good:** Test behavior (searching for user shows results); don't care how implemented
- **Tool:** Query by role/text (getByRole, getByText) instead of CSS class; CSS class can change
- **Benefit:** Tests survive refactoring; verify what user sees/experiences
- **Example:** Test "search returns 5 results" not "search button has class btn-primary"

### 7) What patterns prevent brittle tests that break on refactoring?

Answer:
- **Brittle:** Test breaks when refactoring code logic (test overly specific about implementation)
- **Pattern 1:** Test behavior, not implementation (what component does, not how)
- **Pattern 2:** Avoid testing private methods (they're implementation; test public API)
- **Pattern 3:** Use semantic queries (by role/text, not CSS class)
- **Pattern 4:** Keep tests focused (one behavior per test; if refactor breaks 10 tests, test too coupled)
- **Example:** Refactor calculation from inline to function; test still passes because tests behavior ("calculate correctly")

### 8) How do you balance test coverage with maintainability?

Answer:
- **Over-testing:** 100% coverage; test every branch; tests become unmaintainable (1000 tests for 100 lines)
- **Under-testing:** Low coverage; miss bugs; regressions in production
- **Sweet spot:** Cover critical paths (authentication, payments, core features); less critical (UI polish)
- **Maintainability:** Tests should be clear, readable, DRY (don't repeat setup); easier to maintain than write
- **Rule of thumb:** 70-80% coverage for most features; 95%+ for critical (payments, auth)

## References
- Chapter: `chapters/part-02-frontend/ch16-frontend-testing.md`
- Lab: `labs/lab-07-angular-nginx/`
- Standards: Jest Documentation, Jasmine Documentation, Cypress Documentation
