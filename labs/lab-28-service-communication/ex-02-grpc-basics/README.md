# Exercise 28.02: gRPC Basics

##  Goal
REST is great for external clients (browsers), but for internal service-to-service communication, **gRPC** is faster, smaller, and strongly typed. We will expose a gRPC endpoint in Catalog and consume it in Basket.

##  Instructions

### 1. Add gRPC to Catalog
1.  Add package: Grpc.AspNetCore
2.  Create a Protos folder.
3.  Create catalog.proto:

`protobuf
syntax = "proto3";

option csharp_namespace = "ShopSmart.Catalog.Grpc";

package catalog;

service CatalogProtoService {
  rpc GetProduct (GetProductRequest) returns (ProductResponse);
}

message GetProductRequest {
  int32 id = 1;
}

message ProductResponse {
  int32 id = 1;
  string name = 2;
  double price = 3;
  bool exists = 4;
}
`

### 2. Configure Project
Edit ShopSmart.Catalog.API.csproj:
`xml
<ItemGroup>
  <Protobuf Include="Protos\catalog.proto" GrpcServices="Server" />
</ItemGroup>
`

### 3. Implement Service
Create Services/GrpcCatalogService.cs:
`csharp
public class GrpcCatalogService : CatalogProtoService.CatalogProtoServiceBase
{
    // Inject repository...
    
    public override Task<ProductResponse> GetProduct(GetProductRequest request, ServerCallContext context)
    {
        var product = _products.FirstOrDefault(p => p.Id == request.Id);
        if (product == null) return Task.FromResult(new ProductResponse { Exists = false });
        
        return Task.FromResult(new ProductResponse 
        { 
            Id = product.Id, 
            Name = product.Name, 
            Price = (double)product.Price,
            Exists = true
        });
    }
}
`

### 4. Register in Program.cs
`csharp
builder.Services.AddGrpc();
// ...
app.MapGrpcService<GrpcCatalogService>();
`

##  Verification
- Use a tool like **BloomRPC** or **Postman** (gRPC support) to call localhost:5000.
