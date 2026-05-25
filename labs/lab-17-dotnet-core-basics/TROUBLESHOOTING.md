# Lab 17 Troubleshooting – Angular Component Patterns

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| `ng` command not found | Angular CLI not installed locally | Run `npm install -g @angular/cli` or invoke via `npx ng ...` inside the lab folder. |
| Tests hang on `ChromeHeadless` | Chrome not installed or cannot launch in CI | Install Chrome or set `CHROME_BIN` env var. Use `npm run test -- --watch=false --browsers=ChromeHeadless` locally. |
| `NullInjectorError: No provider for CartService!` | `CartService` not listed in `providers` | Ensure `bootstrapApplication` (or component providers) register the service (see solution). |
| Template does not update when adding items | Component still on default change detection or mutating arrays without new references | Switch to `ChangeDetectionStrategy.OnPush`, emit new arrays, and use Angular signals/observables properly. |
| `ExpressionChangedAfterItHasBeenCheckedError` | Updating bound values in lifecycle hooks without `markForCheck` | Move logic to `ngOnInit`, wrap async updates with `NgZone.run`, or convert to computed signals. |
| Hover styles never appear | Directive not declared/imported | Confirm `HighlightOnHoverDirective` is part of the standalone component `imports` list. |
| `Cannot find module '@angular/...` after npm install | npm registry hiccup or cached partial install | Delete `node_modules`, run `npm cache verify`, reinstall. |
