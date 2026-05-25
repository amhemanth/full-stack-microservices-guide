# Exercise 37.02: Queues vs Topics

##  Goal
Understand the difference between Point-to-Point (Queue) and Pub/Sub (Topic).

##  Instructions

### 1. Create Queue
`ash
az servicebus queue create --resource-group MyRG --namespace-name MyNamespace --name myqueue
`

### 2. Create Topic & Subscription
`ash
az servicebus topic create --resource-group MyRG --namespace-name MyNamespace --name mytopic
az servicebus topic subscription create --resource-group MyRG --namespace-name MyNamespace --topic-name mytopic --name mysub
`

### 3. Send/Receive Code
Write a console app that sends to both.
- Queue: Only ONE receiver gets it.
- Topic: ALL subscriptions get a copy.

##  Verification
- Send 1 message to Topic.
- Create 2 subscriptions.
- Verify both subscriptions have 1 message count.
