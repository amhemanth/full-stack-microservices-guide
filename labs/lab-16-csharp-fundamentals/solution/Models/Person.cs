namespace ModernSyntaxLab.Models;

// 5. Record Type (Positional record)
// Immutable by default, concise syntax, value-based equality
public record Person(string FirstName, string LastName, int Age, string Role);
