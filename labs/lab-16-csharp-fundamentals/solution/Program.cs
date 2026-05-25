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
