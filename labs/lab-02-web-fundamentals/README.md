# Lab 02: Web Fundamentals & Networking

## 🧐 Scenario
Understanding the underlying protocols of the web is crucial for debugging complex issues. This lab suite dives deep into TCP, DNS, HTTP, and TLS.

## 🎯 Exercises

### 🟢 Basic
*   **[Exercise 2.1: Raw Sockets](./ex-01-raw-sockets/README.md)**
    *   *Goal:* Build a raw TCP socket listener in C# to inspect incoming HTTP packets.
*   **[Exercise 2.2: DNS Detective](./ex-02-dns-detective/README.md)**
    *   *Goal:* Use nslookup and dig to trace domain resolution.

### 🟡 Intermediate
*   **[Exercise 2.3: HTTP/1.1 vs HTTP/2](./ex-03-http1-vs-http2/README.md)**
    *   *Goal:* Measure load time differences (Head-of-Line blocking vs Multiplexing).
*   **[Exercise 2.4: CORS Explorer](./ex-04-cors-explorer/README.md)**
    *   *Goal:* Trigger CORS errors and fix them using headers.

### 🟠 Advanced
*   **[Exercise 2.5: SSL Handshake](./ex-05-ssl-handshake/README.md)**
    *   *Goal:* Generate self-signed certs and analyze the handshake.
*   **[Exercise 2.6: Custom Proxy](./ex-06-custom-proxy/README.md)**
    *   *Goal:* Write middleware to forward requests and modify headers.

### 🔴 Expert
*   **[Exercise 2.7: TLS Troubleshooting](./ex-07-tls-troubleshooting/README.md)**
    *   *Goal:* Inspect cert chains, SNI, and OCSP stapling.
*   **[Exercise 2.8: Packet Analysis](./ex-08-packet-analysis/README.md)**
    *   *Goal:* Capture a full login flow with Wireshark.

---

## 🛠️ Prerequisites
*   .NET 8 SDK
*   Wireshark (optional but recommended)
*   OpenSSL
*   nslookup / dig
