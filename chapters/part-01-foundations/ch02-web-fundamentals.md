# Chapter 2: Web Fundamentals

Navigation: [← Prev: Chapter 1: Environment Setup](./ch01-environment-setup.md) · [Next → Chapter 3: Deployment Infrastructure](./ch03-deployment-infrastructure.md)

**Estimated Time:** 4–5 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 1 completed

---

```mermaid
sequenceDiagram
  participant Browser
  participant DNS
  participant LB as Load Balancer
  participant Server
  participant DB
  Browser->>DNS: 1. Resolve domain
  DNS-->>Browser: IP address
  Browser->>LB: 2. HTTPS request
  LB->>Server: 3. Forward (HTTP)
  Server->>DB: 4. Query data
  DB-->>Server: 5. Result
  Server-->>LB: 6. HTTP response
  LB-->>Browser: 7. HTTPS response
  Browser->>Browser: 8. Render page
  style Browser fill:#FFD700
  style LB fill:#90EE90
  style Server fill:#87CEEB
```

## 🎯 Learning Objectives

By the end of this chapter, you will:

1. ✅ Trace the full HTTP lifecycle (DNS → TCP → TLS → Request → Render)
2. ✅ Differentiate HTTP methods and idempotency semantics
3. ✅ Interpret and apply status codes & headers correctly
4. ✅ Explain core transport security (TLS, certificates, PFS)
5. ✅ Diagnose common web issues (CORS, mixed content, timeouts)
6. ✅ Compare HTTP/1.1 vs HTTP/2 vs HTTP/3 capabilities
7. ✅ **Deep Dive:** Understand the Browser Rendering Pipeline (DOM, CSSOM, Paint).

---

## 🔗 Chapter Resources
*   **💻 Lab:** [Lab 02: Web Fundamentals](../../labs/lab-02-web-fundamentals/README.md)
*   **❓ Interesting Questions:** [Chapter 02 Questions](../../interesting-questions/ch02-interesting.md)
*   **🎤 Interview Prep:** [Web Fundamentals Interview Questions](../../interviews/ch02-interviews.md)
*   **🏋️ Coding Drills:** [Chapter 02 Coding Drills](../../coding-drills/ch02-coding-drills.md)

---

> 💡 Interesting Question: Why is idempotency critical for safe retries?
Answer: It ensures duplicate delivery (e.g., network retry) does not mutate state multiple times.

## 📚 What You'll Build

In this chapter, you'll create:

1. HTTP Request Inspector – Capture and visualize HTTP requests/responses
2. Status Code Simulator – API returning representative 2xx/4xx/5xx codes
3. CORS Debugger – Visualize and fix cross-origin issues

---

## 🤔 Fun Conceptual Question: What Happens When You Type a URL and Press Enter?
This is one of the most asked interview questions. Let’s break it down.

### The Journey of a Web Request
When you type `https://www.example.com/products` and press Enter, here’s what happens:

### 1. The Network Layer (DNS, TCP, TLS)

```mermaid
sequenceDiagram
    participant User as 👤 User
    participant DNS as 🌐 DNS
    participant Server as 🖥️ Server
    
    User->>DNS: "Where is example.com?"
    DNS-->>User: "93.184.216.34"
    
    rect rgb(240, 248, 255)
    Note right of User: TCP Handshake (SYN, SYN-ACK, ACK)
    User->>Server: Connect (Port 443)
    end
    
    rect rgb(255, 240, 245)
    Note right of User: TLS Handshake (Encryption)
    User->>Server: ClientHello (I support TLS 1.3)
    Server-->>User: ServerHello + Certificate
    User->>User: Verify Cert
    User->>Server: Key Exchange
    end
    
    User->>Server: GET / HTTP/2
```

### 2. HTTP Evolution: 1.1 vs 2 vs 3

| Feature | HTTP/1.1 | HTTP/2 | HTTP/3 (QUIC) |
| :--- | :--- | :--- | :--- |
| **Transport** | TCP | TCP | **UDP** |
| **Multiplexing** | No (Head-of-Line Blocking) | Yes (Streams) | Yes (Native) |
| **Header Compression** | No | HPACK | QPACK |
| **Security** | TLS Optional | TLS Required (mostly) | **TLS 1.3 Built-in** |

> **🚀 Pro Tip:** HTTP/3 runs over UDP to avoid "TCP Head-of-Line Blocking". If one packet is lost in TCP, *all* streams wait. In QUIC, only the affected stream waits.

### 3. Detailed Flow


```mermaid
sequenceDiagram
    participant User as 👤 User/Browser
    participant DNS as 🌐 DNS Server
    participant TCP as 🔌 TCP/IP Layer
    participant TLS as 🔒 TLS/SSL Layer
    participant Server as 🖥️ Web Server
    participant App as ⚙️ Application
    participant DB as 💾 Database

    User->>User: 1. Parse URL
    Note over User: Protocol: https<br/>Domain: www.example.com<br/>Path: /products

    User->>DNS: 2. DNS Lookup: "What's the IP for example.com?"
    Note over DNS: Check: Browser cache → OS cache<br/>→ Router → ISP → Root servers
    DNS-->>User: 93.184.216.34

    User->>TCP: 3. TCP Handshake (3-way)
    TCP->>Server: SYN (Synchronize)
    Server->>TCP: SYN-ACK (Synchronize-Acknowledge)
    TCP->>Server: ACK (Acknowledge)
    Note over TCP,Server: Connection Established! 🎉

    User->>TLS: 4. TLS Handshake (HTTPS only)
    TLS->>Server: ClientHello (supported ciphers)
    Server->>TLS: ServerHello + Certificate
    Note over TLS,Server: Verify certificate, exchange keys
    TLS->>Server: Encrypted connection ready 🔒

    User->>Server: 5. HTTP Request<br/>GET /products HTTP/2<br/>Host: www.example.com<br/>Accept: text/html
    
    Server->>App: 6. Route request to application
    App->>DB: 7. Query database
    DB-->>App: Product data
    App->>App: 8. Generate HTML response
    App-->>Server: 9. HTTP Response<br/>200 OK<br/>Content-Type: text/html
    
    Server-->>User: 10. Send response (chunks)
    User->>User: 11. Parse HTML, load CSS/JS
    User->>User: 12. Render page 🎨
```

### Detailed Breakdown

#### **Step 1: URL Parsing**
```
https://www.example.com:443/products?category=shoes&sort=price#reviews
│      │   │               │   │                            │
│      │   │               │   │                            └─ Fragment (client-side)
│      │   │               │   └─ Query parameters
│      │   │               └─ Port (default: 443 for HTTPS, 80 for HTTP)
│      │   └─ Domain
│      └─ Subdomain
└─ Protocol
```

Browser extracts:
- **Protocol:** `https` (secure)
- **Domain:** `www.example.com`
- **Port:** `443` (default for HTTPS)
- **Path:** `/products`
- **Query:** `category=shoes&sort=price`
- **Fragment:** `#reviews` (not sent to server!)

---

#### **Step 2: DNS Resolution** (Domain Name System)

The browser doesn't know the IP address of `www.example.com`, so it asks DNS servers:

```mermaid
graph TD
    A[Browser Cache<br/>Checked first] -->|Not found| B[OS Cache<br/>/etc/hosts on Linux]
    B -->|Not found| C[Router Cache<br/>Your home router]
    C -->|Not found| D[ISP DNS<br/>Your internet provider]
    D -->|Not found| E[Root DNS<br/>. servers]
    E --> F[TLD DNS<br/>.com servers]
    F --> G[Authoritative DNS<br/>example.com servers]
    G -->|Found!| H[IP: 93.184.216.34]
    
    style H fill:#90EE90
```

**Actual DNS Query:**
```bash
# Try this in your terminal!
nslookup www.example.com

Output:
Server:  8.8.8.8  (Google DNS)
Address:  8.8.8.8#53

Non-authoritative answer:
Name:    www.example.com
Address: 93.184.216.34
```

**Time Taken:** 20-120ms (depending on cache hits)

**Pro Tip:** DNS is cached at multiple levels to speed up subsequent requests:
```
First visit:  www.example.com → 100ms DNS lookup
Second visit: www.example.com → 0ms (cached!) ⚡
```

---

#### **Step 3: TCP Three-Way Handshake**

Now that we have the IP address, we need to establish a **connection**. TCP ensures reliable data transmission.

```mermaid
sequenceDiagram
    participant Client as 💻 Client<br/>(Your Browser)
    participant Server as 🖥️ Server<br/>(93.184.216.34:443)

    Note over Client,Server: TCP Three-Way Handshake

    Client->>Server: SYN<br/>(Sequence=1000)<br/>"Let's connect!"
    Note over Client: State: SYN_SENT<br/>Waiting...

    Server->>Client: SYN-ACK<br/>(Seq=5000, Ack=1001)<br/>"OK! I'm ready too!"
    Note over Server: State: SYN_RECEIVED

    Client->>Server: ACK<br/>(Ack=5001)<br/>"Confirmed!"
    Note over Client,Server: State: ESTABLISHED 🎉<br/>Connection ready for data!
```

**What's in the packets?**

**Packet 1: SYN** (Client → Server)
```
IP Header:
  Source IP: 192.168.1.100 (your computer)
  Dest IP:   93.184.216.34 (example.com)

TCP Header:
  Source Port: 54321 (random port on your computer)
  Dest Port:   443 (HTTPS)
  Flags:       SYN (Synchronize)
  Seq Number:  1000 (initial sequence number)
  Window Size: 65535 (max data I can receive)
```

**Packet 2: SYN-ACK** (Server → Client)
```
TCP Header:
  Flags:       SYN + ACK
  Seq Number:  5000 (server's initial sequence)
  Ack Number:  1001 (expecting next byte from client)
```

**Packet 3: ACK** (Client → Server)
```
TCP Header:
  Flags:       ACK
  Ack Number:  5001 (expecting next byte from server)
```

**Time Taken:** 30-100ms (one round trip)

**Why Three Steps?** 
- Ensures both sides are ready
- Prevents old duplicate connections
- Synchronizes sequence numbers for data ordering

---

#### **Step 4: TLS/SSL Handshake** (HTTPS Only)

For `https://`, we need to encrypt the connection. This is where **TLS (Transport Layer Security)** comes in.

```mermaid
sequenceDiagram
    participant Client as 💻 Client
    participant Server as 🖥️ Server

    Note over Client,Server: TLS 1.3 Handshake (Simplified)

    Client->>Server: 1. ClientHello<br/>- Supported TLS versions (1.2, 1.3)<br/>- Cipher suites (AES-256-GCM, etc.)<br/>- Random bytes
    
    Server->>Client: 2. ServerHello<br/>- Chosen TLS version: 1.3<br/>- Chosen cipher: AES-256-GCM<br/>- Server Certificate (public key)<br/>- Random bytes

    Note over Client: 3. Verify Certificate<br/>- Issued by trusted CA? ✅<br/>- Domain matches? ✅<br/>- Not expired? ✅

    Client->>Server: 4. Key Exchange<br/>- Generate session key<br/>- Encrypt with server's public key

    Note over Client,Server: 5. Symmetric Encryption Ready 🔒<br/>All future data encrypted with session key

    Client->>Server: 6. Finished (encrypted)
    Server->>Client: 7. Finished (encrypted)
    
    Note over Client,Server: Handshake Complete!<br/>Ready for HTTP data
```

**Certificate Verification:**
```
Server Certificate:
  Issued to:  www.example.com
  Issued by:  DigiCert Global Root CA (Trusted)
  Valid from: 2024-01-15
  Valid to:   2025-01-15 ✅
  Public Key: RSA 2048-bit

Browser checks:
  1. Is the CA in my trusted list? ✅
  2. Does the domain match? ✅
  3. Is it expired? ❌ (still valid)
  4. Has it been revoked? ❌ (not revoked)

Result: Certificate is VALID! 🎉
```

**Time Taken:** 50-200ms (one or two round trips, depending on TLS version)

**Why TLS?**
- **Encryption:** Prevents eavesdropping
- **Authentication:** Proves server identity
- **Integrity:** Prevents data tampering

---

#### **Step 5: HTTP Request**

Now the secure connection is established! Time to send the actual HTTP request.

**HTTP/1.1 Request:**
```http
GET /products?category=shoes HTTP/1.1
Host: www.example.com
User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64)
Accept: text/html,application/json
Accept-Language: en-US,en;q=0.9
Accept-Encoding: gzip, deflate, br
Connection: keep-alive
Cookie: session_id=abc123xyz; cart_items=3
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Referer: https://www.example.com/home
Cache-Control: no-cache

(blank line indicating end of headers)
```

**Request Line Breakdown:**
- **Method:** `GET` (retrieve data, safe & idempotent)
- **Path:** `/products?category=shoes`
- **Version:** `HTTP/1.1`

**Important Headers:**
- `Host:` Required in HTTP/1.1 (one IP can host multiple domains)
- `User-Agent:` Identifies your browser
- `Accept:` What content types you can handle
- `Cookie:` Session/state data
- `Authorization:` Authentication token

---

#### **Step 6-8: Server Processing**

The server receives the request and processes it:

```
1. Web Server (Nginx/IIS/Kestrel)
   ├─ Receives TCP packets
   ├─ Decrypts TLS
   └─ Parses HTTP request

2. Application Server (.NET/Node.js/Java)
   ├─ Routes to /products endpoint
   ├─ Authenticates user (JWT token)
   ├─ Validates query parameters
   └─ Calls business logic

3. Business Logic
   ├─ Checks cache (Redis): MISS
   ├─ Queries database (SQL Server)
   ├─ Filters by category=shoes
   └─ Sorts by price

4. Database
   ├─ Executes: SELECT * FROM Products WHERE Category = 'shoes' ORDER BY Price
   ├─ Returns 50 rows
   └─ Time: 15ms

5. Generate Response
   ├─ Serialize to JSON
   ├─ Add headers (Content-Type, Cache-Control)
   ├─ Compress with gzip (-70% size)
   └─ Total processing: 45ms
```

---

#### **Step 9: HTTP Response**

**HTTP/1.1 Response:**
```http
HTTP/1.1 200 OK
Date: Sun, 01 Dec 2024 10:30:00 GMT
Server: nginx/1.21.6
Content-Type: application/json; charset=utf-8
Content-Length: 2543
Content-Encoding: gzip
Cache-Control: public, max-age=300
ETag: "33a64df551425fcc55e4d42a148795d9f25f89d4"
X-Request-ID: a1b2c3d4-e5f6-7890-abcd-ef1234567890
Access-Control-Allow-Origin: https://www.example.com
Set-Cookie: session_id=xyz789abc; HttpOnly; Secure; SameSite=Strict
Vary: Accept-Encoding
Connection: keep-alive

{
  "products": [
    {
      "id": 101,
      "name": "Running Shoes",
      "price": 79.99,
      "category": "shoes",
      "inStock": true
    },
    {
      "id": 102,
      "name": "Casual Sneakers",
      "price": 59.99,
      "category": "shoes",
      "inStock": true
    }
  ],
  "total": 50,
  "page": 1
}
```

**Status Line:**
- **HTTP/1.1:** Protocol version
- **200:** Status code (Success!)
- **OK:** Status text (human-readable)

**Important Response Headers:**
- `Content-Type:` Format of the response body
- `Content-Encoding:` Compression (gzip saves bandwidth)
- `Cache-Control:` Browser can cache for 300 seconds (5 minutes)
- `ETag:` Fingerprint for caching (send on next request)
- `Set-Cookie:` Server wants to store data in browser

---

#### **Step 10-12: Browser Rendering**

```mermaid
graph TD
    A[Receive HTML] --> B[Parse HTML]
    B --> C[Build DOM Tree]
    B --> D[Find Resources]
    D --> E[Load CSS]
    D --> F[Load JavaScript]
    D --> G[Load Images]
    
    E --> H[Parse CSS]
    H --> I[Build CSSOM Tree]
    
    C --> J[Combine DOM + CSSOM]
    I --> J
    J --> K[Render Tree]
    
    K --> L[Layout Calculation]
    L --> M[Paint Pixels]
    
    F --> N[Execute JavaScript]
    N --> O[Modify DOM if needed]
    O --> M
    
    M --> P[Display Page 🎨]
    
    style P fill:#90EE90
```

**Timeline:**
```
0ms:   Receive first byte (TTFB - Time To First Byte)
50ms:  HTML parsed → DOM tree built
100ms: CSS parsed → CSSOM tree built
150ms: Render tree created
200ms: Layout calculated (positions, sizes)
250ms: Paint (pixels drawn)
300ms: JavaScript executed
350ms: Page Interactive ✅
500ms: Page Fully Loaded 🎉
```

**Browser Performance Metrics:**
- **FCP (First Contentful Paint):** 250ms (when first content appears)
- **LCP (Largest Contentful Paint):** 400ms (when main content visible)
- **TTI (Time To Interactive):** 350ms (when page is usable)

---

### 🏁 Complete Journey Summary

| Step | Process | Time | Total |
|------|---------|------|-------|
| 1 | URL Parsing | ~1ms | 1ms |
| 2 | DNS Lookup | 20-100ms | 21ms |
| 3 | TCP Handshake | 30ms | 51ms |
| 4 | TLS Handshake | 50ms | 101ms |
| 5 | HTTP Request | 30ms | 131ms |
| 6-8 | Server Processing | 45ms | 176ms |
| 9 | HTTP Response | 30ms | 206ms |
| 10-12 | Browser Rendering | 150ms | 356ms |

**Total: ~350ms from typing URL to seeing the page!** ⚡

---

### 💡 Key Takeaways

1. **DNS is cached** at multiple levels (browser, OS, router, ISP)
2. **TCP establishes reliable connection** before data transfer
3. **TLS encrypts all HTTP traffic** for HTTPS
4. **HTTP is stateless** - each request is independent
5. **Browsers cache aggressively** to speed up repeat visits
6. **Each roundtrip adds latency** - minimize requests!

---

### 🎯 Interview Answer Template

**Question:** "What happens when you type google.com and press Enter?"

**Your Answer:**
```
"Great question! Let me walk through the complete journey:

1. DNS Resolution - The browser doesn't know Google's IP address, so it queries DNS 
   servers hierarchically: browser cache, OS cache, ISP DNS, and finally root servers. 
   This returns an IP like 142.250.185.78.

2. TCP Handshake - The browser initiates a three-way handshake (SYN, SYN-ACK, ACK) 
   to establish a reliable connection on port 443.

3. TLS Handshake - For HTTPS, the browser and server exchange certificates and 
   negotiate encryption. The browser verifies Google's certificate is signed by a 
   trusted Certificate Authority.

4. HTTP Request - The browser sends a GET request with headers like Host, User-Agent, 
   and Accept. Google's servers route this to the appropriate application.

5. Server Processing - Google's application servers query databases, apply ranking 
   algorithms, and generate a personalized search page.

6. HTTP Response - The server sends back HTML with status 200 OK, along with headers 
   for caching and security.

7. Rendering - The browser parses HTML, loads CSS/JavaScript, builds the DOM and CSSOM 
   trees, calculates layout, and paints pixels on the screen.

The entire process typically takes 200-500ms, depending on network latency and 
server response time. Techniques like DNS prefetching, HTTP/2 multiplexing, and 
CDNs can significantly improve performance."
```

---

## 📘 Core Concepts: HTTP/HTTPS Deep Dive

### What is HTTP?

**HTTP (HyperText Transfer Protocol)** is the foundation of data communication on the web. It's a **request-response protocol** between clients and servers.

```mermaid
graph LR
    A[Client<br/>Browser] -->|Request| B[Server]
    B -->|Response| A
    
    style A fill:#87CEEB
    style B fill:#90EE90
```

**Key Characteristics:**
- **Stateless:** Each request is independent (no memory of previous requests)
- **Text-based:** Human-readable (unlike binary protocols)
- **Application Layer:** Sits on top of TCP/IP

---

### HTTP vs HTTPS

| Feature | HTTP | HTTPS |
|---------|------|-------|
| **Port** | 80 | 443 |
| **Encryption** | ❌ None | ✅ TLS/SSL |
| **Security** | Vulnerable to eavesdropping | Encrypted |
| **Certificate** | Not required | Required (from CA) |
| **Performance** | Slightly faster | ~10-15ms overhead |
| **SEO** | Lower ranking | ✅ Google prefers HTTPS |
| **Browser Warning** | "Not Secure" warning | 🔒 Lock icon |
| **Use Case** | Local development only | Production (always!) |

**Visual Comparison:**

```
HTTP (Insecure):
Browser → [GET /api/login?password=secret123] → Server
         ← [200 OK: Welcome User!] ←

🚨 Anyone on the network can read this! (Coffee shop WiFi, ISP, hackers)


HTTPS (Secure):
Browser → [�8f#K9@mQ2!hT7$vL...encrypted...] → Server
         ← [�P4$nB6*xR1@wC9...encrypted...] ←

✅ Only browser and server can decrypt!
```

---

# Chapter 2: Web Fundamentals

Navigation: [← Prev: Chapter 1: Environment Setup](./ch01-environment-setup.md) · [Next → Chapter 3: Deployment Infrastructure](./ch03-deployment-infrastructure.md)

```mermaid
sequenceDiagram
    participant Browser
    participant DNS
    participant LB as Load Balancer
    participant Server
    participant DB
    
    Browser->>DNS: 1. Resolve domain
    DNS-->>Browser: IP address
    Browser->>LB: 2. HTTPS request
    LB->>Server: 3. Forward (HTTP)
    Server->>DB: 4. Query data
    DB-->>Server: 5. Result
    Server-->>LB: 6. HTTP response
    LB-->>Browser: 7. HTTPS response
    Browser->>Browser: 8. Render page
    
    style Browser fill:#FFD700
    style LB fill:#90EE90
    style Server fill:#87CEEB
```

**Time Estimate:** 4–5 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 1 (Environment Setup)
---
## 🎯 Learning Objectives
By the end of this chapter, you will:
1. ✅ Trace the full HTTP lifecycle (DNS → TCP → TLS → Request → Render)
2. ✅ Differentiate HTTP methods and idempotency semantics
3. ✅ Interpret and apply status codes & headers correctly
4. ✅ Explain core transport security (TLS, certificates, PFS)
5. ✅ Diagnose common web issues (CORS, mixed content, timeouts)
6. ✅ Compare HTTP/1.1 vs HTTP/2 vs HTTP/3 capabilities
---
> 💡 Interesting Question: Before diving deeper—why is idempotency critical for safe retries?
Answer: It ensures duplicate delivery (e.g., network retry) does not mutate state multiple times.
---
## 🧪 Lab (Preview)
**Goal:** Build a lightweight HTTP inspector and status code simulator.
**Tasks:**
1. Capture raw requests & response metadata.
2. Implement endpoints returning representative 2xx/4xx/5xx codes.
3. Add latency & error simulation toggles.
4. Inspect TLS certificate chain via browser dev tools.

**Validation:**
```bash
curl -i http://localhost:5000/api/test/latency
curl -i http://localhost:5000/api/test/error
```

---
## 📝 Interview Prep
| Question | Key Insight |
|----------|-------------|
| Explain full URL → Render path | Layered resolution & protocol negotiation |
| Difference between 401 vs 403 | Auth missing vs auth present but forbidden |
| Why PUT is idempotent, POST not | Complete replacement vs create semantics |
| Benefits of HTTP/2 multiplexing | Parallel streams reduce head-of-line blocking |
| Purpose of Certificate Authority | Establish trust chain for server identity |

**Sample Answer – 401 vs 403:** 401 indicates the client is unauthenticated (missing/invalid credentials); 403 means authenticated but lacks authorization for the resource.
> 🤔 Fun Question: If TLS is encrypted, how can CDNs still cache content? (Answer: They terminate TLS at the edge—content decrypted then re-encrypted to origin.)

---
## 📚 Further Reading
- HTTP RFCs: RFC 7230–7235
- QUIC / HTTP/3: RFC 9000 / RFC 9114
- Mozilla Developer Network (MDN) – HTTP Reference
- OWASP Cheat Sheets – Authentication & TLS

---
## 🔄 Recap
You now have a lifecycle mental model, can distinguish method semantics, read status codes contextually, and reason about transport security and port exposure strategy.

---
## 🎓 Practice Labs
## 🎓 Practice Labs
# Chapter 2: Web Fundamentals

Navigation: [← Prev: Chapter 1: Environment Setup](./ch01-environment-setup.md) · [Next → Chapter 3: Deployment Infrastructure](./ch03-deployment-infrastructure.md)
### HTTP Request Methods Continued

#### GET: Retrieve Data

```http
GET /api/products/123 HTTP/1.1
Host: api.example.com
Accept: application/json
```

**Characteristics:**
- ✅ Cacheable
- ✅ Can be bookmarked
- ✅ Browser history
- ❌ Sensitive data in URL (visible in logs!)

**Example:**
```bash
# Fetch product details
curl https://api.example.com/api/products/123

# With query parameters
curl "https://api.example.com/api/products?category=shoes&limit=10"
```

---

#### POST: Create New Resource

```http
POST /api/products HTTP/1.1
Host: api.example.com
Content-Type: application/json
Content-Length: 156

{
  "name": "Running Shoes",
  "price": 79.99,
  "category": "shoes",
  "inStock": true
}
```

**Response:**
```http
HTTP/1.1 201 Created
Location: /api/products/124
Content-Type: application/json

{
  "id": 124,
  "name": "Running Shoes",
  "price": 79.99,
  "createdAt": "2024-12-01T10:30:00Z"
}
```

**⚠️ POST is NOT Idempotent:**
```
First POST:  Creates product ID 124
Second POST: Creates product ID 125 (duplicate!)
Third POST:  Creates product ID 126 (another duplicate!)
```

---

#### PUT: Replace Entire Resource

```http
PUT /api/products/123 HTTP/1.1
Host: api.example.com
Content-Type: application/json

{
  "id": 123,
  "name": "Updated Running Shoes",
  "price": 89.99,
  "category": "shoes",
  "inStock": false
}
```

**✅ PUT is Idempotent:**
```
First PUT:  Sets price to 89.99
Second PUT: Sets price to 89.99 (no change)
Third PUT:  Sets price to 89.99 (still no change)
```

---

### HTTP Status Codes: The Complete Guide

Status codes tell you the result of an HTTP request. They're grouped by first digit:

```mermaid
graph TD
    A[HTTP Status Codes] --> B[1xx Informational]
    A --> C[2xx Success ✅]
    A --> D[3xx Redirection 🔄]
    A --> E[4xx Client Error ❌]
    A --> F[5xx Server Error 💥]
    
    C --> G[200 OK<br/>201 Created<br/>204 No Content]
    D --> H[301 Moved Permanently<br/>302 Found<br/>304 Not Modified]
    E --> I[400 Bad Request<br/>401 Unauthorized<br/>403 Forbidden<br/>404 Not Found]
    F --> J[500 Internal Server Error<br/>502 Bad Gateway<br/>503 Service Unavailable]
    
    style C fill:#90EE90
    style E fill:#FFB6C6
    style F fill:#FF6B6B
```

---

#### 2xx Success

| Code | Name | Meaning | When to Use |
|------|------|---------|-------------|
| **200** | OK | Request succeeded | GET, PUT, PATCH successful |
| **201** | Created | Resource created | POST created new resource |
| **202** | Accepted | Request accepted, processing async | Long-running task started |
| **204** | No Content | Success, but no body to return | DELETE successful |

**Examples:**

**200 OK** (GET success):
```http
GET /api/products/123

HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": 123,
  "name": "Running Shoes",
  "price": 79.99
}
```

**201 Created** (POST success):
```http
POST /api/products

HTTP/1.1 201 Created
Location: /api/products/124
```

**204 No Content** (DELETE success):
```http
DELETE /api/products/123

HTTP/1.1 204 No Content
```

---

#### 4xx Client Errors (Your Fault!)

| Code | Name | Meaning | Fix |
|------|------|---------|-----|
| **400** | Bad Request | Invalid syntax | Check JSON format, required fields |
| **401** | Unauthorized | Not authenticated | Provide login credentials |
| **403** | Forbidden | Authenticated, but no permission | Check user roles |
| **404** | Not Found | Resource doesn't exist | Check URL spelling |
| **405** | Method Not Allowed | Wrong HTTP method | Use GET instead of POST |
| **409** | Conflict | Resource conflict | Handle duplicate email |
| **422** | Unprocessable Entity | Validation failed | Fix validation errors |
| **429** | Too Many Requests | Rate limit exceeded | Wait or implement backoff |

**Examples:**

**400 Bad Request** (invalid JSON):
```http
POST /api/products
Content-Type: application/json

{
  "name": "Missing comma here"
  "price": 79.99
}

HTTP/1.1 400 Bad Request

{
  "error": "Invalid JSON",
  "message": "Expected comma at line 2, column 3"
}
```

**401 Unauthorized** (missing token):
```http
GET /api/admin/users

HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer realm="API"

{
  "error": "Unauthorized",
  "message": "Missing or invalid authentication token"
}
```

**404 Not Found**:
```http
GET /api/products/99999

HTTP/1.1 404 Not Found

{
  "error": "Not Found",
  "message": "Product with ID 99999 does not exist"
}
```

---

#### 5xx Server Errors (Not Your Fault!)

| Code | Name | Meaning | Who Fixes? |
|------|------|---------|-----------|
| **500** | Internal Server Error | Generic server error | Backend team |
| **502** | Bad Gateway | Proxy got invalid response | DevOps/Infrastructure |
| **503** | Service Unavailable | Server overloaded or down | DevOps |
| **504** | Gateway Timeout | Upstream server didn't respond | Backend/DevOps |

---

## 🔐 Understanding Cryptography & Network Security

Before we dive into the lab, let's understand the **security fundamentals** that make the web safe!

---

### 🤔 Fun Question: How Do Public and Private Keys Work?

Imagine you have a **magic mailbox** that works like this:

```
🔓 Public Key = Padlock (anyone can use to lock)
🔐 Private Key = Key to unlock (only you have it)

How it works:
1. You give everyone a copy of your padlock (public key)
2. Someone writes a secret message, puts it in a box, locks it with YOUR padlock
3. They send you the locked box
4. Only YOU can unlock it with your private key!
```

**Visual Explanation:**

```mermaid
sequenceDiagram
    participant Alice as 👩 Alice
    participant Bob as 👨 Bob
    
    Note over Bob: Bob generates key pair
    Bob->>Bob: Generate Private Key 🔐
    Bob->>Bob: Generate Public Key 🔓 (from private)
    
    Bob->>Alice: Here's my Public Key 🔓
    Note over Alice: Alice wants to send secret message
    
    Alice->>Alice: Encrypt with Bob's Public Key 🔓
    Note over Alice: "Hello Bob" → "�K9@mQ2!hT$"
    
    Alice->>Bob: [�K9@mQ2!hT$] (encrypted message)
    
    Bob->>Bob: Decrypt with Private Key 🔐
    Note over Bob: "�K9@mQ2!hT$" → "Hello Bob"
    
    Note over Alice,Bob: ✅ Secure! Only Bob can read it!
```

---

### Symmetric vs Asymmetric Encryption

```mermaid
graph TD
    A[Encryption Types] --> B[Symmetric<br/>Same key for encrypt/decrypt]
    A --> C[Asymmetric<br/>Public/Private key pair]
    
    B --> D[AES-256<br/>ChaCha20]
    B --> E[Fast ⚡<br/>10-100 MB/s]
    B --> F[Problem: How to share key?]
    
    C --> G[RSA<br/>ECDSA]
    C --> H[Slow 🐌<br/>~1 KB/s]
    C --> I[Solution: Can share public key freely!]
    
    style B fill:#90EE90
    style C fill:#87CEEB
```

---

#### Symmetric Encryption (Shared Secret)

**Analogy:** You and your friend both have the same key to a locker.

```
Encrypt: Message + Secret Key = �K9@mQ2!hT$
Decrypt: �K9@mQ2!hT$ + Secret Key = Message

Example:
Alice: "Hello" + Key(12345) = "X7#mQ"
Bob:   "X7#mQ" + Key(12345) = "Hello"

✅ Pros: Very fast!
❌ Cons: How do you securely share the key?
```

**Common Algorithms:**
- **AES-256:** Current standard (used in HTTPS, WhatsApp, BitLocker)
- **ChaCha20:** Modern alternative (used in mobile apps)
- **DES/3DES:** Old, insecure (deprecated)

**Real-World Use:**
- Encrypt files on your hard drive
- Encrypt data in transit (after key exchange via asymmetric)
- Database encryption

---

#### Asymmetric Encryption (Public/Private Keys)

**Analogy:** Public mailbox that anyone can drop letters into, but only you can retrieve them.

```
Public Key:  Can ONLY encrypt (everyone has it)
Private Key: Can ONLY decrypt (only you have it)

Encrypt: Message + Public Key = �K9@mQ2!hT$
Decrypt: �K9@mQ2!hT$ + Private Key = Message

Example:
Alice: "Hello" + Bob's Public Key = "X7#mQ"
Bob:   "X7#mQ" + Bob's Private Key = "Hello"

✅ Pros: No need to share secret! Public key can be public.
❌ Cons: Very slow (100x slower than symmetric)
```

**Common Algorithms:**
- **RSA-2048/4096:** Most common (used in HTTPS certificates)
- **ECDSA (Elliptic Curve):** Smaller keys, same security (used in Bitcoin)
- **Ed25519:** Modern, fast (used in SSH)

**Real-World Use:**
- HTTPS certificate verification
- SSH authentication
- Digital signatures (verify sender identity)
- Bitcoin wallet addresses

---

#### How HTTPS Combines Both (Hybrid Encryption)

This is the genius of TLS/SSL! It uses **both** types:

```mermaid
sequenceDiagram
    participant Browser
    participant Server
    
    Note over Browser,Server: Step 1: Asymmetric (Key Exchange)
    Server->>Browser: Here's my Public Key 🔓 (RSA)
    Browser->>Browser: Generate random Session Key (AES-256)
    Browser->>Server: [Session Key encrypted with Public Key]
    Server->>Server: Decrypt with Private Key 🔐
    Note over Browser,Server: Both now have Session Key! ✅
    
    Note over Browser,Server: Step 2: Symmetric (Fast Data Transfer)
    Browser->>Server: [HTTP data encrypted with Session Key] ⚡
    Server->>Browser: [Response encrypted with Session Key] ⚡
    
    Note over Browser,Server: All data uses fast symmetric encryption!<br/>Session Key only valid for this connection.
```

**Why This Approach?**

| Phase | Encryption | Speed | Purpose |
|-------|-----------|-------|---------|
| **Handshake** | Asymmetric (RSA) | Slow 🐌 | Securely exchange session key |
| **Data Transfer** | Symmetric (AES) | Fast ⚡ | Encrypt all HTTP traffic |

**Result:** Security of asymmetric + speed of symmetric! 🎉

---

### 🔑 SSH vs Telnet vs HTTPS

Let's compare three ways to connect to remote systems:

```mermaid
graph TD
    A[Remote Access Protocols] --> B[Telnet<br/>❌ Insecure]
    A --> C[SSH<br/>✅ Secure]
    A --> D[HTTPS<br/>✅ Secure Web]
    
    B --> E[Port 23<br/>No encryption<br/>Deprecated]
    C --> F[Port 22<br/>Encrypted<br/>Remote terminal]
    D --> G[Port 443<br/>Encrypted<br/>Web traffic]
    
    style B fill:#FF6B6B
    style C fill:#90EE90
    style D fill:#90EE90
```

---

#### Telnet (Deprecated - Don't Use!)

**What it is:** Old protocol for remote terminal access (1969).

**The Problem:**
```
Your Computer → [username: admin] → Server
               → [password: secret123] → Server

🚨 Everything is PLAIN TEXT!
   Anyone on the network can see your password!
```

**Example:**
```bash
# Connect to server (DON'T DO THIS!)
telnet example.com 23

# Login prompt
login: admin
password: secret123   ← Visible to anyone sniffing network!

# You're logged in, but every command is visible:
ls
rm important_file.txt  ← Attackers can see this!
```

**Why it's dangerous:**
- No encryption
- Passwords visible
- Commands visible
- Replaced by SSH in 1995

**When to use:** Only on isolated networks (e.g., testing lab equipment on local network)

---

#### SSH (Secure Shell) - The Right Way

**What it is:** Encrypted protocol for remote server access.

```
Your Computer → [��@mQ2!hT$ encrypted] → Server

✅ Everything is ENCRYPTED!
   Password, commands, output - all secure!
```

**How SSH Works:**

```mermaid
sequenceDiagram
    participant Client as 💻 Your Computer
    participant Server as 🖥️ Remote Server
    
    Note over Client,Server: SSH Connection (Port 22)
    
    Client->>Server: Hello! I want to connect
    Server->>Client: Here's my Public Key 🔓
    
    Note over Client: Verify server identity<br/>(check ~/.ssh/known_hosts)
    
    Client->>Server: Generate session key, encrypt with server's public key
    
    Note over Client,Server: Encrypted tunnel established! 🔒
    
    alt Password Authentication
        Client->>Server: [encrypted password]
        Server->>Client: ✅ Authenticated
    else Public Key Authentication (Better!)
        Client->>Server: Prove I have private key (digital signature)
        Server->>Client: ✅ Authenticated (no password needed!)
    end
    
    Client->>Server: [encrypted command: ls -la]
    Server->>Client: [encrypted output: file list]
```

**Common SSH Uses:**

**1. Remote Terminal Access:**
```bash
# Connect to server
ssh user@example.com

# You're now in a remote terminal!
ls -la
cd /var/www
sudo systemctl restart nginx
```

**2. File Transfer (SFTP - SSH File Transfer Protocol):**
```bash
# Upload file
scp local_file.txt user@example.com:/remote/path/

# Download file
scp user@example.com:/remote/file.txt ./local/path/

# Interactive file transfer
sftp user@example.com
sftp> put local_file.txt
sftp> get remote_file.txt
```

**3. Port Forwarding (SSH Tunnel):**
```bash
# Access remote database securely through SSH tunnel
ssh -L 3306:localhost:3306 user@example.com

# Now you can connect to MySQL as if it's local:
mysql -h localhost -P 3306 -u root -p
# But traffic goes through encrypted SSH tunnel!
```

**4. Execute Single Command:**
```bash
# Run command and exit
ssh user@example.com "df -h"

# Output shows disk usage, then disconnects
```

---

#### SSH Key-Based Authentication (No Password Needed!)

**Step 1: Generate Key Pair on Your Computer**
```bash
# Generate RSA key pair (4096-bit for extra security)
ssh-keygen -t rsa -b 4096 -C "your_email@example.com"

# Or use modern Ed25519 (faster, smaller)
ssh-keygen -t ed25519 -C "your_email@example.com"

Output:
Generating public/private rsa key pair.
Enter file in which to save the key (/home/user/.ssh/id_rsa): [press enter]
Enter passphrase (optional): [empty for no passphrase]

Your identification has been saved in /home/user/.ssh/id_rsa       ← Private Key 🔐
Your public key has been saved in /home/user/.ssh/id_rsa.pub      ← Public Key 🔓
```

**Key Files Created:**
```
~/.ssh/
├── id_rsa          ← Private Key (NEVER SHARE! Keep secret!)
├── id_rsa.pub      ← Public Key (can share freely)
└── known_hosts     ← List of trusted servers
```

**Step 2: Copy Public Key to Server**
```bash
# Easy way (automatic)
ssh-copy-id user@example.com

# Manual way
cat ~/.ssh/id_rsa.pub | ssh user@example.com "mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys"
```

**Step 3: Connect Without Password!**
```bash
ssh user@example.com
# Automatically uses your private key - no password prompt! 🎉
```

**How It Works:**
```
Your Computer                      Remote Server
─────────────                      ─────────────
Private Key 🔐                     Public Key 🔓
(~/.ssh/id_rsa)                    (~/.ssh/authorized_keys)

1. You: "I want to connect"
2. Server: "Prove you have the private key"
3. You: [Sign challenge with private key]
4. Server: [Verify signature with public key]
5. Server: "Signature valid! You're authenticated!" ✅
```

**Why This Is Better Than Passwords:**
- ✅ No password to type (or forget!)
- ✅ Can't be brute-forced (4096-bit key = 2^4096 combinations!)
- ✅ Private key never leaves your computer
- ✅ Can add passphrase to private key for extra security

---

#### HTTPS (HTTP + TLS/SSL)

**What it is:** HTTP protocol encrypted with TLS/SSL (port 443).

**Differences from SSH:**

| Feature | SSH | HTTPS |
|---------|-----|-------|
| **Purpose** | Remote terminal access | Web traffic |
| **Port** | 22 | 443 |
| **Authentication** | Public key / Password | Certificate (CA-signed) |
| **Use Case** | Server management, file transfer | Websites, APIs |
| **Client** | SSH client (OpenSSH) | Web browser |

**HTTPS Certificate Chain:**

```mermaid
graph TD
    A[Root CA<br/>DigiCert Global Root] --> B[Intermediate CA<br/>DigiCert SHA2 Secure Server]
    B --> C[Your Certificate<br/>www.example.com]
    
    D[Browser] --> E{Trust Chain Verification}
    E --> F[Check: Is Root CA in browser's trust store?]
    F -->|Yes ✅| G[Check: Did Root CA sign Intermediate?]
    G -->|Yes ✅| H[Check: Did Intermediate sign www.example.com?]
    H -->|Yes ✅| I[Check: Domain matches?]
    I -->|Yes ✅| J[Check: Not expired?]
    J -->|Yes ✅| K[Certificate Valid! 🔒]
    
    F -->|No ❌| L[Certificate Error! ⚠️]
    G -->|No ❌| L
    H -->|No ❌| L
    I -->|No ❌| L
    J -->|No ❌| L
    
    style K fill:#90EE90
    style L fill:#FF6B6B
```

**Certificate Anatomy:**
```
Certificate:
  Subject: CN=www.example.com
  Issuer: CN=DigiCert SHA2 Secure Server CA
  Valid From: 2024-01-15 00:00:00
  Valid To:   2025-01-15 23:59:59
  Public Key: RSA 2048-bit
  Signature:  [Signed by Intermediate CA's private key]

Intermediate Certificate:
  Subject: CN=DigiCert SHA2 Secure Server CA
  Issuer: CN=DigiCert Global Root CA
  Valid From: 2020-01-01
  Valid To:   2030-01-01
  Signature:  [Signed by Root CA's private key]

Root Certificate:
  Subject: CN=DigiCert Global Root CA
  Issuer: CN=DigiCert Global Root CA (self-signed)
  Valid From: 2006-11-10
  Valid To:   2031-11-10
  Status:     IN BROWSER TRUST STORE ✅
```

**Check a Website's Certificate:**
```bash
# Using OpenSSL
openssl s_client -connect www.google.com:443 -showcerts

# View certificate details
echo | openssl s_client -connect www.google.com:443 2>/dev/null | openssl x509 -noout -text

Output:
Certificate:
    Subject: CN=www.google.com
    Issuer: CN=GTS CA 1C3
    Validity:
        Not Before: Nov  1 00:00:00 2024 GMT
        Not After : Jan 30 23:59:59 2025 GMT
    Subject Alternative Names:
        DNS:www.google.com
        DNS:*.google.com
    Public Key: ECDSA P-256
```

---

### 🚪 Ports & Protocols Quick Reference

Every network service listens on a specific **port number**:

```
Computer has 65,535 ports (0-65535)
Ports 0-1023:    Well-known ports (require admin)
Ports 1024-49151: Registered ports
Ports 49152-65535: Dynamic/private ports
```

**Common Ports:**

| Port | Protocol | Description | Security |
|------|----------|-------------|----------|
| **20/21** | FTP | File Transfer Protocol | ❌ Insecure (use SFTP) |
| **22** | SSH | Secure Shell | ✅ Encrypted |
| **23** | Telnet | Remote terminal | ❌ Plain text (deprecated) |
| **25** | SMTP | Email sending | ⚠️ Often insecure |
| **53** | DNS | Domain Name System | ⚠️ Can be encrypted (DoH, DoT) |
| **80** | HTTP | Web traffic | ❌ Plain text |
| **443** | HTTPS | Secure web traffic | ✅ Encrypted (TLS) |
| **465/587** | SMTPS | Secure email sending | ✅ Encrypted |
| **993** | IMAPS | Secure email retrieval | ✅ Encrypted |
| **3306** | MySQL | Database | ⚠️ Should not expose publicly |
| **5432** | PostgreSQL | Database | ⚠️ Should not expose publicly |
| **6379** | Redis | Cache | ⚠️ Should not expose publicly |
| **27017** | MongoDB | Database | ⚠️ Should not expose publicly |
| **3389** | RDP | Remote Desktop (Windows) | ⚠️ VPN recommended |
| **5000** | Custom | .NET development server | Local only |
| **8080** | Custom | Alternative HTTP | Often for proxies |

**Check Which Ports Are Open:**
```bash
# Windows
netstat -ano | findstr LISTENING

# Linux/macOS
netstat -tuln | grep LISTEN

# Or use ss (modern replacement)
ss -tuln

Output example:
Proto Recv-Q Send-Q Local Address           Foreign Address         State
tcp        0      0 0.0.0.0:22              0.0.0.0:*               LISTEN    (SSH)
tcp        0      0 0.0.0.0:80              0.0.0.0:*               LISTEN    (HTTP)
tcp        0      0 0.0.0.0:443             0.0.0.0:*               LISTEN    (HTTPS)
tcp        0      0 127.0.0.1:3306          0.0.0.0:*               LISTEN    (MySQL - local only)
```

**Firewall Rules (Example):**
```bash
# Linux (ufw - Uncomplicated Firewall)
sudo ufw allow 22/tcp     # SSH
sudo ufw allow 80/tcp     # HTTP
sudo ufw allow 443/tcp    # HTTPS
sudo ufw deny 3306/tcp    # Block MySQL from internet
sudo ufw enable

# Check status
sudo ufw status

Output:
Status: active

To                         Action      From
--                         ------      ----
22/tcp                     ALLOW       Anywhere
80/tcp                     ALLOW       Anywhere
443/tcp                    ALLOW       Anywhere
3306/tcp                   DENY        Anywhere
```

---

### 🤔 Fun Questions About Security

#### Q1: Can I use the same SSH key for multiple servers?

**Answer:** **Yes, but NOT recommended!**

**Why?**
```
If one server is compromised:
├─ Attacker gets your public key (not a problem)
├─ Attacker tries to steal your private key from server (but it's not there!)
└─ If you used same key everywhere:
    └─ They only need to compromise ONE server to access ALL servers! 💣

Better approach:
├─ Different key per server (or per environment)
├─ server1_rsa → Production server
├─ server2_rsa → Staging server
└─ github_rsa → GitHub
```

**~/.ssh/config for multiple keys:**
```bash
# Production server
Host prod
  HostName production.example.com
  User deploy
  IdentityFile ~/.ssh/production_rsa

# Staging server
Host staging
  HostName staging.example.com
  User deploy
  IdentityFile ~/.ssh/staging_rsa

# GitHub
Host github.com
  User git
  IdentityFile ~/.ssh/github_rsa

# Now you can use simple names:
ssh prod      # Uses production_rsa
ssh staging   # Uses staging_rsa
git push      # Uses github_rsa
```

---

#### Q2: What happens if someone steals my private key?

**Answer:** **They can impersonate you!** 🚨

```
Stolen Private Key = Stolen Identity

They can:
✅ SSH into any server where your public key is authorized
✅ Sign commits as you (if it's your Git key)
✅ Decrypt messages sent to you

What to do:
1. Remove public key from all servers immediately!
   ssh server "sed -i '/your_key/d' ~/.ssh/authorized_keys"

2. Generate new key pair
   ssh-keygen -t ed25519 -C "new_email@example.com"

3. Add new public key to servers
   ssh-copy-id user@server

4. Optionally: Add passphrase to private key
   ssh-keygen -p -f ~/.ssh/id_rsa
```

**Prevention: Add Passphrase to Private Key**
```bash
# When generating key, add passphrase:
ssh-keygen -t ed25519
Enter passphrase (empty for no passphrase): [type secure password]

# Now attacker needs:
# 1. Your private key file (hard to steal)
# 2. Your passphrase (even harder!)
```

---

### 🚀 Deployment Infrastructure Preview

Now that you understand HTTPS and certificates, you're ready to learn about **web servers** and **deployment architectures**!

**What's Coming in Chapter 3:**
- 🖥️ **Web Servers** - Kestrel, IIS, nginx, Apache
- 🔄 **Reverse Proxies** - Why you need them in production
- ⚖️ **Load Balancing** - Distribute traffic across instances
- 🔒 **SSL Termination** - Let reverse proxy handle HTTPS
- 🏗️ **Production Architectures** - nginx + Kestrel, IIS + Kestrel, Cloud Load Balancers
- 🧪 **Hands-On Labs** - Deploy full-stack apps with systemd services

**Quick Preview:**

```mermaid
graph LR
    A[Internet] -->|HTTPS :443| B[nginx<br/>Reverse Proxy]
    B -->|HTTP :5000| C[Kestrel<br/>Your .NET App]
    
    D[SSL Certificate<br/>Let's Encrypt] --> B
    
    style B fill:#90EE90
    style C fill:#87CEEB
```

**The Golden Rule:** 🏆  
> Kestrel runs your app. nginx/IIS faces the internet.

📂 **See Chapter 3:** `ch03-deployment-infrastructure.md` for complete guide with 3 hands-on labs!

---

#### Q3: Why do websites need to renew certificates every year?

**Answer:** **Short validity periods limit damage from compromised keys!**

```
If a certificate is valid for 10 years:
├─ Private key gets compromised in Year 2
├─ Attacker can impersonate your website for 8 more years! 😱
└─ Revocation (CRL/OCSP) doesn't always work reliably

If a certificate is valid for 90 days (Let's Encrypt):
├─ Private key gets compromised
├─ Maximum damage: 90 days (usually less)
└─ Automated renewal every 90 days = fresh keys often!
```

**Certificate Renewal:**
```bash
# Let's Encrypt (free, 90-day certificates)
certbot certonly --webroot -w /var/www/html -d example.com

# Automatic renewal (recommended)
certbot renew --dry-run    # Test renewal
crontab -e                  # Add cron job

# Run renewal check twice daily
0 */12 * * * certbot renew --quiet
```

**Modern Trend:** Shorter certificate lifetimes
- **2015:** 5 years allowed
- **2018:** 2 years maximum
- **2020:** 1 year maximum (398 days)
- **Future:** 90 days or less (automation required!)

---

#### Q4: Can someone decrypt my HTTPS traffic if they record it?

**Answer:** **Not if Perfect Forward Secrecy (PFS) is enabled!** ✅

**Without PFS (Old TLS):**
```
Scenario: Attacker records encrypted traffic today
├─ Encrypted traffic: �K9@mQ2!hT$vL...
├─ 5 years later: Attacker compromises server, steals private key
└─ Attacker can decrypt ALL past traffic! 😱 (Retroactive decryption)
```

**With PFS (Modern TLS 1.3):**
```
Scenario: Attacker records encrypted traffic today
├─ Each session uses temporary keys (DHE, ECDHE)
├─ Keys destroyed after session ends
├─ 5 years later: Attacker compromises server, steals private key
└─ Cannot decrypt past traffic! ✅ (Keys are gone forever)

How it works:
1. Server's private key only used to authenticate (prove identity)
2. Session keys generated using Diffie-Hellman key exchange (ephemeral)
3. Session keys never stored, deleted after use
```

**Check if a website uses PFS:**
```bash
# Using OpenSSL
openssl s_client -connect www.google.com:443 -tls1_3

Output:
Cipher: TLS_AES_256_GCM_SHA384
              ^^^^ Indicates ephemeral keys (PFS enabled!) ✅
```

**Why PFS Matters:**
- Government agencies can't retroactively decrypt traffic even if they get private key later
- Protects past communications forever
- TLS 1.3 enforces PFS (removes non-PFS ciphers)

---

## 🔐 Creating Your Own SSL/TLS Certificates

### 🤔 Fun Question: "How Do I Create My Own SSL Certificate for Development?"

**The Analogy:**
Remember the mailbox analogy? Now you want to **become the locksmith** and create your own mailbox! 📬🔧

**Three Ways to Get a Certificate:**

```mermaid
graph TD
    A[Need SSL Certificate] --> B{Purpose?}
    B --> C[Local Development]
    B --> D[Testing/Staging]
    B --> E[Production Website]
    
    C --> F[Self-Signed Certificate<br/>- Free<br/>- Not trusted by browsers<br/>- Good for localhost]
    
    D --> G[Self-Signed + Manual Trust<br/>OR<br/>Let's Encrypt Staging]
    
    E --> H[Let's Encrypt<br/>- Free<br/>- Auto-renewal<br/>- Trusted by all browsers]
    E --> I[Commercial CA<br/>- DigiCert, GlobalSign<br/>- $50-$300/year<br/>- Extended Validation available]
    E --> J[Cloud Provider<br/>- AWS ACM: Free<br/>- Azure App Service: Free<br/>- Cloudflare: Free]
```

---

### 🛠️ Method 1: Self-Signed Certificate with OpenSSL

**When to Use:**
- Local development (localhost)
- Internal testing
- Learning HTTPS basics

**⚠️ Browsers will show warning** (because you're not a trusted Certificate Authority)

#### Step-by-Step: Create Self-Signed Certificate

**1. Generate Private Key (2048-bit RSA):**
```bash
openssl genrsa -out localhost.key 2048

Output:
Generating RSA private key, 2048 bit long modulus
.......+++
...+++
e is 65537 (0x10001)
```

**2. Create Certificate Signing Request (CSR):**
```bash
openssl req -new -key localhost.key -out localhost.csr

# You'll be prompted for information:
Country Name (2 letter code) [AU]: US
State or Province Name [Some-State]: California
Locality Name (eg, city) []: San Francisco
Organization Name (eg, company) []: My Company
Organizational Unit Name (eg, section) []: Dev Team
Common Name (e.g. server FQDN or YOUR name) []: localhost  ⬅️ IMPORTANT!
Email Address []: dev@example.com

# Optional: Skip prompts with -subj flag
openssl req -new -key localhost.key -out localhost.csr \
  -subj "/C=US/ST=CA/L=San Francisco/O=My Company/CN=localhost"
```

**3. Self-Sign the Certificate (Valid for 365 days):**
```bash
openssl x509 -req -days 365 -in localhost.csr \
  -signkey localhost.key -out localhost.crt

Output:
Signature ok
subject=/C=US/ST=CA/L=San Francisco/O=My Company/CN=localhost
Getting Private key
```

**4. Verify Certificate Details:**
```bash
openssl x509 -in localhost.crt -text -noout

Output (truncated):
Certificate:
    Data:
        Version: 1 (0x0)
        Serial Number: 12345...
    Signature Algorithm: sha256WithRSAEncryption
        Issuer: C=US, ST=CA, L=San Francisco, O=My Company, CN=localhost
        Validity
            Not Before: Jan  1 00:00:00 2024 GMT
            Not After : Dec 31 23:59:59 2024 GMT
        Subject: C=US, ST=CA, L=San Francisco, O=My Company, CN=localhost
        Subject Public Key Info:
            Public Key Algorithm: rsaEncryption
                Public-Key: (2048 bit)
```

**You now have:**
- `localhost.key` - Private key (🔒 KEEP SECRET!)
- `localhost.csr` - Certificate request (can delete after signing)
- `localhost.crt` - Public certificate (✅ Share this)

---

### 🌐 Using Self-Signed Certificate in .NET

**Configure in Program.cs:**
```csharp
var builder = WebApplication.CreateBuilder(args);

// Configure HTTPS with custom certificate
builder.WebHost.ConfigureKestrel(options =>
{
    options.ListenAnyIP(5001, listenOptions =>
    {
        listenOptions.UseHttps("localhost.crt", "localhost.key");
    });
});

var app = builder.Build();
app.Run();
```

**Or configure in appsettings.json:**
```json
{
  "Kestrel": {
    "Endpoints": {
      "Https": {
        "Url": "https://localhost:5001",
        "Certificate": {
          "Path": "localhost.crt",
          "KeyPath": "localhost.key"
        }
      }
    }
  }
}
```

**Run and test:**
```bash
dotnet run

# In browser: https://localhost:5001
# You'll see: ⚠️ "Your connection is not private" (NET::ERR_CERT_AUTHORITY_INVALID)
# Click "Advanced" → "Proceed to localhost (unsafe)" ✅
```

---

### 🌐 Using Self-Signed Certificate in nginx

**nginx.conf:**
```nginx
server {
    listen 443 ssl;
    server_name localhost;

    ssl_certificate     /path/to/localhost.crt;
    ssl_certificate_key /path/to/localhost.key;

    # Modern SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    location / {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

### ✅ Trusting Your Self-Signed Certificate (No More Warnings!)

#### Windows:
```cmd
REM Open Certificate Manager
certmgr.msc

REM Or import via command line:
certutil -addstore "Root" localhost.crt

REM Verify:
certutil -store "Root" | findstr localhost
```

**Steps in certmgr.msc:**
1. Trusted Root Certification Authorities → Certificates
2. Right-click → All Tasks → Import
3. Select `localhost.crt`
4. ✅ Certificate now trusted!

#### macOS:
```bash
# Import to Keychain
sudo security add-trusted-cert -d -r trustRoot \
  -k /Library/Keychains/System.keychain localhost.crt

# Or use GUI: Open Keychain Access → File → Import Items → localhost.crt
# Double-click certificate → Trust → "Always Trust"
```

#### Linux (Ubuntu/Debian):
```bash
# Copy certificate to system trust store
sudo cp localhost.crt /usr/local/share/ca-certificates/

# Update trust store
sudo update-ca-certificates

Output:
Updating certificates in /etc/ssl/certs...
1 added, 0 removed; done.

# Verify
ls -la /etc/ssl/certs | grep localhost
```

#### Browser-Specific (Chrome/Edge):
```
Settings → Privacy and security → Security → Manage certificates
→ Trusted Root Certification Authorities → Import → localhost.crt
```

---

### 🚀 Method 2: .NET Development Certificates (Easiest!)

**For .NET developers, this is the FASTEST way:**

```bash
# Generate and trust HTTPS development certificate
dotnet dev-certs https --trust

Output on Windows:
Trusting the HTTPS development certificate was requested...
A confirmation prompt will be displayed if the certificate was not previously trusted.
Successfully trusted the existing HTTPS certificate.

# Check certificate status
dotnet dev-certs https --check

Output:
A valid HTTPS certificate is already present.
```

**What this does:**
- Generates a certificate for `localhost`
- Installs it in your system's trust store
- Visual Studio and VS Code automatically use it
- Works with IIS Express

**Clean up (if you have issues):**
```bash
# Remove existing certificate
dotnet dev-certs https --clean

# Generate new one and trust
dotnet dev-certs https --trust
```

**Location of certificate:**
- **Windows:** `%APPDATA%\ASP.NET\Https`
- **macOS/Linux:** `~/.aspnet/https`

**Export for other applications:**
```bash
# Export as PFX (with password)
dotnet dev-certs https --export-path ./dev-cert.pfx --password "Dev123!"

# Export as PEM (without password - Linux/macOS)
dotnet dev-certs https --export-path ./dev-cert.pem --format PEM

# Use in Docker
dotnet dev-certs https --export-path ./https/dev-cert.pfx --password "Dev123!"
# Then mount in docker-compose.yml:
# volumes:
#   - ./https:/https:ro
# environment:
#   - ASPNETCORE_Kestrel__Certificates__Default__Path=/https/dev-cert.pfx
#   - ASPNETCORE_Kestrel__Certificates__Default__Password=Dev123!
```

---

### 🔑 Additional .NET Certificate Types

Beyond HTTPS certificates, .NET supports several other certificate types:

#### 1. Code Signing Certificates (Authenticode)

Used to **sign .NET assemblies, NuGet packages, and executables** to prove authenticity.

```bash
# Sign a .NET assembly with Authenticode certificate
signtool sign /f "code-signing.pfx" /p "Password123" /t http://timestamp.digicert.com MyApp.exe

# Verify signature
signtool verify /pa MyApp.exe

Output:
Successfully verified: MyApp.exe
```

**Use Cases:**
- Sign published .NET applications
- Sign NuGet packages for package verification
- Sign ClickOnce applications
- Sign drivers and kernel-mode code

**Where to Get:**
- DigiCert Code Signing Certificate ($200-$400/year)
- GlobalSign Code Signing Certificate
- Azure Code Signing (managed service)

**Sign NuGet Package:**
```bash
# Sign NuGet package
nuget sign MyPackage.1.0.0.nupkg -CertificatePath code-signing.pfx -CertificatePassword "Password123" -Timestamper http://timestamp.digicert.com

# Verify signature
nuget verify -Signatures MyPackage.1.0.0.nupkg
```

---

#### 2. Client Authentication Certificates (mTLS)

Used for **certificate-based authentication** (mutual TLS).

```csharp
// Generate client certificate for authentication
var clientCert = new X509Certificate2("client-auth.pfx", "Password123");

// Use in HttpClient
var handler = new HttpClientHandler();
handler.ClientCertificates.Add(clientCert);

var client = new HttpClient(handler);
var response = await client.GetAsync("https://api.example.com/secure");
```

**Create client certificate with OpenSSL:**
```bash
# Generate client private key
openssl genrsa -out client.key 2048

# Create client certificate request
openssl req -new -key client.key -out client.csr -subj "/CN=ClientApp/O=MyCompany"

# Sign with CA (or self-sign)
openssl x509 -req -days 365 -in client.csr -CA ca.crt -CAkey ca.key -set_serial 01 -out client.crt

# Create PFX
openssl pkcs12 -export -out client-auth.pfx -inkey client.key -in client.crt -passout pass:Password123
```

**Configure .NET API to require client certificates:**
```csharp
builder.WebHost.ConfigureKestrel(options =>
{
    options.ListenAnyIP(5001, listenOptions =>
    {
        listenOptions.UseHttps(httpsOptions =>
        {
            httpsOptions.ClientCertificateMode = ClientCertificateMode.RequireCertificate;
            
            httpsOptions.ClientCertificateValidation = (certificate, chain, errors) =>
            {
                // Validate client certificate
                return certificate.Thumbprint == "expected-thumbprint";
            };
        });
    });
});
```

---

#### 3. Token Signing Certificates (JWT)

Used to **sign JWT tokens** for authentication.

```csharp
// Generate RSA key pair for JWT signing
using var rsa = RSA.Create(2048);
var privateKey = new RsaSecurityKey(rsa);
var publicKey = new RsaSecurityKey(rsa.ExportParameters(false));

// Create signed JWT
var tokenHandler = new JwtSecurityTokenHandler();
var tokenDescriptor = new SecurityTokenDescriptor
{
    Subject = new ClaimsIdentity(new[] { new Claim("sub", "user123") }),
    Expires = DateTime.UtcNow.AddHours(1),
    SigningCredentials = new SigningCredentials(privateKey, SecurityAlgorithms.RsaSha256)
};

var token = tokenHandler.CreateToken(tokenDescriptor);
var tokenString = tokenHandler.WriteToken(token);

// Verify JWT signature
var validationParameters = new TokenValidationParameters
{
    IssuerSigningKey = publicKey,
    ValidateIssuer = false,
    ValidateAudience = false
};

var principal = tokenHandler.ValidateToken(tokenString, validationParameters, out var validatedToken);
```

**Create certificate specifically for JWT signing:**
```bash
# Generate key pair
openssl genrsa -out jwt-signing.key 2048

# Extract public key
openssl rsa -in jwt-signing.key -pubout -out jwt-signing.pub

# Create certificate (optional)
openssl req -new -x509 -key jwt-signing.key -out jwt-signing.crt -days 3650 -subj "/CN=JWT Signing"

# Convert to PFX
openssl pkcs12 -export -out jwt-signing.pfx -inkey jwt-signing.key -in jwt-signing.crt -passout pass:Password123
```

**Load in .NET:**
```csharp
var cert = new X509Certificate2("jwt-signing.pfx", "Password123");
var privateKey = cert.GetRSAPrivateKey();
var signingKey = new RsaSecurityKey(privateKey) { KeyId = cert.Thumbprint };
```

---

#### 4. Azure Key Vault Certificates

Store certificates securely in **Azure Key Vault** and reference them.

```csharp
// Install: Azure.Security.KeyVault.Certificates
// Install: Azure.Identity

using Azure.Identity;
using Azure.Security.KeyVault.Certificates;

var client = new CertificateClient(
    new Uri("https://my-keyvault.vault.azure.net/"),
    new DefaultAzureCredential()
);

// Get certificate
var certificate = await client.GetCertificateAsync("my-certificate");

// Download certificate with private key (requires permissions)
var certificateWithPrivateKey = await client.DownloadCertificateAsync("my-certificate");
var x509Certificate = new X509Certificate2(certificateWithPrivateKey.Value);

// Use in Kestrel
builder.WebHost.ConfigureKestrel(options =>
{
    options.ListenAnyIP(5001, listenOptions =>
    {
        listenOptions.UseHttps(x509Certificate);
    });
});
```

**Benefits:**
- 🔒 Centralized certificate management
- 🔄 Automatic rotation without code changes
- 🔐 Access control via Azure RBAC
- 📊 Audit logging of certificate access
- 💾 Backup and recovery

---

#### 5. Docker Development Certificates

Share certificates between host and Docker containers:

**Create certificate for Docker:**
```bash
# Generate certificate with SAN for localhost and container hostname
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout docker.key -out docker.crt \
  -subj "/CN=localhost" \
  -addext "subjectAltName=DNS:localhost,DNS:api,DNS:*.local,IP:127.0.0.1"

# Create PFX
openssl pkcs12 -export -out docker.pfx -inkey docker.key -in docker.crt -passout pass:Docker123
```

**docker-compose.yml:**
```yaml
version: '3.8'
services:
  api:
    build: .
    ports:
      - "5001:443"
    environment:
      - ASPNETCORE_URLS=https://+:443
      - ASPNETCORE_Kestrel__Certificates__Default__Path=/https/docker.pfx
      - ASPNETCORE_Kestrel__Certificates__Default__Password=Docker123
    volumes:
      - ./https:/https:ro
```

---

### 📋 Certificate Types Comparison

| Certificate Type | Purpose | Where to Get | .NET Usage |
|------------------|---------|--------------|------------|
| **SSL/TLS (HTTPS)** | Secure web traffic | Let's Encrypt, DigiCert | Kestrel HTTPS configuration |
| **Code Signing** | Sign assemblies/packages | DigiCert, GlobalSign | `signtool.exe`, `nuget sign` |
| **Client Auth (mTLS)** | Certificate-based authentication | Self-signed or CA | `HttpClientHandler.ClientCertificates` |
| **JWT Signing** | Sign authentication tokens | Self-generated RSA/ECDSA | `RsaSecurityKey`, `ECDsaSecurityKey` |
| **Development Cert** | Local HTTPS development | `dotnet dev-certs` | Automatic in Kestrel |
| **Azure Key Vault** | Managed certificate storage | Azure Portal/CLI | `CertificateClient` SDK |
| **Docker Dev Cert** | Container HTTPS | Self-signed with SAN | Mount as volume |

---

### 🔐 Certificate Storage Best Practices

**Windows Certificate Store:**
```csharp
// Load from Windows Certificate Store
using var store = new X509Store(StoreName.My, StoreLocation.CurrentUser);
store.Open(OpenFlags.ReadOnly);

var certificate = store.Certificates
    .Find(X509FindType.FindByThumbprint, "thumbprint-here", false)
    .FirstOrDefault();

store.Close();
```

**User Secrets (Development):**
```bash
# Store certificate password in user secrets (NOT certificate itself!)
dotnet user-secrets init
dotnet user-secrets set "Certificate:Password" "YourPassword123"
```

```csharp
// Read from user secrets
var password = builder.Configuration["Certificate:Password"];
var cert = new X509Certificate2("certificate.pfx", password);
```

**Environment Variables (Production):**
```bash
# Set in environment
export CERTIFICATE_PASSWORD="ProductionPassword"
```

```csharp
var password = Environment.GetEnvironmentVariable("CERTIFICATE_PASSWORD");
var cert = new X509Certificate2(certPath, password);
```

**Never:**
- ❌ Commit certificates or passwords to Git
- ❌ Store passwords in appsettings.json
- ❌ Share private keys via email/chat
- ❌ Use weak passwords for PFX files

---

### 🌍 Method 3: Let's Encrypt (Free Production Certificates!)

**Let's Encrypt** is a free, automated Certificate Authority trusted by all browsers! 🎉

#### Option A: Certbot (Manual/Semi-Automated)

**Install Certbot:**
```bash
# Ubuntu/Debian
sudo apt install certbot

# CentOS/RHEL
sudo yum install certbot

# macOS
brew install certbot

# Windows (use WSL or download from certbot.eff.org)
```

**Get a Certificate (Webroot Method):**
```bash
# Your website must be running on port 80
sudo certbot certonly --webroot \
  -w /var/www/html \
  -d example.com \
  -d www.example.com

Output:
Saving debug log to /var/log/letsencrypt/letsencrypt.log
Requesting a certificate for example.com and www.example.com

Successfully received certificate.
Certificate is saved at: /etc/letsencrypt/live/example.com/fullchain.pem
Key is saved at:         /etc/letsencrypt/live/example.com/privkey.pem
This certificate expires on 2024-04-01.
```

**Certificate Files:**
```
/etc/letsencrypt/live/example.com/
├── cert.pem       ⬅️ Your certificate only
├── chain.pem      ⬅️ Intermediate certificates
├── fullchain.pem  ⬅️ cert.pem + chain.pem (use this!)
└── privkey.pem    ⬅️ Private key (🔒 PROTECT!)
```

**Configure nginx with Let's Encrypt:**
```nginx
server {
    listen 443 ssl http2;
    server_name example.com www.example.com;

    ssl_certificate     /etc/letsencrypt/live/example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;

    # Recommended SSL settings
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers 'ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384';
    ssl_prefer_server_ciphers off;

    location / {
        proxy_pass http://localhost:5000;
    }
}
```

**Automatic Renewal (Critical!):**
```bash
# Let's Encrypt certificates expire in 90 days!
# Test renewal
sudo certbot renew --dry-run

# Add cron job for automatic renewal
sudo crontab -e

# Add this line (checks twice daily, renews if <30 days left)
0 */12 * * * certbot renew --quiet --post-hook "systemctl reload nginx"

# Check renewal status
sudo certbot certificates

Output:
Found the following certs:
  Certificate Name: example.com
    Domains: example.com www.example.com
    Expiry Date: 2024-04-01 12:00:00+00:00 (VALID: 82 days)
```

#### Option B: Certbot with nginx Plugin (Fully Automated!)

```bash
# Install nginx plugin
sudo apt install python3-certbot-nginx

# Automatically configure nginx AND get certificate
sudo certbot --nginx -d example.com -d www.example.com

Output:
Select the appropriate number [1-2] then [enter]:
- - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
1: No redirect - Make no further changes to the webserver configuration.
2: Redirect - Make all requests redirect to secure HTTPS access. ⬅️ Choose this!

Successfully deployed certificate for example.com to /etc/nginx/sites-enabled/default
Congratulations! You have successfully enabled HTTPS on https://example.com
```

**What it does:**
- Obtains certificate from Let's Encrypt
- Modifies nginx config automatically
- Adds HTTP → HTTPS redirect
- Sets up automatic renewal

---

### ☁️ Method 4: Cloud Provider Certificates (Fully Managed)

#### AWS Certificate Manager (ACM)

**Free for AWS services (ELB, CloudFront, API Gateway):**

```bash
# Using AWS CLI
aws acm request-certificate \
  --domain-name example.com \
  --subject-alternative-names www.example.com \
  --validation-method DNS

Output:
{
    "CertificateArn": "arn:aws:acm:us-east-1:123456789:certificate/abc123..."
}

# Verify DNS validation records (add to Route 53)
aws acm describe-certificate --certificate-arn <arn>
```

**Features:**
- ✅ Free for AWS services
- ✅ Automatic renewal
- ✅ No private key management (AWS manages it)
- ❌ Cannot export (use only with AWS services)

#### Azure App Service Certificates

```bash
# Create managed certificate (free for custom domains)
az webapp config ssl create \
  --resource-group myResourceGroup \
  --name myWebApp \
  --hostname example.com

# Or import Let's Encrypt certificate
az webapp config ssl upload \
  --resource-group myResourceGroup \
  --name myWebApp \
  --certificate-file fullchain.pem \
  --certificate-password ""
```

#### Cloudflare SSL (Free with Proxy)

**Cloudflare offers free SSL for all plans:**
1. Add your domain to Cloudflare
2. Update nameservers
3. Enable "Full (strict)" SSL mode
4. ✅ Certificate automatically provisioned!

---

### 🐛 Troubleshooting Certificate Issues

#### Problem 1: NET::ERR_CERT_AUTHORITY_INVALID

**Cause:** Self-signed certificate not trusted

**Fix:**
```bash
# Trust the certificate in your OS (see "Trusting Your Self-Signed Certificate" above)

# Or disable certificate validation (ONLY FOR DEVELOPMENT!)
# Chrome: Launch with --ignore-certificate-errors (NOT RECOMMENDED)
# Code: Add to requests library
requests.get('https://localhost:5001', verify=False)  # Python
fetch('https://localhost:5001', { rejectUnauthorized: false })  # Node.js
```

#### Problem 2: Certificate Chain Incomplete

**Cause:** Missing intermediate certificates

**Fix:**
```bash
# Use fullchain.pem instead of cert.pem
ssl_certificate /etc/letsencrypt/live/example.com/fullchain.pem;

# Or concatenate manually
cat cert.pem intermediate.pem > fullchain.pem
```

#### Problem 3: Certificate Expired

**Cause:** Certificate past expiration date

**Check expiration:**
```bash
# Command line
openssl x509 -in certificate.crt -noout -enddate

Output:
notAfter=Jan 30 23:59:59 2024 GMT

# Online check
curl -vI https://example.com 2>&1 | grep "expire"
```

**Fix:**
```bash
# Let's Encrypt (manual renewal)
sudo certbot renew --force-renewal

# Verify auto-renewal is set up
sudo certbot renew --dry-run
```

#### Problem 4: Wrong Common Name (CN)

**Cause:** Certificate issued for different domain

**Example:**
```
Certificate: CN=example.com
Your URL: https://www.example.com  ❌ Mismatch!
```

**Fix:**
```bash
# Regenerate with Subject Alternative Names (SAN)
openssl req -new -key server.key -out server.csr \
  -subj "/CN=example.com" \
  -addext "subjectAltName=DNS:example.com,DNS:www.example.com,DNS:*.example.com"

# Or use Let's Encrypt with multiple -d flags
sudo certbot certonly -d example.com -d www.example.com -d api.example.com
```

---

### 📊 Certificate Generation Workflow Summary

```mermaid
graph TD
    A[Start: Need HTTPS] --> B{Environment?}
    
    B -->|Local Dev| C[dotnet dev-certs https --trust]
    C --> D[✅ Instant HTTPS for localhost]
    
    B -->|Testing/Staging| E[Self-Signed with OpenSSL]
    E --> F[openssl genrsa -out server.key 2048]
    F --> G[openssl req -new -key server.key -out server.csr]
    G --> H[openssl x509 -req -in server.csr -signkey server.key -out server.crt]
    H --> I[Trust certificate in OS]
    I --> J[✅ Works locally, shows warning to others]
    
    B -->|Production| K{Budget?}
    
    K -->|Free| L[Let's Encrypt + Certbot]
    L --> M[certbot --nginx -d example.com]
    M --> N[Set up auto-renewal cron job]
    N --> O[✅ Free, Trusted, Auto-Renewed]
    
    K -->|Managed| P[Cloud Provider]
    P --> Q[AWS ACM / Azure / Cloudflare]
    Q --> R[✅ Fully Managed, No Maintenance]
    
    K -->|Enterprise| S[Commercial CA]
    S --> T[DigiCert / GlobalSign]
    T --> U[✅ Extended Validation, Warranty]
```

---

### 🎓 Key Takeaways

| Scenario | Method | Cost | Trusted by Browsers? | Auto-Renewal? | .NET Usage |
|----------|--------|------|---------------------|---------------|------------|
| **Local Development** | `dotnet dev-certs` | Free | ✅ After manual trust | N/A | Automatic |
| **Self-Signed (Learning)** | OpenSSL | Free | ❌ Requires manual trust | ❌ Manual | Kestrel config |
| **Production (Budget)** | Let's Encrypt | Free | ✅ All browsers | ✅ Via Certbot | Kestrel/nginx |
| **Production (Managed)** | AWS ACM / Cloudflare | Free | ✅ All browsers | ✅ Automatic | Cloud-managed |
| **Production (Enterprise)** | DigiCert / GlobalSign | $50-$300/year | ✅ All browsers | ⚠️ Manual/API | Kestrel config |
| **Code Signing** | DigiCert / Azure | $200-$400/year | ✅ Windows/macOS | ❌ Manual | `signtool`, `nuget sign` |
| **Client Auth (mTLS)** | Self-signed or CA | Free or $50+ | N/A (API validates) | ❌ Manual | `ClientCertificateMode` |
| **JWT Signing** | Self-generated RSA | Free | N/A (API validates) | N/A | `RsaSecurityKey` |
| **Azure Key Vault** | Azure managed | ~$0.03/operation | ✅ Varies | ✅ Automatic | `CertificateClient` |
| **Docker Dev** | Self-signed + SAN | Free | ❌ Manual trust | ❌ Manual | Volume mount |
| **Angular Dev (HTTPS)** | `angular.json` proxy | Free | ✅ Uses backend cert | N/A | `ng serve --ssl` |

**Best Practices:**
1. **Never commit private keys to Git!** (Add `*.key`, `*.pfx` to `.gitignore`)
2. **Use Let's Encrypt for production** (Free + Trusted + Automated)
3. **Set up auto-renewal** (Certificates expire!)
4. **Use fullchain.pem** (Include intermediate certificates)
5. **Monitor expiration dates** (Set up alerts 30 days before)
6. **Rotate keys regularly** (Limit damage if compromised)
7. **Use Azure Key Vault or AWS Secrets Manager in production** (Centralized management)
8. **Separate certificates by purpose** (HTTPS ≠ Code Signing ≠ Client Auth)
9. **Use strong passwords for PFX files** (12+ characters, complexity)
10. **Store passwords in secure vaults** (Azure Key Vault, AWS Secrets Manager, HashiCorp Vault)

---

### 8. Angular Development Certificates (HTTPS)

Angular CLI can serve your SPA over HTTPS for local development, which is essential when testing features like Service Workers, Web Push Notifications, or APIs that require secure contexts.

#### Method 1: Using Self-Signed Certificate with Angular CLI

**Step 1: Generate self-signed certificate (OpenSSL):**
```bash
# Generate private key and certificate
openssl req -x509 -newkey rsa:2048 -nodes -sha256 \
  -keyout localhost.key \
  -out localhost.crt \
  -days 365 \
  -subj "/CN=localhost"
```

**Step 2: Configure Angular to use the certificate:**

Update `angular.json`:
```json
{
  "projects": {
    "your-app": {
      "architect": {
        "serve": {
          "options": {
            "ssl": true,
            "sslKey": "./ssl/localhost.key",
            "sslCert": "./ssl/localhost.crt"
          }
        }
      }
    }
  }
}
```

**Step 3: Run Angular with HTTPS:**
```bash
ng serve --ssl
# Or with custom port
ng serve --ssl --port 4300
```

Visit: `https://localhost:4200` (Accept browser security warning for self-signed cert)

---

#### Method 2: Using .NET Dev Certificate for Angular (Recommended)

This approach reuses the trusted `.NET dev-certs` certificate, avoiding browser warnings!

**Step 1: Export .NET certificate to PEM format:**
```bash
# Export certificate and key (Windows)
dotnet dev-certs https -ep $env:USERPROFILE\.aspnet\https\angular-dev.pfx -p YourPassword123
openssl pkcs12 -in $env:USERPROFILE\.aspnet\https\angular-dev.pfx -nocerts -out angular.key -nodes -passin pass:YourPassword123
openssl pkcs12 -in $env:USERPROFILE\.aspnet\https\angular-dev.pfx -clcerts -nokeys -out angular.crt -passin pass:YourPassword123

# Linux/macOS
dotnet dev-certs https -ep ~/.aspnet/https/angular-dev.pfx -p YourPassword123
openssl pkcs12 -in ~/.aspnet/https/angular-dev.pfx -nocerts -out angular.key -nodes -passin pass:YourPassword123
openssl pkcs12 -in ~/.aspnet/https/angular-dev.pfx -clcerts -nokeys -out angular.crt -passin pass:YourPassword123
```

**Step 2: Configure `angular.json`:**
```json
{
  "projects": {
    "ecommerce-ui": {
      "architect": {
        "serve": {
          "options": {
            "ssl": true,
            "sslKey": "./ssl/angular.key",
            "sslCert": "./ssl/angular.crt"
          },
          "configurations": {
            "development": {
              "ssl": true,
              "sslKey": "./ssl/angular.key",
              "sslCert": "./ssl/angular.crt"
            }
          }
        }
      }
    }
  }
}
```

**Step 3: Run Angular with trusted certificate:**
```bash
ng serve --ssl
```

✅ **No browser warnings!** (Certificate already trusted by `dotnet dev-certs https --trust`)

---

#### Method 3: Using Angular Proxy Configuration (No Certificate Needed)

For calling backend APIs over HTTPS, you can proxy through the .NET backend without needing a separate certificate for Angular.

**proxy.conf.json:**
```json
{
  "/api": {
    "target": "https://localhost:5001",
    "secure": false,
    "changeOrigin": true,
    "logLevel": "debug"
  }
}
```

**angular.json:**
```json
{
  "serve": {
    "options": {
      "proxyConfig": "proxy.conf.json"
    }
  }
}
```

**Run Angular with proxy:**
```bash
ng serve --proxy-config proxy.conf.json
```

Now Angular runs on `http://localhost:4200`, but API calls to `/api/*` are proxied to `https://localhost:5001/api/*` using the .NET certificate!

---

#### Method 4: Production Angular with Let's Encrypt (nginx)

For production deployments, Angular is served as static files through nginx with Let's Encrypt certificate.

**nginx.conf:**
```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    root /var/www/angular-app/dist;
    index index.html;

    # Angular routing - always serve index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API proxy to backend
    location /api/ {
        proxy_pass https://backend:5001/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

**Deploy Angular + nginx:**
```bash
# Build Angular for production
ng build --configuration=production

# Copy to nginx directory
cp -r dist/your-app/* /var/www/angular-app/dist/

# Restart nginx
sudo systemctl restart nginx
```

---

#### Angular HTTPS Certificate Use Cases

| Scenario | Method | When to Use | Certificate Source |
|----------|--------|-------------|-------------------|
| **Local Dev (Service Workers)** | `ng serve --ssl` | Testing PWA, push notifications | Self-signed or .NET dev-certs |
| **Local Dev (API calls)** | Proxy config | Calling HTTPS backend APIs | Proxy through backend cert |
| **Local Dev (No warnings)** | .NET dev-certs export | Want trusted cert in browser | Reuse `dotnet dev-certs https` |
| **Docker Development** | Self-signed + SAN | Testing Angular in containers | OpenSSL with SAN for `localhost`, `angular-app` |
| **Production (Static Host)** | Let's Encrypt + nginx | Deploy Angular to VPS/VM | Certbot automation |
| **Production (CDN)** | Cloudflare / AWS CloudFront | Global CDN with HTTPS | Managed by CDN provider |

---

#### Angular Certificate Best Practices

1. **Use proxy config for API calls in development** - No need for separate Angular certificate
2. **Export .NET dev-certs for Angular HTTPS** - Avoid browser warnings
3. **Add `ssl/` folder to `.gitignore`** - Never commit certificates
4. **Use `ng serve --ssl` only when testing secure features** - HTTP is faster for regular dev
5. **In production, let nginx/CDN handle HTTPS** - Angular is just static files
6. **Set up Content Security Policy (CSP) headers** - Prevent XSS attacks
7. **Enable HSTS (HTTP Strict Transport Security)** - Force HTTPS in production

**Example: Angular Development with HTTPS + API Proxy**

```bash
# 1. Export .NET certificate for Angular
dotnet dev-certs https -ep ./ssl/dev.pfx -p DevPassword123
openssl pkcs12 -in ./ssl/dev.pfx -nocerts -out ./ssl/angular.key -nodes -passin pass:DevPassword123
openssl pkcs12 -in ./ssl/dev.pfx -clcerts -nokeys -out ./ssl/angular.crt -passin pass:DevPassword123

# 2. Create proxy config
echo '{"/api":{"target":"https://localhost:5001","secure":false}}' > proxy.conf.json

# 3. Update angular.json with SSL and proxy
# (See Method 2 above)

# 4. Run Angular with HTTPS and proxy
ng serve --ssl --proxy-config proxy.conf.json
```

Now Angular runs on `https://localhost:4200` (trusted cert) and proxies API calls to `https://localhost:5001` (backend)!

---

**Next Step:** Use these certificates in Lab 03 to enable HTTPS on your full-stack app! 🔒

---

## 🧪 Hands-On Labs

### Lab 02: HTTP Request Inspector

Let's build a tool to visualize HTTP requests and responses! This will help you understand what's happening under the hood.

### Part 1: Status Code Simulator API (.NET)

Create an API that returns different status codes for testing:

```bash
mkdir HttpInspector
cd HttpInspector
dotnet new webapi -n StatusCodeAPI
cd StatusCodeAPI
```

**Program.cs:**
```csharp
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Enable CORS
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

app.UseSwagger();
app.UseSwaggerUI();
app.UseCors();

// 200 OK
app.MapGet("/api/status/ok", () => 
    Results.Ok(new { message = "Success!", timestamp = DateTime.UtcNow }))
   .WithName("GetOK");

// 201 Created
app.MapPost("/api/status/created", () =>
    Results.Created("/api/status/created/123", new { id = 123, message = "Resource created!" }))
   .WithName("PostCreated");

// 204 No Content
app.MapDelete("/api/status/no-content", () =>
    Results.NoContent())
   .WithName("DeleteNoContent");

// 400 Bad Request
app.MapGet("/api/status/bad-request", () =>
    Results.BadRequest(new { error = "Bad Request", message = "Invalid parameters provided" }))
   .WithName("GetBadRequest");

// 401 Unauthorized
app.MapGet("/api/status/unauthorized", () =>
    Results.Unauthorized())
   .WithName("GetUnauthorized");

// 403 Forbidden
app.MapGet("/api/status/forbidden", () =>
    Results.Problem(statusCode: 403, title: "Forbidden", detail: "You don't have permission"))
   .WithName("GetForbidden");

// 404 Not Found
app.MapGet("/api/status/not-found", () =>
    Results.NotFound(new { error = "Not Found", message = "Resource does not exist" }))
   .WithName("GetNotFound");

// 429 Too Many Requests
app.MapGet("/api/status/rate-limit", () =>
    Results.Problem(statusCode: 429, title: "Too Many Requests", detail = "Rate limit exceeded"))
   .WithName("GetRateLimit");

// 500 Internal Server Error
app.MapGet("/api/status/server-error", () =>
    Results.Problem(statusCode: 500, title = "Internal Server Error", detail = "Something went wrong"))
   .WithName("GetServerError");

// 502 Bad Gateway
app.MapGet("/api/status/bad-gateway", () =>
    Results.Problem(statusCode: 502, title: "Bad Gateway", detail: "Upstream server error"))
   .WithName("GetBadGateway");

// 503 Service Unavailable
app.MapGet("/api/status/unavailable", () =>
    Results.Problem(statusCode: 503, title: "Service Unavailable", detail: "Server is down for maintenance"))
   .WithName("GetUnavailable");

// Simulate slow response
app.MapGet("/api/status/slow", async () =>
{
    await Task.Delay(5000); // 5 second delay
    return Results.Ok(new { message = "Finally! That took 5 seconds." });
}).WithName("GetSlow");

app.Run();
```

**Run the API:**
```bash
dotnet run
```

Visit `https://localhost:5000/swagger` to test all endpoints!

---

### Part 2: HTTP Inspector Frontend (Angular)

Create an Angular app to visualize requests:

```bash
ng new HttpInspector --standalone --routing=false
cd HttpInspector
```

**src/app/models/http-request.model.ts:**
```typescript
export interface HttpRequestLog {
  id: string;
  timestamp: Date;
  method: string;
  url: string;
  status: number;
  statusText: string;
  duration: number;
  requestHeaders: Record<string, string>;
  responseHeaders: Record<string, string>;
  requestBody?: string;
  responseBody?: string;
}
```

**src/app/services/http-inspector.service.ts:**
```typescript
import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { HttpRequestLog } from '../models/http-request.model';

@Injectable({
  providedIn: 'root'
})
export class HttpInspectorService {
  private logs$ = new BehaviorSubject<HttpRequestLog[]>([]);
  public requestLogs = this.logs$.asObservable();

  constructor(private http: HttpClient) {}

  makeRequest(method: string, url: string, body?: any): Observable<any> {
    const startTime = Date.now();
    const requestId = crypto.randomUUID();

    let request$: Observable<HttpResponse<any>>;

    const options = {
      observe: 'response' as const,
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'X-Request-ID': requestId
      })
    };

    switch (method.toUpperCase()) {
      case 'GET':
        request$ = this.http.get(url, options);
        break;
      case 'POST':
        request$ = this.http.post(url, body, options);
        break;
      case 'PUT':
        request$ = this.http.put(url, body, options);
        break;
      case 'PATCH':
        request$ = this.http.patch(url, body, options);
        break;
      case 'DELETE':
        request$ = this.http.delete(url, options);
        break;
      default:
        throw new Error(`Unsupported HTTP method: ${method}`);
    }

    return request$.pipe(
      tap({
        next: (response) => this.logRequest(requestId, method, url, response, startTime, body),
        error: (error) => this.logError(requestId, method, url, error, startTime, body)
      })
    );
  }

  private logRequest(
    id: string,
    method: string,
    url: string,
    response: HttpResponse<any>,
    startTime: number,
    requestBody?: any
  ): void {
    const duration = Date.now() - startTime;

    const log: HttpRequestLog = {
      id,
      timestamp: new Date(),
      method,
      url,
      status: response.status,
      statusText: response.statusText,
      duration,
      requestHeaders: this.extractHeaders(response.headers, 'request'),
      responseHeaders: this.extractHeaders(response.headers, 'response'),
      requestBody: requestBody ? JSON.stringify(requestBody, null, 2) : undefined,
      responseBody: JSON.stringify(response.body, null, 2)
    };

    const currentLogs = this.logs$.value;
    this.logs$.next([log, ...currentLogs]);
  }

  private logError(
    id: string,
    method: string,
    url: string,
    error: any,
    startTime: number,
    requestBody?: any
  ): void {
    const duration = Date.now() - startTime;

    const log: HttpRequestLog = {
      id,
      timestamp: new Date(),
      method,
      url,
      status: error.status || 0,
      statusText: error.statusText || 'Unknown Error',
      duration,
      requestHeaders: {},
      responseHeaders: error.headers ? this.extractHeaders(error.headers, 'response') : {},
      requestBody: requestBody ? JSON.stringify(requestBody, null, 2) : undefined,
      responseBody: error.error ? JSON.stringify(error.error, null, 2) : error.message
    };

    const currentLogs = this.logs$.value;
    this.logs$.next([log, ...currentLogs]);
  }

  private extractHeaders(headers: HttpHeaders, type: 'request' | 'response'): Record<string, string> {
    const headerObj: Record<string, string> = {};
    headers.keys().forEach(key => {
      headerObj[key] = headers.get(key) || '';
    });
    return headerObj;
  }

  clearLogs(): void {
    this.logs$.next([]);
  }
}
```

**src/app/app.component.ts:**
```typescript
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { HttpInspectorService } from './services/http-inspector.service';
import { HttpRequestLog } from './models/http-request.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  providers: [HttpInspectorService],
  template: `
    <div class="container">
      <header>
        <h1>🔍 HTTP Request Inspector</h1>
        <p>Visualize HTTP requests and responses in real-time</p>
      </header>

      <div class="request-panel">
        <h2>Make a Request</h2>
        
        <div class="form-group">
          <label>HTTP Method:</label>
          <select [(ngModel)]="method" class="form-control">
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="PATCH">PATCH</option>
            <option value="DELETE">DELETE</option>
          </select>
        </div>

        <div class="form-group">
          <label>URL:</label>
          <input 
            [(ngModel)]="url" 
            class="form-control"
            placeholder="https://localhost:5000/api/status/ok"
          />
        </div>

        <div class="form-group" *ngIf="method !== 'GET' && method !== 'DELETE'">
          <label>Request Body (JSON):</label>
          <textarea 
            [(ngModel)]="requestBody" 
            class="form-control"
            rows="4"
            placeholder='{"name": "Test Product", "price": 99.99}'
          ></textarea>
        </div>

        <div class="button-group">
          <button (click)="sendRequest()" class="btn btn-primary">
            🚀 Send Request
          </button>
          <button (click)="clearLogs()" class="btn btn-secondary">
            🗑️ Clear Logs
          </button>
        </div>

        <!-- Quick Test Buttons -->
        <div class="quick-tests">
          <h3>Quick Tests:</h3>
          <button (click)="testEndpoint('/api/status/ok', 'GET')" class="btn-test success">
            200 OK
          </button>
          <button (click)="testEndpoint('/api/status/created', 'POST')" class="btn-test success">
            201 Created
          </button>
          <button (click)="testEndpoint('/api/status/bad-request', 'GET')" class="btn-test error">
            400 Bad Request
          </button>
          <button (click)="testEndpoint('/api/status/unauthorized', 'GET')" class="btn-test error">
            401 Unauthorized
          </button>
          <button (click)="testEndpoint('/api/status/not-found', 'GET')" class="btn-test error">
            404 Not Found
          </button>
          <button (click)="testEndpoint('/api/status/server-error', 'GET')" class="btn-test server-error">
            500 Server Error
          </button>
          <button (click)="testEndpoint('/api/status/slow', 'GET')" class="btn-test warning">
            ⏱️ Slow (5s)
          </button>
        </div>
      </div>

      <div class="logs-panel">
        <h2>Request Logs ({{(logs$ | async)?.length || 0}})</h2>
        
        <div *ngFor="let log of logs$ | async" class="log-card" [class.success]="log.status >= 200 && log.status < 300"
             [class.redirect]="log.status >= 300 && log.status < 400"
             [class.client-error]="log.status >= 400 && log.status < 500"
             [class.server-error]="log.status >= 500">
          
          <div class="log-header">
            <span class="method" [class.get]="log.method === 'GET'"
                                 [class.post]="log.method === 'POST'"
                                 [class.put]="log.method === 'PUT'"
                                 [class.delete]="log.method === 'DELETE'">
              {{log.method}}
            </span>
            <span class="status" [ngClass]="getStatusClass(log.status)">
              {{log.status}} {{log.statusText}}
            </span>
            <span class="duration">{{log.duration}}ms</span>
            <span class="timestamp">{{log.timestamp | date:'HH:mm:ss'}}</span>
          </div>

          <div class="log-url">{{log.url}}</div>

          <div class="log-details">
            <div class="detail-section">
              <h4>📤 Request Headers</h4>
              <pre>{{formatHeaders(log.requestHeaders)}}</pre>
            </div>

            <div class="detail-section" *ngIf="log.requestBody">
              <h4>📦 Request Body</h4>
              <pre>{{log.requestBody}}</pre>
            </div>

            <div class="detail-section">
              <h4>📥 Response Headers</h4>
              <pre>{{formatHeaders(log.responseHeaders)}}</pre>
            </div>

            <div class="detail-section">
              <h4>📄 Response Body</h4>
              <pre>{{log.responseBody}}</pre>
            </div>
          </div>
        </div>

        <div *ngIf="(logs$ | async)?.length === 0" class="empty-state">
          <p>No requests yet. Make a request to see logs here!</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 20px;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    header {
      text-align: center;
      margin-bottom: 30px;
      padding: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 10px;
    }

    header h1 {
      margin: 0;
      font-size: 2.5em;
    }

    .request-panel {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 10px;
      margin-bottom: 20px;
    }

    .form-group {
      margin-bottom: 15px;
    }

    .form-group label {
      display: block;
      margin-bottom: 5px;
      font-weight: bold;
    }

    .form-control {
      width: 100%;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 5px;
      font-size: 14px;
    }

    textarea.form-control {
      font-family: 'Courier New', monospace;
    }

    .button-group {
      display: flex;
      gap: 10px;
      margin-top: 15px;
    }

    .btn {
      padding: 12px 24px;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-size: 16px;
      font-weight: bold;
      transition: all 0.3s;
    }

    .btn-primary {
      background: #667eea;
      color: white;
    }

    .btn-primary:hover {
      background: #5568d3;
    }

    .btn-secondary {
      background: #6c757d;
      color: white;
    }

    .quick-tests {
      margin-top: 20px;
      padding-top: 20px;
      border-top: 2px solid #ddd;
    }

    .quick-tests h3 {
      margin-bottom: 10px;
    }

    .btn-test {
      padding: 8px 16px;
      margin: 5px;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.3s;
    }

    .btn-test.success {
      background: #28a745;
      color: white;
    }

    .btn-test.error {
      background: #dc3545;
      color: white;
    }

    .btn-test.server-error {
      background: #ff6b6b;
      color: white;
    }

    .btn-test.warning {
      background: #ffc107;
      color: black;
    }

    .log-card {
      background: white;
      border-left: 4px solid #ddd;
      border-radius: 8px;
      padding: 15px;
      margin-bottom: 15px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .log-card.success {
      border-left-color: #28a745;
    }

    .log-card.client-error {
      border-left-color: #ffc107;
    }

    .log-card.server-error {
      border-left-color: #dc3545;
    }

    .log-header {
      display: flex;
      gap: 15px;
      align-items: center;
      margin-bottom: 10px;
    }

    .method {
      padding: 4px 8px;
      border-radius: 4px;
      font-weight: bold;
      font-size: 12px;
    }

    .method.get {
      background: #61affe;
      color: white;
    }

    .method.post {
      background: #49cc90;
      color: white;
    }

    .method.put {
      background: #fca130;
      color: white;
    }

    .method.delete {
      background: #f93e3e;
      color: white;
    }

    .status {
      padding: 4px 8px;
      border-radius: 4px;
      font-weight: bold;
      font-size: 12px;
    }

    .status.status-2xx {
      background: #28a745;
      color: white;
    }

    .status.status-4xx {
      background: #ffc107;
      color: black;
    }

    .status.status-5xx {
      background: #dc3545;
      color: white;
    }

    .duration {
      color: #666;
      font-size: 14px;
    }

    .timestamp {
      color: #999;
      font-size: 12px;
      margin-left: auto;
    }

    .log-url {
      font-family: 'Courier New', monospace;
      color: #333;
      margin-bottom: 15px;
      word-break: break-all;
    }

    .log-details {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
    }

    .detail-section h4 {
      margin: 0 0 8px 0;
      color: #667eea;
      font-size: 14px;
    }

    .detail-section pre {
      background: #f4f4f4;
      padding: 10px;
      border-radius: 5px;
      overflow-x: auto;
      font-size: 12px;
      margin: 0;
    }

    .empty-state {
      text-align: center;
      padding: 40px;
      color: #999;
    }
  `]
})
export class AppComponent {
  method = 'GET';
  url = 'https://localhost:5000/api/status/ok';
  requestBody = '';
  logs$ = this.inspectorService.requestLogs;

  constructor(private inspectorService: HttpInspectorService) {}

  sendRequest(): void {
    let body = undefined;
    
    if (this.requestBody && this.method !== 'GET' && this.method !== 'DELETE') {
      try {
        body = JSON.parse(this.requestBody);
      } catch (e) {
        alert('Invalid JSON in request body!');
        return;
      }
    }

    this.inspectorService.makeRequest(this.method, this.url, body).subscribe({
      next: (response) => console.log('Request successful', response),
      error: (error) => console.error('Request failed', error)
    });
  }

  testEndpoint(endpoint: string, method: string): void {
    this.method = method;
    this.url = `https://localhost:5000${endpoint}`;
    this.sendRequest();
  }

  clearLogs(): void {
    this.inspectorService.clearLogs();
  }

  formatHeaders(headers: Record<string, string>): string {
    return Object.entries(headers)
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n') || 'No headers';
  }

  getStatusClass(status: number): string {
    if (status >= 200 && status < 300) return 'status-2xx';
    if (status >= 400 && status < 500) return 'status-4xx';
    if (status >= 500) return 'status-5xx';
    return '';
  }
}
```

**Run the app:**
```bash
ng serve
```

Visit `http://localhost:4200` and try different status codes!

---

### How It Works

```mermaid
sequenceDiagram
    participant User
    participant Angular
    participant Inspector Service
    participant API

    User->>Angular: Click "200 OK" button
    Angular->>Inspector Service: makeRequest('GET', '/api/status/ok')
    Note over Inspector Service: Start timer
    Inspector Service->>API: HTTP GET /api/status/ok
    API-->>Inspector Service: 200 OK + Response
    Note over Inspector Service: Calculate duration
    Inspector Service->>Inspector Service: Log request details
    Inspector Service-->>Angular: Update logs$ BehaviorSubject
    Angular->>User: Display log card with details
```

---

## 🐛 Common Errors & Troubleshooting

### Error 1: CORS Blocked

**Symptom:**
```
Access to XMLHttpRequest at 'https://api.example.com' from origin 'http://localhost:4200'
has been blocked by CORS policy
```

**Cause:** Server didn't include `Access-Control-Allow-Origin` header.

**Fix:**
```csharp
// .NET Program.cs
app.UseCors(policy => 
    policy.AllowAnyOrigin()
          .AllowAnyMethod()
          .AllowAnyHeader());
```

---

### Error 2: SSL Certificate Error

**Symptom:**
```
NET::ERR_CERT_AUTHORITY_INVALID
```

**Cause:** Using `https://localhost` with self-signed certificate.

**Fix (Development only):**
```bash
# Trust .NET development certificate
dotnet dev-certs https --trust
```

---

### Error 3: Connection Refused

**Symptom:**
```
Failed to load resource: net::ERR_CONNECTION_REFUSED
```

**Cause:** Backend server not running.

**Fix:**
```bash
# Check if server is running
curl https://localhost:5000/api/status/ok

# Start the server if not running
dotnet run
```

---

## 📝 Interview Prep

### Q1: What's the difference between HTTP/1.1 and HTTP/2?

**Answer:** 

**HTTP/1.1:**
- One request per TCP connection (or sequential requests with keep-alive)
- Text-based protocol
- Header compression: None
- **Problem:** Head-of-line blocking (must wait for previous request)

**HTTP/2:**
- **Multiplexing:** Multiple requests over single TCP connection simultaneously!
- Binary protocol (more efficient parsing)
- Header compression with HPACK
- Server push capability
- **Result:** 30-50% faster page loads

**Visual:**
```
HTTP/1.1 (Sequential):
Request 1 ──────────► Response 1 ──────────►
                      Request 2 ──────────► Response 2 ──────────►
                                            Request 3 ──────────► Response 3 ─►

HTTP/2 (Multiplexed):
Request 1 ─────►
Request 2 ─────► } All sent simultaneously
Request 3 ─────►
Response 1 ◄────
Response 2 ◄──── } All received in parallel
Response 3 ◄────
```

---

### Q2: When should you use GET vs POST?

**Answer:**

**Use GET when:**
- Reading data (safe operation)
- Request is idempotent (same request = same result)
- Data is not sensitive (visible in URL/logs)
- You want caching
- Examples: Search, pagination, filtering

**Use POST when:**
- Creating new resources
- Request modifies server state
- Data is sensitive (passwords, payment info)
- Payload is large (no URL length limit)
- You don't want caching
- Examples: User registration, file upload, payment

**Anti-patterns:**
```
❌ GET /api/users/delete/123  (should be DELETE)
❌ POST /api/users/get-all     (should be GET)
❌ GET /api/login?password=secret123  (password in URL!)
```

---

### Q3: Explain HTTP status codes in one sentence each.

**Answer:**

- **2xx (Success):** "Your request worked!"
- **3xx (Redirection):** "Look somewhere else for this resource."
- **4xx (Client Error):** "You messed up the request."
- **5xx (Server Error):** "We messed up on our end."

**Specific codes:**
- **200 OK:** Request succeeded, here's your data
- **201 Created:** New resource created successfully
- **204 No Content:** Success, but no data to return
- **301 Moved Permanently:** Resource moved forever (update bookmarks)
- **304 Not Modified:** Use your cached version
- **400 Bad Request:** Your request syntax is invalid
- **401 Unauthorized:** You need to log in first
- **403 Forbidden:** You're logged in, but not allowed to do this
- **404 Not Found:** Resource doesn't exist
- **429 Too Many Requests:** Slow down! Rate limit exceeded
- **500 Internal Server Error:** Our server crashed
- **502 Bad Gateway:** Upstream server sent invalid response
- **503 Service Unavailable:** Server is down or overloaded
- **504 Gateway Timeout:** Upstream server didn't respond in time

---

### Q4: What is idempotency and why does it matter?

**Answer:** An operation is **idempotent** if performing it multiple times has the same effect as performing it once.

**Idempotent methods:** GET, PUT, DELETE
- GET /products/123 → Same product every time
- PUT /products/123 → Sets product to same state
- DELETE /products/123 → Product deleted (subsequent DELETEs still result in "deleted")

**Non-idempotent methods:** POST, PATCH
- POST /products → Creates new product each time (IDs 124, 125, 126...)
- PATCH /products/123 → Depends on implementation

**Why it matters:**
```
Scenario: User clicks "Submit Order" button twice (double-click)

With POST (not idempotent):
First request:  Creates Order #1, charges $100 ✅
Second request: Creates Order #2, charges $100 ❌ (duplicate!)
Result: User charged $200 for one order! 💸

With idempotency key (PUT or POST + idempotency-key header):
First request:  Creates Order #1, charges $100 ✅
Second request: Detects duplicate (same idempotency key), returns Order #1 ✅
Result: User charged $100 once! ✅
```

**Implementation:**
```csharp
// Client sends idempotency key
POST /api/orders
Idempotency-Key: a1b2c3d4-e5f6-7890

// Server checks if this key was already processed
if (await _db.IdempotencyKeys.AnyAsync(k => k.Key == idempotencyKey))
{
    // Return existing order instead of creating duplicate
    return existingOrder;
}
```

---

### Q5: How does HTTPS encryption work?

**Answer:**

**Step 1: TLS Handshake (Asymmetric Encryption)**
```
Client → Server: "Hello, I support these ciphers: [AES-256, AES-128...]"
Server → Client: "Let's use AES-256. Here's my certificate + public key"
Client verifies certificate (signed by trusted CA)
Client generates session key, encrypts with server's public key
Client → Server: [Encrypted session key]
Server decrypts with private key
```

**Step 2: Data Transfer (Symmetric Encryption)**
```
Both sides now have the same session key
All further data encrypted/decrypted with this session key (fast!)
```

**Why two types of encryption?**
- **Asymmetric (RSA):** Secure but slow → Only for handshake
- **Symmetric (AES):** Fast but requires shared key → For all data transfer

**Visual:**
```
Asymmetric Encryption (Handshake):
Public Key (Server) → Anyone can encrypt
Private Key (Server) → Only server can decrypt
Use: Securely exchange session key

Symmetric Encryption (Data Transfer):
Session Key (Both) → Both can encrypt/decrypt
Use: Fast encryption of all HTTP data

Result:
https://api.example.com/secret-data → �Kf#9@mQ2!hT$vL... (encrypted)
No one can read it except client and server!
```

---

### Q6: What's the difference between SSH and Telnet?

**Answer:**

| Feature | Telnet ❌ | SSH ✅ |
|---------|----------|--------|
| **Port** | 23 | 22 |
| **Encryption** | None (plain text) | Strong encryption (AES-256) |
| **Authentication** | Password only | Password + Public key |
| **Security** | Anyone can sniff traffic | End-to-end encrypted |
| **Status** | Deprecated (1969) | Modern standard (1995) |

**Visual Comparison:**

**Telnet (Insecure):**
```
You → [username: admin] → Network → Server
You → [password: secret123] → Network → Server
You → [ls /etc/passwd] → Network → Server

🚨 Attacker on network sees EVERYTHING:
   - Username: admin
   - Password: secret123
   - Commands: ls /etc/passwd
```

**SSH (Secure):**
```
You → [��K9@mQ2!hT$vL...] → Network → Server
You → [�P4$nB6*xR1@wC9...] → Network → Server
You → [�8f#mT7@vL3!K...] → Network → Server

✅ Attacker sees encrypted gibberish:
   - Can't see username
   - Can't see password
   - Can't see commands
```

**Real-World Impact:**
```
Case Study: University Network (2010)
├─ Admin used Telnet to manage servers
├─ Student on same WiFi ran Wireshark (packet sniffer)
├─ Captured admin password in 5 minutes
└─ Result: Full server compromise! 💥

With SSH:
├─ Student sees encrypted traffic
├─ Cannot decode password or commands
└─ Server remains secure ✅
```

---

### Q7: Explain Public Key and Private Key with a real-world analogy.

**Answer:**

**The Mailbox Analogy:**

Imagine a special mailbox that works like this:

```
🔓 Public Key = Padlock (distributed to everyone)
🔐 Private Key = Unique key to unlock (only you have it)

How it works:
1. You manufacture 1000 identical padlocks (public keys)
2. You keep the only key that opens them (private key)
3. You give everyone a padlock
4. When someone wants to send you a secret:
   - They write it on paper
   - Put it in a box
   - Lock it with YOUR padlock
   - Mail it to you
5. Only YOU can unlock it with your private key!
```

**Mathematical Reality:**

```
Key Generation:
├─ Choose two large prime numbers: p = 61, q = 53
├─ Calculate n = p × q = 3233
├─ Calculate φ(n) = (p-1)(q-1) = 3120
├─ Choose public exponent e = 17
├─ Calculate private exponent d = 2753
└─ Keys created!

Public Key:  (n=3233, e=17)     ← Can share with everyone
Private Key: (n=3233, d=2753)   ← Keep secret!

Encryption (using public key):
Message: 123
Encrypted: 123^17 mod 3233 = 855

Decryption (using private key):
Encrypted: 855
Decrypted: 855^2753 mod 3233 = 123  ← Original message!
```

**Real-World Uses:**

**1. SSH Authentication:**
```bash
# Your computer
Private Key: ~/.ssh/id_rsa  🔐

# Remote server
Public Key: ~/.ssh/authorized_keys  🔓

# When you connect:
Server: "Prove you have the private key"
You: [Sign challenge with private key]
Server: [Verify signature with public key]
Server: "Signature valid! Welcome!" ✅
```

**2. HTTPS Certificates:**
```
Server has:
├─ Private Key (secret, never shared)
└─ Public Key (in certificate, sent to everyone)

Browser connects:
├─ Receives public key from certificate
├─ Generates random session key
├─ Encrypts session key with server's public key
├─ Sends encrypted session key
└─ Only server can decrypt with private key!
```

**3. Digital Signatures (Verify Identity):**
```
Reverse use: Encrypt with PRIVATE key!

Author writes document:
1. Hash the document (SHA-256)
2. Encrypt hash with private key = Digital Signature
3. Attach signature to document

Reader verifies:
1. Decrypt signature with author's public key
2. Hash the document independently
3. Compare: Do they match?
   ✅ Match = Author definitely wrote this, not tampered
   ❌ No match = Document was modified or fake signature
```

---

### Q8: Why can't someone just decrypt HTTPS with the public key from the certificate?

**Answer:** **Because public keys can ONLY encrypt, not decrypt!** 🔒

**The One-Way Property:**

```
Public Key:   Can ONLY encrypt →  
Private Key:  Can ONLY decrypt ←

Encrypt with Public Key:
"Hello" + Public Key = "�K9@mQ2"

Try to decrypt with Public Key:
"�K9@mQ2" + Public Key = ❌ IMPOSSIBLE!

Decrypt with Private Key:
"�K9@mQ2" + Private Key = "Hello" ✅
```

**Why This Works (Math Explanation):**

```
Public Key:  (n, e)   where e is encrypt exponent
Private Key: (n, d)   where d is decrypt exponent

Encryption:   ciphertext = plaintext^e mod n
Decryption:   plaintext = ciphertext^d mod n

The magic:
- Computing d from e requires factoring n (very hard!)
- n = p × q (product of two huge primes)
- Example: n = 2048-bit number = 617 digits long
- Factoring this would take 6.4 quadrillion years! 🤯

Even knowing e and n (public key), you cannot derive d (private key)
```

**Real-World Example:**

```
Certificate contains:
Public Key: (n=12345...[2048 bits], e=65537)

Attacker thinking:
"I'll just use the public key to decrypt HTTPS traffic!"

Reality:
├─ Public key can ONLY encrypt
├─ To decrypt, need private key (on server)
├─ Private key never leaves server
└─ Attacker cannot decrypt! ✅

Even if attacker records ALL traffic:
├─ Traffic encrypted with session key
├─ Session key was encrypted with public key
├─ Cannot decrypt session key without private key
└─ Cannot decrypt traffic without session key
```

**Exception - Perfect Forward Secrecy (PFS):**
```
Old TLS (without PFS):
├─ If attacker steals private key later
└─ Can decrypt all past recorded traffic! ❌

Modern TLS 1.3 (with PFS):
├─ Each session generates temporary keys (DHE/ECDHE)
├─ Keys deleted after session
├─ Even if attacker steals server's private key
└─ Cannot decrypt past traffic! ✅
```

---

### Q9: How do Certificate Authorities (CAs) work and why do we trust them?

**Answer:**

**The Trust Chain:**

```mermaid
graph TD
    A[Root CA<br/>DigiCert Global Root<br/>IN YOUR BROWSER] --> B[Intermediate CA<br/>DigiCert SHA2 Secure Server]
    B --> C[Your Certificate<br/>www.example.com]
    
    D[Browser] --> E{Verification Process}
    E --> F[1. Check Root CA<br/>Is it in my trust store?]
    F -->|Yes ✅| G[2. Verify Signature<br/>Did Root CA sign Intermediate?]
    G -->|Yes ✅| H[3. Verify Signature<br/>Did Intermediate sign example.com?]
    H -->|Yes ✅| I[4. Check Domain<br/>Does CN match URL?]
    I -->|Yes ✅| J[5. Check Expiry<br/>Is it still valid?]
    J -->|Yes ✅| K[TRUSTED! 🔒]
    
    F -->|No ❌| L[⚠️ Certificate Error]
    G -->|No ❌| L
    H -->|No ❌| L
    I -->|No ❌| L
    J -->|No ❌| L
    
    style K fill:#90EE90
    style L fill:#FF6B6B
```

**How It Works:**

**Step 1: Root CAs in Your Browser**
```
Your browser has ~50-100 trusted root certificates installed:
├─ DigiCert Global Root CA
├─ Let's Encrypt Root CA
├─ GlobalSign Root CA
├─ etc.

These are embedded in:
- Windows: certmgr.msc
- macOS: Keychain Access
- Linux: /etc/ssl/certs/
- Browsers: Built-in trust store
```

**Step 2: Certificate Issuance**
```
1. You (website owner) generate private key + CSR (Certificate Signing Request)
   openssl req -new -key private.key -out request.csr
   
2. Send CSR to CA (e.g., DigiCert, Let's Encrypt)

3. CA verifies you own the domain:
   - Email verification (admin@example.com)
   - DNS verification (add TXT record)
   - HTTP verification (place file at /.well-known/)

4. CA signs your certificate with THEIR private key
   - Your cert now has CA's signature
   - Anyone with CA's public key can verify signature

5. You install certificate on your server
   - private.key (keep secret!)
   - certificate.crt (public, sent to browsers)
```

**Step 3: Browser Verification**
```
User visits https://www.example.com:

1. Server sends certificate:
   Subject: CN=www.example.com
   Issuer: CN=DigiCert Intermediate CA
   Public Key: [your public key]
   Signature: [signed by DigiCert's private key]

2. Browser checks signature:
   Signature + DigiCert Public Key = Hash
   Certificate Data → Hash independently
   Compare hashes: Match? ✅ Signature valid!

3. Browser verifies chain up to Root CA:
   www.example.com → DigiCert Intermediate → DigiCert Root
   Is DigiCert Root in trust store? ✅

4. Domain matches? ✅
5. Not expired? ✅
6. Not revoked? ✅ (check CRL/OCSP)

Result: 🔒 Secure connection established!
```

**Why We Trust CAs:**

| Reason | Explanation |
|--------|-------------|
| **Audit Requirements** | CAs audited annually (WebTrust, ETSI) |
| **Insurance** | CAs carry $1M+ insurance for breaches |
| **Revocation** | If CA misbehaves, removed from browsers |
| **Competition** | 100+ CAs compete on trust and price |
| **Transparency** | Certificate Transparency logs (public) |

**Historical CA Failures:**

```
Case 1: DigiNotar (2011)
├─ CA compromised by Iranian hackers
├─ Issued fake Google certificate
├─ Used to spy on Gmail users
└─ Result: DigiNotar removed from all browsers, bankrupt

Case 2: Symantec (2017)
├─ Improperly issued 30,000 certificates
├─ Google and Mozilla distrust announced
└─ Result: All Symantec certs untrusted by 2018

Lesson: System works! Bad CAs are removed.
```

**Free Alternative: Let's Encrypt**
```bash
# Install certbot
apt install certbot

# Get certificate (automated!)
certbot certonly --webroot -w /var/www/html -d example.com

# Auto-renewal (runs twice daily)
certbot renew

# Result:
# ✅ Free 90-day certificate
# ✅ Automatically renewed
# ✅ Trusted by all browsers
```

---

### Q10: What are common ports and why shouldn't I expose database ports to the internet?

**Answer:**

**Port Security Best Practices:**

```
Analogy: Your house has many doors (ports)

Front door (Port 443 - HTTPS):
✅ Public-facing, reinforced, monitored
✅ Anyone can knock
✅ Security guard checks IDs

Back door (Port 3306 - MySQL):
❌ Should ONLY open to backyard (private network)
❌ Not visible from street (internet)
❌ Direct access to valuables (data)
```

**Safe Architecture:**

```mermaid
graph TD
    Internet[🌐 Internet] --> FW[🔥 Firewall]
    
    FW -->|Port 443 ALLOW| Web[Web Server<br/>nginx:443]
    FW -->|Port 22 ALLOW<br/>from specific IPs| SSH[SSH<br/>Port 22]
    FW -.->|Port 3306 DENY| DB[❌ Direct DB access]
    
    Web -->|Internal network| API[API Server<br/>localhost:5000]
    API -->|Internal network| DB2[✅ MySQL<br/>localhost:3306]
    
    style FW fill:#FFB6C6
    style DB fill:#FF6B6B
    style DB2 fill:#90EE90
```

**Port Rules:**

| Port | Service | Expose to Internet? | Reason |
|------|---------|---------------------|---------|
| **443** | HTTPS | ✅ Yes | Public web traffic |
| **80** | HTTP | ⚠️ Redirect to 443 | Should upgrade to HTTPS |
| **22** | SSH | ⚠️ Only from known IPs | VPN or IP whitelist better |
| **3306** | MySQL | ❌ NEVER | Direct DB access = data theft |
| **5432** | PostgreSQL | ❌ NEVER | Same as MySQL |
| **6379** | Redis | ❌ NEVER | No auth by default! |
| **27017** | MongoDB | ❌ NEVER | Often misconfigured |
| **9200** | Elasticsearch | ❌ NEVER | Public data leaks common |

**Real-World Breaches:**

**Case 1: MongoDB (2017)**
```
Scenario:
├─ 27,000+ MongoDB servers exposed to internet (port 27017)
├─ No authentication enabled
├─ Automated scanners found them in hours
└─ Result: 93 million user records stolen

Fix:
├─ Bind to localhost only: bindIp: 127.0.0.1
├─ Enable authentication
├─ Firewall rules: Block port 27017 from internet
```

**Case 2: Redis (2019)**
```
Scenario:
├─ Redis exposed on port 6379
├─ No password (default)
├─ Attacker connects: redis-cli -h vulnerable-server.com
└─ Result: Can read/write/delete ALL data

Fix:
# redis.conf
bind 127.0.0.1                    # Only local connections
requirepass strong_password_here   # Require authentication
```

**Secure Configuration:**

**Firewall Rules (ufw - Linux):**
```bash
# Allow web traffic
sudo ufw allow 443/tcp  # HTTPS
sudo ufw allow 80/tcp   # HTTP (redirect to 443)

# Allow SSH only from your office IP
sudo ufw allow from 203.0.113.10 to any port 22

# DENY database ports from internet
sudo ufw deny 3306/tcp   # MySQL
sudo ufw deny 5432/tcp   # PostgreSQL
sudo ufw deny 6379/tcp   # Redis
sudo ufw deny 27017/tcp  # MongoDB

# Default: deny all incoming, allow outgoing
sudo ufw default deny incoming
sudo ufw default allow outgoing

sudo ufw enable
```

**Application-Level Security:**

**MySQL - Bind to localhost:**
```ini
# /etc/mysql/mysql.conf.d/mysqld.cnf
[mysqld]
bind-address = 127.0.0.1    # Only local connections
```

**PostgreSQL - Bind to localhost:**
```ini
# /etc/postgresql/14/main/postgresql.conf
listen_addresses = 'localhost'
```

**Access Pattern:**
```
❌ Bad: Internet → MySQL (Port 3306)
   Anyone can try to connect!

✅ Good: Internet → Firewall → Web Server → API → MySQL (localhost)
   1. Firewall blocks external DB access
   2. Only API server can talk to DB
   3. API enforces business logic and auth
   4. Attackers must compromise API first
```

**Database in Cloud (Azure SQL, AWS RDS):**
```
Best practices:
├─ Virtual Network (VNet/VPC)
│   └─ Database in private subnet
├─ Network Security Group (NSG)
│   └─ Allow only from application servers
├─ Private Endpoint
│   └─ Database not reachable from internet
└─ Connection string uses private IP
```

---

## 🎯 Summary

In this chapter, you learned:

✅ Complete journey of a web request (DNS → TCP → TLS → HTTP → Rendering)  
✅ HTTP methods (GET, POST, PUT, PATCH, DELETE) and when to use each  
✅ HTTP status codes (2xx, 3xx, 4xx, 5xx) and their meanings  
✅ HTTP headers for caching, authentication, and CORS  
✅ **Symmetric vs Asymmetric encryption (AES vs RSA)**  
✅ **Public/Private key cryptography and how it works**  
✅ **SSH vs Telnet comparison and SSH key-based authentication**  
✅ **HTTPS certificate chain and Certificate Authorities**  
✅ **Common ports and security best practices**  
✅ **Perfect Forward Secrecy (PFS) and why it matters**  
✅ Built an HTTP request inspector tool  
✅ Debugged common web issues (CORS, SSL, timeouts)  
✅ Understood HTTP/1.1 vs HTTP/2 differences  
✅ Learned about idempotency and HTTPS encryption  

---

## 🎓 Practice Labs

Reinforce your learning with these hands-on labs:

### Lab 02: Web Fundamentals & Networking
📂 **Location:** [labs/lab-02-web-fundamentals](../../labs/lab-02-web-fundamentals/README.md)  
⏱️ **Time:** 2-3 hours  
🎯 **Difficulty:** 🟢 Basic to 🔴 Expert

**Exercises:**
*   **🟢 Basic:**
    *   **[Ex 2.1: Raw Sockets](../../labs/lab-02-web-fundamentals/ex-01-raw-sockets/README.md)** - Build a raw TCP socket listener in C# to inspect incoming HTTP packets.
    *   **[Ex 2.2: DNS Detective](../../labs/lab-02-web-fundamentals/ex-02-dns-detective/README.md)** - Use `nslookup` and `dig` to trace domain resolution.
*   **🟡 Intermediate:**
    *   **[Ex 2.3: HTTP/1.1 vs HTTP/2](../../labs/lab-02-web-fundamentals/ex-03-http1-vs-http2/README.md)** - Measure load time differences (Head-of-Line blocking vs Multiplexing).
    *   **[Ex 2.4: CORS Explorer](../../labs/lab-02-web-fundamentals/ex-04-cors-explorer/README.md)** - Trigger CORS errors and fix them using headers.
*   **🟠 Advanced:**
    *   **[Ex 2.5: SSL Handshake](../../labs/lab-02-web-fundamentals/ex-05-ssl-handshake/README.md)** - Generate self-signed certs and analyze the handshake.
    *   **[Ex 2.6: Custom Proxy](../../labs/lab-02-web-fundamentals/ex-06-custom-proxy/README.md)** - Write middleware to forward requests and modify headers.
*   **🔴 Expert:**
    *   **[Ex 2.7: TLS Troubleshooting](../../labs/lab-02-web-fundamentals/ex-07-tls-troubleshooting/README.md)** - Inspect cert chains, SNI, and OCSP stapling.
    *   **[Ex 2.8: Packet Analysis](../../labs/lab-02-web-fundamentals/ex-08-packet-analysis/README.md)** - Capture a full login flow with Wireshark.

**Why This Lab?**
See HTTP in action! Understand status codes, methods, and headers by building a tool that visualizes them.

---

## 🚀 Next Steps

In **Chapter 3: Deployment Infrastructure**, you'll learn:
- Web servers (Kestrel, IIS, nginx, Apache)
- Reverse proxies and SSL termination
- Load balancing strategies
- Production architectures and labs

---

## 🎨 Browser Internals: The Rendering Pipeline

Once the browser receives the HTML, how does it become pixels?

```mermaid
graph TD
    HTML[HTML] -->|Parse| DOM[DOM Tree]
    CSS[CSS] -->|Parse| CSSOM[CSSOM Tree]
    DOM --> RenderTree[Render Tree]
    CSSOM --> RenderTree
    RenderTree --> Layout[Layout (Geometry)]
    Layout --> Paint[Paint (Pixels)]
    Paint --> Composite[Composite (Layers)]
```

1.  **DOM (Document Object Model):** The structure of the page.
2.  **CSSOM (CSS Object Model):** The styling rules.
3.  **Render Tree:** DOM + CSSOM. (Note: `display: none` elements are NOT in the Render Tree).
4.  **Layout (Reflow):** Calculating exact positions (x, y, width, height). *Expensive!*
5.  **Paint:** Filling in pixels (colors, shadows).
6.  **Composite:** Stacking layers (z-index, transforms).

**Performance Tip:** Changing `width` triggers **Layout** (Slow). Changing `transform` only triggers **Composite** (Fast, GPU accelerated).

---

## 💻 Coding Challenges

Test your understanding with these practical tasks.

### Level 1: Status Code Detective
**Task:** Write a function that takes an HTTP status code (int) and returns its category.
*   Input: `404` -> Output: `"Client Error"`
*   Input: `500` -> Output: `"Server Error"`

### Level 2: Idempotency Check
**Task:** Which of these methods are idempotent? (Safe to retry).
*   `POST /orders` (Create new order)
*   `PUT /orders/1` (Update order #1)
*   `DELETE /orders/1` (Delete order #1)
*   *Hint:* If you delete a record twice, the end state (record is gone) is the same.

### Level 3: CORS Fixer
**Scenario:** Your frontend (`localhost:4200`) calls your backend (`localhost:5000`) and gets:
`Access to XMLHttpRequest has been blocked by CORS policy.`
**Task:** Configure the .NET Backend to allow this origin.
*   *Code:* `builder.Services.AddCors(...)`

---

**Chapter 2 Complete! 🎉**

You now understand how the web works at a fundamental level. This knowledge is crucial for building microservices!

---

## 🧠 Interesting Questions
[Read Chapter 02 Interesting Questions](../../interesting-questions/ch02-interesting.md)

## 🎤 Interview Prep
[Read Chapter 02 Interview Questions](../../interviews/ch02-interviews.md)


