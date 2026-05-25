# Exercise 36.03: Distributed Caching

##  Goal
Use IDistributedCache abstraction so you can switch providers easily.

##  Instructions

### 1. Register Service
In Program.cs:
`csharp
builder.Services.AddStackExchangeRedisCache(options =>
{
    options.Configuration = "localhost:6379";
    options.InstanceName = "SampleInstance:";
});
`

### 2. Inject and Use
Inject IDistributedCache into your controllers.
Use GetStringAsync and SetStringAsync.

##  Verification
- Stop the app.
- Start a second instance (different port).
- Both instances should share the same cache data.
