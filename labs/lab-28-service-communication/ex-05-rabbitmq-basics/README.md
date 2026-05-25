# Exercise 28.05: RabbitMQ Basics

##  Goal
Before using a library like MassTransit, it's good to understand the raw AMQP protocol. We will send a simple string message.

##  Instructions

### 1. Create a Console App
Create ShopSmart.Messaging.Playground (Console App).
Add package RabbitMQ.Client.

### 2. Publish a Message
`csharp
var factory = new ConnectionFactory { HostName = "localhost" };
using var connection = factory.CreateConnection();
using var channel = connection.CreateModel();

channel.QueueDeclare(queue: "hello", durable: false, exclusive: false, autoDelete: false, arguments: null);

string message = "Hello World!";
var body = Encoding.UTF8.GetBytes(message);

channel.BasicPublish(exchange: "", routingKey: "hello", basicProperties: null, body: body);
Console.WriteLine($" [x] Sent {message}");
`

### 3. Consume a Message
`csharp
var consumer = new EventingBasicConsumer(channel);
consumer.Received += (model, ea) =>
{
    var body = ea.Body.ToArray();
    var message = Encoding.UTF8.GetString(body);
    Console.WriteLine($" [x] Received {message}");
};
channel.BasicConsume(queue: "hello", autoAck: true, consumer: consumer);
`

##  Verification
- Run the app. You should see "Sent" and "Received".
- Check RabbitMQ Management UI to see the "hello" queue.
