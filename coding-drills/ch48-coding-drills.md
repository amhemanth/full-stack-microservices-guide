# Chapter 48: Structured Logging - Coding Drills

## 🏋️ Drill 1: Structured Logging

**Task:** Write a Serilog log statement with a structured property.



**Solution:**


```csharp
Log.Information("Processed order {OrderId} for {Amount}", order.Id, order.Total);
```


## 🏋️ Drill 2: Sinks

**Task:** What is a Serilog Sink?



**Solution:**


A destination for logs, such as Console, File, Seq, or Application Insights.

