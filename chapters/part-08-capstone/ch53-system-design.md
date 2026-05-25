# Chapter 53: System Design Interview Patterns

**Time to Read:** 4-5 hours

---

## Framework (FAANG Companies)

### 1. Clarify Requirements (2 min)

**Functional:**
- Core features?
- User actions?
- Admin operations?

**Non-functional:**
- Users?
- QPS (queries per second)?
- Latency?
- Consistency needs?
- Durability?

### 2. Estimate Scale (2 min)

**User scale:**
- DAU (daily active), monthly active
- Geographic distribution
- Growth rate

**Data scale:**
- Storage (GB/TB/PB)?
- Throughput (requests/sec)?
- Query complexity?

### 3. High-Level Design (5 min)

**Diagram:**
- Client layer
- API layer
- Service layer
- Data layer

**Data flow:**
- Request path
- Response path
- Async paths

### 4. Deep Dive (10 min)

Pick bottlenecks and optimize:
- Scalability of popular items
- Consistency vs availability
- Hot data caching
- Data partitioning

### 5. Refine (5 min)

- Failure modes
- Security
- Monitoring
- Cost optimization

---

## Example: Design a URL Shortener

### Clarify
- 100M active users
- 1M shorts/day
- 10B redirects/month
- 1-second latency

### Estimate
- Shortened URL storage: 1M/day × 8B × 10 years = 30GB
- Redirects: 10B/month = 4K qps
- Peak: ~100K qps

### Design

```
┌──────────────────┐
│   Client (Web)   │
└─────────┬────────┘
          │
┌─────────▼────────┐
│  Load Balancer   │
└─────────┬────────┘
          │
┌─────────▼──────────────────┐
│    API Service Layer        │
│ (create, redirect, stats)   │
└─────────┬───────────────────┘
          │
      ┌───┴─────────┬──────────────┐
      │             │              │
   Redis        SQL DB      Analytics
  (Hot URLs)   (Storage)    (Statistics)
```

### Deep Dive

**Hot URLs:** Cache top 1% in Redis (80/20 rule)
**Consistency:** Eventually consistent stats
**Partitioning:** User hash → read replica group
**Encoding:** Base62 (shorter URLs than Base10)

---

## Common System Design Questions

| Question | Focus | Complexity |
|----------|-------|-----------|
| **Design Twitter** | Feed ranking, fanout | Hard |
| **Design Instagram** | Photo storage, timeline | Hard |
| **Design Netflix** | Video streaming, recommendations | Hard |
| **Design Uber** | Real-time location, matching | Hard |
| **Design Airbnb** | Search, booking, payments | Hard |
| **Design Slack** | Chat, persistence, sync | Medium |
| **Design YouTube** | Video upload, transcoding | Hard |
| **Design Dropbox** | File sync, versioning | Medium |
| **Design Tinder** | Matching algorithm, scale | Hard |
| **Design Yelp** | Search, filtering, geo | Medium |

---

## Interview Tips

✅ Talk through your thinking
✅ Ask clarifying questions
✅ Estimate before designing
✅ Consider tradeoffs
✅ Discuss monitoring/alerts
✅ Handle failure cases
✅ Optimize iteratively

❌ Jump to implementation
❌ Assume requirements
❌ Ignore scale
❌ Single point of failure
❌ Only discuss happy path

---

**Ready for Chapter 54: Behavioral Interviews!**
