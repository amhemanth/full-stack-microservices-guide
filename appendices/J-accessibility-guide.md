# Appendix J: Accessibility (A11y) Guidelines

## ♿ Web Accessibility Fundamentals

Accessibility ensures your web application is usable by everyone, including people with disabilities. This is both a legal requirement and an ethical responsibility.

---

## 🎯 WCAG 2.1 Guidelines Overview

### Level A (Basic)
- **Perceivable**: Content is visible/audible
- **Operable**: Can use keyboard navigation
- **Understandable**: Clear language, readable text
- **Robust**: Works with assistive technologies

### Level AA (Standard - Recommended)
- Color contrast ratio 4.5:1 for text
- Minimum font size 14px
- Keyboard accessibility for all features

### Level AAA (Enhanced - Ideal)
- Color contrast ratio 7:1 for text
- Captions for all video content
- Full transcripts for audio

---

## 🔤 Text & Contrast

### Color Contrast
```css
/* ❌ Bad: Gray text on white (ratio 2.5:1) */
.text-light {
  color: #999999;
  background-color: #FFFFFF;
}

/* ✅ Good: Dark text on white (ratio 13:1) */
.text-dark {
  color: #333333;
  background-color: #FFFFFF;
}
```

Check contrast: https://webaim.org/resources/contrastchecker/

### Font Size
```html
<!-- ❌ Bad: Too small, hard to read -->
<p style="font-size: 10px;">Terms and conditions...</p>

<!-- ✅ Good: Readable size -->
<p style="font-size: 14px;">Terms and conditions...</p>
```

---

## ⌨️ Keyboard Navigation

```html
<!-- ❌ Bad: Not keyboard accessible (no tabindex, no focus) -->
<div onclick="openModal()">Click me</div>

<!-- ✅ Good: Keyboard accessible -->
<button (click)="openModal()">Click me</button>
<!-- OR -->
<div role="button" tabindex="0" (click)="openModal()" (keydown.enter)="openModal()">
  Click me
</div>
```

### Tab Order
```html
<!-- ✅ Logical tab order (tabindex=-1 removes from tab order) -->
<button>1. First</button>
<button>2. Second</button>
<button tabindex="-1">Hidden from tab (but still focusable via JavaScript)</button>
<button>3. Third</button>
```

---

## 🔊 Screen Reader Support (ARIA)

### Semantic HTML (Preferred)
```html
<!-- ✅ Use semantic HTML first -->
<button>Submit</button>
<nav>Navigation</nav>
<main>Main content</main>
<aside>Sidebar</aside>
<header>Page header</header>
<footer>Page footer</footer>

<!-- ✅ Proper heading hierarchy -->
<h1>Main Title</h1>
<h2>Section Title</h2>
<h3>Subsection</h3>
```

### ARIA Labels (When Semantic HTML Isn't Enough)
```html
<!-- ❌ Bad: Screen readers read "Click" (unclear) -->
<button>↓</button>

<!-- ✅ Good: aria-label provides context -->
<button aria-label="Expand menu">↓</button>

<!-- ✅ Or use aria-labelledby -->
<h2 id="dialog-title">Confirm Delete</h2>
<div role="dialog" aria-labelledby="dialog-title">
  Are you sure?
</div>
```

### Live Regions
```html
<!-- ✅ Notify screen readers of dynamic updates -->
<div aria-live="polite" aria-atomic="true">
  <!-- This content will be announced to screen reader users when it changes -->
  Items in cart: <span id="cart-count">5</span>
</div>

<script>
  // When cart count updates, screen readers announce the new number
  document.getElementById('cart-count').textContent = '6';
</script>
```

### Form Accessibility
```html
<!-- ✅ Always connect labels to inputs -->
<label for="email">Email:</label>
<input id="email" type="email" name="email" required aria-required="true">

<!-- ✅ Group related checkboxes -->
<fieldset>
  <legend>Payment Methods</legend>
  <input type="radio" id="credit" name="payment">
  <label for="credit">Credit Card</label>
  
  <input type="radio" id="paypal" name="payment">
  <label for="paypal">PayPal</label>
</fieldset>

<!-- ✅ Show error messages clearly -->
<input type="email" name="email" aria-invalid="true" aria-describedby="email-error">
<span id="email-error" role="alert">Invalid email format</span>
```

---

## 🖼️ Images & Icons

```html
<!-- ✅ Descriptive alt text -->
<img src="chart.png" alt="Sales increased 25% in Q3 2024">

<!-- ✅ Decorative images (hidden from screen readers) -->
<img src="spacer.png" alt="" aria-hidden="true">

<!-- ✅ Icons with labels -->
<button>
  <svg aria-hidden="true"><use href="#icon-search"></use></svg>
  <span>Search</span>
</button>

<!-- ✅ Or use aria-label -->
<button aria-label="Search products">
  <svg><use href="#icon-search"></use></svg>
</button>
```

---

## 🎥 Video & Audio Content

```html
<!-- ✅ Captions & transcripts -->
<video controls>
  <source src="presentation.mp4" type="video/mp4">
  <track kind="captions" src="captions.vtt" srclang="en" label="English">
</video>
<a href="transcript.txt">Full transcript</a>

<!-- ✅ Audio transcription -->
<audio controls>
  <source src="podcast.mp3" type="audio/mpeg">
</audio>
<p><a href="transcript.txt">Podcast transcript</a></p>
```

---

## Angular-Specific Accessibility

```typescript
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-data-table',
  template: `
    <!-- ✅ Table with proper semantics -->
    <table role="grid">
      <thead>
        <tr role="row">
          <th role="columnheader" scope="col">Name</th>
          <th role="columnheader" scope="col">Email</th>
        </tr>
      </thead>
      <tbody>
        <tr role="row" *ngFor="let user of users">
          <td>{{ user.name }}</td>
          <td>{{ user.email }}</td>
        </tr>
      </tbody>
    </table>

    <!-- ✅ Modal with accessibility -->
    <div role="dialog" aria-labelledby="modal-title" aria-modal="true">
      <h2 id="modal-title">Confirm Action</h2>
      <p>Are you sure?</p>
      <button (click)="confirm()">Confirm</button>
      <button (click)="cancel()">Cancel</button>
    </div>

    <!-- ✅ Skip link for keyboard users -->
    <a href="#main" class="skip-link">Skip to main content</a>
    <main id="main">
      <!-- Main content -->
    </main>
  `
})
export class DataTableComponent {
  users = [/*...*/];
}
```

---

## 🧪 Testing for Accessibility

```bash
# Automated testing with axe DevTools
npm install --save-dev @axe-core/react axe-core

# In your tests
import { axe } from 'jest-axe';

test('should have no accessibility violations', async () => {
  const { container } = render(<MyComponent />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

---

## ✅ Accessibility Checklist

- [ ] Color contrast ratio ≥ 4.5:1 for text
- [ ] All interactive elements keyboard accessible
- [ ] Proper heading hierarchy (no skipped levels)
- [ ] Images have descriptive alt text
- [ ] Form inputs have associated labels
- [ ] Buttons/links have clear, descriptive text
- [ ] Error messages clearly indicated
- [ ] Video has captions and transcripts
- [ ] No content hidden from screen readers (unless decorative)
- [ ] ARIA labels used correctly (not overused)
- [ ] Tested with screen reader (NVDA, JAWS, VoiceOver)

---

## 📚 Resources

- **WCAG 2.1 Guidelines**: https://www.w3.org/WAI/WCAG21/quickref/
- **WebAIM Tools**: https://webaim.org/
- **Axe DevTools**: https://www.deque.com/axe/devtools/
- **Angular A11y Guide**: https://angular.io/guide/accessibility

---
