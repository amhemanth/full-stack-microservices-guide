# Exercise 02: Configuring Sinks

## Goal
Write logs to a file and configure different log levels.

## Steps
1.  Install the File sink:
    `ash
    dotnet add package Serilog.Sinks.File
    `
2.  Update the logger configuration in Program.cs:
    `csharp
    Log.Logger = new LoggerConfiguration()
        .MinimumLevel.Information()
        .WriteTo.Console()
        .WriteTo.File("logs/myapp.txt", rollingInterval: RollingInterval.Day)
        .CreateLogger();
    `
3.  Run the app. Check the logs/ folder in your project directory. You should see a text file with your logs.
