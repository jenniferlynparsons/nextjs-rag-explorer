export interface DocumentChunk {
  id: string;
  text: string;
  metadata: {
    sourceUrl: string;
    title: string;
    chunkIndex: number;
    characterCount: number;
    timestamp: string;
  };
}

export interface DocumentSource {
  url: string;
  title: string;
}

export interface Embedding {
  text: string;
  embedding: number[];
  metadata: {
    source: string;
    url: string;
  };
}

export interface EmbeddingResult {
  totalEmbeddings: number;
  embeddings: Embedding[];
  errors: string[];
}

export interface IngestionResult {
  totalDocuments: number;
  totalChunks: number;
  chunks: DocumentChunk[];
  errors: string[];
}
