# Exercise 24.07: Customizing Swagger UI

**Difficulty:** 🔴 Expert

## 🎯 Goal
Brand the Swagger UI with your company logo and colors.

## 📋 Scenario
Your marketing team wants the API portal to match the corporate website theme.

## 📝 Requirements
1.  Create a `wwwroot/css/custom.css` file.
2.  Add CSS to change the header color.
3.  Use `options.InjectStylesheet("/css/custom.css")` in `UseSwaggerUI`.
4.  Inject a custom JavaScript file to change the favicon or title.

## 🚀 Instructions
1.  Add Static Files middleware (`UseStaticFiles`).
2.  Create the CSS.
3.  Configure Swagger UI.

## ✅ Verification
- Open Swagger UI.
- The top bar is your custom color (e.g., Purple).
- The logo is replaced (optional).

## 💡 Hints & Code Snippets
```csharp
app.UseSwaggerUI(c =>
{
    c.InjectStylesheet("/css/custom.css");
});
```

