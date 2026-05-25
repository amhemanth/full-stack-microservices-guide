# Appendix I: Performance Optimization Handbook

## ⚡ Frontend Performance

### 1. Bundle Size Optimization

```bash
# Analyze bundle size
ng build --configuration production --stats-json
webpack-bundle-analyzer dist/*/stats.json

# Common offenders:
# - Large date libraries (use date-fns instead of moment)
# - Unused CSS/styling
# - Unoptimized images (>200KB per image)
```

### 2. Change Detection Optimization
```typescript
// ❌ Default change detection (slow)
@Component({
  selector: 'app-product-list',
  template: '...'
  // Checks component whenever ANY event fires globally
})

// ✅ OnPush strategy (fast)
@Component({
  selector: 'app-product-list',
  template: '...',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductListComponent {
  @Input() products: Product[] = []; // Only check when @Input changes
}
```

### 3. Lazy Loading Routes
```typescript
// ✅ Lazy load feature modules
const routes: Routes = [
  { path: 'dashboard', component: DashboardComponent },
  { 
    path: 'admin', 
    loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule)
    // admin.module loaded ONLY when /admin accessed
  },
  {
    path: 'products',
    loadChildren: () => import('./products/products.module').then(m => m.ProductsModule)
  }
];
```

### 4. Image Optimization
```html
<!-- ❌ Bad: Full size image downloaded -->
<img src="product.jpg" alt="Product">

<!-- ✅ Good: Responsive images + WebP -->
<picture>
  <source srcset="product.webp" type="image/webp">
  <source srcset="product-large.jpg" media="(min-width: 1024px)">
  <source srcset="product-medium.jpg" media="(min-width: 768px)">
  <img src="product-small.jpg" alt="Product" loading="lazy">
</picture>
```

### 5. Reduce JavaScript Execution
```typescript
// ❌ Unnecessary change detection
for (let i = 0; i < 1000; i++) {
  this.items.push({ id: i, name: `Item ${i}` }); // Triggers CD 1000 times
}

// ✅ Batch updates
const newItems = Array.from({length: 1000}, (_, i) => ({id: i, name: `Item ${i}`}));
this.items = [...this.items, ...newItems]; // Triggers CD once
```

---

## ⚡ Backend Performance

### 1. Database Query Optimization

```csharp
// ❌ N+1 problem (executes 1001 queries)
var categories = await _context.Categories.ToListAsync();
foreach (var category in categories)
{
    var products = await _context.Products.Where(p => p.CategoryId == category.Id).ToListAsync();
    // ^ This query runs once per category (1000 times + 1 for categories)
}

// ✅ Eager loading (executes 1 query)
var categories = await _context.Categories
    .Include(c => c.Products)
    .ToListAsync();
```

### 2. Caching Strategies

```csharp
// Cache-Aside pattern
public async Task<Product?> GetProductAsync(int id)
{
    var cacheKey = $"product_{id}";
    
    // Try cache first
    if (_cache.TryGetValue(cacheKey, out Product? product))
        return product;
    
    // Fallback to database
    product = await _context.Products.FindAsync(id);
    
    if (product != null)
    {
        // Cache for 1 hour
        _cache.Set(cacheKey, product, TimeSpan.FromHours(1));
    }
    
    return product;
}
```

### 3. Asynchronous Operations

```csharp
// ❌ Blocking (wastes threads)
public IActionResult GetProducts()
{
    var products = _context.Products.ToList(); // Blocks thread
    return Ok(products);
}

// ✅ Async (frees thread for other requests)
public async Task<IActionResult> GetProducts()
{
    var products = await _context.Products.ToListAsync();
    return Ok(products);
}
```

### 4. Connection Pooling

```csharp
// ✅ Configure connection pool size
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(
        connectionString,
        sqlOptions => sqlOptions.UseConnectionResiliency(true)
    )
);

// Connection pool max size (default: 100, tune based on load)
```

### 5. Response Compression

```csharp
builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
    options.Providers.Add<GzipCompressionProvider>();
});

app.UseResponseCompression();
```

---

## 📊 Profiling & Monitoring

### CPU Profiling (Identify Hot Code Paths)
```bash
# Capture 30 seconds of CPU profile
dotnet trace collect -p <PID> --profile cpu-sampling --duration 00:00:30

# Analyze (opens in PerfView)
dotnet trace convert nettrace_output.nettrace --format speedscope
```

### Memory Profiling (Detect Memory Leaks)
```bash
# Capture memory dump
dotnet dump collect -p <PID>

# Analyze with dotnet-dump
dotnet dump analyze core_<PID>_<timestamp>.dump
> dumpheap -stat  # See objects by type
> dumpheap -mt [MethodTableAddress]  # See instances
```

### Query Performance (Database)
```sql
-- Identify slow queries
SELECT TOP 10 
    creation_time,
    execution_count,
    total_elapsed_time / execution_count as avg_time_ms,
    query_hash,
    query_plan_hash
FROM sys.dm_exec_query_stats
ORDER BY avg_time_ms DESC;

-- Check execution plan
SET STATISTICS IO ON;
SELECT * FROM Products WHERE CategoryId = 5;
-- Look for Table Scan vs Index Seek
```

---

## 🎯 Performance Targets

| Metric | Target | How to Measure |
|--------|--------|----------------|
| Page Load (First Contentful Paint) | < 1.5s | Lighthouse, WebPageTest |
| Time to Interactive | < 3.5s | Lighthouse, Chrome DevTools |
| API Response Time | < 200ms (p95) | Application Insights, Datadog |
| Database Query | < 50ms (p95) | SQL Server profiler, EF logging |
| Bundle Size | < 200KB gzip | webpack-bundle-analyzer |
| Memory Usage | < 500MB (per instance) | dotnet-dump, Application Insights |

---

## ✅ Performance Optimization Checklist

- [ ] Database queries optimized (no N+1, proper indexes)
- [ ] Caching implemented for frequently accessed data
- [ ] Compression enabled (gzip on API responses)
- [ ] Bundle size < 200KB gzipped
- [ ] Lazy loading implemented for routes/modules
- [ ] Change detection strategy optimized (OnPush where possible)
- [ ] Connection pooling configured
- [ ] Profiling shows no hot spots
- [ ] API response times < 200ms p95
- [ ] Page load time < 3 seconds (Lighthouse score > 90)

---
