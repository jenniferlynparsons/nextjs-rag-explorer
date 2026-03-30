import { DocumentChunk, Embedding } from './types';

const OLLAMA_API_URL = process.env.OLLAMA_API_URL || 'http://localhost:11434';
const EMBEDDING_MODEL = 'nomic-embed-text';
const BATCH_SIZE = 10;

interface OllamaEmbeddingResponse {
  embedding: number[];
}

async function generateEmbedding(text: string): Promise<number[]> {
  try {
    const response = await fetch(`${OLLAMA_API_URL}/api/embeddings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: EMBEDDING_MODEL,
        prompt: text,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.statusText}`);
    }

    const data: OllamaEmbeddingResponse = await response.json();
    return data.embedding;
  } catch (error) {
    throw new Error(`Failed to generate embedding: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function generateEmbeddingsForChunks(
  chunks: DocumentChunk[]
): Promise<Embedding[]> {
  const embeddings: Embedding[] = [];
  const totalChunks = chunks.length;

  console.log(`\nGenerating embeddings for ${totalChunks} chunks...`);
  console.log(`Using batch size of ${BATCH_SIZE}\n`);

  for (let i = 0; i < totalChunks; i += BATCH_SIZE) {
    const batch = chunks.slice(i, Math.min(i + BATCH_SIZE, totalChunks));
    const batchNumber = Math.floor(i / BATCH_SIZE) + 1;
    const totalBatches = Math.ceil(totalChunks / BATCH_SIZE);

    console.log(`Processing batch ${batchNumber}/${totalBatches} (${batch.length} chunks)...`);

    try {
      // Process batch in parallel
      const batchPromises = batch.map(async (chunk) => {
        const embedding = await generateEmbedding(chunk.text);
        return {
          text: chunk.text,
          embedding,
          metadata: {
            source: chunk.metadata.title,
            url: chunk.metadata.sourceUrl,
          },
        } as Embedding;
      });

      const batchResults = await Promise.all(batchPromises);
      embeddings.push(...batchResults);

      // Log progress
      const processedCount = Math.min(i + BATCH_SIZE, totalChunks);
      console.log(`  ✓ Completed ${processedCount}/${totalChunks} embeddings`);
    } catch (error) {
      console.error(`Error processing batch ${batchNumber}:`, error);
      throw error;
    }
  }

  console.log(`\n✓ Successfully generated ${embeddings.length} embeddings`);
  return embeddings;
}
