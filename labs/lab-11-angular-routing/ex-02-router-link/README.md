# Exercise 11.02: Router Link

**Difficulty:** 🟢 Basic

## 🎯 Goal
Navigate between pages using `routerLink` and style the active link using `routerLinkActive`.

## 📋 Scenario
You need a navigation bar for your app.

## 📝 Requirements
1.  Create a navigation menu in `app.component.html`.
2.  Use `routerLink` to navigate to Home, About, and Contact.
3.  Use `routerLinkActive="active"` to apply a CSS class (e.g., bold text) when the route is active.
4.  Add `[routerLinkActiveOptions]="{exact: true}"` for the Home link to avoid it always being active.

## 🚀 Instructions
1.  Add the HTML for the nav bar.
2.  Add CSS for the `.active` class.
3.  Test navigation by clicking links.

## ✅ Verification
- Verify that clicking links updates the URL and the view without a full page reload.
- Verify that the active link is highlighted.
