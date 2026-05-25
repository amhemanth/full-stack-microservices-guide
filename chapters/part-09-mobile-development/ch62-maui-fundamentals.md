# Chapter 62: .NET MAUI Fundamentals

## 1. What is .NET MAUI?
.NET Multi-platform App UI (MAUI) is the evolution of Xamarin.Forms. It allows you to write code once and deploy to:
- **Android** (Phones/Tablets)
- **iOS** (iPhone/iPad)
- **macOS** (Catalyst)
- **Windows** (WinUI 3)

## 2. Project Structure
Unlike Xamarin (which had Head projects for each platform), MAUI uses a **Single Project** system.

- Resources/: Shared images, fonts, and styles.
- Platforms/: Platform-specific code (e.g., Android/MainActivity.cs, iOS/AppDelegate.cs).
- MauiProgram.cs: The startup class (Dependency Injection, Font registration).

## 3. The MVVM Pattern
Model-View-ViewModel is crucial for XAML apps.

### 3.1 The View (XAML)
Defines the UI structure.
`xml
<ContentPage xmlns="http://schemas.microsoft.com/dotnet/2021/maui"
             x:Class="TechGear.Mobile.Views.ProductPage">
    <VerticalStackLayout>
        <Label Text="{Binding ProductName}" FontSize="24" />
        <Button Text="Add to Cart" Command="{Binding AddToCartCommand}" />
    </VerticalStackLayout>
</ContentPage>
`

### 3.2 The ViewModel (C#)
Holds the state and logic.
`csharp
public partial class ProductViewModel : ObservableObject
{
    [ObservableProperty]
    string productName;

    [RelayCommand]
    void AddToCart()
    {
        // Logic here
    }
}
`
*Note: We use the CommunityToolkit.Mvvm source generators for less boilerplate.*

## 4. Blazor Hybrid Deep Dive

MAUI allows you to host a Blazor WebView. This is a game-changer for .NET web developers.

### How it Works
It renders a Blazor component inside a native WebView control.
*   **Not WASM:** The C# code runs in the .NET MAUI process (Native speed).
*   **Not Server:** No SignalR connection needed. It's all local.

### Architecture Comparison

| Feature | Blazor Server | Blazor WASM | Blazor Hybrid (MAUI) |
| :--- | :--- | :--- | :--- |
| **Runtime** | Server-side | Browser (WASM) | Native Device (.NET) |
| **Latency** | Network dependent | Zero (Local) | Zero (Local) |
| **Device Access** | No | Limited (Browser API) | Full (Native API) |

### Code Example: Accessing GPS from Blazor
In a Blazor Hybrid app, you can inject native services directly into your Razor components.

```csharp
// In MauiProgram.cs
builder.Services.AddSingleton<IGeolocation>(Geolocation.Default);

// In Home.razor
@inject IGeolocation Geolocation

<button @onclick="GetLocation">Get GPS</button>

@code {
    async Task GetLocation() {
        var location = await Geolocation.GetLocationAsync();
        Console.WriteLine($"Lat: {location.Latitude}, Lng: {location.Longitude}");
    }
}
```

---

## 5. MVVM Deep Dive: CommunityToolkit

Writing `INotifyPropertyChanged` manually is tedious. The **CommunityToolkit.Mvvm** library uses Source Generators to automate it.

### Manual (Old Way)
```csharp
private string name;
public string Name {
    get => name;
    set {
        name = value;
        OnPropertyChanged();
    }
}
```

### Source Generator (New Way)
```csharp
[ObservableProperty]
string name;
```
The compiler generates the public property and the notification logic for you.

### Commands
Instead of creating `ICommand` instances manually:
```csharp
[RelayCommand]
private async Task SaveAsync() {
    await _service.Save(Name);
}
```
This generates a `SaveCommand` that you can bind to in XAML.

---

## Review & Practice

### Deep Dive Questions
1. **How does Dependency Injection work in MAUI?**
   - *Answer*: It uses the same Microsoft.Extensions.DependencyInjection as ASP.NET Core. You register services in MauiProgram.cs (uilder.Services.AddSingleton<IConnectivity>(Connectivity.Current)).

2. **What are Handlers?**
   - *Answer*: MAUI uses "Handlers" to map cross-platform controls (e.g., Entry) to native controls (e.g., EditText on Android, UITextField on iOS). They are more performant than the old "Renderers".

### Interview Preparation
1. **Mobile Lifecycle**
   - *Scenario*: "What happens when the user switches to another app?"
   - *Response*: The app enters the OnSleep state. You should save transient state immediately. When they return, OnResume fires.

2. **Performance Tuning**
   - *Scenario*: "The list scrolling is choppy."
   - *Response*:
     - Enable CollectionView recycling.
     - Use compiled bindings (x:DataType).
     - Avoid complex layouts inside list items (flatten the hierarchy).


## 💻 Coding Drills
[Start Chapter 62 Coding Drills](../../coding-drills/ch62-coding-drills.md)
