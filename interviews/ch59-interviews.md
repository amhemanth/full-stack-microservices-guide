# Chapter 59: Interview Preparation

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
