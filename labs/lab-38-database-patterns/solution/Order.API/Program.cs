using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Database 2: Orders DB (Transactional)
builder.Services.AddDbContext<OrderContext>(options =>
    options.UseSqlite("Data Source=orders.db"));

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<OrderContext>();
    db.Database.EnsureCreated();
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.MapPost("/api/orders", async (Order order, OrderContext db) =>
{
    db.Orders.Add(order);
    await db.SaveChangesAsync();
    return Results.Ok(order);
});

app.Run();

public class Order { public int Id { get; set; } public int ProductId { get; set; } public int Quantity { get; set; } }
public class OrderContext : DbContext { 
    public OrderContext(DbContextOptions<OrderContext> options) : base(options) {}
    public DbSet<Order> Orders { get; set; } 
}
