import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { DocumentChunk, DocumentSource } from './types';

export async function chunkDocument(
  content: string,
  source: DocumentSource
): Promise<DocumentChunk[]> {
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 750,
    chunkOverlap: 100,
    separators: ['\n\n', '\n', '. ', ' ', ''],
  });

  const textChunks = await splitter.splitText(content);

  const documentChunks: DocumentChunk[] = textChunks.map((text, index) => ({
    id: `${source.title.toLowerCase().replace(/\s+/g, '-')}-chunk-${index}`,
    text: text.trim(),
    metadata: {
      sourceUrl: source.url,
      title: source.title,
      chunkIndex: index,
      characterCount: text.length,
      timestamp: new Date().toISOString(),
    },
  }));

  console.log(`Created ${documentChunks.length} chunks from "${source.title}"`);

  return documentChunks;
}

export async function chunkAllDocuments(
  documents: Map<DocumentSource, string>
): Promise<DocumentChunk[]> {
  const allChunks: DocumentChunk[] = [];

  for (const [source, content] of documents.entries()) {
    const chunks = await chunkDocument(content, source);
    allChunks.push(...chunks);
  }

  console.log(`\nTotal chunks created: ${allChunks.length}`);

  // Log chunk size statistics
  const chunkSizes = allChunks.map(c => c.metadata.characterCount);
  const avgSize = chunkSizes.reduce((a, b) => a + b, 0) / chunkSizes.length;
  const minSize = Math.min(...chunkSizes);
  const maxSize = Math.max(...chunkSizes);

  console.log(`Chunk size stats: min=${minSize}, max=${maxSize}, avg=${Math.round(avgSize)}`);

  return allChunks;
}
