using Microsoft.AspNetCore.Mvc;
using System.Diagnostics.Metrics;

namespace MetricsDemo.Controllers;

[ApiController]
[Route(""[controller]"")]
public class OrderController : ControllerBase
{
    private readonly Counter<int> _orderCounter;

    public OrderController(Counter<int> orderCounter)
    {
        _orderCounter = orderCounter;
    }

    [HttpPost]
    public IActionResult CreateOrder()
    {
        // Increment the custom metric
        // We can add tags (dimensions) like 'payment_type'
        _orderCounter.Add(1, new KeyValuePair<string, object?>(""payment_type"", ""credit_card""));

        return Ok(new { Status = ""Created"" });
    }
}
