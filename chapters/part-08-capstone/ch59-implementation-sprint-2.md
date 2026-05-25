# Chapter 59: Implementation - Sprint 2

## 1. Sprint Goals
- Implement the **Identity Service** for authentication.
- Set up an **API Gateway** to route traffic.
- Build the **Web Client** (Frontend).
- Achieve a working "Add to Cart" flow from the UI.

## 2. Identity Service
We need a centralized authority to issue tokens.
- **Technology**: ASP.NET Core Identity + IdentityServer (or OpenIddict).
- **Flow**: Authorization Code Flow with PKCE for the SPA.

## 3. API Gateway (BFF)
We will use **YARP (Yet Another Reverse Proxy)** to route requests.

`csharp
// YARP Configuration
"ReverseProxy": {
  "Routes": {
    "catalog-route": {
      "ClusterId": "catalog-cluster",
      "Match": { "Path": "/api/catalog/{**catch-all}" }
    }
  },
  "Clusters": {
    "catalog-cluster": {
      "Destinations": { "destination1": { "Address": "http://catalog-api" } }
    }
  }
}
`

## 4. Frontend Application
A Single Page Application (SPA) that consumes the Gateway APIs.

### 4.1 Authentication
Use the oidc-client-js or MSAL library to handle the login redirect and token acquisition.

### 4.2 State Management
Store the user's token in memory (not LocalStorage if possible, for security) and the basket state in a local store or fetch from server.

## 5. Integration Testing
Verify that the Frontend can successfully call the Catalog API through the Gateway.

---

## Review & Practice

### Deep Dive Questions

1. **YARP vs Ocelot**
   - *Question*: Why choose YARP over Ocelot?
   - *Answer*: YARP is the modern, Microsoft-supported reverse proxy built on the ASP.NET Core pipeline. It offers better performance and is actively maintained compared to Ocelot.

2. **Token Storage**
   - *Question*: Where should you store JWTs in a browser?
   - *Answer*: Ideally in memory (JavaScript variable) to prevent XSS theft. For persistence across refreshes, use a secure, HttpOnly cookie (BFF pattern) or handle silent refresh logic.

### Interview Preparation

1. **CORS (Cross-Origin Resource Sharing)**
   - *Scenario*: Your frontend is on localhost:3000 and API on localhost:5000. The browser blocks the request. Fix it.
   - *Key Points*:
     - Configure CORS middleware in the API (pp.UseCors()).
     - Allow specific origins, headers, and methods.
     - Understand "Preflight" (OPTIONS) requests.

2. **Authentication Flows**
   - *Question*: Explain the Authorization Code Flow with PKCE.
   - *Answer*:
     1. Client redirects user to Identity Provider (with code_challenge).
     2. User logs in.
     3. IDP redirects back with an auth code.
     4. Client exchanges code + code_verifier for a token.
     - PKCE prevents code interception attacks.



## 💻 Coding Drills
[Start Chapter 59 Coding Drills](../../coding-drills/ch59-coding-drills.md)
