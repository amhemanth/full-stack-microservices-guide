# Chapter 47: Azure Data Services - Coding Drills

## 🏋️ Drill 1: Data Services

**Task:** Write a JSON document representing a User in Cosmos DB.



**Solution:**


```json
{
  "id": "1",
  "name": "Alice",
  "partitionKey": "USA"
}
```


## 🏋️ Drill 2: Partition Key

**Task:** Why is choosing the right Partition Key critical in Cosmos DB?



**Solution:**


It determines how data is distributed across physical servers. A bad key causes 'hot partitions' and limits scalability.

