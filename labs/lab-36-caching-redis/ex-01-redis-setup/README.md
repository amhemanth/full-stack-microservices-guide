# Exercise 36.01: Redis Setup

##  Goal
Install Redis and connect a .NET application to it.

##  Instructions

### 1. Run Redis (Docker)
`ash
docker run -d --name my-redis -p 6379:6379 redis
`

### 2. Install Package
`ash
dotnet add package StackExchange.Redis
`

### 3. Connect
`csharp
var redis = ConnectionMultiplexer.Connect("localhost");
var db = redis.GetDatabase();
`

### 4. Basic Ops
`csharp
db.StringSet("key", "value");
var value = db.StringGet("key");
Console.WriteLine(value);
`

##  Verification
- Run the app.
- Use edis-cli to verify the key exists: GET key.
