# Lab 21 Solution Instructions

Use this README to describe the finished HTTP lab once you complete all tasks.

## Populate the Solution Folder
1. Copy the completed starter into `solution/` or scaffold a fresh Angular project with the same CLI command set.
2. Rename `package.json` to `lab-21-angular-http-solution` and adjust `angular.json` output paths.
3. Ensure the mock backend lives either inside `solution/server/` or is referenced from the root.

## Expected Behaviors to Document
- `CatalogApiService` caches list responses for 60s and exposes cache invalidation hooks.
- `RetryingHttpInterceptor` retries idempotent requests with exponential backoff, while `AuthTokenInterceptor` injects tokens.
- `CheckoutApiService` performs optimistic updates with rollback when failures occur.
- Upload/download progress UI reacts to `HttpEventType.UploadProgress` events.
- Unit tests cover interceptors, services, and component flows.

## Verification Commands
```
npm install
npm run lint
npm run test
npm run start
npm run dev:server   # if using JSON Server / Express
```
Document any `.env` or proxy settings required to run the demo.

## Comparison Checklist
List the most instructive files for learners to review:
- `src/app/interceptors/*`
- `src/app/services/catalog-api.service.ts`
- `src/app/components/order-history/order-history.component.ts`
- `server/index.ts` (if applicable)

> Update this README whenever the solution evolves so expectations stay crystal clear.
