# Exercise 15.04: Mocking Dependencies

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Isolate the unit under test by mocking its dependencies.

## 📋 Scenario
Test `ProductListComponent` which depends on `ProductService`. You don't want to use the real service (which calls the API).

## 📝 Requirements
1.  Create a mock object `mockProductService` with a spy method `getProducts`.
2.  Configure `TestBed` to provide the mock: `{ provide: ProductService, useValue: mockProductService }`.
3.  Return an observable from the spy: `mockProductService.getProducts.and.returnValue(of(mockProducts))`.
4.  Verify the component renders the mock products.

## 🚀 Instructions
1.  Create the mock.
2.  Provide it.
3.  Assert on the DOM.

## ✅ Verification
- Verify the component uses the mock data.
- Verify the real service is NOT called.
