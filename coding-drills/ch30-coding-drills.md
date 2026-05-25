# Chapter 30: Event Driven Architecture - Coding Drills

## 🏋️ Drill 1: Event-Driven

**Task:** What is the difference between a Queue and a Topic?



**Solution:**


- **Queue:** One-to-One (Each message is processed by one consumer).
- **Topic:** One-to-Many (Pub/Sub - Message goes to all subscribers).


## 🏋️ Drill 2: Event Structure

**Task:** Draft a JSON payload for an `OrderPlaced` event.



**Solution:**


```json
{
  "eventId": "guid",
  "eventType": "OrderPlaced",
  "data": {
    "orderId": 123,
    "userId": 456,
    "total": 99.99
  }
}
```

