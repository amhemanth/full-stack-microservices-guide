# Interesting Questions – Chapter 37: Event Streaming & Messaging (Kafka vs Service Bus)

## Guidance
Message queues decouple services, enabling asynchronous communication and resilience. Azure Service Bus provides queues (point-to-point) and topics (publish-subscribe). Understanding message ordering, idempotency, and poison messages prevents common integration nightmares.

## Questions & Answers

### Q1. When would you use queues vs topics in messaging?

**Queues:** point-to-point; one producer, one consumer. **Topics:** publish-subscribe; one producer, multiple subscribers (each gets copy). Choose queue if 1:1; choose topic if 1:many.

### Q2. How do dead-letter queues help with failure handling?

Dead-letter queue (DLQ): stores messages that can't be processed (max retries exceeded). Benefits: doesn't block queue; can investigate failures; retry later with fix.

### Q3. Why is message ordering important and how do you guarantee it?

Ordering: process messages in sequence (e.g., order created before shipped). Azure Service Bus: message sessions guarantee per-session ordering (FIFO within session).

### Q4. What patterns prevent processing the same message twice?

Idempotency: processing same message twice = same result as once. Patterns: unique message ID (track processed IDs), check state before processing, transactional processing (operation + mark processed = atomic).

### Q5. How do you handle poison messages (repeatedly failing)?

Poison: message that always fails (bad data, missing dependency). Handling: DLQ (give up), max retries (don't retry forever), manual review (understand why failing).

### Q6. Why are message sessions useful for state management?

Sessions: group messages by session ID; guarantee order within session. Example: order events (created, payment, shipped) processed in order per order ID.

### Q7. How do you implement request-reply patterns with queues?

Request-reply: sender sends request, waits for response. Azure Service Bus: sender creates reply-to queue; includes in message; receiver sends reply to reply-to queue.

### Q8. What makes message retention policies important?

Retention: how long to keep messages. Affects: disaster recovery (longer = better), cost (longer = more storage). Set based on replay needs.

## Key Points
- Queues: 1:1 messaging; topics: 1:many
- Dead-letter: capture failures without blocking
- Sessions: guarantee ordering within session
- Idempotency: safe retry; process same message multiple times = once
- Poison messages: dead-letter, max retries, investigate
- Request-reply: reply-to queue pattern
- Retention: balance disaster recovery vs cost
- Message ordering: per-session in Azure Service Bus

## References
- Azure Service Bus documentation
- Patterns for asynchronous messaging
- Idempotency and exactly-once semantics
