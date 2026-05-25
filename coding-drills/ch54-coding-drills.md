# Chapter 54: Performance Testing - Coding Drills

## 🏋️ Drill 1: Performance Testing

**Task:** Write a simple k6 test script.



**Solution:**


```javascript
import http from 'k6/http';
export default function () {
  http.get('https://test.k6.io');
}
```


## 🏋️ Drill 2: Load vs Stress

**Task:** Difference between Load Testing and Stress Testing?



**Solution:**


- **Load:** Expected normal/peak load.
- **Stress:** Breaking point (beyond limits).

