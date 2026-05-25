# Chapter 53: Security Best Practices - Coding Drills

## 🏋️ Drill 1: Security Best Practices

**Task:** What is SQL Injection and how do you prevent it?



**Solution:**


Malicious SQL inserted into queries. Prevent it by using **Parameterized Queries** (or EF Core which does this automatically).


## 🏋️ Drill 2: Secrets

**Task:** Where should you store production secrets?



**Solution:**


Azure Key Vault (never in source code).

