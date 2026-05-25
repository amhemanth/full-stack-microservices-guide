# Exercise 02: CORS Policies

## Goal
Configure Cross-Origin Resource Sharing (CORS) correctly to allow specific clients while blocking others.

## Steps
1.  Define a policy in Program.cs:
    `csharp
    var MyAllowSpecificOrigins = "_myAllowSpecificOrigins";

    builder.Services.AddCors(options => {
        options.AddPolicy(name: MyAllowSpecificOrigins,
            policy => {
                policy.WithOrigins("https://my-angular-app.com")
                      .AllowAnyHeader()
                      .AllowAnyMethod();
            });
    });
    `
2.  Apply the policy:
    `csharp
    app.UseCors(MyAllowSpecificOrigins);
    `
3.  Test by trying to fetch data from a different origin (e.g., using etch() in the browser console from google.com). It should be blocked.
