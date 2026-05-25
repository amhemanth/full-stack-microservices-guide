# Lab 20 Starter Instructions

## Generate the Workspace
1. `cd labs/lab-20-angular-state/starter`
2. `ng new state-lab-starter --standalone --routing --style=scss`
3. Remove `.git/` created by Angular CLI, flatten files into `starter/` root.
4. Update `package.json` → `name` to `lab-20-angular-state-starter`.
5. Update `angular.json` → `outputPath` to `dist/lab-20-angular-state-starter`.

## Create the Feature Skeleton
```
src/app/
├── app.component.ts               (shell with tabs/toggles)
├── components/task-board/...
├── stores/signals-store.ts        (functions returning state + actions)
├── stores/rxjs-store.service.ts   (BehaviorSubject-based)
├── services/activity-log.service.ts
├── models/task.ts
└── testing/                       (shared helpers)
```

## Seed TODOs
- Add `// TODO(lab20)` markers describing each action/selector to implement.
- Provide stub methods inside both stores returning `throw new Error('TODO')` so specs fail until filled in.

## Testing Scaffolding
- Create `signals-store.spec.ts`, `rxjs-store.service.spec.ts`, and `task-board.component.spec.ts` with failing expectations that align to the TODOs (completed counts, filter behavior, log side effects).

## Developer Commands
```
npm install
npm run start
npm run test
```
Add any extra scripts (`npm run test:watch`) if helpful.

> Once these steps are complete, the starter is ready for learners to implement the state patterns described in Chapter 14.
