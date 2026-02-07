---
name: rag-workflow
description: Build RAG (Retrieval-Augmented Generation) systems in the correct order. Use when implementing document search, semantic retrieval, or Q&A systems that combine vector embeddings with LLMs. Ensures proper phased development with testing at each stage.
---

# RAG Workflow

Build RAG systems in three sequential phases, testing each before proceeding.

## Phase 1: Ingestion

Build the data pipeline first.

**Steps:**
1. **Fetch** - Load documents from source (files, APIs, web)
2. **Chunk** - Split into semantic units (paragraphs, sections)
3. **Embed** - Generate vector embeddings (e.g., nomic-embed-text, OpenAI embeddings)
4. **Store** - Save embeddings with metadata (vector DB, JSON, or in-memory)

**Test before proceeding:**
- Verify documents are fetched correctly
- Inspect chunk sizes and boundaries
- Check embedding dimensions match expected output
- Confirm storage retrieval works

**Common chunk sizes:** 500-1000 tokens with 100-200 token overlap.

## Phase 2: Retrieval

Build the search layer.

**Steps:**
1. **Embed query** - Convert user question to same embedding format as Phase 1
2. **Similarity search** - Find top-k most similar chunks (cosine similarity or dot product)
3. **Return context** - Extract and rank relevant chunks

**Test before proceeding:**
- Query embedding has correct dimensions
- Similarity search returns relevant results
- Top-k chunks make sense for sample queries
- No chunks are empty or malformed

**Typical k values:** 3-5 chunks for most queries.

## Phase 3: Generation

Connect retrieval to LLM.

**Steps:**
1. **Build prompt** - Combine retrieved chunks + user query
2. **Call LLM** - Send to model (Ollama, OpenAI, Claude, etc.)
3. **Stream response** - Return generated answer to user

**Prompt template:**
```
Context: {retrieved_chunks}

Question: {user_query}

Answer based on the context above.
```

**Test:**
- Verify context fits within model's context window
- Check responses are grounded in retrieved chunks
- Ensure streaming works (if applicable)
- Test edge cases (no results found, ambiguous queries)

## Critical Reminders

- **Test each phase independently** before integration
- **Log at every step** during development
- **Start simple** - in-memory storage before vector DB
- **Measure quality** - track retrieval precision and answer relevance
