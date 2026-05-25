# Exercise 16.08: Reflection

**Difficulty:** 🔴 Expert

## 🎯 Goal
Use Reflection to inspect types and invoke methods dynamically at runtime.

## 📋 Scenario
You are building a plugin system. You need to load a DLL and find all classes that implement `IPlugin` and run them.

## 📝 Requirements
1.  Define `IPlugin` with `Execute()`.
2.  Create two classes `PluginA` and `PluginB` implementing it.
3.  Get the current Assembly (`Assembly.GetExecutingAssembly()`).
4.  Find all types implementing `IPlugin`.
5.  Create instances using `Activator.CreateInstance`.
6.  Invoke `Execute()`.

## 🚀 Instructions
1.  Use `assembly.GetTypes().Where(...)`.
2.  Loop through types and execute.

## ✅ Verification
- Output should show "Plugin A Executed" and "Plugin B Executed".

## 💡 Hints & Code Snippets
```csharp
var plugins = Assembly.GetExecutingAssembly().GetTypes()
    .Where(t => typeof(IPlugin).IsAssignableFrom(t) && !t.IsInterface);

foreach (var type in plugins)
{
    var plugin = (IPlugin)Activator.CreateInstance(type);
    plugin.Execute();
}
```

