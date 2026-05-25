# Lab 20 Solution Instructions

This folder will contain the completed state management playground once built. Document the final behavior so others can verify their work.

## Populate the Solution
1. Scaffold an Angular workspace just like the starter or copy the finished starter into `solution/`.
2. Rename `package.json` and `angular.json` entries to `lab-20-angular-state-solution`.
3. Ensure `npm run test` passes before capturing notes here.

## Expected Capabilities
- Signals store exposes `tasks()`, `filteredTasks()`, `stats()` computed values, and action functions for mutate flows.
- RxJS store service provides equivalent selectors via `asReadonlySignal()` or `Observable` streams plus effect handling for persistence/logging.
- UI toggle switches between implementations without reloading data.
- Activity log updates in real time when tasks complete.
- Optional persistence/stress goals (localStorage, server sync) recorded if implemented.

## Verification Commands
```
npm install
npm run lint
npm run test
npm run start
```
Document any additional scripts (e.g., `npm run mock-server`) if used.

## Comparison Guide
List pointers to files worth reviewing from the solution:
- `src/app/stores/signals-store.ts`
- `src/app/stores/rxjs-store.service.ts`
- `src/app/components/task-board/task-board.component.ts`
- `src/app/services/activity-log.service.ts`

> Keep this README updated whenever the solution evolves so contributors always know the expected behavior set.
