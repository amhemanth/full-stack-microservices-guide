# Exercise 21.03: MediatR Basics

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Decouple Controllers from Services using the Mediator pattern.

## 📋 Scenario
Your Controller currently calls `ProductService`. You want to replace this with a Command/Query message.

## 📝 Requirements
1.  Install `MediatR` in Application.
2.  Create a Request: `public record CreateProductCommand(string Name) : IRequest<int>;`.
3.  Create a Handler: `CreateProductHandler : IRequestHandler<CreateProductCommand, int>`.
4.  In Controller, inject `IMediator` and call `Send()`.

## 🚀 Instructions
1.  Define the Command in `Application/Products/Commands`.
2.  Implement the Handler.
3.  Call `await _mediator.Send(command)` in the API.

## ✅ Verification
- POST to API -> Handler is executed -> ID is returned.

## 💡 Hints & Code Snippets
```csharp
public class CreateProductHandler : IRequestHandler<CreateProductCommand, int>
{
    public Task<int> Handle(CreateProductCommand request, CancellationToken ct)
    {
        // Logic here
        return Task.FromResult(1);
    }
}
```

