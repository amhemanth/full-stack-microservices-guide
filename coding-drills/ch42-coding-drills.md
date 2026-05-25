# Chapter 42: Azure Container Apps - Coding Drills

## 🏋️ Drill 1: Azure Container Apps

**Task:** What is KEDA in the context of Container Apps?



**Solution:**


Kubernetes Event-Driven Autoscaling. It allows apps to scale based on events (like Queue length) rather than just CPU/Memory.


## 🏋️ Drill 2: Revisions

**Task:** What happens when you update a Container App?



**Solution:**


A new **Revision** is created. You can split traffic between old and new revisions (e.g., 80% / 20%) for A/B testing.

