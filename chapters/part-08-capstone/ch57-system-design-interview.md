# Chapter 57: System Design Interview

**Time to Read:** 60 minutes
**Difficulty:** 🔴 Advanced
**Prerequisites:** Chapter 56 (Capstone)
**Labs:** Lab 57

---

## Chapter Overview

"Design Twitter." "Design Uber." "Design a URL Shortener."

These open-ended questions terrify many developers. In this chapter, we will learn a structured framework for tackling system design interviews. We will practice breaking down vague requirements into scalable architectures.

---

## 🔬 Lab 57: System Design Interview

In this lab, you will practice designing complex systems.

| Step | Description | Est. Time |
| :--- | :--- | :--- |
| **1** | **URL Shortener** | Design a scalable URL shortening service (TinyURL). | 45 min |
| **2** | **Rate Limiter** | Design a distributed rate limiting system. | 45 min |
| **3** | **Notification System** | Design a system to send millions of notifications. | 45 min |
| **4** | **Chat System** | Design a real-time chat application (WhatsApp/Slack). | 60 min |
| **5** | **Uber Design** | Design a ride-hailing service with geospatial queries. | 60 min |

> **[Open Lab 57 Instructions](../../labs/lab-57-system-design/README.md)**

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


---

## 🧠 Interesting Questions
[Read Chapter 57 Interesting Questions](../../interesting-questions/ch57-interesting.md)

## 🎤 Interview Prep
[Read Chapter 57 Interview Questions](../../interviews/ch57-interviews.md)



## 💻 Coding Drills
[Start Chapter 57 Coding Drills](../../coding-drills/ch57-coding-drills.md)
