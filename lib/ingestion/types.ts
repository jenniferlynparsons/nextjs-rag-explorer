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

export interface IngestionResult {
  totalDocuments: number;
  totalChunks: number;
  chunks: DocumentChunk[];
  errors: string[];
}
