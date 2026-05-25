# Chapter 28: Service Communication - Coding Drills

## 🏋️ Drill 1: Communication Patterns

**Task:** When should you use RabbitMQ/Service Bus over HTTP?



**Solution:**


Use Messaging (RabbitMQ/Service Bus) for **asynchronous**, decoupled communication, or when you need durability/retries without blocking the user.


## 🏋️ Drill 2: gRPC

**Task:** Define a gRPC service method `SayHello` in Protobuf.



**Solution:**


```protobuf
service Greeter {
  rpc SayHello (HelloRequest) returns (HelloReply);
}
```

