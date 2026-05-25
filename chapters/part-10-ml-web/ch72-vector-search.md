# Chapter 72: Vector Search & Embeddings

**Time to Read:** 60 minutes
**Difficulty:** 🔴 Advanced
**Prerequisites:** Chapter 71 (ML Foundations)
**Labs:** Lab 72

---

## Chapter Overview

Traditional keyword search (like SQL `LIKE %query%`) fails when the user doesn't know the exact words. Vector search allows us to search by *meaning* (semantics).

In this chapter, we will implement a "Smart Search" for our TechGear store using OpenAI Embeddings and a Vector Database (Qdrant or Cosmos DB).

---

## 1. What are Embeddings?

Embeddings are vector representations of text.
- "Apple" -> `[0.1, 0.5, -0.2]`
- "iPhone" -> `[0.12, 0.48, -0.18]` (Close to Apple)
- "Banana" -> `[0.8, 0.1, 0.0]` (Far from Apple)

## 2. Vector Databases

A Vector DB is optimized for calculating the distance (Cosine Similarity) between vectors.

### Popular Options
- **Qdrant**: Open source, Rust-based, fast.
- **Pinecone**: Managed service.
- **Azure AI Search**: Enterprise grade.

---

## 🔬 Lab 72: Implementing Vector Search

In this lab, you will build the search engine.

| Step | Description | Est. Time |
| :--- | :--- | :--- |
| **1** | **Generate Embeddings** | Use OpenAI `text-embedding-ada-002` to vectorize product descriptions. | 30 min |
| **2** | **Setup Qdrant** | Run Qdrant in Docker. | 20 min |
| **3** | **Search API** | Create a .NET API endpoint that converts query to vector and searches Qdrant. | 40 min |

> **[Open Lab 72 Instructions](../../labs/lab-72-vector-search/README.md)**

---

## Review & Practice

### Deep Dive Questions

1. **Cosine Similarity**
   - *Answer*: A metric used to measure how similar two vectors are. 1 = Identical, 0 = Orthogonal (Unrelated), -1 = Opposite.

### Interview Preparation

1. **Search System Design**
   - *Scenario*: Design a search for a library.
   - *Key Points*: Hybrid Search (Keyword + Vector) usually gives the best results (Reciprocal Rank Fusion).

---

## Chapter Resources

- [Lab 72: Vector Search](../../labs/lab-72-vector-search/README.md)
- [Chapter 72 Interesting Questions](../../interesting-questions/ch72-interesting.md)
- [Chapter 72 Interviews](../../interviews/ch72-interviews.md)


## 💻 Coding Drills
[Start Chapter 72 Coding Drills](../../coding-drills/ch72-coding-drills.md)
