# Exercise 02.04: CORS Explorer

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Understand Cross-Origin Resource Sharing (CORS) errors and how to fix them securely.

## 📋 Scenario
Your Frontend (localhost:3000) tries to fetch data from Backend (localhost:5000). Browser blocks it.

## 📝 Requirements
1.  Create an API on port 5000.
2.  Create a simple HTML file served on port 3000 (or just open file).
3.  Fetch data using `fetch()`.
4.  Observe error.
5.  Fix it using `Access-Control-Allow-Origin`.

## 🚀 Instructions
1.  **Backend**: `dotnet new webapi`. Run on 5000.
2.  **Frontend**: `index.html` with `<script>fetch('http://localhost:5000/weatherforecast')</script>`.
3.  Serve frontend (e.g., `npx http-server -p 3000`).
4.  Check Console: "Access to fetch... blocked by CORS policy".
5.  **Fix**: Add `app.UseCors(b => b.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader());`.

## ✅ Verification
- Before fix: Red error in console.
- After fix: Data logged to console.
