# Setup Script for Lab 16
$ErrorActionPreference = "Stop"
$labName = "ModernSyntaxLab"

Write-Host "Setting up Lab 16: C# Fundamentals..."

# Clean up
if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }

# --- STARTER ---
Write-Host "Creating Starter Project..."
dotnet new console -n $labName -o starter
Remove-Item "starter/Program.cs" -ErrorAction SilentlyContinue

# Create Models directory
New-Item -Path "starter/Models" -ItemType Directory -Force | Out-Null

# Write Program.cs
$starterProgram = @'
using System;
using System.Collections.Generic;

namespace ModernSyntaxLab
{
    class Program
    {
        static void Main(string[] args)
        {
            Console.WriteLine("Lab 16: Modern C# Syntax - Starter");

            // TODO 1: Convert this Main method to Top-Level Statements
            // Hint: Remove the namespace, class Program, and static void Main wrapper.

            // TODO 2: Create a list of people using the Person class
            // List<Person> people = new List<Person>();
            // Add some people...

            // TODO 3: Use Pattern Matching to categorize people by age
            // foreach(var p in people) { ... }
            
            // TODO 4: Use Switch Expressions to print a message based on the role
        }
    }
}
'@
Set-Content -Path "starter/Program.cs" -Value $starterProgram -Encoding UTF8

# Write Person.cs
$starterPerson = @'
using System;

namespace ModernSyntaxLab.Models
{
    // TODO 5: Convert this class to a 'record'
    // Hint: public record Person(string FirstName, ...);
    public class Person
    {
        public string FirstName { get; set; }
        public string LastName { get; set; }
        public int Age { get; set; }
        public string Role { get; set; }

        public Person(string firstName, string lastName, int age, string role)
        {
            FirstName = firstName;
            LastName = lastName;
            Age = age;
            Role = role;
        }
    }
}
'@
Set-Content -Path "starter/Models/Person.cs" -Value $starterPerson -Encoding UTF8


# --- SOLUTION ---
Write-Host "Creating Solution Project..."
dotnet new console -n $labName -o solution
Remove-Item "solution/Program.cs" -ErrorAction SilentlyContinue

# Create Models directory
New-Item -Path "solution/Models" -ItemType Directory -Force | Out-Null

# Write Program.cs
$solutionProgram = @'
using ModernSyntaxLab.Models;

Console.WriteLine("Lab 16: Modern C# Syntax - Solution");

// 1. Top-Level Statements (No Main method boilerplate)

// 2. Target-typed new expressions
List<Person> people = new()
{
    new("Alice", "Smith", 25, "Developer"),
    new("Bob", "Jones", 45, "Manager"),
    new("Charlie", "Brown", 19, "Intern"),
    new("Diana", "Prince", 32, "Architect")
};

foreach (var person in people)
{
    // 3. Pattern Matching with Property Patterns
    string category = person switch
    {
        { Age: < 20 } => "Junior",
        { Role: "Manager" } => "Leadership",
        { Role: "Architect" } => "Technical Leader",
        _ => "Staff"
    };

    Console.WriteLine($"{person.FirstName} ({person.Role}) is {category}");
}

// 4. Switch Expressions
var firstPerson = people[0];
var roleMessage = firstPerson.Role switch
{
    "Developer" => "Writes code",
    "Manager" => "Manages team",
    "Architect" => "Designs system",
    _ => "Unknown role"
};

Console.WriteLine($"Role Description for {firstPerson.FirstName}: {roleMessage}");

// 5. Deconstruction (Records support this out of the box)
var (fName, lName, age, role) = firstPerson;
Console.WriteLine($"Deconstructed: {fName} {lName}, Age: {age}");
'@
Set-Content -Path "solution/Program.cs" -Value $solutionProgram -Encoding UTF8

# Write Person.cs
$solutionPerson = @'
namespace ModernSyntaxLab.Models;

// 5. Record Type (Positional record)
// Immutable by default, concise syntax, value-based equality
public record Person(string FirstName, string LastName, int Age, string Role);
'@
Set-Content -Path "solution/Models/Person.cs" -Value $solutionPerson -Encoding UTF8

Write-Host "Lab 16 Setup Complete!"
