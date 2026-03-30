import path from 'path';
import { Embedding } from './ingestion/types';
import { loadEmbeddingsFromJson } from './ingestion/storage';

const OLLAMA_API_URL = process.env.OLLAMA_API_URL || 'http://localhost:11434';
const EMBEDDING_MODEL = 'nomic-embed-text';

export interface RetrievalResult {
  text: string;
  similarity: number;
  metadata: {
    source: string;
    url: string;
  };
}

export interface RetrievalResponse {
  query: string;
  results: RetrievalResult[];
  totalSearched: number;
  processingTime: number;
}

interface OllamaEmbeddingResponse {
  embedding: number[];
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error(`Vector dimension mismatch: ${a.length} vs ${b.length}`);
  }

  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    magnitudeA += a[i] * a[i];
    magnitudeB += b[i] * b[i];
  }

  magnitudeA = Math.sqrt(magnitudeA);
  magnitudeB = Math.sqrt(magnitudeB);

  if (magnitudeA === 0 || magnitudeB === 0) {
    return 0;
  }

  return dotProduct / (magnitudeA * magnitudeB);
}

async function generateQueryEmbedding(query: string): Promise<number[]> {
  try {
    const response = await fetch(`${OLLAMA_API_URL}/api/embeddings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: EMBEDDING_MODEL,
        prompt: query,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.statusText}`);
    }

    const data: OllamaEmbeddingResponse = await response.json();
    return data.embedding;
  } catch (error) {
    throw new Error(
      `Failed to generate query embedding: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

export class VectorStore {
  private embeddings: Embedding[] | null = null;
  private readonly embeddingsPath: string;

  constructor(embeddingsPath?: string) {
    this.embeddingsPath =
      embeddingsPath || path.join(process.cwd(), 'data', 'embeddings.json');
  }

  private async ensureEmbeddingsLoaded(): Promise<void> {
    if (!this.embeddings) {
      console.log(`Loading embeddings from ${this.embeddingsPath}...`);
      this.embeddings = await loadEmbeddingsFromJson(this.embeddingsPath);
      console.log(`✓ Loaded ${this.embeddings.length} embeddings\n`);
    }
  }

  async retrieveRelevantChunks(
    query: string,
    k: number = 3
  ): Promise<RetrievalResponse> {
    const startTime = Date.now();

    try {
      await this.ensureEmbeddingsLoaded();

      if (!this.embeddings || this.embeddings.length === 0) {
        throw new Error('No embeddings available');
      }

      console.log(`Generating embedding for query: "${query}"`);
      const queryEmbedding = await generateQueryEmbedding(query);
      console.log(`✓ Generated ${queryEmbedding.length}-dimensional embedding`);

      console.log(`Calculating similarities with ${this.embeddings.length} embeddings...`);
      const similarities = this.embeddings.map((embedding) => {
        const similarity = cosineSimilarity(queryEmbedding, embedding.embedding);
        return {
          text: embedding.text,
          similarity,
          metadata: embedding.metadata,
        };
      });

      similarities.sort((a, b) => b.similarity - a.similarity);
      const topK = similarities.slice(0, k);

      console.log(`✓ Retrieved top ${k} results`);

      const processingTime = Date.now() - startTime;

      return {
        query,
        results: topK,
        totalSearched: this.embeddings.length,
        processingTime,
      };
    } catch (error) {
      throw new Error(
        `Retrieval failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }
}
