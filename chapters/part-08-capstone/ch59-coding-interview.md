# Chapter 59: Coding Interview Prep

**Time to Read:** 60 minutes
**Difficulty:** 🔴 Advanced
**Prerequisites:** Chapter 8 (Algorithms)
**Labs:** Lab 59

---

## Chapter Overview

Whiteboard coding. LeetCode. HackerRank.

Love it or hate it, algorithmic problem solving is a standard part of the hiring process. In this chapter, we will review the most common patterns used in coding interviews and practice solving them efficiently.

---

## 🔬 Lab 59: Coding Interview Prep

In this lab, you will solve common algorithmic problems.

| Step | Description | Est. Time |
| :--- | :--- | :--- |
| **1** | **Arrays & Strings** | Solve problems using Two Pointers and Sliding Window. | 60 min |
| **2** | **Linked Lists** | Reverse lists, detect cycles, and merge sorted lists. | 60 min |
| **3** | **Trees & Graphs** | Traverse trees (BFS/DFS) and find shortest paths. | 60 min |
| **4** | **Dynamic Programming** | Solve optimization problems (Knapsack, Fibonacci). | 60 min |
| **5** | **System Design Coding** | Implement a simplified system (e.g., LRU Cache). | 60 min |

> **[Open Lab 59 Instructions](../../labs/lab-59-coding-interview/README.md)**

---

## LeetCode Patterns

### Pattern 1: Two Pointers
**Use when:** Sorted array, palindrome, target sum

```csharp
// TwoSum in sorted array
public int[] TwoSum(int[] numbers, int target)
{
    int left = 0, right = numbers.Length - 1;
    while (left < right)
    {
        int sum = numbers[left] + numbers[right];
        if (sum == target)
            return new[] { left + 1, right + 1 }; // 1-indexed
        else if (sum < target)
            left++;
        else
            right--;
    }
    return new int[0];
}
```

**Time:** O(n) | **Space:** O(1)

### Pattern 2: Sliding Window
**Use when:** Contiguous subarray, substring, max/min

```csharp
// Max sum subarray of size k
public int MaxSumSubarray(int[] arr, int k)
{
    int maxSum = 0, currentSum = 0;
    
    // Calculate first window
    for (int i = 0; i < k; i++)
        currentSum += arr[i];
    
    maxSum = currentSum;
    
    // Slide the window
    for (int i = k; i < arr.Length; i++)
    {
        currentSum += arr[i] - arr[i - k];
        maxSum = Math.Max(maxSum, currentSum);
    }
    
    return maxSum;
}
```

**Time:** O(n) | **Space:** O(1)

### Pattern 3: Binary Search
**Use when:** Sorted, find target, rotated array

```csharp
// Find target in rotated sorted array
public int Search(int[] nums, int target)
{
    int left = 0, right = nums.Length - 1;
    
    while (left <= right)
    {
        int mid = left + (right - left) / 2;
        
        if (nums[mid] == target)
            return mid;
        
        // Determine which half is sorted
        if (nums[left] <= nums[mid])
        {
            // Left half sorted
            if (target >= nums[left] && target < nums[mid])
                right = mid - 1;
            else
                left = mid + 1;
        }
        else
        {
            // Right half sorted
            if (target > nums[mid] && target <= nums[right])
                left = mid + 1;
            else
                right = mid - 1;
        }
    }
    
    return -1;
}
```

**Time:** O(log n) | **Space:** O(1)

### Pattern 4: DFS/BFS - Graphs
**Use when:** Trees, graphs, connected components

```csharp
// Number of islands (DFS)
public int NumIslands(char[][] grid)
{
    int count = 0;
    for (int i = 0; i < grid.Length; i++)
    {
        for (int j = 0; j < grid[i].Length; j++)
        {
            if (grid[i][j] == '1')
            {
                DFS(grid, i, j);
                count++;
            }
        }
    }
    return count;
}

private void DFS(char[][] grid, int i, int j)
{
    if (i < 0 || i >= grid.Length || 
        j < 0 || j >= grid[0].Length || 
        grid[i][j] == '0')
        return;
    
    grid[i][j] = '0';
    DFS(grid, i - 1, j);
    DFS(grid, i + 1, j);
    DFS(grid, i, j - 1);
    DFS(grid, i, j + 1);
}
```

**Time:** O(m*n) | **Space:** O(m*n) worst case

### Pattern 5: Dynamic Programming
**Use when:** Overlapping subproblems, optimal substructure

```csharp
// Coin change (DP)
public int CoinChange(int[] coins, int amount)
{
    var dp = new int[amount + 1];
    Array.Fill(dp, amount + 1); // Initialize to impossible value
    dp[0] = 0;
    
    for (int i = 1; i <= amount; i++)
    {
        foreach (int coin in coins)
        {
            if (coin <= i)
                dp[i] = Math.Min(dp[i], 1 + dp[i - coin]);
        }
    }
    
    return dp[amount] > amount ? -1 : dp[amount];
}
```

**Time:** O(amount * coins.length) | **Space:** O(amount)

---

## Sample Problems

### Problem 1: Valid Parentheses

```csharp
public bool IsValid(string s)
{
    var stack = new Stack<char>();
    var pairs = new Dictionary<char, char> { { ')', '(' }, { '}', '{' }, { ']', '[' } };
    
    foreach (char c in s)
    {
        if (pairs.ContainsKey(c))
        {
            if (stack.Count == 0 || stack.Pop() != pairs[c])
                return false;
        }
        else
            stack.Push(c);
    }
    
    return stack.Count == 0;
}
```

**Pattern:** Stack | **Time:** O(n) | **Space:** O(n)

### Problem 2: Merge K Sorted Lists

```csharp
public class ListNode
{
    public int val;
    public ListNode next;
}

public ListNode MergeKLists(ListNode[] lists)
{
    if (lists.Length == 0) return null;
    
    return MergeHelper(lists, 0, lists.Length - 1);
}

private ListNode MergeHelper(ListNode[] lists, int left, int right)
{
    if (left == right) return lists[left];
    if (left > right) return null;
    
    int mid = left + (right - left) / 2;
    ListNode l1 = MergeHelper(lists, left, mid);
    ListNode l2 = MergeHelper(lists, mid + 1, right);
    
    return Merge(l1, l2);
}

private ListNode Merge(ListNode l1, ListNode l2)
{
    var dummy = new ListNode { val = 0 };
    var curr = dummy;
    
    while (l1 != null && l2 != null)
    {
        if (l1.val < l2.val)
        {
            curr.next = l1;
            l1 = l1.next;
        }
        else
        {
            curr.next = l2;
            l2 = l2.next;
        }
        curr = curr.next;
    }
    
    curr.next = l1 ?? l2;
    return dummy.next;
}
```

**Pattern:** Divide & Conquer | **Time:** O(n log k) | **Space:** O(log k)

### Problem 3: Longest Palindromic Substring

```csharp
public string LongestPalindrome(string s)
{
    if (string.IsNullOrEmpty(s)) return "";
    
    int left = 0, maxLen = 0;
    
    for (int i = 0; i < s.Length; i++)
    {
        // Odd length palindromes
        int len1 = ExpandAroundCenter(s, i, i);
        // Even length palindromes
        int len2 = ExpandAroundCenter(s, i, i + 1);
        
        int len = Math.Max(len1, len2);
        if (len > maxLen)
        {
            maxLen = len;
            left = i - (len - 1) / 2;
        }
    }
    
    return s.Substring(left, maxLen);
}

private int ExpandAroundCenter(string s, int left, int right)
{
    while (left >= 0 && right < s.Length && s[left] == s[right])
    {
        left--;
        right++;
    }
    return right - left - 1;
}
```

**Pattern:** Expand Around Center | **Time:** O(n²) | **Space:** O(1)

---

## Interview Tips

✅ **Read problem carefully**
- Ask clarifying questions
- Confirm constraints
- Ask about edge cases

✅ **Think out loud**
- Walk through approach
- Explain time/space tradeoffs
- Ask interviewer if approach is good

✅ **Code cleanly**
- Use meaningful variable names
- Add comments for complex logic
- Handle edge cases

✅ **Test your solution**
- Simple case
- Complex case
- Edge cases (empty, single element, null)

✅ **Optimize if time**
- Discuss better approaches
- Explain tradeoffs
- Implement if time

❌ **Don't:**
- Jump to code immediately
- Stay silent
- Ignore edge cases
- Give up if first approach fails

---

## Common Mistakes

| Mistake | Fix |
|---------|-----|
| Off-by-one errors | Draw diagram, trace through |
| Wrong time complexity | Count loops, nested operations |
| Missing null checks | Validate inputs, handle edge cases |
| Inefficient algorithms | Consider pattern matching |
| Poor variable naming | Use clear, descriptive names |

---

## Resources

**Practice Platforms:**
- LeetCode (1,500+ problems)
- HackerRank (structured)
- CodeSignal (interview focus)
- Blind 75 (curated essentials)

**Key Patterns to Master:**
1. Two pointers
2. Sliding window
3. Binary search
4. DFS/BFS
5. Dynamic programming
6. Sorting/searching
7. Stack/queue
8. Heap
9. Hash table
10. Linked list

---

**Ready for Chapter 56: Career Development!**


---

## 🧠 Interesting Questions
[Read Chapter 59 Interesting Questions](../../interesting-questions/ch59-interesting.md)

## 🎤 Interview Prep
[Read Chapter 59 Interview Questions](../../interviews/ch59-interviews.md)



## 💻 Coding Drills
[Start Chapter 59 Coding Drills](../../coding-drills/ch59-coding-drills.md)
