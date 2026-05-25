# Exercise 11.01: Route Configuration

**Difficulty:** 🟢 Basic

## 🎯 Goal
Set up the basic routing configuration for an Angular application.

## 📋 Scenario
You are building a multi-page app with "Home", "About", and "Contact" pages.

## 📝 Requirements
1.  Create 3 components: `HomeComponent`, `AboutComponent`, `ContactComponent`.
2.  Define the `routes` array in `app.routes.ts`.
3.  Add a "Wildcard" route (`**`) that redirects to Home (or a 404 component).
4.  Add the `<router-outlet>` to `app.component.html`.

## 🚀 Instructions
1.  Generate the components.
2.  Configure the routes.
3.  Serve the app and manually change the URL (`/about`, `/contact`).

## ✅ Verification
- Verify that the correct component loads for each URL.
- Verify that invalid URLs redirect to Home.
