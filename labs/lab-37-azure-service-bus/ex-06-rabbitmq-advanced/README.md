# Exercise 37.06: RabbitMQ Advanced Patterns

##  Goal
In Lab 30, MassTransit handled the routing for us. Now, we will use the **Native RabbitMQ Client** to manually configure Exchanges and Routing Keys to understand the underlying mechanics.

##  Instructions

### 1. Setup
Ensure RabbitMQ is running:
`ash
docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3-management
dotnet add package RabbitMQ.Client
`

### 2. Fanout Exchange (Broadcast)
Send a message to ALL queues bound to the exchange (ignoring routing keys).
`csharp
channel.ExchangeDeclare("logs_fanout", ExchangeType.Fanout);
// Bind multiple queues
channel.QueueBind("dashboard_queue", "logs_fanout", "");
channel.QueueBind("audit_queue", "logs_fanout", "");
`

### 3. Direct Exchange (Routing)
Send a message to a specific queue based on a key.
`csharp
channel.ExchangeDeclare("logs_direct", ExchangeType.Direct);
channel.BasicPublish("logs_direct", "error", null, body); // Goes to 'error' queue
channel.BasicPublish("logs_direct", "info", null, body);  // Goes to 'info' queue
`

### 4. Topic Exchange (Wildcards)
Route based on patterns (e.g., sys.* or *.critical).
`csharp
channel.ExchangeDeclare("logs_topic", ExchangeType.Topic);
channel.QueueBind("all_sys_logs", "logs_topic", "sys.#");
channel.QueueBind("all_critical", "logs_topic", "*.critical");
`

##  Verification
- Publish a message with routing key sys.auth.critical.
- Verify it lands in BOTH ll_sys_logs and ll_critical queues.
