using Microsoft.AspNetCore.Mvc;

namespace LoggingDemo.Controllers;

[ApiController]
[Route(""[controller]"")]
public class OrderController : ControllerBase
{
    private readonly ILogger<OrderController> _logger;

    public OrderController(ILogger<OrderController> logger)
    {
        _logger = logger;
    }

    [HttpPost]
    public IActionResult CreateOrder([FromBody] OrderRequest request)
    {
        // Structured Logging: The properties {OrderId} and {Amount} are saved as separate fields, not just text.
        _logger.LogInformation(""Processing order {OrderId} for amount {Amount}"", request.OrderId, request.Amount);

        try 
        {
            if (request.Amount < 0)
            {
                throw new ArgumentException(""Amount cannot be negative"");
            }
            
            // Simulate processing
            return Ok(new { Status = ""Created"", OrderId = request.OrderId });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, ""Failed to process order {OrderId}"", request.OrderId);
            return BadRequest(""Order failed"");
        }
    }
}

public record OrderRequest(string OrderId, decimal Amount);
