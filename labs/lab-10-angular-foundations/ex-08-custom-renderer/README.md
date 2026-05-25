# Exercise 10.08: Custom Renderer

**Difficulty:** 🔴 Expert

## 🎯 Goal
Understand how Angular abstracts the DOM using `Renderer2` and how to implement a custom renderer (conceptually).

## 📋 Scenario
You need to manipulate the DOM safely, in a way that is compatible with Server-Side Rendering (SSR) or Web Workers.

## 📝 Requirements
1.  Create a directive `HighlightDirective`.
2.  Inject `ElementRef` and `Renderer2`.
3.  Listen to `mouseenter` and `mouseleave` events using `Renderer2.listen` (or `@HostListener`).
4.  Change the background color using `renderer.setStyle`.
5.  **Challenge**: Do not use `document` or `window` directly.

## 🚀 Instructions
1.  Generate the directive: `ng g d highlight`.
2.  Apply it to an element in your template.
3.  Implement the logic.

## ✅ Verification
- Hover over the element -> Background changes.
- Leave the element -> Background reverts.
- Verify no direct DOM access is used.
