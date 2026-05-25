# Chapter 13: State Management - Coding Drills

## 🏋️ Drill 1: RxJS Subject

**Task:** Create a service method that exposes a `BehaviorSubject` as an `Observable`.



**Solution:**


```typescript
private userSubject = new BehaviorSubject<User | null>(null);
user$ = this.userSubject.asObservable();
```


## 🏋️ Drill 2: Subscription

**Task:** Subscribe to `user$` and log the value.



**Solution:**


```typescript
this.userService.user$.subscribe(user => console.log(user));
```

