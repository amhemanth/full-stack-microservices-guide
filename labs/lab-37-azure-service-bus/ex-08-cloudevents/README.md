# Exercise 37.08: CloudEvents

##  Goal
Stop inventing your own JSON envelopes. Use **CloudEvents**, the CNCF standard for event data.

##  Instructions

### 1. Install Package
`ash
dotnet add package CloudNative.CloudEvents
dotnet add package CloudNative.CloudEvents.SystemTextJson
`

### 2. Create Event
`csharp
var cloudEvent = new CloudEvent
{
    Id = Guid.NewGuid().ToString(),
    Type = "com.myshop.order.created",
    Source = new Uri("urn:myshop:order-service"),
    Time = DateTimeOffset.UtcNow,
    DataContentType = "application/json",
    Data = new { OrderId = 123, Amount = 99.99 }
};
`

### 3. Serialize
`csharp
var json = new JsonEventFormatter().EncodeStructuredModeMessage(cloudEvent, out var contentType);
`

##  Verification
- Inspect the JSON. It should have standard fields like specversion, 	ype, source, id.
- This format allows Azure Event Grid, AWS EventBridge, and Google Cloud Pub/Sub to route your events natively.
