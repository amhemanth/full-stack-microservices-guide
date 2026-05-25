# Chapter 18: Building Web APIs - Coding Drills

## 🏋️ Drill 1: Route Constraints

**Task:** Define a controller action that accepts an `id` parameter. Ensure the `id` is an integer and must be greater than 0.

```csharp
[HttpGet("{id}")] // Add constraint here
public IActionResult GetById(int id) {
    return Ok($"ID is {id}");
}
```



**Solution:**


```csharp
[HttpGet("{id:int:min(1)}")]
public IActionResult GetById(int id) {
    return Ok($"ID is {id}");
}
```


## 🏋️ Drill 2: Returning Status Codes

**Task:** Complete the action method. If the item is found, return 200 OK. If not found, return 404 Not Found.

```csharp
public IActionResult GetItem(int id) {
    var item = _service.Find(id);
    if (item == null) {
        // Return 404
    }
    // Return 200 with item
}
```



**Solution:**


```csharp
public IActionResult GetItem(int id) {
    var item = _service.Find(id);
    if (item == null) {
        return NotFound();
    }
    return Ok(item);
}
```


## 🏋️ Drill 3: Async Actions

**Task:** Convert this synchronous action to an asynchronous one using `async/await`.

```csharp
[HttpPost]
public IActionResult Create(Product p) {
    _db.Products.Add(p);
    _db.SaveChanges();
    return CreatedAtAction(nameof(Get), new { id = p.Id }, p);
}
```



**Solution:**


```csharp
[HttpPost]
public async Task<IActionResult> Create(Product p) {
    _db.Products.Add(p);
    await _db.SaveChangesAsync();
    return CreatedAtAction(nameof(Get), new { id = p.Id }, p);
}
```

