# Chapter 59: Coding Interview - Coding Drills

## 🏋️ Drill 1: Coding Interview

**Task:** Solve Two Sum: Given `nums` and `target`, return indices.



**Solution:**


```csharp
var map = new Dictionary<int, int>();
for(int i=0; i<nums.Length; i++) {
  int diff = target - nums[i];
  if(map.ContainsKey(diff)) return new[] { map[diff], i };
  map[nums[i]] = i;
}
```


## 🏋️ Drill 2: Big O

**Task:** What is the time complexity of the above solution?



**Solution:**


O(n) because we iterate the list once.

