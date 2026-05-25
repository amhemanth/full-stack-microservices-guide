# Exercise 22.04: Policy-Based Authorization

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Implement flexible authorization rules using Policies and Claims.

## 📋 Scenario
- "Admins" can delete anything.
- "Managers" can delete only if they are in the "HQ" department.
- Everyone else can only read.

## 📝 Requirements
1.  Add Claims to the user (`Role=Manager`, `Department=HQ`).
2.  Define a Policy "CanDelete":
    - Require Role "Admin" OR
    - Require Role "Manager" AND Claim "Department" == "HQ".
3.  Apply `[Authorize(Policy = "CanDelete")]` to a controller action.

## 🚀 Instructions
1.  `builder.Services.AddAuthorization(o => o.AddPolicy("CanDelete", p => ...))`.
2.  Test with different users.

## ✅ Verification
- Admin -> 200 OK.
- Manager (HQ) -> 200 OK.
- Manager (Branch) -> 403 Forbidden.

## 💡 Hints & Code Snippets
```csharp
options.AddPolicy("CanDelete", policy => 
    policy.RequireAssertion(context => 
        context.User.IsInRole("Admin") || 
        (context.User.IsInRole("Manager") && context.User.HasClaim("Department", "HQ"))
    ));
```

