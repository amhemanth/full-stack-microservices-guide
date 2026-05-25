# Chapter 15: Frontend Testing - Coding Drills

## 🏋️ Drill 1: Jasmine Testing

**Task:** Write a Jasmine test to check if `service.add(2, 3)` returns 5.



**Solution:**


```typescript
it('should add two numbers', () => {
  const result = service.add(2, 3);
  expect(result).toBe(5);
});
```


## 🏋️ Drill 2: Component Fixture

**Task:** How do you get the component instance in an Angular test?



**Solution:**


```typescript
fixture = TestBed.createComponent(MyComponent);
component = fixture.componentInstance;
```

