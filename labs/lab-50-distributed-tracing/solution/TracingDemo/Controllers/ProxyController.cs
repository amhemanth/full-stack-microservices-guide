using Microsoft.AspNetCore.Mvc;

namespace TracingDemo.Controllers;

[ApiController]
[Route(""[controller]"")]
public class ProxyController : ControllerBase
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly ILogger<ProxyController> _logger;

    public ProxyController(IHttpClientFactory httpClientFactory, ILogger<ProxyController> logger)
    {
        _httpClientFactory = httpClientFactory;
        _logger = logger;
    }

    [HttpGet]
    public async Task<IActionResult> GetExternalData()
    {
        _logger.LogInformation(""Starting external request..."");

        var client = _httpClientFactory.CreateClient();
        
        // Calling a public API to simulate a downstream service
        // The HttpClient instrumentation will automatically inject 'traceparent' headers
        var response = await client.GetStringAsync(""https://jsonplaceholder.typicode.com/todos/1"");

        _logger.LogInformation(""External request completed."");

        return Ok(new { Data = response });
    }
}
