# Lab 37: Advanced Messaging Patterns

##  Scenario
We have explored Azure Service Bus for cloud-native messaging. However, in a real-world polyglot environment, you might encounter **RabbitMQ** (for low-latency, complex routing) or **Apache Kafka** (for high-throughput streaming).
This lab covers the "Big Three" of the messaging world.

##  Goal
1.  Master **Azure Service Bus** (Ex 01-05).
2.  Understand **RabbitMQ** Exchanges and Routing (Ex 06).
3.  Implement **Apache Kafka** Streaming (Ex 07).
4.  Standardize messages using **CloudEvents** (Ex 08).

##  Estimated Time: 5-6 Hours

##  Exercises
| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Service Bus Setup](ex-01-service-bus-setup/README.md) | Create Namespace and Queues. |
| **Ex 02** | [Queues vs Topics](ex-02-queues-vs-topics/README.md) | Point-to-Point vs Pub/Sub. |
| **Ex 03** | [Message Processing](ex-03-message-processing/README.md) | Reliable processing with SDK. |
| **Ex 04** | [Dead Letter Queues](ex-04-dead-letter-queues/README.md) | Handling poison messages. |
| **Ex 05** | [MassTransit Integration](ex-05-masstransit-integration/README.md) | Abstracting the broker. |
| **Ex 06** | [RabbitMQ Advanced](ex-06-rabbitmq-advanced/README.md) | Native Exchanges (Direct, Fanout, Topic). |
| **Ex 07** | [Kafka Streaming](ex-07-kafka-streaming/README.md) | High-throughput streams and consumer groups. |
| **Ex 08** | [CloudEvents](ex-08-cloudevents/README.md) | Industry-standard event formatting. |
