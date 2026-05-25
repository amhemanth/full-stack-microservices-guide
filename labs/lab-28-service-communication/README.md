# Lab 28: Service Communication

##  Scenario
Your microservices are isolated islands. They need to talk.
You have two choices:
1.  **Synchronous (Coupled):** HTTP or gRPC. Good for queries.
2.  **Asynchronous (Decoupled):** Messaging (RabbitMQ). Good for commands and updates.

##  Goal
Master the three pillars of microservice communication: **REST**, **gRPC**, and **Messaging**.

##  Exercises
1.  **[Exercise 28.01: Typed HTTP Clients](ex-01-http-client-factory/README.md)** - Refactoring the Basket->Catalog call.
2.  **[Exercise 28.02: gRPC Basics](ex-02-grpc-basics/README.md)** - High-performance inter-service calls.
3.  **[Exercise 28.03: gRPC Streaming](ex-03-grpc-streaming/README.md)** - Streaming large datasets.
4.  **[Exercise 28.04: Message Bus Setup](ex-04-message-bus-setup/README.md)** - Running RabbitMQ.
5.  **[Exercise 28.05: RabbitMQ Basics](ex-05-rabbitmq-basics/README.md)** - Publishing and Subscribing raw messages.
6.  **[Exercise 28.06: MassTransit](ex-06-masstransit/README.md)** - Enterprise-grade messaging abstraction.
7.  **[Exercise 28.07: Async Request-Reply](ex-07-async-request-reply/README.md)** - Handling responses over queues.
8.  **[Exercise 28.08: Contract Testing](ex-08-contract-testing/README.md)** - Ensuring APIs don't break consumers (Pact).

##  Prerequisites
- Completed Lab 27.
- Docker installed.
