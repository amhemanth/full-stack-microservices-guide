# Exercise 18.07: Custom Formatters (CSV)

**Difficulty:** 🔴 Expert

## 🎯 Goal
Create a custom Output Formatter to return data as CSV.

## 📋 Scenario
Your users want to download the product list directly into Excel. You need to support `Accept: text/csv`.

## 📝 Requirements
1.  Create `CsvOutputFormatter : TextOutputFormatter`.
2.  Override `WriteResponseBodyAsync`.
3.  Check if object is `IEnumerable<Product>`.
4.  Write comma-separated values to the response stream.
5.  Register it in `AddControllers()`.

## 🚀 Instructions
1.  Implement the class.
2.  Add `SupportedMediaTypes.Add("text/csv")` in constructor.
3.  Loop through items and write strings.

## ✅ Verification
- Call endpoint with `Accept: text/csv`.
- Response body should be:
  ```csv
  Id,Name,Price
  1,Phone,500
  2,Laptop,1000
  ```

## 💡 Hints & Code Snippets
```csharp
public override async Task WriteResponseBodyAsync(OutputFormatterWriteContext context, Encoding selectedEncoding)
{
    var response = context.HttpContext.Response;
    var buffer = new StringBuilder();
    // ... build CSV ...
    await response.WriteAsync(buffer.ToString());
}
```

