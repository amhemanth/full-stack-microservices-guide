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
