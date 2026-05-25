# Chapter 64: Mobile UI Layouts

**Time to Read:** 45 minutes
**Difficulty:** 🟢 Beginner
**Prerequisites:** Chapter 62 (MAUI Fundamentals)
**Labs:** Lab 64

---

## Chapter Overview

A great mobile app needs a great UI. In .NET MAUI, we have powerful layout controls like `Grid`, `StackLayout`, and `FlexLayout`.

In this chapter, we will build the main screens of our TechGear mobile app: the Product List, Product Details, and the Shopping Cart.

---

## 1. Layout Containers

### StackLayout
Arranges elements in a single line (horizontal or vertical).

```xml
<VerticalStackLayout>
    <Label Text="Welcome!" />
    <Button Text="Login" />
</VerticalStackLayout>
```

### Grid
The most powerful layout. Arranges elements in rows and columns.

```xml
<Grid RowDefinitions="Auto, *" ColumnDefinitions="*, *">
    <Label Grid.Row="0" Grid.Column="0" Text="Header" />
    <ListView Grid.Row="1" Grid.ColumnSpan="2" ... />
</Grid>
```

## 2. CollectionView
For displaying lists of data. It's more performant than the old `ListView`.

```xml
<CollectionView ItemsSource="{Binding Products}">
    <CollectionView.ItemTemplate>
        <DataTemplate>
            <Grid Padding="10">
                <Label Text="{Binding Name}" />
                <Label Text="{Binding Price}" />
            </Grid>
        </DataTemplate>
    </CollectionView.ItemTemplate>
</CollectionView>
```

---

## 🔬 Lab 64: Building the UI

In this lab, you will implement the UI for the TechGear app.

| Step | Description | Est. Time |
| :--- | :--- | :--- |
| **1** | **App Shell** | Set up the main navigation structure (Tabs/Flyout). | 20 min |
| **2** | **Product List** | Create a grid layout for products using CollectionView. | 30 min |
| **3** | **Product Details** | Build a detailed view with images and descriptions. | 30 min |
| **4** | **Styling** | Apply global styles using XAML resources. | 20 min |

> **[Open Lab 64 Instructions](../../labs/lab-64-mobile-ui-layouts/README.md)**

---

## Review & Practice

### Deep Dive Questions

1. **Grid vs StackLayout**
   - *Answer*: Use StackLayout for simple lists. Use Grid for complex 2D alignments or overlapping elements.

### Interview Preparation

1. **Mobile UI Performance**
   - *Scenario*: The list scrolling is jerky. How do you fix it?
   - *Key Points*: Use `CollectionView` instead of `ListView`, enable image caching, avoid complex nesting in ItemTemplates.

---

## Chapter Resources

- [Lab 64: Mobile UI Layouts](../../labs/lab-64-mobile-ui-layouts/README.md)
- [Chapter 64 Interesting Questions](../../interesting-questions/ch64-interesting.md)
- [Chapter 64 Interviews](../../interviews/ch64-interviews.md)

## 3. UI Implementation
- **Product List**: Use a CollectionView.
- **Details Page**: Navigation and data binding.

---

## Review & Practice

### Deep Dive Questions

1. **Secure Storage**
   - *Answer*: Use SecureStorage API to save tokens, not plain text preferences.

### Interview Preparation

1. **Mobile System Design**
   - *Scenario*: Design an offline-first app.
   - *Key Points*: Local DB (SQLite), Sync Queue, Conflict Strategy.



## 💻 Coding Drills
[Start Chapter 64 Coding Drills](../../coding-drills/ch64-coding-drills.md)
