# Coding Challenge Interview Questions

**🎯 Purpose:** Practice live coding problems common in technical interviews. Focus on .NET/C# and JavaScript/TypeScript.

---

## 📚 How to Approach Coding Challenges

### **The 5-Step Process**

1. **Understand (2 min)** - Clarify requirements, ask questions
2. **Examples (2 min)** - Walk through examples, edge cases
3. **Plan (3 min)** - Explain your approach before coding
4. **Code (10 min)** - Write clean, readable code
5. **Test (3 min)** - Test with examples and edge cases

### **What Interviewers Look For**
- ✅ Problem-solving process
- ✅ Code quality and style
- ✅ Communication and explanation
- ✅ Time/space complexity awareness
- ✅ Testing and edge cases

---

## 🟢 Easy Challenges (Junior Level)

### Challenge 1: Reverse a String

**Problem:** Write a function that reverses a string.

```csharp
// Input: "hello"
// Output: "olleh"
```

**Solution:**

```csharp
// Approach 1: Built-in methods (simplest)
public string ReverseString(string s)
{
    char[] chars = s.ToCharArray();
    Array.Reverse(chars);
    return new string(chars);
}

// Approach 2: Two pointers (interview-friendly)
public string ReverseString(string s)
{
    char[] chars = s.ToCharArray();
    int left = 0, right = chars.Length - 1;
    
    while (left < right)
    {
        // Swap
        char temp = chars[left];
        chars[left] = chars[right];
        chars[right] = temp;
        
        left++;
        right--;
    }
    
    return new string(chars);
}

// Approach 3: StringBuilder (efficient for large strings)
public string ReverseString(string s)
{
    var sb = new StringBuilder();
    for (int i = s.Length - 1; i >= 0; i--)
    {
        sb.Append(s[i]);
    }
    return sb.ToString();
}

// Approach 4: LINQ (functional style)
public string ReverseString(string s)
{
    return new string(s.Reverse().ToArray());
}

// Time Complexity: O(n)
// Space Complexity: O(n)
```

**JavaScript/TypeScript:**

```typescript
// Approach 1: Built-in (simplest)
function reverseString(s: string): string {
    return s.split('').reverse().join('');
}

// Approach 2: Two pointers
function reverseString(s: string): string {
    const chars = s.split('');
    let left = 0, right = chars.length - 1;
    
    while (left < right) {
        [chars[left], chars[right]] = [chars[right], chars[left]]; // Swap
        left++;
        right--;
    }
    
    return chars.join('');
}

// Approach 3: Reduce (functional)
function reverseString(s: string): string {
    return s.split('').reduce((reversed, char) => char + reversed, '');
}
```

**Edge Cases:**
```csharp
ReverseString("") → ""
ReverseString("a") → "a"
ReverseString("  ") → "  "
```

---

### Challenge 2: Check if String is Palindrome

**Problem:** Determine if a string is a palindrome (reads same forwards and backwards). Ignore spaces and case.

```csharp
// Input: "A man a plan a canal Panama"
// Output: true
```

**Solution:**

```csharp
public bool IsPalindrome(string s)
{
    // Clean string: remove non-alphanumeric, lowercase
    var cleaned = new string(
        s.Where(char.IsLetterOrDigit)
         .Select(char.ToLower)
         .ToArray()
    );
    
    // Two pointers
    int left = 0, right = cleaned.Length - 1;
    
    while (left < right)
    {
        if (cleaned[left] != cleaned[right])
            return false;
        
        left++;
        right--;
    }
    
    return true;
}

// Time Complexity: O(n)
// Space Complexity: O(n) for cleaned string
```

**Optimized (no extra space):**

```csharp
public bool IsPalindrome(string s)
{
    int left = 0, right = s.Length - 1;
    
    while (left < right)
    {
        // Skip non-alphanumeric from left
        while (left < right && !char.IsLetterOrDigit(s[left]))
            left++;
        
        // Skip non-alphanumeric from right
        while (left < right && !char.IsLetterOrDigit(s[right]))
            right--;
        
        // Compare
        if (char.ToLower(s[left]) != char.ToLower(s[right]))
            return false;
        
        left++;
        right--;
    }
    
    return true;
}

// Time Complexity: O(n)
// Space Complexity: O(1)
```

**TypeScript:**

```typescript
function isPalindrome(s: string): boolean {
    const cleaned = s.toLowerCase().replace(/[^a-z0-9]/g, '');
    let left = 0, right = cleaned.length - 1;
    
    while (left < right) {
        if (cleaned[left] !== cleaned[right]) {
            return false;
        }
        left++;
        right--;
    }
    
    return true;
}
```

**Test Cases:**
```csharp
IsPalindrome("A man a plan a canal Panama") → true
IsPalindrome("race a car") → false
IsPalindrome("") → true
IsPalindrome("a") → true
IsPalindrome("ab") → false
```

---

### Challenge 3: Find First Non-Repeating Character

**Problem:** Find the first character that appears only once in a string.

```csharp
// Input: "leetcode"
// Output: "l"

// Input: "loveleetcode"
// Output: "v"
```

**Solution:**

```csharp
public char? FirstNonRepeatingChar(string s)
{
    // Count frequency of each character
    var frequency = new Dictionary<char, int>();
    
    foreach (char c in s)
    {
        if (frequency.ContainsKey(c))
            frequency[c]++;
        else
            frequency[c] = 1;
    }
    
    // Find first character with count = 1
    foreach (char c in s)
    {
        if (frequency[c] == 1)
            return c;
    }
    
    return null;
}

// Time Complexity: O(n)
// Space Complexity: O(1) - at most 26 lowercase letters
```

**LINQ Approach:**

```csharp
public char? FirstNonRepeatingChar(string s)
{
    return s.GroupBy(c => c)
            .FirstOrDefault(g => g.Count() == 1)
            ?.Key;
}
```

**TypeScript:**

```typescript
function firstNonRepeatingChar(s: string): string | null {
    const frequency = new Map<string, number>();
    
    // Count frequencies
    for (const char of s) {
        frequency.set(char, (frequency.get(char) || 0) + 1);
    }
    
    // Find first non-repeating
    for (const char of s) {
        if (frequency.get(char) === 1) {
            return char;
        }
    }
    
    return null;
}
```

---

## 🟡 Medium Challenges (Mid-Level)

### Challenge 4: Group Anagrams

**Problem:** Group strings that are anagrams of each other.

```csharp
// Input: ["eat", "tea", "tan", "ate", "nat", "bat"]
// Output: [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]
```

**Solution:**

```csharp
public List<List<string>> GroupAnagrams(string[] strs)
{
    var groups = new Dictionary<string, List<string>>();
    
    foreach (string str in strs)
    {
        // Sort characters to get signature
        char[] chars = str.ToCharArray();
        Array.Sort(chars);
        string key = new string(chars);
        
        // Add to group
        if (!groups.ContainsKey(key))
            groups[key] = new List<string>();
        
        groups[key].Add(str);
    }
    
    return groups.Values.ToList();
}

// Time Complexity: O(n * k log k) where n = number of strings, k = max string length
// Space Complexity: O(n * k)
```

**Alternative (character frequency key):**

```csharp
public List<List<string>> GroupAnagrams(string[] strs)
{
    var groups = new Dictionary<string, List<string>>();
    
    foreach (string str in strs)
    {
        // Create frequency key: "a1b2c3"
        int[] counts = new int[26];
        foreach (char c in str)
            counts[c - 'a']++;
        
        var key = string.Join(",", counts);
        
        if (!groups.ContainsKey(key))
            groups[key] = new List<string>();
        
        groups[key].Add(str);
    }
    
    return groups.Values.ToList();
}

// Time Complexity: O(n * k) - better than sorting!
// Space Complexity: O(n * k)
```

**TypeScript:**

```typescript
function groupAnagrams(strs: string[]): string[][] {
    const groups = new Map<string, string[]>();
    
    for (const str of strs) {
        const key = str.split('').sort().join('');
        
        if (!groups.has(key)) {
            groups.set(key, []);
        }
        
        groups.get(key)!.push(str);
    }
    
    return Array.from(groups.values());
}
```

---

### Challenge 5: Validate Parentheses

**Problem:** Check if string has valid parentheses/brackets: `()`, `{}`, `[]`

```csharp
// Input: "({[]})"
// Output: true

// Input: "({[}])"
// Output: false
```

**Solution:**

```csharp
public bool IsValidParentheses(string s)
{
    var stack = new Stack<char>();
    var pairs = new Dictionary<char, char>
    {
        { ')', '(' },
        { '}', '{' },
        { ']', '[' }
    };
    
    foreach (char c in s)
    {
        // Opening bracket - push to stack
        if (c == '(' || c == '{' || c == '[')
        {
            stack.Push(c);
        }
        // Closing bracket - check if matches
        else if (c == ')' || c == '}' || c == ']')
        {
            if (stack.Count == 0 || stack.Pop() != pairs[c])
                return false;
        }
    }
    
    // All brackets should be matched
    return stack.Count == 0;
}

// Time Complexity: O(n)
// Space Complexity: O(n)
```

**Test Cases:**
```csharp
IsValidParentheses("()") → true
IsValidParentheses("()[]{}") → true
IsValidParentheses("(]") → false
IsValidParentheses("([)]") → false
IsValidParentheses("{[]}") → true
IsValidParentheses("") → true
IsValidParentheses("(") → false
```

---

### Challenge 6: Longest Substring Without Repeating Characters

**Problem:** Find length of longest substring without repeating characters.

```csharp
// Input: "abcabcbb"
// Output: 3 (substring "abc")

// Input: "bbbbb"
// Output: 1 (substring "b")

// Input: "pwwkew"
// Output: 3 (substring "wke")
```

**Solution (Sliding Window):**

```csharp
public int LengthOfLongestSubstring(string s)
{
    var charIndex = new Dictionary<char, int>();
    int maxLength = 0;
    int left = 0;
    
    for (int right = 0; right < s.Length; right++)
    {
        char currentChar = s[right];
        
        // If character seen before in current window
        if (charIndex.ContainsKey(currentChar) && charIndex[currentChar] >= left)
        {
            // Move left pointer past the last occurrence
            left = charIndex[currentChar] + 1;
        }
        
        // Update character index
        charIndex[currentChar] = right;
        
        // Update max length
        maxLength = Math.Max(maxLength, right - left + 1);
    }
    
    return maxLength;
}

// Time Complexity: O(n)
// Space Complexity: O(min(n, m)) where m = charset size
```

**TypeScript:**

```typescript
function lengthOfLongestSubstring(s: string): number {
    const charIndex = new Map<string, number>();
    let maxLength = 0;
    let left = 0;
    
    for (let right = 0; right < s.length; right++) {
        const currentChar = s[right];
        
        if (charIndex.has(currentChar) && charIndex.get(currentChar)! >= left) {
            left = charIndex.get(currentChar)! + 1;
        }
        
        charIndex.set(currentChar, right);
        maxLength = Math.max(maxLength, right - left + 1);
    }
    
    return maxLength;
}
```

---

## 🔴 Hard Challenges (Senior Level)

### Challenge 7: Implement LRU Cache

**Problem:** Design a Least Recently Used (LRU) cache with O(1) get and put operations.

```csharp
LRUCache cache = new LRUCache(2); // capacity = 2
cache.Put(1, 1);
cache.Put(2, 2);
cache.Get(1);       // returns 1
cache.Put(3, 3);    // evicts key 2
cache.Get(2);       // returns -1 (not found)
cache.Put(4, 4);    // evicts key 1
cache.Get(1);       // returns -1 (not found)
cache.Get(3);       // returns 3
cache.Get(4);       // returns 4
```

**Solution:**

```csharp
public class LRUCache
{
    private class Node
    {
        public int Key { get; set; }
        public int Value { get; set; }
        public Node? Prev { get; set; }
        public Node? Next { get; set; }
    }
    
    private readonly int _capacity;
    private readonly Dictionary<int, Node> _cache;
    private readonly Node _head; // Dummy head
    private readonly Node _tail; // Dummy tail
    
    public LRUCache(int capacity)
    {
        _capacity = capacity;
        _cache = new Dictionary<int, Node>();
        
        // Initialize dummy head and tail
        _head = new Node();
        _tail = new Node();
        _head.Next = _tail;
        _tail.Prev = _head;
    }
    
    public int Get(int key)
    {
        if (!_cache.ContainsKey(key))
            return -1;
        
        var node = _cache[key];
        
        // Move to front (most recently used)
        RemoveNode(node);
        AddToFront(node);
        
        return node.Value;
    }
    
    public void Put(int key, int value)
    {
        if (_cache.ContainsKey(key))
        {
            // Update existing
            var node = _cache[key];
            node.Value = value;
            
            // Move to front
            RemoveNode(node);
            AddToFront(node);
        }
        else
        {
            // Add new
            var newNode = new Node { Key = key, Value = value };
            
            // Check capacity
            if (_cache.Count >= _capacity)
            {
                // Remove least recently used (from tail)
                var lru = _tail.Prev!;
                RemoveNode(lru);
                _cache.Remove(lru.Key);
            }
            
            // Add to front
            AddToFront(newNode);
            _cache[key] = newNode;
        }
    }
    
    private void AddToFront(Node node)
    {
        node.Next = _head.Next;
        node.Prev = _head;
        _head.Next!.Prev = node;
        _head.Next = node;
    }
    
    private void RemoveNode(Node node)
    {
        node.Prev!.Next = node.Next;
        node.Next!.Prev = node.Prev;
    }
}

// Time Complexity: O(1) for both Get and Put
// Space Complexity: O(capacity)
```

---

### Challenge 8: Merge K Sorted Arrays

**Problem:** Merge k sorted arrays into one sorted array.

```csharp
// Input: [[1, 4, 7], [2, 5, 8], [3, 6, 9]]
// Output: [1, 2, 3, 4, 5, 6, 7, 8, 9]
```

**Solution (Min Heap):**

```csharp
public int[] MergeKSortedArrays(int[][] arrays)
{
    var minHeap = new PriorityQueue<(int value, int arrayIndex, int elementIndex), int>();
    
    // Add first element of each array
    for (int i = 0; i < arrays.Length; i++)
    {
        if (arrays[i].Length > 0)
        {
            minHeap.Enqueue((arrays[i][0], i, 0), arrays[i][0]);
        }
    }
    
    var result = new List<int>();
    
    while (minHeap.Count > 0)
    {
        var (value, arrayIndex, elementIndex) = minHeap.Dequeue();
        result.Add(value);
        
        // Add next element from same array
        if (elementIndex + 1 < arrays[arrayIndex].Length)
        {
            var nextValue = arrays[arrayIndex][elementIndex + 1];
            minHeap.Enqueue((nextValue, arrayIndex, elementIndex + 1), nextValue);
        }
    }
    
    return result.ToArray();
}

// Time Complexity: O(n log k) where n = total elements, k = number of arrays
// Space Complexity: O(k) for heap + O(n) for result
```

---

## 🎯 E-Commerce Specific Challenges

### Challenge 9: Shopping Cart Total with Discounts

**Problem:** Calculate shopping cart total with various discount rules:
- Buy 2+ of same item → 10% off those items
- Total over $100 → $10 off entire order
- Promo code "SAVE20" → 20% off entire order

```csharp
// Input:
// Items: [
//   { Name: "Shirt", Price: 30, Quantity: 3 },
//   { Name: "Pants", Price: 50, Quantity: 1 }
// ]
// PromoCode: "SAVE20"

// Output: 96.80
// Calculation:
// Shirts: 30 * 3 = 90 → 10% off = 81
// Pants: 50 * 1 = 50
// Subtotal: 131
// Over $100: -10
// Promo 20%: 121 * 0.8 = 96.80
```

**Solution:**

```csharp
public class CartItem
{
    public string Name { get; set; } = "";
    public decimal Price { get; set; }
    public int Quantity { get; set; }
}

public decimal CalculateTotal(List<CartItem> items, string? promoCode)
{
    decimal subtotal = 0;
    
    // Calculate subtotal with quantity discounts
    foreach (var item in items)
    {
        decimal itemTotal = item.Price * item.Quantity;
        
        // 10% off if buying 2+
        if (item.Quantity >= 2)
        {
            itemTotal *= 0.9m;
        }
        
        subtotal += itemTotal;
    }
    
    // Apply $10 off if over $100
    if (subtotal > 100)
    {
        subtotal -= 10;
    }
    
    // Apply promo code
    if (promoCode == "SAVE20")
    {
        subtotal *= 0.8m;
    }
    
    return Math.Round(subtotal, 2);
}

// Unit Tests
[Test]
public void Test_CalculateTotal()
{
    var items = new List<CartItem>
    {
        new CartItem { Name = "Shirt", Price = 30, Quantity = 3 },
        new CartItem { Name = "Pants", Price = 50, Quantity = 1 }
    };
    
    var total = CalculateTotal(items, "SAVE20");
    Assert.AreEqual(96.80m, total);
}
```

---

### Challenge 10: Debounce Search Input (TypeScript)

**Problem:** Implement search input that only calls API after user stops typing for 300ms.

**Solution:**

```typescript
// Debounce function
function debounce<T extends (...args: any[]) => any>(
    func: T,
    delay: number
): (...args: Parameters<T>) => void {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    
    return function(this: any, ...args: Parameters<T>) {
        if (timeoutId) {
            clearTimeout(timeoutId);
        }
        
        timeoutId = setTimeout(() => {
            func.apply(this, args);
        }, delay);
    };
}

// Usage in Angular component
@Component({
    selector: 'app-product-search',
    template: `
        <input 
            type="text" 
            (input)="onSearchInput($event)" 
            placeholder="Search products..."
        />
        <div *ngFor="let product of products">
            {{ product.name }}
        </div>
    `
})
export class ProductSearchComponent implements OnInit {
    products: Product[] = [];
    private debouncedSearch: (query: string) => void;
    
    constructor(private productService: ProductService) {
        // Create debounced search function
        this.debouncedSearch = debounce(
            (query: string) => this.searchProducts(query),
            300
        );
    }
    
    onSearchInput(event: Event): void {
        const query = (event.target as HTMLInputElement).value;
        this.debouncedSearch(query);
    }
    
    private searchProducts(query: string): void {
        if (query.length < 3) {
            this.products = [];
            return;
        }
        
        this.productService.search(query).subscribe(
            products => this.products = products
        );
    }
}
```

**Alternative (RxJS approach):**

```typescript
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';

@Component({
    selector: 'app-product-search',
    template: `
        <input 
            type="text" 
            [formControl]="searchControl" 
            placeholder="Search products..."
        />
        <div *ngFor="let product of products$ | async">
            {{ product.name }}
        </div>
    `
})
export class ProductSearchComponent implements OnInit {
    searchControl = new FormControl('');
    products$!: Observable<Product[]>;
    
    constructor(private productService: ProductService) {}
    
    ngOnInit(): void {
        this.products$ = this.searchControl.valueChanges.pipe(
            debounceTime(300),              // Wait 300ms after typing
            distinctUntilChanged(),         // Only if value changed
            switchMap(query =>              // Cancel previous request
                query.length >= 3 
                    ? this.productService.search(query)
                    : of([])
            )
        );
    }
}
```

---

## 📊 Complexity Cheat Sheet

| Data Structure | Access | Search | Insert | Delete | Space |
|----------------|--------|--------|--------|--------|-------|
| **Array** | O(1) | O(n) | O(n) | O(n) | O(n) |
| **Linked List** | O(n) | O(n) | O(1) | O(1) | O(n) |
| **Hash Table** | N/A | O(1)* | O(1)* | O(1)* | O(n) |
| **Binary Search Tree** | O(log n)* | O(log n)* | O(log n)* | O(log n)* | O(n) |
| **Stack** | O(n) | O(n) | O(1) | O(1) | O(n) |
| **Queue** | O(n) | O(n) | O(1) | O(1) | O(n) |

*Average case; worst case may differ

---

## 💡 Interview Tips

1. **Talk through your solution** - Don't code silently
2. **Start with brute force** - Then optimize
3. **Use descriptive variable names** - Make code readable
4. **Test with examples** - Walk through your code
5. **Consider edge cases** - Empty input, null, negative numbers
6. **Know time/space complexity** - Be ready to explain

---

**Practice daily! Consistency beats intensity! 🚀**
