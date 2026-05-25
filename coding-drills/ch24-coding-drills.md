# Chapter 24: Api Documentation - Coding Drills

## 🏋️ Drill 1: Swagger Documentation

**Task:** Add an attribute to a controller action to specify it returns a 404 Not Found.



**Solution:**


```csharp
[ProducesResponseType(StatusCodes.Status404NotFound)]
```


## 🏋️ Drill 2: XML Comments

**Task:** How do you enable XML comments in Swagger UI?



**Solution:**


Enable XML documentation file in project settings, then configure SwaggerGen to include it: `options.IncludeXmlComments(filePath);`

