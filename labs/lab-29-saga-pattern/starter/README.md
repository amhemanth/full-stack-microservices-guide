# Lab 29 Starter: Saga Pattern

##  Goal
This starter solution contains three decoupled microservices:
- **Order.API**: The service that will orchestrate the process.
- **Catalog.API**: Manages stock.
- **Payment.API**: Processes payments.

##  Setup
1. **RabbitMQ**: Ensure RabbitMQ is running (Docker or Local).
2. **Build**: Run dotnet build in this folder.
3. **Run**: You can run all services using Tye or by starting them individually.

##  Your Mission
Follow the instructions in ../README.md to:
1. Implement the **Order Placed** event in Shared.Kernel.
2. Publish it from Order.API.
3. Consume it in Catalog.API and Payment.API.
4. Implement the **Saga State Machine** in Order.API.
