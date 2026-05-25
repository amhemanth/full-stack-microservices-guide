# Exercise 37.05: MassTransit Integration

##  Goal
Use MassTransit to abstract away the Service Bus plumbing.

##  Instructions

### 1. Install Package
`ash
dotnet add package MassTransit.Azure.ServiceBus.Core
`

### 2. Configure
`csharp
services.AddMassTransit(x =>
{
    x.UsingAzureServiceBus((context, cfg) =>
    {
        cfg.Host(connectionString);
    });
});
`

### 3. Publish/Consume
Use IPublishEndpoint and IConsumer<T> just like with RabbitMQ.
MassTransit automatically creates the Topics and Subscriptions for you!

##  Verification
- Run the app.
- Check Azure Portal. You should see topics named after your message types (e.g., MyNamespace:OrderCreated).
