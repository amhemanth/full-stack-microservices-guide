using MediatR;
using System.Reflection;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// 1. Register MediatR
builder.Services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(Assembly.GetExecutingAssembly()));

// 2. Register In-Memory Database (Singleton for demo)
builder.Services.AddSingleton<ProductStore>();
builder.Services.AddStackExchangeRedisCache(options => { options.Configuration = "localhost:6379"; });

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// 3. Map Endpoints using MediatR
app.MapPost(""/api/products"", async (CreateProductCommand command, IMediator mediator) =>
{
    var id = await mediator.Send(command);
    return Results.Created($""/api/products/{id}"", id);
});

app.MapGet(""/api/products/{id}"", async (int id, IMediator mediator) =>
{
    var product = await mediator.Send(new GetProductByIdQuery(id));
    return product is not null ? Results.Ok(product) : Results.NotFound();
});

app.Run();

// --- Support Classes ---

public class ProductStore
{
    public List<Product> Products { get; } = new();
}

public class Product
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Stock { get; set; }
}

// --- CQRS Features ---

// Command
public record CreateProductCommand(string Name, decimal Price, int Stock) : IRequest<int>;

public class CreateProductHandler : IRequestHandler<CreateProductCommand, int>
{
    private readonly ProductStore _store;
    public CreateProductHandler(ProductStore store) => _store = store;

    public Task<int> Handle(CreateProductCommand request, CancellationToken cancellationToken)
    {
        var product = new Product 
        { 
            Id = _store.Products.Count + 1, 
            Name = request.Name, 
            Price = request.Price, 
            Stock = request.Stock 
        };
        _store.Products.Add(product);
        return Task.FromResult(product.Id);
    }
}

// Query
public record GetProductByIdQuery(int Id) : IRequest<Product?>;

public class GetProductByIdHandler : IRequestHandler<GetProductByIdQuery, Product?>
{
    private readonly ProductStore _store;
    public GetProductByIdHandler(ProductStore store) => _store = store;

    public Task<Product?> Handle(GetProductByIdQuery request, CancellationToken cancellationToken)
    {
        var product = _store.Products.FirstOrDefault(p => p.Id == request.Id);
        return Task.FromResult(product);
    }
}

