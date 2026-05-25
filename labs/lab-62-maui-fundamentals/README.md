# Lab 62: .NET MAUI Fundamentals

## 📱 Scenario
You are building a "Task Tracker" mobile application that needs to run on both Android and iOS. In this lab, you will learn the basics of .NET MAUI (Multi-platform App UI) by building the UI with XAML and handling user interactions.

## 🎯 Objectives
1.  Understand the MAUI project structure (`MauiProgram.cs`, `App.xaml`, Platforms folder).
2.  Build a responsive UI using `StackLayout` and `Grid`.
3.  Handle button clicks and update the UI state.
4.  Run the application on an Emulator (Android) or Simulator (iOS).

## 🛠️ Prerequisites
*   Visual Studio 2022 (with .NET MAUI workload installed) OR VS Code with C# Dev Kit.
*   Android Emulator or iOS Simulator configured.

## 🚀 Exercises

### Exercise 1: Hello MAUI
1.  Open the `starter/MauiApp1` project.
2.  Examine `MauiProgram.cs`. This is the entry point where services and fonts are configured.
3.  Open `MainPage.xaml`. Notice the `VerticalStackLayout`.
4.  **Task:** Change the "Hello, World!" label to "Hello, [Your Name]!".
5.  Run the app to see your change.

### Exercise 2: Building the Task List UI
1.  Create a new file `TaskPage.xaml`.
2.  Use a `Grid` layout to define a header, a list area, and an input area.
    ```xml
    <Grid RowDefinitions="Auto, *, Auto" Padding="10">
        <!-- Header -->
        <Label Grid.Row="0" Text="My Tasks" FontSize="24" FontAttributes="Bold" />
        
        <!-- List -->
        <CollectionView Grid.Row="1" x:Name="TaskCollection">
            <CollectionView.ItemTemplate>
                <DataTemplate>
                    <Label Text="{Binding .}" FontSize="18" Padding="5"/>
                </DataTemplate>
            </CollectionView.ItemTemplate>
        </CollectionView>

        <!-- Input -->
        <HorizontalStackLayout Grid.Row="2" Spacing="10">
            <Entry x:Name="TaskEntry" Placeholder="Add a task..." WidthRequest="250" />
            <Button Text="Add" Clicked="OnAddTaskClicked" />
        </HorizontalStackLayout>
    </Grid>
    ```

### Exercise 3: Adding Logic
1.  Open `TaskPage.xaml.cs`.
2.  Create an `ObservableCollection<string>` to hold the tasks.
3.  Implement the `OnAddTaskClicked` event handler to add the text from `TaskEntry` to the collection.
4.  **Challenge:** Clear the entry field after adding the task.

## 🔍 Troubleshooting
*   **"Java SDK not found":** Ensure you have the Android SDK installed via VS Installer.
*   **"Hyper-V not enabled":** The Android Emulator requires Hyper-V on Windows.

## 📚 Resources
*   [.NET MAUI Documentation](https://learn.microsoft.com/dotnet/maui)
*   [XAML Fundamentals](https://learn.microsoft.com/dotnet/maui/xaml/fundamentals)
