# Exercise 08.05: In-Memory Search (Trie)

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Implement a Trie (Prefix Tree) for efficient autocomplete.

## 📋 Scenario
You need to implement an autocomplete box for a dictionary of 100,000 words. `List.Where(w => w.StartsWith(...))` is too slow.

## 📝 Requirements
1.  Implement a `TrieNode` class.
2.  Implement `Insert(word)` and `Search(prefix)`.
3.  Load a list of words.
4.  Find all words starting with "ca".

## 🚀 Instructions
1.  `class TrieNode { Dictionary<char, TrieNode> Children; bool IsEndOfWord; }`
2.  Build the tree.
3.  Traverse the tree for the prefix.
4.  Collect all descendants.

## ✅ Verification
- Search should be $O(L)$ where L is the length of the prefix, independent of the total number of words.
- Compare speed against LINQ `StartsWith`.
