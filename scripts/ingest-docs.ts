#!/usr/bin/env tsx

import path from 'path';
import { DocumentSource } from '../lib/ingestion/types';
import { fetchAllDocuments } from '../lib/ingestion/fetcher';
import { chunkAllDocuments } from '../lib/ingestion/chunker';
import { saveChunksToJson, saveEmbeddingsToJson } from '../lib/ingestion/storage';
import { generateEmbeddingsForChunks } from '../lib/ingestion/embedder';

const DOCUMENT_SOURCES: DocumentSource[] = [
  {
    title: 'Installation',
    url: 'https://nextjs.org/docs/getting-started/installation',
  },
  {
    title: 'Routing Fundamentals',
    url: 'https://nextjs.org/docs/app/building-your-application/routing',
  },
  {
    title: 'Server Components',
    url: 'https://nextjs.org/docs/app/building-your-application/rendering/server-components',
  },
  {
    title: 'Client Components',
    url: 'https://nextjs.org/docs/app/building-your-application/rendering/client-components',
  },
  {
    title: 'Data Fetching',
    url: 'https://nextjs.org/docs/app/building-your-application/data-fetching',
  },
  {
    title: 'Caching',
    url: 'https://nextjs.org/docs/app/building-your-application/caching',
  },
  {
    title: 'Route Handlers',
    url: 'https://nextjs.org/docs/app/building-your-application/routing/route-handlers',
  },
  {
    title: 'Metadata',
    url: 'https://nextjs.org/docs/app/building-your-application/optimizing/metadata',
  },
];

async function main() {
  console.log('Starting Next.js Documentation Ingestion\n');
  console.log(`Fetching ${DOCUMENT_SOURCES.length} documents...\n`);

  try {
    // Step 1: Fetch all documents
    console.log('Step 1: Fetching documents...');
    const documents = await fetchAllDocuments(DOCUMENT_SOURCES);
    console.log(`Successfully fetched ${documents.size} documents\n`);

    // Step 2: Chunk documents
    console.log('Step 2: Chunking documents...');
    const chunks = await chunkAllDocuments(documents);
    console.log(`Created ${chunks.length} total chunks\n`);

    // Step 3: Save chunks to JSON
    console.log('Step 3: Saving chunks...');
    const chunksOutputPath = path.join(process.cwd(), 'data', 'chunks.json');
    await saveChunksToJson(chunks, chunksOutputPath);

    // Step 4: Generate embeddings
    console.log('Step 4: Generating embeddings...');
    const embeddings = await generateEmbeddingsForChunks(chunks);

    // Step 5: Save embeddings to JSON
    console.log('\nStep 5: Saving embeddings...');
    const embeddingsOutputPath = path.join(process.cwd(), 'data', 'embeddings.json');
    await saveEmbeddingsToJson(embeddings, embeddingsOutputPath);

    console.log('\n✓ Ingestion complete!');
    console.log('\nGenerated files:');
    console.log(`- ${chunksOutputPath}`);
    console.log(`- ${embeddingsOutputPath}`);

  } catch (error) {
    console.error('\nIngestion failed:', error);
    process.exit(1);
  }
}

main();
