# Chapter 70: AI Integration with Semantic Kernel

**Time to Read:** 60 minutes
**Difficulty:** 🟡 Intermediate
**Prerequisites:** Chapter 18 (Web APIs)
**Labs:** Lab 70

---

## Chapter Overview

Modern applications are moving from "Static" (CRUD) to "Intelligent" (Predictive/Generative).

## 1. The AI Revolution in Web Apps

## 2. Core Concepts

### 2.1 Large Language Models (LLMs)
Models like GPT-4 are trained on vast amounts of text. They can:
- **Summarize**: Condense long reviews.
- **Generate**: Write product descriptions.
- **Transform**: Convert natural language to JSON.

### 2.2 Embeddings
Embeddings convert text into vectors (arrays of numbers).
- "Apple" -> [0.1, 0.5, -0.2, ...]
- "Fruit" -> [0.12, 0.48, -0.1, ...]
*Close vectors mean similar concepts.* This powers **Semantic Search**.

## 3. Microsoft Semantic Kernel (SK)
SK is the bridge between your C# code and the AI models.

### 3.1 Installation
`ash
dotnet add package Microsoft.SemanticKernel
`

### 3.2 Basic Usage
`csharp
using Microsoft.SemanticKernel;

var builder = Kernel.CreateBuilder();
builder.AddAzureOpenAIChatCompletion(
    deploymentName: "gpt-4",
    endpoint: "https://my-resource.openai.azure.com/",
    apiKey: "sk-..."
);
var kernel = builder.Build();

// Create a semantic function
var summarizeFunction = kernel.CreateFunctionFromPrompt(
    "Summarize this text in 1 sentence: {{}}"
);

var result = await kernel.InvokeAsync(summarizeFunction, new() { ["input"] = longText });
Console.WriteLine(result);
`

### 3.3 Plugins
SK allows you to define "Plugins" - native C# functions that the AI can call.
*Example*: An AI chatbot that can look up order status.
1. Define a C# function GetOrderStatus(string orderId).
2. Import it into the Kernel.
3. When the user asks "Where is order #123?", the AI decides to call your function.

## 4. Prompt Engineering
The quality of output depends on the prompt.
- **Zero-shot**: Just ask.
- **Few-shot**: Give examples.
  > "Convert to JSON.
  > Input: John, 25. Output: {name:'John', age:25}
  > Input: Sarah, 30. Output: ..."

---

## Review & Practice

### Deep Dive Questions
1. **What is the Context Window?**
   - *Answer*: The limit on how much text (tokens) the model can process at once. GPT-4 Turbo has 128k tokens. You must manage this carefully (e.g., don't paste an entire book).

2. **What is RAG (Retrieval Augmented Generation)?**
   - *Answer*: A pattern where you first search your own database for relevant info, then paste that info into the prompt so the AI can answer questions about *your* private data.

### Interview Preparation
1. **AI Ethics & Safety**
   - *Scenario*: "How do you prevent the chatbot from swearing or being racist?"
   - *Response*:
     - Use **Azure AI Content Safety** filters.
     - Use a **System Message** ("You are a helpful, polite assistant...").
     - Validate output before showing it to the user.


## 💻 Coding Drills
[Start Chapter 70 Coding Drills](../../coding-drills/ch70-coding-drills.md)
