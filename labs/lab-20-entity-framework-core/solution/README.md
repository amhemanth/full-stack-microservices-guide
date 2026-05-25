# Lab 19 Solution Instructions

This folder should contain the fully solved Angular workspace once you or another contributor completes all TODOs from Lab 19. Use the checklist below to capture what the reference implementation must demonstrate.

## 1. Populate the Solution Workspace
1. `cd labs/lab-19-angular-forms/solution`
2. Scaffold the Angular project (same options as the starter) or copy the starter once finished.
3. Update `package.json` → `name` to `lab-19-angular-forms-solution`.
4. Ensure `angular.json` output paths and project names include `solution` to avoid collisions.

## 2. Capture Final Behaviors
Document the finished experience in this README once complete:
- Template-driven form shows inline validation states, summary banner, and prevents submission while invalid.
- Reactive form enforces password strength + confirmation, async username availability, and notification preferences.
- `FormsDemoApiService` simulates API calls with delays, success, and failure paths.
- Tests under `src/app/**/*.spec.ts` all pass.

## 3. Verification Commands
```
npm install
npm run lint
npm run test
npm run start
```
Add any environment variables, mock server steps, or data seeding scripts needed to reproduce the demo.

## 4. Comparison Notes
When you finish the solution, list the trickiest files/sections so learners know what to compare:
- `template-checkout.component.ts/html`
- `profile-editor.component.ts`
- `validators.ts`
- `forms-demo-api.service.ts`

## 5. Stretch Ideas Implemented
If you complete optional enhancements (auto-save, password meter, analytics), document them here so others can follow along.

> Keep this README updated whenever the solution evolves. Future learners rely on it to understand what “done” looks like before diving into the code.
