# Exercise 37.07: Apache Kafka Streaming

##  Goal
Implement a high-throughput Producer and Consumer using Kafka. Understand **Partitions** and **Consumer Groups**.

##  Instructions

### 1. Setup
Run Kafka (using Docker Compose is easiest).
`ash
dotnet add package Confluent.Kafka
`

### 2. Producer
`csharp
var config = new ProducerConfig { BootstrapServers = "localhost:9092" };
using var producer = new ProducerBuilder<Null, string>(config).Build();

await producer.ProduceAsync("my-topic", new Message<Null, string> { Value = "Hello Kafka" });
`

### 3. Consumer Group
Run TWO instances of this code.
`csharp
var config = new ConsumerConfig
{
    BootstrapServers = "localhost:9092",
    GroupId = "my-group", // Important!
    AutoOffsetReset = AutoOffsetReset.Earliest
};

using var consumer = new ConsumerBuilder<Null, string>(config).Build();
consumer.Subscribe("my-topic");

while (true)
{
    var cr = consumer.Consume();
    Console.WriteLine($"Consumed '{cr.Message.Value}' from Partition {cr.Partition}");
}
`

##  Verification
- Send 10 messages.
- Observe that Consumer A gets ~5 and Consumer B gets ~5 (Load Balancing via Partitions).
