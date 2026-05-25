# Lab 21 Starter Instructions

## Angular Workspace
1. `cd labs/lab-21-angular-http/starter`
2. `ng new http-lab-starter --standalone --routing --style=scss`
3. Remove `.git/` and flatten the files into `starter/`.
4. Rename project references to `lab-21-angular-http-starter`.

## Mock Backend (Choose One)
- **Option A:** JSON Server
  ```bash
  npm install json-server --save-dev
  echo '{"products":[],"orders":[]}' > server/db.json
  npx json-server --watch server/db.json --port 4000
  ```
- **Option B:** Express
  - Create `server/index.ts` with endpoints for `/products`, `/orders`, `/uploads`.
  - Document how to run `npm run dev:server`.

## Folder Structure
```
src/app/
├── app.component.ts
├── services/
│   ├── catalog-api.service.ts
│   ├── checkout-api.service.ts
│   └── http-cache.service.ts
├── interceptors/
│   ├── retrying-http.interceptor.ts
│   ├── auth-token.interceptor.ts
│   └── loading-indicator.interceptor.ts
├── components/
│   ├── catalog-list/
│   ├── order-history/
│   └── upload-center/
└── mocks/ (if using in-memory API)
```

## TODO Markers
- Add `// TODO(lab21)` comments detailing what each service/interceptor should do.
- Provide stub methods returning `throw new Error('TODO')` so specs fail with clear guidance.

## Testing Scaffolding
- Create specs for each interceptor + service using Angular's `HttpTestingController`.
- Provide a basic component spec ensuring optimistic updates revert on server failure.

## Commands
```
npm install
npm run start
npm run test
npm run dev:server   # if applicable
```

Document any environment variables or proxy configuration required for the mock backend.
