using System;
using System.Collections.Generic;

namespace Algorithms.Lib
{
    public static class Challenges
    {
        // Level 1: Warm-up
        // Write a function that returns true if the string reads the same forwards and backwards.
        // Constraint: Do not use .Reverse()
        public static bool IsPalindrome(string input)
        {
            throw new NotImplementedException("TODO: Implement this method without using .Reverse()");
        }

        // Level 2: Practical
        // Convert a list of orders to a Dictionary for O(1) lookup by CustomerId.
        // Assume multiple orders per customer.
        public static Dictionary<int, List<Order>> IndexOrdersByCustomer(List<Order> orders)
        {
            throw new NotImplementedException("TODO: Convert list to dictionary");
        }

        // Level 3: Interview
        // Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.
        // Constraint: Time complexity must be better than O(n^2).
        public static int[] TwoSum(int[] nums, int target)
        {
            throw new NotImplementedException("TODO: Solve in O(n) time");
        }
    }

    public class Order
    {
        public int Id { get; set; }
        public int CustomerId { get; set; }
        public decimal Amount { get; set; }
    }
}
