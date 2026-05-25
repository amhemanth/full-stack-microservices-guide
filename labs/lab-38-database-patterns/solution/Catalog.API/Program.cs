using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Reflection;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(Assembly.GetExecutingAssembly()));

// Database 1: Catalog DB (Read-Heavy, maybe SQL)
builder.Services.AddDbContext<CatalogContext>(options =>
    options.UseSqlite("Data Source=catalog.db"));

var app = builder.Build();

// Ensure DB Created
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<CatalogContext>();
    db.Database.EnsureCreated();
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.MapPost("/api/products", async (CreateProductCommand command, IMediator mediator) =>
{
    var id = await mediator.Send(command);
    return Results.Created($"/api/products/{id}", id);
});

app.MapGet("/api/products/{id}", async (int id, IMediator mediator) =>
{
    var product = await mediator.Send(new GetProductByIdQuery(id));
    return product is not null ? Results.Ok(product) : Results.NotFound();
});

app.Run();

// --- Domain & Data ---
public class Product { public int Id { get; set; } public string Name { get; set; } public decimal Price { get; set; } public int Stock { get; set; } }
public class CatalogContext : DbContext { 
    public CatalogContext(DbContextOptions<CatalogContext> options) : base(options) {}
    public DbSet<Product> Products { get; set; } 
}

// --- CQRS Handlers (Simplified for file) ---
public record CreateProductCommand(string Name, decimal Price, int Stock) : IRequest<int>;
public class CreateProductHandler : IRequestHandler<CreateProductCommand, int> {
    private readonly CatalogContext _db;
    public CreateProductHandler(CatalogContext db) => _db = db;
    public async Task<int> Handle(CreateProductCommand r, CancellationToken t) {
        var p = new Product { Name = r.Name, Price = r.Price, Stock = r.Stock };
        _db.Products.Add(p);
        await _db.SaveChangesAsync(t);
        return p.Id;
    }
}

public record GetProductByIdQuery(int Id) : IRequest<Product?>;
public class GetProductByIdHandler : IRequestHandler<GetProductByIdQuery, Product?> {
    private readonly CatalogContext _db;
    public GetProductByIdHandler(CatalogContext db) => _db = db;
    public async Task<Product?> Handle(GetProductByIdQuery r, CancellationToken t) => await _db.Products.FindAsync(new object[]{r.Id}, t);
}
