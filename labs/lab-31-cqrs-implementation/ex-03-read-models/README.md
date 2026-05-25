# Exercise 31.03: Read Models

##  Goal
The Write Model (Entity) is complex (behavior, private setters). The Read Model (DTO) should be simple and flat.

##  Instructions

### 1. Create DTO
`csharp
public class ProductListDto
{
    public int Id { get; set; }
    public string Name { get; set; }
    // No business logic here
}
`

### 2. Project in Handler
Use AutoMapper or manual projection.
`csharp
public async Task<List<ProductListDto>> Handle(...)
{
    return await _context.Products
        .Select(p => new ProductListDto { Id = p.Id, Name = p.Name })
        .ToListAsync();
}
`

##  Verification
- The API returns the DTO, not the Entity.
