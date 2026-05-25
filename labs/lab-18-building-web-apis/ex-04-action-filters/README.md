# Exercise 18.04: Action Filters

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Create a reusable Action Filter to validate models or log requests.

## 📋 Scenario
You want to ensure that `ModelState.IsValid` is checked for every POST request, without writing `if (!ModelState.IsValid)` in every controller.

## 📝 Requirements
1.  Create `ValidateModelAttribute : ActionFilterAttribute`.
2.  Override `OnActionExecuting`.
3.  Check `context.ModelState.IsValid`.
4.  If false, set `context.Result = new BadRequestObjectResult(...)`.

## 🚀 Instructions
1.  Implement the attribute.
2.  Apply `[ValidateModel]` to a controller.

## ✅ Verification
- Send invalid JSON (missing required field).
- Receive 400 Bad Request automatically.

## 💡 Hints & Code Snippets
```csharp
public override void OnActionExecuting(ActionExecutingContext context)
{
    if (!context.ModelState.IsValid)
    {
        context.Result = new BadRequestObjectResult(context.ModelState);
    }
}
```

