# Exercise 17.07: Custom Configuration Provider

**Difficulty:** 🔴 Expert

## 🎯 Goal
Implement a custom `IConfigurationSource` to read settings from a database or a custom file format.

## 📋 Scenario
Your legacy system stores configuration in a simple text file `config.ini` (Key=Value). You need to read this into .NET's configuration system.

## 📝 Requirements
1.  Create `IniConfigurationSource : IConfigurationSource`.
2.  Create `IniConfigurationProvider : ConfigurationProvider`.
3.  Implement `Load()` to parse the file.
4.  Register it in `Program.cs`.

## 🚀 Instructions
1.  Create `config.ini` with `MyKey=MyValue`.
2.  `builder.Configuration.Add(new IniConfigurationSource("config.ini"))`.
3.  Inject `IConfiguration` and read `MyKey`.

## ✅ Verification
- `config["MyKey"]` returns "MyValue".

## 💡 Hints & Code Snippets
```csharp
public override void Load()
{
    var lines = File.ReadAllLines(_path);
    foreach (var line in lines)
    {
        var parts = line.Split('=');
        Data[parts[0]] = parts[1];
    }
}
```

