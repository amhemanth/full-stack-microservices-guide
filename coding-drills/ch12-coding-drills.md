# Chapter 12: Angular Forms - Coding Drills

## 🏋️ Drill 1: Reactive Forms

**Task:** Create a `FormGroup` with a single control `email` that is required.



**Solution:**


```typescript
this.loginForm = new FormGroup({
  email: new FormControl('', Validators.required)
});
```


## 🏋️ Drill 2: Template Driven

**Task:** Bind an input to a variable `username` using `ngModel`.



**Solution:**


```html
<input [(ngModel)]="username" name="username" />
```

