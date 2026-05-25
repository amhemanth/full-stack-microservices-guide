# Chapter 29: Saga Pattern - Coding Drills

## 🏋️ Drill 1: Saga Pattern

**Task:** Explain the difference between Choreography and Orchestration in Sagas.



**Solution:**


- **Choreography:** Services emit events and listen to each other (Decentralized).
- **Orchestration:** A central coordinator (Orchestrator) tells services what to do (Centralized).


## 🏋️ Drill 2: Compensating Action

**Task:** If a 'ChargePayment' step fails in a Saga, what must happen?



**Solution:**


A **Compensating Transaction** (e.g., 'RefundPayment') must be triggered to undo previous steps.

