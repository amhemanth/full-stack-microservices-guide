# Lab 19 Starter Instructions

This starter intentionally ships without code. Follow the steps below to scaffold your own Angular workspace and wire the TODOs described in the parent lab README.

## 1. Generate the Project Shell
1. `cd labs/lab-19-angular-forms/starter`
2. `ng new forms-lab-starter --standalone --routing --style=scss`
3. Delete the `.git` folder that Angular CLI creates so the repository stays clean.
4. Rename the generated folder contents (or move everything up one level) so `package.json`, `src/`, etc. sit directly inside `starter/`.

## 2. Configure Package Metadata
- Update `package.json` → `name` to `lab-19-angular-forms-starter`.
- Update `angular.json` → `outputPath` to `dist/lab-19-angular-forms-starter`.
- Commit (or note) the CLI versions used so others can reproduce the setup.

## 3. Add Feature Files
Create the following structure under `src/app/`:
```
src/app/
├── app.component.ts (landing page + tabs)
├── template-checkout/
│   ├── template-checkout.component.ts/html/scss
├── profile-editor/
│   ├── profile-editor.component.ts/html/scss
├── services/forms-demo-api.service.ts
├── validators.ts
├── models.ts (shared interfaces)
└── app.routes.ts (if you want per-form routes)
```

## 4. Wire Modules & Imports
- `AppComponent` should import `TemplateCheckoutComponent` and `ProfileEditorComponent` (standalone approach).
- `TemplateCheckoutComponent` imports `FormsModule`.
- `ProfileEditorComponent` imports `ReactiveFormsModule`.

## 5. Seed TODO Comments
Add clearly labeled `// TODO(lab19)` comments describing what learners must implement (bindings, validators, async flows, tests). Use the Objectives list from the parent README as your blueprint.

## 6. Prepare Specs
- Create `template-checkout.component.spec.ts`, `profile-editor.component.spec.ts`, and `validators.spec.ts`.
- Each spec should include failing expectations tied to the TODO comments. Example: checking submit button disablement, async validator behavior, and summary messages.

## 7. Document Dev Commands
Update `package.json` scripts if necessary and verify:
```
npm install
npm run start
npm run test
```

> Once these steps are complete, contributors can use this starter to complete Lab 19 exactly as described in the main README.
