var builder = WebApplication.CreateBuilder(args);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.MapPost("/api/payment/process", (PaymentRequest request) =>
{
    // Simulate failure for specific amount
    if (request.Amount == 999) 
    {
        return Results.BadRequest("Payment Failed (Insufficient Funds)");
    }
    
    return Results.Ok(new { TransactionId = Guid.NewGuid(), Status = "Approved" });
});

app.Run();

public record PaymentRequest(int OrderId, decimal Amount);
