# Chapter 36: Caching Redis - Coding Drills

## 🏋️ Drill 1: Redis Caching

**Task:** Write the Redis command to set a key `user:1` with value `John` that expires in 60 seconds.



**Solution:**


```redis
SET user:1 John EX 60
```


## 🏋️ Drill 2: Cache Aside

**Task:** Describe the Cache-Aside pattern logic.



**Solution:**


1. Check Cache.
2. If Hit, return data.
3. If Miss, read from DB, write to Cache, then return data.

