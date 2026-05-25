# Exercise 05: Log Analysis

## Goal
Simulate errors and query the logs.

## Steps
1.  Create a buggy endpoint in WeatherForecastController.cs:
    `csharp
    [HttpGet("error")]
    public IActionResult GetError() {
        throw new Exception("Something went wrong!");
    }
    `
2.  Run the app and hit /weatherforecast/error.
3.  Open the log file. Look for the Exception object.
4.  Notice how the CorrelationId (from Ex 03) is attached to the error log, allowing you to trace the request that caused it.
