# Exercise 16.01: C# Syntax & OOP Basics

**Difficulty:** 🟢 Basic

## 🎯 Goal
Refresh your knowledge of C# syntax, focusing on Classes, Interfaces, and Inheritance.

## 📋 Scenario
You are building a "Zoo Management System". You need to define different types of animals with shared behaviors.

## 📝 Requirements
1.  Define an interface `IAnimal` with a method `MakeSound()`.
2.  Create an abstract base class `Animal` implementing `IAnimal` with a property `Name`.
3.  Create derived classes `Lion` and `Penguin`.
4.  `Lion` should roar; `Penguin` should squawk.
5.  Create a list of `IAnimal` and iterate through them, calling `MakeSound()`.

## 🚀 Instructions
1.  Create a Console Application.
2.  Define the types in separate files or `Program.cs`.
3.  Instantiate the animals and run the loop.

## ✅ Verification
- Output should show:
  - "Simba says: ROAR!"
  - "Pingu says: Squawk!"

## 💡 Hints & Code Snippets
```csharp
public interface IAnimal {
    void MakeSound();
}

public abstract class Animal : IAnimal {
    public string Name { get; set; }
    public abstract void MakeSound();
}
```

