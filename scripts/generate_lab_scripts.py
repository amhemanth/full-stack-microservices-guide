import os

LABS_DIR = "labs"

# Lab 16 Specific Content
LAB_16_STARTER_PROGRAM = r"""using System;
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
}"""

LAB_16_STARTER_PERSON = r"""using System;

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
}"""

LAB_16_SOLUTION_PROGRAM = r"""using ModernSyntaxLab.Models;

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
Console.WriteLine($"Deconstructed: {fName} {lName}, Age: {age}");"""

LAB_16_SOLUTION_PERSON = r"""namespace ModernSyntaxLab.Models;

// 5. Record Type (Positional record)
// Immutable by default, concise syntax, value-based equality
public record Person(string FirstName, string LastName, int Age, string Role);"""

def get_project_type(lab_name):
    name = lab_name.lower()
    if "api" in name or "service" in name or "backend" in name or "microservice" in name:
        return "webapi"
    if "mvc" in name:
        return "mvc"
    if "blazor" in name:
        return "blazor"
    if "maui" in name or "mobile" in name:
        return "maui"
    if "angular" in name or "frontend" in name:
        return "angular"
    if "test" in name:
        return "xunit"
    return "console"

def generate_lab_16_script():
    return f"""# Setup Script for Lab 16
$ErrorActionPreference = "Stop"
$labName = "ModernSyntaxLab"

Write-Host "Setting up Lab 16: C# Fundamentals..."

# Clean up
if (Test-Path "starter") {{ Remove-Item "starter" -Recurse -Force }}
if (Test-Path "solution") {{ Remove-Item "solution" -Recurse -Force }}

# --- STARTER ---
Write-Host "Creating Starter Project..."
dotnet new console -n $labName -o starter
Remove-Item "starter/Program.cs" -ErrorAction SilentlyContinue

# Create Models directory
New-Item -Path "starter/Models" -ItemType Directory -Force | Out-Null

# Write Program.cs
$starterProgram = @'
{LAB_16_STARTER_PROGRAM}
'@
Set-Content -Path "starter/Program.cs" -Value $starterProgram -Encoding UTF8

# Write Person.cs
$starterPerson = @'
{LAB_16_STARTER_PERSON}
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
{LAB_16_SOLUTION_PROGRAM}
'@
Set-Content -Path "solution/Program.cs" -Value $solutionProgram -Encoding UTF8

# Write Person.cs
$solutionPerson = @'
{LAB_16_SOLUTION_PERSON}
'@
Set-Content -Path "solution/Models/Person.cs" -Value $solutionPerson -Encoding UTF8

Write-Host "Lab 16 Setup Complete!"
"""

def generate_generic_script(lab_name, project_type):
    # Clean lab name for project name (remove lab-XX-)
    parts = lab_name.split('-')
    if len(parts) > 2:
        proj_name = "".join([p.capitalize() for p in parts[2:]])
    else:
        proj_name = lab_name.replace("-", "")
        
    if project_type == "angular":
        return f"""# Setup Script for {lab_name}
Write-Host "Setting up {lab_name} (Angular)..."

# Note: Angular setup requires ng cli and takes time.
# Uncomment the lines below to enable auto-generation.

# if (Test-Path "starter") {{ Remove-Item "starter" -Recurse -Force }}
# ng new {proj_name}Starter --directory starter --defaults

# if (Test-Path "solution") {{ Remove-Item "solution" -Recurse -Force }}
# ng new {proj_name}Solution --directory solution --defaults

Write-Host "Angular labs require manual setup or 'ng new'. Scripts are currently placeholders."
"""
    elif project_type == "maui":
         return f"""# Setup Script for {lab_name}
Write-Host "Setting up {lab_name} (MAUI)..."

# Note: MAUI requires the MAUI workload installed.

if (Test-Path "starter") {{ Remove-Item "starter" -Recurse -Force }}
dotnet new maui -n {proj_name}Starter -o starter

if (Test-Path "solution") {{ Remove-Item "solution" -Recurse -Force }}
dotnet new maui -n {proj_name}Solution -o solution

Write-Host "{lab_name} Setup Complete!"
"""
    else:
        return f"""# Setup Script for {lab_name}
Write-Host "Setting up {lab_name} ({project_type})..."

if (Test-Path "starter") {{ Remove-Item "starter" -Recurse -Force }}
dotnet new {project_type} -n {proj_name}Starter -o starter

if (Test-Path "solution") {{ Remove-Item "solution" -Recurse -Force }}
dotnet new {project_type} -n {proj_name}Solution -o solution

Write-Host "{lab_name} Setup Complete!"
"""

def main():
    if not os.path.exists(LABS_DIR):
        print(f"Directory {LABS_DIR} not found.")
        return

    for lab_name in os.listdir(LABS_DIR):
        lab_path = os.path.join(LABS_DIR, lab_name)
        if os.path.isdir(lab_path) and lab_name.startswith("lab-"):
            print(f"Generating script for {lab_name}...")
            
            if "lab-16" in lab_name:
                content = generate_lab_16_script()
            else:
                project_type = get_project_type(lab_name)
                content = generate_generic_script(lab_name, project_type)
            
            script_path = os.path.join(lab_path, "setup-lab.ps1")
            with open(script_path, "w", encoding="utf-8") as f:
                f.write(content)

if __name__ == "__main__":
    main()
