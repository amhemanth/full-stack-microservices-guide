# Lab 08 – Troubleshooting Guide (Angular Components)

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| `ng` command not found | Angular CLI not installed | Run `npm install -g @angular/cli` or use `npx ng`. |
| `Can't bind to 'product' since it isn't a known property` | Missing `@Input` or wrong selector/import | Add `@Input()` to the child component and ensure it’s imported/declared. |
| Output event never fires | `@Output` not an `EventEmitter` or not subscribed | Ensure `@Output() addToCart = new EventEmitter<Product>();` and listen in the parent template. |
