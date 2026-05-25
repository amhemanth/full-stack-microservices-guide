# Chapter 14: Http Observables - Coding Drills

## 🏋️ Drill 1: HTTP Client

**Task:** Write an Angular service method to GET a list of todos from `https://api.example.com/todos`.



**Solution:**


```typescript
getTodos(): Observable<Todo[]> {
  return this.http.get<Todo[]>('https://api.example.com/todos');
}
```


## 🏋️ Drill 2: Interceptors

**Task:** What is the main use case for an HTTP Interceptor?



**Solution:**


To inspect or modify HTTP requests and responses globally, such as adding an Authorization header to every request.

