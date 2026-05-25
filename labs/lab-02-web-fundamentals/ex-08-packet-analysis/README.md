# Exercise 02.08: Packet Analysis

**Difficulty:** 🔴 Expert

## 🎯 Goal
Use Wireshark to capture and analyze a full HTTP login flow.

## 📋 Scenario
You suspect a security vulnerability: Is the password sent in plain text?

## 📝 Requirements
1.  Run a site over HTTP (not HTTPS).
2.  Submit a login form.
3.  Capture traffic with Wireshark.
4.  Find the POST request and extract the password.

## 🚀 Instructions
1.  Start Wireshark -> Select Loopback adapter.
2.  Filter: `http.request.method == POST`.
3.  Login to your local HTTP app.
4.  Inspect the packet details -> HTML Form URL Encoded.
5.  See `password=secret123`.

## ✅ Verification
- Realize why HTTPS is mandatory.
- Repeat with HTTPS and verify the payload is encrypted (TLS Application Data).
