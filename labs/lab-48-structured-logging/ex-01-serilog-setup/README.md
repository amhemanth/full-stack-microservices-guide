# Exercise 01: Setting up Serilog

## Goal
Replace the default .NET logger with Serilog to enable structured logging.

## Steps
1.  Install the NuGet packages:
    `ash
    dotnet add package Serilog.AspNetCore
    dotnet add package Serilog.Sinks.Console
    `
2.  Open Program.cs.
3.  Configure the Host to use Serilog:
    `csharp
    using Serilog;

    Log.Logger = new LoggerConfiguration()
        .WriteTo.Console()
        .CreateLogger();

    builder.Host.UseSerilog();
    `
4.  Run the app and observe the console output. It should now be formatted by Serilog.
