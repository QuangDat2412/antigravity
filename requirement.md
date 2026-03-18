# AI Chat Application Specification (RAG - Retrieval Augmented Generation)

## 1. Overview

This document defines a production-ready AI chat system using **LangChain + RAG (Retrieval-Augmented Generation)**.

The system allows users to chat with AI grounded on a custom knowledge base (documents, PDFs, database, etc.).

---

## 2. Goals

* Chat with AI using **private knowledge base**
* Accurate answers (reduce hallucination)
* Fast semantic search
* Scalable document ingestion pipeline
* Multi-user & multi-tenant support

---

## 3. Architecture

### 3.1 High-level Flow

User → API → LangChain → Retriever → Vector DB → LLM → Response

---

### 3.2 RAG Flow

1. User asks a question
2. Embed query
3. Search vector DB
4. Retrieve top-k documents
5. Inject into prompt
6. LLM generates answer based on context

---

## 4. Core Components

### 4.1 Document Ingestion Pipeline

#### Steps:

1. Upload document (PDF, DOCX, TXT)
2. Text extraction
3. Chunking
4. Embedding
5. Store into Vector DB

#### Chunking Strategy

* Chunk size: 500–1000 tokens
* Overlap: 100–200 tokens

---

### 4.2 Embedding

* Model: OpenAI / local embedding model
* Store vector representation

---

### 4.3 Vector Database

Options:

* Chroma (local)
* Pinecone (cloud)
* Weaviate

Stored data:

* embedding
* content
* metadata (doc_id, user_id, source)

---

### 4.4 Retriever

* Top-K similarity search (k = 3–5)
* Optional:

  * Hybrid search (keyword + vector)
  * Re-ranking

---

### 4.5 Prompt Design (IMPORTANT)

Structure:

```
System: You are a helpful assistant.

Context:
{retrieved_docs}

Rules:
- Only answer based on context
- If not found, say "I don't know"

User:
{question}
```

---

### 4.6 Chat Memory

Combine:

* Short-term memory (recent messages)
* Retrieved knowledge (RAG context)

---

## 5. API Design

### 5.1 Chat API (RAG)

POST /api/chat

Request:

```
{
  "message": "What is X?",
  "sessionId": "abc",
  "knowledgeBaseId": "kb1"
}
```

Flow:

* Retrieve relevant docs
* Call LLM
* Stream response

---

### 5.2 Upload Document API

POST /api/documents

* Upload file
* Process async

---

### 5.3 Query Documents API

GET /api/documents

---

## 6. Database Design

### 6.1 Relational DB (PostgreSQL)

#### users

* id
* email

#### knowledge_bases

* id
* user_id
* name

#### documents

* id
* kb_id
* filename

#### chunks

* id
* document_id
* content

---

### 6.2 Vector DB

* id
* embedding
* content
* metadata:

  * user_id
  * kb_id
  * document_id

---

## 7. LangChain Implementation

### 7.1 Retrieval Chain

* ConversationalRetrievalChain
* Retriever + LLM

### 7.2 Pipeline

```
User Input
 → Embed Query
 → Vector Search
 → Retrieve Docs
 → Prompt Template
 → LLM
 → Response
```

---

## 8. Performance Optimization

* Cache embeddings
* Use batching for ingestion
* Use streaming response
* Use Redis cache for queries

---

## 9. Security

* Per-user data isolation
* Row-level security (Postgres)
* Prevent prompt injection

---

## 10. Scaling Strategy

* Worker queue for ingestion (BullMQ)
* Separate services:

  * API service
  * RAG service
  * Worker service

---

## 11. Advanced Features (Recommended)

### 11.1 Re-ranking

* Improve result quality

### 11.2 Hybrid Search

* BM25 + vector search

### 11.3 Metadata Filtering

Example:

```
filter: { document_id: "abc" }
```

---

### 11.4 Multi-KB Chat

* Query multiple knowledge bases

---

### 11.5 Feedback Loop

* User rating answer
* Improve retrieval

---

## 12. Tech Stack

* FE: Next.js + Tailwind
* BE: NestJS
* AI: LangChain
* DB: PostgreSQL
* Vector DB: Chroma / Pinecone
* Queue: BullMQ
* Cache: Redis

---

## 13. Deployment

* Docker
* CI/CD
* Cloud:

  * AWS / GCP

---

## 14. Summary

This RAG-based system allows building a ChatGPT-like application grounded on private data. It ensures high accuracy, scalability, and extensibility for real-world AI applications.
