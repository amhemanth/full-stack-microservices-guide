# Exercise 04.03: Content Negotiation

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Enable your API to serve different content formats (JSON, XML) based on the client's `Accept` header.

## 📋 Scenario
A legacy system needs to consume your Bookstore API, but it only understands XML. Your API currently only returns JSON.

## 📝 Requirements
1.  Support `application/json` (default).
2.  Support `application/xml`.
3.  Return `406 Not Acceptable` if the client requests an unsupported format (e.g., `text/csv`).

## 🚀 Instructions
1.  In `Program.cs`, configure `AddControllers().AddXmlSerializerFormatters()`.
2.  Test with Postman by setting the `Accept` header to `application/xml`.
3.  Verify the response body is XML.
4.  Test with `Accept: application/json` to ensure JSON still works.

## ✅ Verification
- `GET /books` with `Accept: application/xml` -> Returns XML list.
- `GET /books` with `Accept: application/json` -> Returns JSON list.
