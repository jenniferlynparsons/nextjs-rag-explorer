import fs from 'fs/promises';
import path from 'path';
import { DocumentChunk, IngestionResult } from './types';

export async function saveChunksToJson(
  chunks: DocumentChunk[],
  outputPath: string
): Promise<void> {
  try {
    // Ensure directory exists
    const dir = path.dirname(outputPath);
    await fs.mkdir(dir, { recursive: true });

    const result: IngestionResult = {
      totalDocuments: new Set(chunks.map(c => c.metadata.sourceUrl)).size,
      totalChunks: chunks.length,
      chunks,
      errors: [],
    };

    // Write with pretty formatting for inspection
    await fs.writeFile(
      outputPath,
      JSON.stringify(result, null, 2),
      'utf-8'
    );

    const fileSizeMB = (JSON.stringify(result).length / 1024 / 1024).toFixed(2);
    console.log(`\nSaved ${chunks.length} chunks to ${outputPath}`);
    console.log(`File size: ${fileSizeMB} MB`);

  } catch (error) {
    console.error('Error saving chunks:', error);
    throw new Error(`Failed to save chunks: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function loadChunksFromJson(inputPath: string): Promise<DocumentChunk[]> {
  try {
    const fileContent = await fs.readFile(inputPath, 'utf-8');
    const result: IngestionResult = JSON.parse(fileContent);
    return result.chunks;
  } catch (error) {
    console.error('Error loading chunks:', error);
    throw new Error(`Failed to load chunks: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
