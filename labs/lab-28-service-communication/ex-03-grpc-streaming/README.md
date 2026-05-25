# Exercise 28.03: gRPC Streaming

##  Goal
gRPC supports streaming. This is useful for large datasets (e.g., exporting all orders) or real-time feeds.

##  Instructions

### 1. Update Proto
Add a streaming method to catalog.proto:

`protobuf
service CatalogProtoService {
  // ... existing ...
  rpc ListProducts (ListProductsRequest) returns (stream ProductResponse);
}

message ListProductsRequest {}
`

### 2. Implement Streaming
In GrpcCatalogService.cs:

`csharp
public override async Task ListProducts(ListProductsRequest request, IServerStreamWriter<ProductResponse> responseStream, ServerCallContext context)
{
    foreach (var product in _products)
    {
        await responseStream.WriteAsync(new ProductResponse
        {
            Id = product.Id,
            Name = product.Name,
            Price = (double)product.Price,
            Exists = true
        });
        
        // Simulate delay
        await Task.Delay(100); 
    }
}
`

### 3. Consume in Client (Basket)
Add Grpc.Net.Client to Basket.
Copy the .proto file to Basket (or use a shared project).
Set GrpcServices="Client" in csproj.

`csharp
var channel = GrpcChannel.ForAddress("http://catalog.api:8080");
var client = new CatalogProtoService.CatalogProtoServiceClient(channel);

using var call = client.ListProducts(new ListProductsRequest());
while (await call.ResponseStream.MoveNext(CancellationToken.None))
{
    var product = call.ResponseStream.Current;
    Console.WriteLine($"Received: {product.Name}");
}
`

##  Verification
- Run the client code. You should see products appearing one by one with a slight delay.
