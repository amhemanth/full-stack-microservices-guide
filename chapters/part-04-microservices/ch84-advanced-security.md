# Chapter 84: Advanced Security Patterns

**Time to Read:** 60 minutes  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Chapter 53 (Security Best Practices)

---

## Chapter Overview

Beyond basic HTTPS and SQL Injection prevention, enterprise applications require robust security architectures. This chapter covers Zero Trust, OAuth 2.0 deep dives, and securing microservices.

---

## Learning Objectives

1. **Implement** the OAuth 2.0 Authorization Code Flow with PKCE.
2. **Secure** microservice-to-microservice communication using mTLS.
3. **Apply** Zero Trust principles to your architecture.
4. **Understand** Open Policy Agent (OPA) for fine-grained authorization.

---

## 84.1 OAuth 2.0 & OIDC Deep Dive

### Authorization Code Flow with PKCE
The gold standard for SPAs and Mobile Apps.

1.  **Client** creates a random `code_verifier` and hashes it to get `code_challenge`.
2.  **Client** redirects user to Identity Provider (IdP) with `code_challenge`.
3.  **User** logs in. IdP redirects back with an `auth_code`.
4.  **Client** exchanges `auth_code` + `code_verifier` for a **Token**.
5.  **IdP** verifies the hash matches. This prevents code interception attacks.

### Token Types
*   **ID Token (JWT):** Proof of authentication (Who are you?).
*   **Access Token (JWT):** Proof of authorization (What can you do?).
*   **Refresh Token:** Long-lived token to get new Access Tokens.

---

## 84.2 Securing Microservices (Zero Trust)

"Never trust, always verify." Even inside your private network.

### mTLS (Mutual TLS)
Normally, only the Server has a certificate. In mTLS, the **Client** also has a certificate.
*   **Benefit:** The Server knows exactly which service is calling it.
*   **Implementation:** Often handled by a Service Mesh (Istio, Linkerd) so app code doesn't change.

### Token Forwarding (On-Behalf-Of Flow)
User calls Service A -> Service A calls Service B.
*   **Bad:** Service A uses its own credentials (Service Account).
*   **Good:** Service A exchanges the User's token for a new token meant for Service B (Azure AD OBO Flow). This preserves the user's identity context.

---

## 84.3 Fine-Grained Authorization (OPA)

Role-Based Access Control (RBAC) is often too coarse ("Admin" vs "User").
**Attribute-Based Access Control (ABAC)** allows rules like:
> "Users can only edit documents they created, unless they are a Manager in the same Department."

**Open Policy Agent (OPA)** allows you to write these policies in a language called **Rego** and decouple them from your C# code.

```rego
allow {
    input.method == "GET"
    input.user.role == "admin"
}
```

---

## 🧠 Interesting Questions
[Read Chapter 84 Interesting Questions](../../interesting-questions/ch84-interesting.md)

## 🎤 Interview Prep
[Read Chapter 84 Interview Questions](../../interviews/ch84-interviews.md)

## 💻 Coding Drills
[Start Chapter 84 Coding Drills](../../coding-drills/ch84-coding-drills.md)
